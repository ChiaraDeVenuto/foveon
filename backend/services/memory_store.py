from typing import Optional
from models.schemas import TrainingSession, SpeedResult, PeripheralResult, RSVPResult, AnalysisResponse, DrillSet, Drill

_store: dict[str, TrainingSession] = {}
_analysis_store: dict[str, AnalysisResponse] = {}


def save_speed(session_id: str, result: SpeedResult):
    if session_id not in _store:
        _store[session_id] = TrainingSession(session_id=session_id)
    _store[session_id].speed_results.append(result)
    _recalc(session_id)


def save_peripheral(session_id: str, result: PeripheralResult):
    if session_id not in _store:
        _store[session_id] = TrainingSession(session_id=session_id)
    _store[session_id].peripheral_results.append(result)
    _recalc(session_id)


def save_rsvp(session_id: str, result: RSVPResult):
    if session_id not in _store:
        _store[session_id] = TrainingSession(session_id=session_id)
    _store[session_id].rsvp_results.append(result)
    _recalc(session_id)


def _recalc(session_id: str):
    s = _store.get(session_id)
    if not s:
        return
    all_wpm = [r.wpm for r in s.speed_results] + [r.speed_wpm for r in s.rsvp_results]
    all_comp = [r.comprehension_score for r in s.speed_results] + [r.comprehension_score for r in s.rsvp_results]
    s.avg_wpm = sum(all_wpm) / len(all_wpm) if all_wpm else 0
    s.avg_comprehension = sum(all_comp) / len(all_comp) if all_comp else 0
    s.total_exercises = len(s.speed_results) + len(s.peripheral_results) + len(s.rsvp_results)


def get_session(session_id: str) -> Optional[TrainingSession]:
    return _store.get(session_id)


def clear_session(session_id: str):
    _store.pop(session_id, None)


def save_analysis(session_id: str, analysis: AnalysisResponse):
    _analysis_store[session_id] = analysis


def get_analysis(session_id: str) -> Optional[AnalysisResponse]:
    return _analysis_store.get(session_id)


def get_all_sessions() -> list[TrainingSession]:
    return list(_store.values())


def get_all_drills() -> DrillSet:
    seen: set[str] = set()
    combined: list[Drill] = []
    for a in _analysis_store.values():
        for d in a.drills.drills:
            if d.name not in seen:
                seen.add(d.name)
                combined.append(d)
    return DrillSet(drills=combined, focus="all", session_summary=f"{len(combined)} drills available")
