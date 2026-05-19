import os
from dotenv import load_dotenv

load_dotenv()

HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY")
HINDSIGHT_PIPELINE_ID = os.getenv("HINDSIGHT_PIPELINE_ID")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GKE_API_KEY = os.getenv("GKE_API_KEY", "test_api_key_for_demo")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./gke.db")
USE_SIMULATOR = os.getenv("USE_SIMULATOR", "true").lower() == "true"
GLOBAL_BUDGET_LIMIT = float(os.getenv("GLOBAL_BUDGET_LIMIT", "5.0"))

if __name__ == "__main__":
    print(f"HINDSIGHT_API_KEY: {HINDSIGHT_API_KEY[:5] if HINDSIGHT_API_KEY else None}...")
    print(f"HINDSIGHT_PIPELINE_ID: {HINDSIGHT_PIPELINE_ID}")
    print(f"GROQ_API_KEY: {GROQ_API_KEY[:5] if GROQ_API_KEY else None}...")
    print(f"GKE_API_KEY: {GKE_API_KEY}")
    print(f"DATABASE_URL: {DATABASE_URL}")
    print(f"USE_SIMULATOR: {USE_SIMULATOR}")
