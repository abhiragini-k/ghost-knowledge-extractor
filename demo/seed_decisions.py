import asyncio
from datetime import datetime
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel
from backend.db.database import db
from backend.memory.hindsight_memory import hindsight_client

async def seed():
    await db.init_db()
    
    decisions = [
        DecisionRecord(
            id="seed_1",
            decision="Use GraphQL for the new mobile API instead of REST.",
            rationale="Better performance for mobile clients by reducing over-fetching.",
            alternatives_rejected=["REST", "gRPC"],
            affected_components=["mobile-app", "api-gateway"],
            people_involved=["alice", "bob"],
            category=DecisionCategory.API_DESIGN,
            confidence=ConfidenceLevel.STRONG,
            decided_at=datetime.utcnow(),
            channel_name="eng-architecture",
            slack_thread_link="https://slack.com/archives/C12345/p1620000001000",
            thread_id="thread_seed_1",
            raw_signal="Consensus reached on GraphQL",
            extracted_at=datetime.utcnow(),
            extraction_model="seed-script",
            extraction_cost_usd=0.0
        ),
        DecisionRecord(
            id="seed_2",
            decision="Adopt standard UUID v7 for all primary keys in the database.",
            rationale="Better indexing performance while maintaining uniqueness across distributed systems.",
            alternatives_rejected=["Auto-increment integers", "UUID v4"],
            affected_components=["database", "orm"],
            people_involved=["charlie", "dave"],
            category=DecisionCategory.DATABASE,
            confidence=ConfidenceLevel.EXPLICIT,
            decided_at=datetime.utcnow(),
            channel_name="eng-architecture",
            slack_thread_link="https://slack.com/archives/C12345/p1620000002000",
            thread_id="thread_seed_2",
            raw_signal="Decision made to use UUID v7",
            extracted_at=datetime.utcnow(),
            extraction_model="seed-script",
            extraction_cost_usd=0.0
        )
    ]
    
    for d in decisions:
        # Store in local DB
        await db.save_decision(d)
        
        # Store in Hindsight
        try:
            mem_id = await hindsight_client.retain_decision(d)
            d.hindsight_memory_id = mem_id
            # Update with mem_id
            await db.save_decision(d)
            print(f"Seeded and remembered: {d.decision} (MemID: {mem_id})")
        except Exception as e:
            print(f"Hindsight storage failed for {d.id}: {str(e)}")

if __name__ == "__main__":
    asyncio.run(seed())
