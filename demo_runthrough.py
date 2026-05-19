import requests
import json
import time

API_URL = "http://localhost:9000/api/query"
HEADERS = {
    "Content-Type": "application/json",
    "X-API-Key": "test_api_key_for_demo"
}

QUERIES = [
    "What database are we using for analytics?",
    "Why did we choose GraphQL?",
    "Are we using UUIDs or integers for primary keys?",
    "Who was involved in the PostgreSQL decision?"
]

def run_demo():
    print(f"\n🚀 Starting Demo Run-through at {time.ctime()}...")
    for i, q in enumerate(QUERIES, 1):
        print(f"\nQuery {i}: {q}")
        payload = {"query": q, "top_k": 3}
        try:
            start = time.time()
            response = requests.post(API_URL, json=payload, headers=HEADERS)
            latency = (time.time() - start) * 1000
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Success ({latency:.0f}ms)")
                print(f"🤖 AI Synthesis: {data['synthesis'][:200]}...")
                print(f"📚 Sources Found: {len(data['sources'])}")
            else:
                print(f"❌ Error {response.status_code}: {response.text}")
        except Exception as e:
            print(f"💥 Request failed: {str(e)}")
    print("\n" + "="*40)

if __name__ == "__main__":
    # Run 3 times
    for i in range(3):
        print(f"\n--- RUN {i+1} ---")
        run_demo()
        if i < 2:
            print("Waiting 5 seconds for next run...")
            time.sleep(5)
