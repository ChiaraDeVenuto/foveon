from fastapi import APIRouter
from models.schemas import SpeedResult, PeripheralResult, RSVPResult
from services import memory_store

router = APIRouter(prefix="/api/train", tags=["train"])


@router.post("/speed")
async def submit_speed(result: SpeedResult):
    memory_store.save_speed(result.session_id, result)
    session = memory_store.get_session(result.session_id)
    return {"session_id": result.session_id, "avg_wpm": session.avg_wpm if session else result.wpm}


@router.post("/peripheral")
async def submit_peripheral(result: PeripheralResult):
    memory_store.save_peripheral(result.session_id, result)
    return {"session_id": result.session_id, "correct": result.correct}


@router.post("/rsvp")
async def submit_rsvp(result: RSVPResult):
    memory_store.save_rsvp(result.session_id, result)
    session = memory_store.get_session(result.session_id)
    return {"session_id": result.session_id, "avg_speed": session.avg_wpm if session else result.speed_wpm}


@router.get("/session/{session_id}")
async def get_session(session_id: str):
    session = memory_store.get_session(session_id)
    if not session:
        return {"error": "Session not found"}
    return session


@router.delete("/session/{session_id}")
async def clear_session(session_id: str):
    memory_store.clear_session(session_id)
    return {"ok": True}
