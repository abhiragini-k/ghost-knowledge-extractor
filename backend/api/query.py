from fastapi import APIRouter, Header, HTTPException
from backend.models.query import QueryRequest, QueryResponse, DecisionSummary
from backend.memory.hindsight_memory import hindsight_client
from backend.config import GKE_API_KEY
from backend.db.database import db
from datetime import datetime
import time
import aiosqlite
import json

router = APIRouter()

@router.post("/query", response_model=QueryResponse)
async def query_decisions(request: QueryRequest, x_api_key: str = Header(None)):
    if x_api_key != GKE_API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API Key")
    
    start_time = time.time()
    
    # Stage 1: Recall
    memories = await hindsight_client.recall_decisions(
        query=request.query, 
        top_k=request.top_k, 
        component_filter=request.component_filter
    )
    
    # Stage 2: Reflect
    synthesis = await hindsight_client.reflect_on_query(request.query, memories)
    
    latency_ms = (time.time() - start_time) * 1000
    
    # Log audit for query
    await db.save_audit({
        "timestamp": datetime.utcnow(),
        "route": "query_decisions",
        "primary_model": "hindsight-reflect-v1",
        "cost_usd": 0.001, # Reflection cost is fixed for now
        "latency_ms": latency_ms,
        "was_escalated": False,
        "final_model": "hindsight-reflect-v1",
        "is_decision": False
    })

    # Map memories to DecisionSummary
    sources = []
    async with aiosqlite.connect(db.db_url) as sqlite_db:
        sqlite_db.row_factory = aiosqlite.Row
        for m in memories:
            thread_id = m["metadata"].get("thread_id")
            async with sqlite_db.execute("SELECT * FROM decisions WHERE thread_id = ?", (thread_id,)) as cursor:
                row = await cursor.fetchone()
                if row:
                    sources.append(DecisionSummary(
                        decision=row["decision_text"],
                        rationale=row["rationale"],
                        decided_at=datetime.fromisoformat(row["decided_at"]),
                        confidence=row["confidence"],
                        slack_thread_link=row["slack_thread_link"],
                        relevance_score=m["score"],
                        people_involved=json.loads(row["people_involved"]),
                        affected_components=json.loads(row["affected_components"]),
                        alternatives_rejected=json.loads(row["alternatives_rejected"])
                    ))
                else:
                    sources.append(DecisionSummary(
                        decision=m["content"][:200],
                        rationale="Detailed record in DB.",
                        decided_at=datetime.utcnow(),
                        confidence="STRONG",
                        slack_thread_link=m["metadata"].get("slack_link", "#"),
                        relevance_score=m["score"],
                        people_involved=[]
                    ))
    
    return QueryResponse(
        query=request.query,
        synthesis=synthesis,
        sources=sources,
        total_memories_searched=len(memories),
        query_latency_ms=latency_ms,
        model_used="hindsight-reflect-v1",
        cost_usd=0.001
    )
