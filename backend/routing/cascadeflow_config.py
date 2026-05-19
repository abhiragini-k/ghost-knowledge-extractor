import cascadeflow
from cascadeflow import SpeculativeCascade, ModelConfig
from backend.config import GROQ_API_KEY, GLOBAL_BUDGET_LIMIT

# Initialize cascadeflow with a global budget
cascadeflow.init(budget=GLOBAL_BUDGET_LIMIT)

# Define our Models properly in the registry
cheap_model = ModelConfig(
    name="llama-3.1-8b-instant",
    provider="groq",
    cost_per_1m_tokens=0.05
)

quality_model = ModelConfig(
    name="llama-3.3-70b-versatile",
    provider="groq",
    cost_per_1m_tokens=0.59
)

from cascadeflow.providers.groq import GroqProvider

# Initialize our Provider properly
groq_provider = GroqProvider(api_key=GROQ_API_KEY)

# Define a real Speculative Cascade for Extraction
# This will automatically handle the "cheap first, then quality" logic
extraction_cascade = SpeculativeCascade(
    drafter=cheap_model,
    verifier=quality_model,
    providers={"groq": groq_provider}
)

# Define a Speculative Cascade for Classification
# This ensures we don't miss decisions by using a fast drafter and a verifier for edge cases
classification_cascade = SpeculativeCascade(
    drafter=cheap_model,
    verifier=quality_model,
    providers={"groq": groq_provider}
)

class CascadeRouter:
    def __init__(self):
        self.classification_route = classification_cascade
        self.extraction_route = extraction_cascade

    async def run_classification(self, prompt: str):
        return await self.classification_route.execute(prompt, max_tokens=256)

    async def run_extraction(self, prompt: str):
        # This uses the real cascadeflow engine ('execute' method)
        return await self.extraction_route.execute(prompt, max_tokens=1000)

cascade = CascadeRouter()
