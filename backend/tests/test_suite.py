import pytest
import asyncio
import json
from datetime import datetime
from backend.db.database import db
from backend.pipeline.classifier import classify_thread
from backend.pipeline.extractor import extract_decision
from backend.memory.hindsight_memory import hindsight_client
from backend.models.thread import SlackThread, SlackMessage
from backend.models.decision_record import DecisionRecord, DecisionCategory, ConfidenceLevel
from backend.slack.simulator import SlackSimulator

@pytest.mark.asyncio
async def test_database_persistence():
    """Verify C1 & C2: Database Initialization and CRUD."""
    await db.init_db()
    test_id = f"test_{int(datetime.utcnow().timestamp())}"
    await db.mark_thread_seen(test_id)
    assert await db.is_thread_seen(test_id) is True

@pytest.mark.asyncio
async def test_ai_classifier():
    """Verify D2: AI Classification logic."""
    text = "Decision: We will use PostgreSQL for the main database."
    result = await classify_thread(text)
    assert result["is_decision"] is True
    assert result["confidence"] > 0.5

@pytest.mark.asyncio
async def test_ai_extractor():
    """Verify D3: AI Extraction logic."""
    parent = SlackMessage(user="bob", text="We decided to use PostgreSQL for the main database because we need ACID compliance.", timestamp="1")
    reply = SlackMessage(user="alice", text="Agreed. MongoDB was rejected because we need better consistency for billing.", timestamp="2")
    thread = SlackThread(
        thread_id="test_ext_real", channel_id="C1", channel_name="eng",
        parent_message=parent, replies=[reply], started_at=datetime.utcnow(),
        last_activity_at=datetime.utcnow(), permalink="http://link"
    )
    classification = {"is_decision": True, "key_signal": "PostgreSQL mentioned"}
    record = await extract_decision(thread, classification)
    assert isinstance(record, DecisionRecord)
    assert "PostgreSQL" in record.decision
    assert "ACID" in record.rationale
    assert "MongoDB" in record.alternatives_rejected

@pytest.mark.asyncio
async def test_hindsight_retrieval():
    """Verify E1 & E2: Hindsight Memory lifecycle."""
    query = "What database are we using?"
    memories = await hindsight_client.recall_decisions(query)
    assert isinstance(memories, list)
    
    synthesis = await hindsight_client.reflect_on_query(query, memories)
    assert isinstance(synthesis, str)
    assert len(synthesis) > 10

@pytest.mark.asyncio
async def test_slack_simulator_loading():
    """Verify F1 & F2: Simulator data loading."""
    simulator = SlackSimulator("demo/synthetic_threads.json")
    assert len(simulator.threads) == 20
    thread = await simulator.get_next_thread()
    assert thread.thread_id is not None
