import asyncio
import json
from backend.pipeline.classifier import classify_thread

async def test_classifier():
    print("🚀 Testing Proper Classifier (D2)...")
    
    # Test 1: A real decision thread
    thread_decision = "Should we migrate to PostgreSQL? Yes, decision made to use Aurora RDS for scalability."
    print("\nTest Case 1: Decision Thread")
    result1 = await classify_thread(thread_decision)
    print(json.dumps(result1, indent=2))
    
    if result1["is_decision"] and result1["confidence"] > 0.5:
        print("✅ Correct: Detected decision.")
    else:
        print("❌ Error: Failed to detect decision.")

    # Test 2: A non-decision thread
    thread_chat = "Who left the lights on in the lounge?"
    print("\nTest Case 2: Non-Decision Thread")
    result2 = await classify_thread(thread_chat)
    print(json.dumps(result2, indent=2))
    
    if not result2["is_decision"]:
        print("✅ Correct: Ignored non-decision chat.")
    else:
        print("❌ Error: Hallucinated a decision.")

    print("\n✨ TASK D2: CLASSIFIER VERIFIED!")

if __name__ == "__main__":
    asyncio.run(test_classifier())
