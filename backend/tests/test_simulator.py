import asyncio
from backend.slack.simulator import SlackSimulator

async def test_simulator():
    print("🚀 Testing Slack Simulator (F2)...")
    simulator = SlackSimulator("demo/synthetic_threads.json")
    
    received_threads = []
    
    async def mock_callback(thread):
        print(f"  Emitted: {thread.thread_id} from #{thread.channel_name}")
        received_threads.append(thread)
    
    # Run for a few iterations with a short interval
    # We only test the first 3 threads to keep it quick
    print("Starting continuous run (testing first 3 threads)...")
    
    # Temporarily slice the threads for the test
    original_threads = simulator.threads
    simulator.threads = original_threads[:3]
    
    await simulator.run_continuous(mock_callback, interval_sec=1)
    
    if len(received_threads) == 3:
        print(f"\n✅ Emitted all 3 test threads successfully.")
        print(f"✅ Success: run_continuous is functional.")
    else:
        print(f"\n❌ Error: Expected 3 threads, but received {len(received_threads)}")

if __name__ == "__main__":
    asyncio.run(test_simulator())
