from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class AuditEntry(BaseModel):
    timestamp: datetime
    route: str
    thread_id: str
    primary_model: str
    cost_usd: float
    latency_ms: float
    was_escalated: bool
    final_model: str
    is_decision: bool
    decision_type: Optional[str] = None
    budget_remaining_usd: float
