import asyncio
from datetime import datetime
from typing import Dict, Any
from pydantic_ai import Agent
from pydantic_ai.models.groq import GroqModel
from backend.models.thread import SlackThread
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel
from backend.config import GROQ_API_KEY
from backend.routing.cascadeflow_config import cascade

# Define the extraction model (higher quality than classification)
model = GroqModel('llama-3.3-70b-versatile')

# Define the agent for extraction
extractor_agent = Agent(
    model,
    output_type=DecisionRecord,
    system_prompt=(
        "You are an expert technical architect. Extract a structured decision record from the following Slack thread. "
        "Focus on technical decisions, rationale, and alternatives considered. "
        "Be specific about which components are affected. "
        "If a field is not explicitly mentioned but can be inferred from the context of a senior engineer's discussion, do so."
    ),
)

EXTRACTION_PROMPT = """
Extract the decision details from this Slack thread.

Channel: {channel_name}
Thread Link: {permalink}

Thread Content:
{thread_text}
"""
async def extract_decision(thread: SlackThread, classification: Dict[str, Any]) -> DecisionRecord:
    thread_text = thread.full_text
    now_str = datetime.utcnow().isoformat()
    
    # Define the agent with the current time in the prompt
    local_extractor_agent = Agent(
        model,
        output_type=DecisionRecord,
        system_prompt=(
            f"You are an expert technical architect. Current time is {now_str}.\n"
            "Extract a structured decision record from the following Slack thread.\n"
            "Focus on technical decisions, rationale, and alternatives considered.\n"
            "Ensure 'decided_at' is a valid ISO 8601 datetime string. If the thread doesn't specify a date, use the current time.\n"
            "STRICT CATEGORY RULE: You MUST choose one of these exact categories: ARCHITECTURAL, API_DESIGN, DATABASE, INFRASTRUCTURE, PROCESS, SECURITY, PERFORMANCE, OTHER. "
            "Do NOT use other values like 'TECHNICAL' or 'TOOLING'."
        ),
    )

    prompt = EXTRACTION_PROMPT.format(
        channel_name=thread.channel_name,
        permalink=thread.permalink,
        thread_text=thread_text
    )

    # 1. Use the real cascadeflow router to get an 'expert' summary of the decision
    cascade_result = await cascade.run_extraction(prompt)

    # 2. Use pydantic-ai to turn that summary (and the original thread) into a structured record
    # We provide the original thread AND the cascade's consensus for maximum accuracy
    structuring_prompt = (
        f"Based on the following expert summary and original thread, extract a DecisionRecord.\n\n"
        f"Expert Summary:\n{cascade_result.content}\n\n"
        f"Original Thread:\n{thread_text}"
    )

    result = await local_extractor_agent.run(structuring_prompt)

    # The result.output is a validated DecisionRecord instance
    record = result.output

    # 3. Populate system metadata (No shortcuts - real metrics)
    record.id = f"dec_{thread.thread_id}"
    record.thread_id = thread.thread_id
    record.slack_thread_link = thread.permalink
    record.channel_name = thread.channel_name
    record.raw_signal = classification.get("key_signal", "")
    record.extracted_at = datetime.utcnow()

    # Model used is the Verifier from the cascade + the structuring agent
    record.extraction_model = f"{cascade_result.model_used} + structuring-agent"

    # Total cost is cascade cost + structuring agent cost
    usage = result.usage()
    structuring_cost = (usage.request_tokens / 1_000_000 * 0.05) + (usage.response_tokens / 1_000_000 * 0.08)
    record.extraction_cost_usd = cascade_result.total_cost + structuring_cost

    return record
