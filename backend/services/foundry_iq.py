from services.llm_service import MOCK_MODE

SPEED_READING_KNOWLEDGE_DB = [
    {
        "id": "chunking",
        "name": "Chunking",
        "category": "visual",
        "difficulty": "facile",
        "description": "Read groups of 2-4 words at a time instead of one word at a time. Expand your visual span gradually.",
        "scientific_backing": "Rayner (1998) - Eye movements in reading and information processing",
        "when_to_use": ["all reading", "foundation technique"],
        "estimated_improvement": "+50-100 wpm",
    },
    {
        "id": "peripheral_expansion",
        "name": "Peripheral Expansion",
        "category": "visual",
        "difficulty": "medio",
        "description": "Train your peripheral vision to recognize words at increasing distances from your fixation point. Reduces the need for saccadic eye movements.",
        "scientific_backing": "Used by US Air Force pilot training programs. Improves situational awareness and reading speed.",
        "when_to_use": ["speed reading", "scanning", "proofreading"],
        "estimated_improvement": "+100-200 wpm",
    },
    {
        "id": "rsvp",
        "name": "RSVP (Rapid Serial Visual Presentation)",
        "category": "pace",
        "difficulty": "medio",
        "description": "Words flash one at a time at a fixed point. Eliminates saccadic eye movements entirely. Forces the brain to process faster.",
        "scientific_backing": "Spence (2000) - RSVP reading: rate and comprehension tradeoffs",
        "when_to_use": ["speed training", "browsing", "skimming"],
        "estimated_improvement": "+200-400 wpm",
    },
    {
        "id": "eliminating_subvocalization",
        "name": "Eliminating Subvocalization",
        "category": "cognitive",
        "difficulty": "avanzato",
        "description": "Stop the inner voice that 'says' each word as you read. Train your visual cortex to process words directly without phonological mediation.",
        "scientific_backing": "Carver (1990) - Reading Rate: A Review of Research and Theory",
        "when_to_use": ["advanced speed reading", "academic reading"],
        "estimated_improvement": "+200-300 wpm",
    },
    {
        "id": "previewing",
        "name": "Previewing / Meta-guiding",
        "category": "comprehension",
        "difficulty": "facile",
        "description": "Quickly scan headings, first sentences, and keywords before deep reading. Builds a mental framework for better comprehension at high speed.",
        "scientific_backing": "Just & Carpenter (1980) - A theory of reading",
        "when_to_use": ["textbooks", "articles", "reports"],
        "estimated_improvement": "+30-50% comprehension at speed",
    },
    {
        "id": "fixation_reduction",
        "name": "Fixation Reduction",
        "category": "visual",
        "difficulty": "medio",
        "description": "Train your eyes to make fewer fixations per line. Use a pacer (finger or pen) to force smoother, faster eye movements across the page.",
        "scientific_backing": "Rayner (2009) - Eye movements in reading: 30 years of research",
        "when_to_use": ["linear reading", "books", "documents"],
        "estimated_improvement": "+50-150 wpm",
    },
]


async def search_techniques(query: str, max_results: int = 3) -> list[dict]:
    if MOCK_MODE:
        query_lower = query.lower().replace("_", " ").replace("-", " ")
        results = []
        for t in SPEED_READING_KNOWLEDGE_DB:
            name = t["name"].lower()
            if (query_lower in name
                or name in query_lower
                or any(query_lower in kw for kw in t["when_to_use"])
                or any(kw in query_lower for kw in t["when_to_use"])):
                results.append(t)
        results = results[:max_results]
        if not results:
            results = SPEED_READING_KNOWLEDGE_DB[:max_results]
        return results
    return SPEED_READING_KNOWLEDGE_DB[:max_results]


async def get_all_techniques() -> list[dict]:
    return SPEED_READING_KNOWLEDGE_DB
