from models.schemas import CoachRecommendation, Drill, DrillSet
from services.llm_service import call_llm, MOCK_MODE

SYSTEM_PROMPT = """You are a speed reading exercise generator. Create personalized drills
based on the recommended techniques and identified weaknesses.
Each drill must have name, description, difficulty, duration, step-by-step instructions, goal."""


def _mock_drills(coaching: CoachRecommendation) -> DrillSet:
    return DrillSet(
        drills=[
            Drill(
                name="Peripheral Expansion Drill",
                description="Train your peripheral vision to recognize words at increasing distances from center",
                difficulty="Easy",
                duration_minutes=5,
                instructions=[
                    "Focus on the center of your screen",
                    "Short words will appear to the left and right of center",
                    "Try to identify them WITHOUT moving your eyes",
                    "Start close to center, gradually increase distance",
                    "Do 10 reps per side, then increase distance",
                ],
                goal="Expand your visual span to capture more words per fixation",
                tags=["peripheral", "vision", "fixation"],
            ),
            Drill(
                name="RSVP Speed Step-up",
                description="RSVP reading at progressively higher speeds with comprehension checks",
                difficulty="Medium",
                duration_minutes=7,
                instructions=[
                    "Start at your current comfortable RSVP speed",
                    "Read 3 passages at this speed, answer comprehension questions",
                    "If comprehension >80%, increase speed by 50 wpm",
                    "Repeat until comprehension drops below 70%",
                    "Note your threshold speed and practice at -50 wpm from threshold",
                ],
                goal="Increase your maximum readable speed while maintaining comprehension",
                tags=["rsvp", "speed", "comprehension"],
            ),
            Drill(
                name="Chunking Pacer",
                description="Practice reading grouped words using a pacer to train eye movement efficiency",
                difficulty="Easy",
                duration_minutes=5,
                instructions=[
                    "Take any text and mark vertical lines every 3-4 words",
                    "Move your finger/pacer down the center of the text",
                    "Force your eyes to take in each chunk in one fixation",
                    "Don't regress — keep moving forward",
                    "Time yourself and compare WPM over sessions",
                ],
                goal="Reduce fixations per line and eliminate regression",
                tags=["chunking", "fixation", "pacing"],
            ),
        ],
        focus=coaching.focus_area,
        session_summary="Session complete with 3 targeted drills. 17 minutes total.",
    )


async def generate_drills(coaching: CoachRecommendation) -> DrillSet:
    if MOCK_MODE:
        return _mock_drills(coaching)

    user_prompt = f"""Generate 3 drills based on:
Focus: {coaching.focus_area}
Recommended techniques: {[t.get('name', '') for t in coaching.techniques]}
Explanation: {coaching.explanation}

Create progressive drills (easy → medium → medium-hard) with detailed instructions."""

    raw = await call_llm(SYSTEM_PROMPT, user_prompt)
    return DrillSet(drills=[], focus=coaching.focus_area, session_summary=raw)
