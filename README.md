# Foveon — Speed Reading Trainer

Train your peripheral vision and read faster with AI-powered coaching. 3 training modes + 3 AI agents.

**Track:** Creative Apps (GitHub Copilot + Foundry IQ)

## Architecture

![Foveon Architecture](architecture.svg)

## Quick Start

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --port 8000
```

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Features

- **Speed Test** — WPM + comprehension baseline
- **Peripheral Vision** — Expand visual span (100-500px)
- **RSVP** — 9 speed levels up to 4000 WPM
- **3 AI Agents** — Pattern Analyzer, Coach (Foundry IQ), Drill Generator
- **Interactive Drills** — Progressive levels with timer + scoring
- **Dashboard** — Track all metrics

## Foundry IQ

6 speed reading techniques with scientific citations. Coach retrieves relevant techniques based on weak areas.


---

*This document was developed with the assistance of generative AI tools for research, structuring, and content generation. Final content has been reviewed and validated by the author. Full compliance with: Reg. (EU) 2024/1689 (AI Act) Art. 50 · Italian Law 132/2025 Art. 13 · EU Code of Practice on AI Transparency (2026) · U.S. AI Labeling Act (S. 4915) · U.S. H.R.8479 · U.S. Executive Order on AI (Dec 2025) · California TFAIA & AB 2013 (eff. Jan 2026).*
