from models.schemas import PatternAnalysis, CoachRecommendation
from services.llm_service import call_llm, MOCK_MODE
from services.foundry_iq import search_techniques

SYSTEM_PROMPT = """You are a speed reading coach. Based on the performance analysis,
recommend specific speed reading techniques for improvement.
Each technique is grounded in scientific research from Foundry IQ knowledge base."""


async def _build_techniques_from_iq(patterns: PatternAnalysis) -> tuple[list[dict], str]:
    weak = patterns.weak_area.lower()

    retrieval_queries = []
    if "subvocal" in weak:
        retrieval_queries = ["eliminating_subvocalization", "rsvp"]
    elif "comprehension" in weak:
        retrieval_queries = ["previewing", "chunking"]
    elif "peripheral" in weak or "fixation" in weak or "vision" in weak:
        retrieval_queries = ["peripheral_expansion", "fixation_reduction"]
    else:
        retrieval_queries = ["chunking", "rsvp", "peripheral_expansion"]

    techniques = []
    for query in retrieval_queries:
        results = await search_techniques(query, max_results=1)
        for t in results:
            techniques.append({
                "name": t["name"],
                "description": t["description"],
                "why_helps": f"Based on: {t['scientific_backing']}. Best for: {', '.join(t['when_to_use'])}. Estimated improvement: {t['estimated_improvement']}.",
                "difficulty": t["difficulty"].capitalize(),
                "time_to_see_improvement": "Immediate" if t["difficulty"] == "facile" else "1-2 weeks" if t["difficulty"] == "medio" else "2-4 weeks",
            })

    focus = f"Focus on: {', '.join(t['name'] for t in techniques)}"
    explanation = f"Foundry IQ analysis complete. Based on your profile: {patterns.pattern_description}. Recommended {len(techniques)} techniques from the speed reading knowledge base."
    return techniques, f"{focus}. {explanation}"


async def coach(patterns: PatternAnalysis) -> CoachRecommendation:
    if MOCK_MODE:
        techniques, explanation = await _build_techniques_from_iq(patterns)
        return CoachRecommendation(
            techniques=techniques,
            focus_area=techniques[0]["name"] if techniques else "speed improvement",
            explanation=explanation,
            raw_coaching="",
        )

    user_prompt = f"""Performance analysis:
- Reading speed: {patterns.reading_speed_wpm:.0f} wpm
- Comprehension: {patterns.comprehension_pct*100:.0f}%
- Peripheral accuracy: {patterns.peripheral_accuracy}
- Weak area: {patterns.weak_area}
- Pattern: {patterns.pattern_description}

Recommend 2-3 specific speed reading techniques explaining why each helps for this profile."""

    raw = await call_llm(SYSTEM_PROMPT, user_prompt)

    return CoachRecommendation(
        techniques=[],
        focus_area="analyzing",
        explanation=raw,
        raw_coaching=raw,
    )
