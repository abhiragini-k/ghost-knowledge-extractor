import asyncio
import logging
from datetime import datetime
from typing import Dict, Any
from backend.models.thread import SlackThread
from backend.pipeline.classifier import classify_thread
from backend.pipeline.extractor import extract_decision
from backend.memory.hindsight_memory import hindsight_client
from backend.db.database import db
from backend.slack.simulator import SlackSimulator
from backend.config import USE_SIMULATOR

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def process_thread(thread: SlackThread) -> Dict[str, Any]:
    logger.info(f"Processing thread: {thread.thread_id}")
    
    # Stage 1: Check if already seen
    if await db.is_thread_seen(thread.thread_id):
        logger.info(f"Thread {thread.thread_id} already seen, skipping.")
        return {"status": "already_seen"}

    # Stage 2: Classify
    classification = await classify_thread(thread.full_text)
    
    # Log audit for classification
    await db.save_audit({
        "timestamp": datetime.utcnow(),
        "route": "classify_thread",
        "thread_id": thread.thread_id,
        "primary_model": "llama-3.1-8b-instant",
        "cost_usd": classification.get("cost_usd", 0),
        "latency_ms": classification.get("latency_ms", 0),
        "was_escalated": False,
        "final_model": classification.get("model_used"),
        "is_decision": classification.get("is_decision", False)
    })
    
    if not classification.get("is_decision") or classification.get("confidence", 0) < 0.65:
        logger.info(f"Thread {thread.thread_id} is not a decision (Confidence: {classification.get('confidence')})")
        await db.mark_thread(thread.thread_id, "non_decision", thread.channel_name)
        await db.mark_thread_seen(thread.thread_id)
        return {"status": "non_decision", "classification": classification}

    # Stage 3: Extract
    try:
        start_ext = asyncio.get_event_loop().time()
        record = await extract_decision(thread, classification)
        latency_ext = (asyncio.get_event_loop().time() - start_ext) * 1000
        
        logger.info(f"Extracted decision: {record.decision[:50]}...")
        
        # Log audit for extraction
        await db.save_audit({
            "timestamp": datetime.utcnow(),
            "route": "extract_decision",
            "thread_id": thread.thread_id,
            "primary_model": "llama-3.3-70b-versatile",
            "cost_usd": record.extraction_cost_usd,
            "latency_ms": latency_ext,
            "was_escalated": True,
            "final_model": "llama-3.3-70b-versatile",
            "is_decision": True
        })
    except Exception as e:
        logger.error(f"Extraction failed for thread {thread.thread_id}: {str(e)}")
        await db.mark_thread(thread.thread_id, "extraction_failed", thread.channel_name)
        return {"status": "extraction_failed", "error": str(e)}

    # Stage 4: Store in Hindsight
    try:
        memory_id = await hindsight_client.retain_decision(record)
        record.hindsight_memory_id = memory_id
        logger.info(f"Stored in Hindsight with memory_id: {memory_id}")
    except Exception as e:
        logger.warning(f"Hindsight storage failed for thread {thread.thread_id}: {str(e)}")
        # We continue even if Hindsight fails, as we have the local DB

    # Stage 5: Save to Local DB
    await db.save_decision(record)
    await db.mark_thread(thread.thread_id, "processed", thread.channel_name)
    await db.mark_thread_seen(thread.thread_id)
    
    return {
        "status": "processed",
        "decision": record.decision,
        "memory_id": record.hindsight_memory_id,
        "classification": classification
    }

async def monitor_threads():
    if USE_SIMULATOR:
        logger.info("Starting Slack Simulator...")
        simulator = SlackSimulator("demo/synthetic_threads.json")
        await simulator.run_continuous(process_thread, interval_sec=2)
    else:
        logger.info("Real Slack monitoring not implemented in this demo.")
        # This is where you'd poll Slack API or wait for webhooks
        while True:
            await asyncio.sleep(60)

if __name__ == "__main__":
    # Test run
    async def test():
        await db.init_db()
        await monitor_threads()
    
    asyncio.run(test())
