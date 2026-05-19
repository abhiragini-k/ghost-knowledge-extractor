import asyncio
import os
from dotenv import load_dotenv
from groq import AsyncGroq
from hindsight_client import Hindsight

load_dotenv()

async def test_groq():
    print("Testing Groq Connectivity...")
    api_key = os.getenv("GROQ_API_KEY")
    client = AsyncGroq(api_key=api_key)
    try:
        response = await client.chat.completions.create(
            messages=[{"role": "user", "content": "Hello, are you functional?"}],
            model="llama-3.1-8b-instant",
        )
        print(f"✅ Groq OK: {response.choices[0].message.content[:50]}...")
        return True
    except Exception as e:
        print(f"❌ Groq Failed: {str(e)}")
        return False

async def test_hindsight():
    print("\nTesting Hindsight Connectivity...")
    api_key = os.getenv("HINDSIGHT_API_KEY")
    bank_id = os.getenv("HINDSIGHT_PIPELINE_ID")
    client = Hindsight(base_url="https://api.hindsight.vectorize.io", api_key=api_key)
    try:
        # Test by listing bank status or similar
        loop = asyncio.get_event_loop()
        # recall usually works as a connectivity test
        response = await loop.run_in_executor(
            None,
            lambda: client.recall(bank_id=bank_id, query="test")
        )
        print(f"✅ Hindsight OK: Connection successful (Bank: {bank_id})")
        return True
    except Exception as e:
        print(f"❌ Hindsight Failed: {str(e)}")
        return False

async def main():
    groq_ok = await test_groq()
    hindsight_ok = await test_hindsight()
    
    if groq_ok and hindsight_ok:
        print("\n✨ TASK A2: ALL CONNECTIVITY TESTS PASSED!")
    else:
        print("\n⚠️ Some tests failed. Check your API keys and internet connection.")

if __name__ == "__main__":
    asyncio.run(main())
