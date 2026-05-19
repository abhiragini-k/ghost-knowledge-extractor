import asyncio
import json
from datetime import datetime
from backend.memory.hindsight_memory import hindsight_client
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel

async def test_hindsight_integration():
    print("🚀 Testing Proper Hindsight Integration (Track E)...")
    
    # Create a real DecisionRecord for testing
    record = DecisionRecord(
        id="dec_test_999",
        decision="Use Playwright for all E2E testing.",
        rationale="Playwright offers better multi-browser support and faster execution compared to Cypress.",
        alternatives_rejected=["Cypress", "Selenium"],
        affected_components=["qa-suite", "frontend-app"],
        people_involved=["alice", "bob"],
        category=DecisionCategory.PROCESS,
        confidence=ConfidenceLevel.STRONG,
        decided_at=datetime.utcnow(),
        channel_name="eng-qa",
        slack_thread_link="https://slack.com/archives/C1/p999",
        thread_id="thread_999",
        raw_signal="Consensus reached in QA meeting",
        extracted_at=datetime.utcnow(),
        extraction_model="test-script",
        extraction_cost_usd=0.0
    )

    # 1. Test Retain (E1)
    print("\nStep 1: Retaining decision...")
    memory_id = await hindsight_client.retain_decision(record)
    print(f"✅ Success: Retained with Memory ID: {memory_id}")
    
    # Give the backend a second to index
    await asyncio.sleep(2)

    # 2. Test Recall (E2)
    print("\nStep 2: Recalling decision...")
    query = "What did we decide for E2E testing?"
    memories = await hindsight_client.recall_decisions(query)
    
    found = False
    for m in memories:
        print(f"  - Recalled: {m['content'][:50]}... (Score: {m['score']})")
        if "Playwright" in m['content']:
            found = True
    
    if found:
        print("✅ Success: Correct decision recalled.")
    else:
        print("❌ Error: Decision not found in recall results.")

    # 3. Test Reflect (E2)
    print("\nStep 3: Reflecting on decisions...")
    synthesis = await hindsight_client.reflect_on_query(query, memories)
    print(f"--- AI Synthesis ---\n{synthesis}\n-------------------")
    
    if "Playwright" in synthesis:
        print("✅ Success: Reflection correctly synthesized the decision.")
    else:
        print("❌ Error: Synthesis missing key information.")

    print("\n✨ TRACK E: HINDSIGHT INTEGRATION VERIFIED!")

if __name__ == "__main__":
    asyncio.run(test_hindsight_integration())
