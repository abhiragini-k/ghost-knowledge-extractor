import asyncio
from typing import List, Dict, Any, Optional
from hindsight_client import Hindsight
from backend.config import HINDSIGHT_API_KEY, HINDSIGHT_PIPELINE_ID
from backend.models.decision_record import DecisionRecord

class HindsightClient:
    def __init__(self):
        self.bank_id = HINDSIGHT_PIPELINE_ID
        self._client = None
        self._loop = None

    @property
    def client(self):
        try:
            current_loop = asyncio.get_running_loop()
        except RuntimeError:
            current_loop = None
        if self._client is None or self._loop is not current_loop:
            self._client = Hindsight(base_url="https://api.hindsight.vectorize.io", api_key=HINDSIGHT_API_KEY)
            self._loop = current_loop
        return self._client

    async def retain_decision(self, record: DecisionRecord) -> str:
        # Format record into structured text
        content = f"""
DECISION: {record.decision}
RATIONALE: {record.rationale}
CATEGORY: {record.category.value}
CONFIDENCE: {record.confidence.value}
COMPONENTS: {', '.join(record.affected_components)}
PEOPLE: {', '.join(record.people_involved)}
REJECTED ALTERNATIVES: {', '.join(record.alternatives_rejected)}
DECIDED AT: {record.decided_at.isoformat()}
SLACK LINK: {record.slack_thread_link}
"""
        # Use native async retain
        response = await self.client.aretain(
            bank_id=self.bank_id, 
            content=content,
            metadata={
                "thread_id": record.thread_id,
                "slack_link": record.slack_thread_link,
                "confidence": record.confidence.value,
                "decided_at": record.decided_at.isoformat()
            }
        )
        
        return getattr(response, "memory_id", str(response))

    async def recall_decisions(self, query: str, top_k: int = 5, component_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        # Use native async recall
        # Component filter can be passed as a tag or handled in the query string
        refined_query = f"{query} related to {component_filter}" if component_filter else query
        
        response = await self.client.arecall(
            bank_id=self.bank_id, 
            query=refined_query,
            max_tokens=4096
        )
        
        results = []
        # In the real SDK, response usually has a 'memories' or similar list
        # Based on dir(), it has RecallResult objects
        memories = getattr(response, "memories", response)
        
        for r in memories:
            results.append({
                "content": getattr(r, "text", str(r)),
                "score": getattr(r, "score", 0.0),
                "metadata": getattr(r, "metadata", {})
            })
        return results[:top_k]

    async def reflect_on_query(self, query: str, recalled_memories: List[Dict[str, Any]]) -> str:
        # Use native async reflect
        response = await self.client.areflect(
            bank_id=self.bank_id, 
            query=query,
            budget="mid"
        )
        return getattr(response, "text", str(response))

hindsight_client = HindsightClient()
