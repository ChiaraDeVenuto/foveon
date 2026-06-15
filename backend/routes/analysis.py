from fastapi import APIRouter, HTTPException
from models.schemas import AnalysisRequest, AnalysisResponse, TrainingSession
from services import memory_store
from agents.analyzer import analyze
from agents.coach import coach
from agents.drill_gen import generate_drills

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


async def _run_pipeline(session: TrainingSession, session_id: str) -> AnalysisResponse:
    patterns = await analyze(session)
    recommendations = await coach(patterns)
    drills = await generate_drills(recommendations)

    resp = AnalysisResponse(
        session_id=session_id,
        patterns=patterns,
        recommendations=recommendations,
        drills=drills,
    )
    memory_store.save_analysis(session_id, resp)
    return resp


@router.post("/run")
async def run_analysis(req: AnalysisRequest) -> AnalysisResponse:
    return await _run_pipeline(req.session, req.session.session_id)


@router.post("/run-from-session/{session_id}")
async def run_analysis_from_session(session_id: str) -> AnalysisResponse:
    session = memory_store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return await _run_pipeline(session, session_id)


@router.get("/{session_id}")
async def get_analysis(session_id: str) -> AnalysisResponse:
    resp = memory_store.get_analysis(session_id)
    if not resp:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return resp
