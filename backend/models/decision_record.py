from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator
from datetime import datetime

class DecisionCategory(str, Enum):
    ARCHITECTURAL = "ARCHITECTURAL"
    API_DESIGN = "API_DESIGN"
    DATABASE = "DATABASE"
    INFRASTRUCTURE = "INFRASTRUCTURE"
    PROCESS = "PROCESS"
    SECURITY = "SECURITY"
    PERFORMANCE = "PERFORMANCE"
    OTHER = "OTHER"

class ConfidenceLevel(str, Enum):
    EXPLICIT = "EXPLICIT"
    STRONG = "STRONG"
    MODERATE = "MODERATE"
    WEAK = "WEAK"

class DecisionRecord(BaseModel):
    id: Optional[str] = None
    decision: str = Field(..., min_length=5)
    rationale: str = Field(..., min_length=10)
    alternatives_rejected: List[str] = Field(default_factory=list)
    affected_components: List[str] = Field(default_factory=list)
    people_involved: List[str] = Field(default_factory=list)
    category: DecisionCategory
    confidence: ConfidenceLevel
    decided_at: datetime
    channel_name: Optional[str] = None
    slack_thread_link: Optional[str] = None
    thread_id: Optional[str] = None
    raw_signal: Optional[str] = None
    hindsight_memory_id: Optional[str] = None
    extracted_at: Optional[datetime] = None
    extraction_model: Optional[str] = None
    extraction_cost_usd: Optional[float] = None

    @field_validator('alternatives_rejected', 'affected_components', 'people_involved', mode='before')
    def ensure_list(cls, v):
        if v is None:
            return []
        return v
