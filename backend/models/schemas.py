from pydantic import BaseModel


class SpeedResult(BaseModel):
    session_id: str
    text_id: str
    word_count: int
    reading_time_s: float
    wpm: float
    comprehension_score: float
    regressions: int = 0


class PeripheralResult(BaseModel):
    session_id: str
    distance_px: int
    side: str
    correct: bool
    response_time_ms: int


class RSVPResult(BaseModel):
    session_id: str
    words_count: int
    speed_wpm: int
    comprehension_score: float


class TrainingSession(BaseModel):
    session_id: str
    speed_results: list[SpeedResult] = []
    peripheral_results: list[PeripheralResult] = []
    rsvp_results: list[RSVPResult] = []
    avg_wpm: float = 0
    avg_comprehension: float = 0
    total_exercises: int = 0


class AnalysisRequest(BaseModel):
    session: TrainingSession


class PatternAnalysis(BaseModel):
    reading_speed_wpm: float
    comprehension_pct: float
    peripheral_accuracy: str
    weak_area: str
    pattern_description: str
    raw_analysis: str


class CoachRecommendation(BaseModel):
    techniques: list[dict]
    focus_area: str
    explanation: str
    raw_coaching: str


class Drill(BaseModel):
    name: str
    description: str
    difficulty: str
    duration_minutes: int
    instructions: list[str]
    goal: str
    tags: list[str] = []


class DrillSet(BaseModel):
    drills: list[Drill]
    focus: str
    session_summary: str


class AnalysisResponse(BaseModel):
    session_id: str
    patterns: PatternAnalysis
    recommendations: CoachRecommendation
    drills: DrillSet
