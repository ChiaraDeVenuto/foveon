# MemAce — AI Memory Coach

**Track:** 🎨 Creative Apps (GitHub Copilot + Foundry IQ)
**Hackathon:** Agents League @ AI Skills Fest 2026

## Concept

An AI coach for memory training. Take the Digit Span test used by Memory League champions, then 3 AI agents analyze your performance and create a personalized training plan.

## Agent Pipeline

```
Game (user input) → Pattern Analyzer → Coach Agent → Drill Generator → User
```

1. **Pattern Analyzer Agent** — Analyzes errors, patterns, speed, consistency
2. **Coach Agent** — Recommends mnemonic techniques with Foundry IQ grounding
3. **Drill Generator Agent** — Creates personalized exercises with instructions

## Microsoft IQ Integration

- **Foundry IQ**: used as knowledge layer for grounded retrieval of memory techniques (scientific backing, difficulty, use cases)
- **GitHub Copilot**: used during development (AI-assisted coding)

## Stack

- **Frontend:** React + Vite + TypeScript + Tailwind
- **Backend:** Python FastAPI
- **AI:** GitHub Models (free, rate-limited) + Mock Mode
- **Deploy:** Static frontend + Python server

## Run

```bash
# Backend
cd backend
.venv/bin/uvicorn main:app --port 8000

# Frontend
cd frontend
npm run dev
```

Uses mock mode by default — no API keys needed for demo.
