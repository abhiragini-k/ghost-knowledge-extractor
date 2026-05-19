from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class QueryRequest(BaseModel):
    query: str = Field(..., min_length=3, max_length=500)
    component_filter: Optional[str] = None
    top_k: int = Field(default=5, ge=1, le=20)

class DecisionSummary(BaseModel):
    decision: str
    rationale: str
    decided_at: datetime
    confidence: str
    slack_thread_link: str
    relevance_score: float
    people_involved: List[str]
    affected_components: List[str] = Field(default_factory=list)
    alternatives_rejected: List[str] = Field(default_factory=list)

class QueryResponse(BaseModel):
    query: str
    synthesis: str
    sources: List[DecisionSummary]
    total_memories_searched: int
    query_latency_ms: float
    model_used: str
    cost_usd: float
