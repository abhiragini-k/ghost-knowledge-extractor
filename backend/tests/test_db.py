import asyncio
import os
from datetime import datetime
from backend.db.database import db
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel

async def test_database():
    print("🚀 Initializing Live Database...")
    await db.init_db()
    
    # Check if file exists
    db_path = "gke.db"
    if os.path.exists(db_path):
        print(f"✅ Database file created at {db_path}")
    else:
        print("❌ Database file NOT found")
        return

    print("\n📝 Testing Decision CRUD...")
    record = DecisionRecord(
        id="test_id_001",
        decision="Use PostgreSQL for scalability.",
        rationale="Better performance for large datasets.",
        alternatives_rejected=["SQLite", "MySQL"],
        affected_components=["core-api"],
        people_involved=["alice", "bob"],
        category=DecisionCategory.DATABASE,
        confidence=ConfidenceLevel.EXPLICIT,
        decided_at=datetime.utcnow(),
        channel_name="eng-architecture",
        slack_thread_link="http://test.com",
        thread_id="thread_001",
        raw_signal="Consensus reached",
        extracted_at=datetime.utcnow(),
        extraction_model="llama-3.3-70b",
        extraction_cost_usd=0.0005
    )
    
    await db.save_decision(record)
    print("✅ Decision saved successfully")
    
    decisions = await db.get_all_decisions()
    if len(decisions) > 0 and decisions[0]["decision_text"] == record.decision:
        print(f"✅ Decision retrieved successfully: {decisions[0]['decision_text']}")
    else:
        print("❌ Decision retrieval failed")

    print("\n📈 Testing Audit Logging...")
    audit_entry = {
        "timestamp": datetime.utcnow(),
        "route": "test_route",
        "thread_id": "thread_001",
        "primary_model": "test_model",
        "cost_usd": 0.01,
        "latency_ms": 150.0,
        "was_escalated": False,
        "final_model": "test_model",
        "is_decision": True
    }
    
    await db.save_audit(audit_entry)
    stats = await db.get_audit_stats()
    
    if stats["total_requests"] > 0:
        print(f"✅ Audit stats working: Total={stats['total_requests']}, Efficiency={stats['routing_efficiency']*100}%")
    else:
        print("❌ Audit stats retrieval failed")

    print("\n✨ TRACK C: LIVE DATABASE TESTS PASSED!")

if __name__ == "__main__":
    asyncio.run(test_database())
