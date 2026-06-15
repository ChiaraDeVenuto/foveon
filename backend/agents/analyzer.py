from models.schemas import TrainingSession, PatternAnalysis
from services.llm_service import call_llm, MOCK_MODE

SYSTEM_PROMPT = """You are a speed reading performance analyst. Analyze reading session data and identify:
reading speed, comprehension level, peripheral vision accuracy, weak areas.
Provide clear, actionable analysis."""


def _mock_analysis(session: TrainingSession) -> PatternAnalysis:
    return PatternAnalysis(
        reading_speed_wpm=session.avg_wpm or 210,
        comprehension_pct=session.avg_comprehension or 72,
        peripheral_accuracy="improving",
        weak_area="comprehension drops at high speed",
        pattern_description="Reading speed is in the average range (200-250 wpm). Comprehension drops significantly above 300 wpm, suggesting subvocalization is the bottleneck. Peripheral vision accuracy improves with practice but needs more consistency on the left side.",
        raw_analysis="The reader shows typical subvocalization-limited reading. Comprehension drops from 85% at 200 wpm to 60% at 350 wpm. Fixation count per line is high (8-10 fixations), suggesting narrow visual span. Peripheral training shows faster improvement on the right side, which is common for left-to-right readers.",
    )


async def analyze(session: TrainingSession) -> PatternAnalysis:
    if MOCK_MODE:
        return _mock_analysis(session)

    summary = []
    for r in session.speed_results:
        summary.append(f"Speed test - {r.word_count} words, {r.wpm:.0f} wpm, comprehension {r.comprehension_score*100:.0f}%, regressions {r.regressions}")
    for r in session.peripheral_results:
        summary.append(f"Peripheral - {r.distance_px}px {r.side}, correct={r.correct}, response {r.response_time_ms}ms")
    for r in session.rsvp_results:
        summary.append(f"RSVP - {r.speed_wpm} wpm, comprehension {r.comprehension_score*100:.0f}%")

    user_prompt = f"""Analyze this reading training session:
Average WPM: {session.avg_wpm:.0f}
Average comprehension: {session.avg_comprehension*100:.0f}%
Total exercises: {session.total_exercises}

Details:
{chr(10).join(summary)}

Identify: speed level, comprehension pattern, weak area, recommendations."""

    raw = await call_llm(SYSTEM_PROMPT, user_prompt)

    return PatternAnalysis(
        reading_speed_wpm=session.avg_wpm,
        comprehension_pct=session.avg_comprehension,
        peripheral_accuracy="analyzing",
        weak_area="analyzing",
        pattern_description="analyzing",
        raw_analysis=raw,
    )
