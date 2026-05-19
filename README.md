# Ghost Knowledge Extractor (GKE) 👻

> **"Because Slack is where decisions go to die. GKE makes them live forever."**

Ghost Knowledge Extractor is an AI-powered agent designed to bridge the gap between ephemeral Slack conversations and institutional memory. It automatically identifies, extracts, and stores architectural and technical decisions from Slack threads into a persistent, queryable memory layer.

---

## 🚀 Overview

In fast-moving engineering teams, critical architectural decisions happen in Slack every day. Months later, the rationale behind those decisions is often lost in the "Slack graveyard." GKE monitors your communication channels, detects when a decision has been reached, and documents it automatically.

### ✨ Key Features
- **Intelligent Extraction:** Uses Pydantic AI and Groq (Llama 3 / Qwen) to precisely capture decisions, rationales, and alternatives.
- **Cost-Optimized Routing:** Powered by `cascadeflow`, the system intelligently routes tasks between smaller (8b) models for classification and larger (70b) models for extraction, saving up to 90% in LLM costs.
- **Agentic Memory:** Integrated with `Hindsight` for long-term retention, reflection, and intelligent recall of decision history.
- **Audit Dashboard:** Real-time visibility into model routing, costs, and processing latency.
- **Natural Language Querying:** Ask questions like *"Why did we choose PostgreSQL?"* and get synthesized answers with direct links to the original Slack threads.

---

## 🏗️ Architecture

```text
┌─────────────┐      ┌─────────────────┐      ┌──────────────────┐
│             │      │  CascadeFlow    │      │    Hindsight     │
│  Slack /    │─────▶│  Model Router   │─────▶│  Agentic Memory  │
│  Simulator  │      │ (Cost & Quality)│      │   (Persistence)  │
└─────────────┘      └─────────────────┘      └──────────────────┘
                            │                           │
                            ▼                           ▼
                     ┌───────────────────────────────────────────┐
                     │           FastAPI Backend API             │
                     └───────────────────────────────────────────┘
                            │                           ▲
                            ▼                           │
                     ┌───────────────────────────────────────────┐
                     │          React Audit Dashboard            │
                     │          & Query Interface                │
                     └───────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

- **Backend:** FastAPI, Python 3.11+, SQLite (aiosqlite)
- **AI Core:** Pydantic-AI, Groq, [CascadeFlow](https://github.com/lemony-ai/cascadeflow), [Hindsight](https://github.com/vectorize-io/hindsight)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts

---

## 🚦 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- [Groq API Key](https://console.groq.com/)
- [Hindsight API Key](https://ui.hindsight.vectorize.io/)

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/abhiragini-k/ghost-knowledge-extractor.git
cd ghost-knowledge-extractor

# Install Python dependencies
pip install -r requirements.txt

# Install Frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Configure Environment
```bash
cp .env.example .env
# Open .env and add your GROQ_API_KEY and HINDSIGHT_API_KEY
```

### 3. Run the Application
**Start Backend:**
```bash
# From the root directory
python backend/main.py
```

**Start Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Seed Demo Data (Optional)
To see the system with pre-populated data without connecting a live Slack instance:
```bash
python demo/seed_decisions.py
```

---

## 🤝 Contributing

We welcome contributions! 

1. **Fork** the repository.
2. **Create a feature branch** (`git checkout -b feature/cool-new-thing`).
3. **Commit your changes** (`git commit -m 'Add some cool new thing'`).
4. **Push to the branch** (`git push origin feature/cool-new-thing`).
5. **Open a Pull Request**.

Please ensure you add tests for any new features and run `pytest` before submitting.

---

