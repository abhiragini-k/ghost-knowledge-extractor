from fastapi import APIRouter, HTTPException
from backend.db.database import db
from typing import List

router = APIRouter()

@router.get("/decisions")
async def get_decisions():
    return await db.get_all_decisions()

@router.get("/decisions/{decision_id}")
async def get_decision(decision_id: str):
    decision = await db.get_decision(decision_id)
    if not decision:
        raise HTTPException(status_code=404, detail=f"Decision {decision_id} not found")
    return decision

@router.get("/audit/stats")
async def get_audit_stats():
    return await db.get_audit_stats()

@router.get("/audit/logs")
async def get_audit_logs():
    return await db.get_recent_audit_logs()
