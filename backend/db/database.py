import aiosqlite
import json
from datetime import datetime
from typing import List, Optional
from backend.config import DATABASE_URL, GLOBAL_BUDGET_LIMIT
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel

class Database:
    def __init__(self, db_url: str):
        self.db_url = db_url.replace("sqlite+aiosqlite:///", "")

    async def init_db(self):
        async with aiosqlite.connect(self.db_url) as db:
            await db.execute("""
                CREATE TABLE IF NOT EXISTS threads (
                    thread_id TEXT PRIMARY KEY,
                    status TEXT,
                    created_at TIMESTAMP,
                    processed_at TIMESTAMP,
                    channel_name TEXT
                )
            """)
            await db.execute("""
                CREATE TABLE IF NOT EXISTS decisions (
                    id TEXT PRIMARY KEY,
                    thread_id TEXT,
                    decision_text TEXT,
                    rationale TEXT,
                    category TEXT,
                    confidence TEXT,
                    decided_at TIMESTAMP,
                    slack_thread_link TEXT,
                    people_involved TEXT,
                    alternatives_rejected TEXT,
                    affected_components TEXT,
                    hindsight_memory_id TEXT,
                    extracted_at TIMESTAMP,
                    extraction_cost_usd REAL,
                    FOREIGN KEY (thread_id) REFERENCES threads (thread_id)
                )
            """)
            await db.execute("""
                CREATE TABLE IF NOT EXISTS seen_thread_ids (
                    thread_id TEXT PRIMARY KEY,
                    seen_at TIMESTAMP
                )
            """)
            await db.execute("""
                CREATE TABLE IF NOT EXISTS audit_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TIMESTAMP,
                    route TEXT,
                    thread_id TEXT,
                    primary_model TEXT,
                    cost_usd REAL,
                    latency_ms REAL,
                    was_escalated INTEGER,
                    final_model TEXT,
                    is_decision INTEGER
                )
            """)
            await db.commit()

    async def save_audit(self, entry: dict):
        async with aiosqlite.connect(self.db_url) as db:
            await db.execute("""
                INSERT INTO audit_logs (
                    timestamp, route, thread_id, primary_model, cost_usd, 
                    latency_ms, was_escalated, final_model, is_decision
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                entry["timestamp"].isoformat() if hasattr(entry["timestamp"], "isoformat") else entry["timestamp"],
                entry["route"],
                entry.get("thread_id"),
                entry["primary_model"],
                entry["cost_usd"],
                entry["latency_ms"],
                1 if entry["was_escalated"] else 0,
                entry["final_model"],
                1 if entry.get("is_decision", False) else 0
            ))
            await db.commit()

    async def get_audit_stats(self) -> dict:
        async with aiosqlite.connect(self.db_url) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT COUNT(*) as total, SUM(cost_usd) as cost, AVG(was_escalated) as esc_rate FROM audit_logs") as cursor:
                row = await cursor.fetchone()
                total = row["total"] or 0
                cost = row["cost"] or 0
                esc_rate = row["esc_rate"] or 0
                
                # Real budget from config
                budget_limit = GLOBAL_BUDGET_LIMIT
                
                # Hypothetical cost if we always used the expensive model
                hypothetical_cost = total * 0.0006 
                savings = hypothetical_cost - cost
                
                return {
                    "routing_efficiency": 1.0 - esc_rate,
                    "cost_savings_usd": max(0, savings),
                    "total_requests": total,
                    "escalation_rate": esc_rate,
                    "budget_remaining_usd": max(0, budget_limit - cost)
                }

    async def save_decision(self, record: DecisionRecord):
        async with aiosqlite.connect(self.db_url) as db:
            await db.execute("""
                INSERT OR REPLACE INTO decisions (
                    id, thread_id, decision_text, rationale, category, confidence, 
                    decided_at, slack_thread_link, people_involved, alternatives_rejected,
                    affected_components, hindsight_memory_id, extracted_at, extraction_cost_usd
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                record.id or record.thread_id,
                record.thread_id,
                record.decision,
                record.rationale,
                record.category.value,
                record.confidence.value,
                record.decided_at.isoformat() if hasattr(record.decided_at, "isoformat") else record.decided_at,
                record.slack_thread_link,
                json.dumps(record.people_involved),
                json.dumps(record.alternatives_rejected),
                json.dumps(record.affected_components),
                record.hindsight_memory_id,
                record.extracted_at.isoformat() if hasattr(record.extracted_at, "isoformat") else record.extracted_at,
                record.extraction_cost_usd
            ))
            await db.commit()

    async def mark_thread(self, thread_id: str, status: str, channel_name: str = None):
        async with aiosqlite.connect(self.db_url) as db:
            now = datetime.utcnow().isoformat()
            await db.execute("""
                INSERT INTO threads (thread_id, status, created_at, processed_at, channel_name)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(thread_id) DO UPDATE SET
                    status = excluded.status,
                    processed_at = excluded.processed_at
            """, (thread_id, status, now, now, channel_name))
            await db.commit()

    async def is_thread_seen(self, thread_id: str) -> bool:
        async with aiosqlite.connect(self.db_url) as db:
            async with db.execute("SELECT 1 FROM seen_thread_ids WHERE thread_id = ?", (thread_id,)) as cursor:
                return await cursor.fetchone() is not None

    async def mark_thread_seen(self, thread_id: str):
        async with aiosqlite.connect(self.db_url) as db:
            await db.execute("INSERT OR IGNORE INTO seen_thread_ids (thread_id, seen_at) VALUES (?, ?)", 
                             (thread_id, datetime.utcnow().isoformat()))
            await db.commit()

    async def get_all_decisions(self) -> List[dict]:
        async with aiosqlite.connect(self.db_url) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT * FROM decisions ORDER BY decided_at DESC") as cursor:
                rows = await cursor.fetchall()
                return [dict(row) for row in rows]

    async def get_recent_audit_logs(self, limit: int = 10) -> List[dict]:
        async with aiosqlite.connect(self.db_url) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?", (limit,)) as cursor:
                rows = await cursor.fetchall()
                return [dict(row) for row in rows]

    async def get_decision(self, decision_id: str) -> Optional[dict]:
        async with aiosqlite.connect(self.db_url) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT * FROM decisions WHERE id = ?", (decision_id,)) as cursor:
                row = await cursor.fetchone()
                return dict(row) if row else None

db = Database(DATABASE_URL)
