import asyncio
import json
from backend.pipeline.extractor import extract_decision
from backend.models.thread import SlackThread, SlackMessage
from datetime import datetime

async def test_extractor():
    print("🚀 Testing Proper Extractor (D3)...")
    
    # Create a realistic SlackThread object
    parent = SlackMessage(user="alice", text="Should we switch to PostgreSQL for the analytics service? Current SQLite won't scale.", timestamp="1")
    replies = [
        SlackMessage(user="bob", text="I agree. PostgreSQL has better support for concurrent writes.", timestamp="2"),
        SlackMessage(user="charlie", text="Decision made: we use PostgreSQL v15. Rationale: Scalability and advanced analytics features.", timestamp="3")
    ]
    
    thread = SlackThread(
        thread_id="thread_001",
        channel_id="C1",
        channel_name="eng-architecture",
        parent_message=parent,
        replies=replies,
        participant_count=3,
        started_at=datetime.utcnow(),
        last_activity_at=datetime.utcnow(),
        permalink="https://slack.com/archives/C1/p1"
    )
    
    classification = {
        "is_decision": True,
        "confidence": 1.0,
        "decision_type": "DATABASE",
        "key_signal": "Explicit mention of decision to use PostgreSQL v15"
    }

    print("\nExtracting decision from thread...")
    record = await extract_decision(thread, classification)
    
    print("\n--- Extracted Decision Record ---")
    print(record.model_dump_json(indent=2))
    
    # Assertions for "proper and functional" verification
    assert record.decision is not None and len(record.decision) > 5
    assert record.category.value == "DATABASE"
    assert record.extraction_cost_usd > 0
    assert record.extraction_model.startswith("llama-3")
    
    print("\n✅ Success: DecisionRecord extracted and validated via Pydantic.")
    print(f"✅ Metrics: Cost=${record.extraction_cost_usd:.6f}, Model={record.extraction_model}")
    print("\n✨ TASK D3: EXTRACTOR VERIFIED!")

if __name__ == "__main__":
    asyncio.run(test_extractor())
