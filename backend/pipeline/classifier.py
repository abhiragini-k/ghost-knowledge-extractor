import json
import asyncio
import logging
from typing import Dict, Any
from backend.routing.cascadeflow_config import cascade

logger = logging.getLogger(__name__)

CLASSIFY_PROMPT = """
Analyze the following Slack thread and determine if it contains a technical or architectural decision.
Return a valid JSON object with EXACTLY these fields:
- is_decision: boolean
- confidence: float (0.0 to 1.0)
- decision_type: string (one of: ARCHITECTURAL, API_DESIGN, DATABASE, INFRASTRUCTURE, PROCESS, SECURITY, PERFORMANCE, OTHER)
- key_signal: string (brief explanation of why it's a decision)

Thread text:
{thread_text}
"""

async def classify_thread(thread_text: str) -> Dict[str, Any]:
    # Proper implementation using SpeculativeCascade
    prompt = CLASSIFY_PROMPT.format(thread_text=thread_text)
    
    # We use a retry loop for robustness (blueprint task requirement)
    max_retries = 3
    for attempt in range(max_retries):
        try:
            # Use the real cascadeflow router
            # It will automatically draft with 8b and verify with 70b if needed
            result = await cascade.run_classification(prompt)
            
            # Parse the JSON response from the cascade
            content = result.content
            # Handle potential markdown formatting from LLM
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            
            parsed_result = json.loads(content)
            
            # Enrich with real cascade metrics
            parsed_result.update({
                "model_used": result.model_used,
                "cost_usd": result.total_cost,
                "latency_ms": result.latency_ms,
                "was_escalated": result.verifier_model is not None and result.draft_accepted is False
            })
            
            return parsed_result
            
        except Exception as e:
            logger.warning(f"Classification attempt {attempt + 1} failed: {str(e)}")
            if attempt == max_retries - 1:
                # Final fallback
                return {
                    "is_decision": False,
                    "confidence": 0.0,
                    "decision_type": "OTHER",
                    "key_signal": f"Error after {max_retries} attempts: {str(e)}",
                    "model_used": "fallback",
                    "cost_usd": 0,
                    "latency_ms": 0,
                    "was_escalated": False
                }
            await asyncio.sleep(1) # Backoff
