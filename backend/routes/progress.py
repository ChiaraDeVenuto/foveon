from fastapi import APIRouter
from services import memory_store

router = APIRouter(prefix="/api", tags=["progress"])


@router.get("/progress")
async def get_progress():
    sessions = memory_store.get_all_sessions()
    if not sessions:
        return {
            "total_sessions": 0,
            "avg_wpm": 0,
            "avg_comprehension": 0,
            "avg_peripheral_accuracy": 0,
            "wpm_history": [],
            "comprehension_history": [],
            "peripheral_history": [],
        }

    wpm_history = [s.avg_wpm for s in sessions]
    comp_history = [s.avg_comprehension for s in sessions]

    periph_accuracies = []
    for s in sessions:
        correct = sum(1 for r in s.peripheral_results if r.correct)
        total = len(s.peripheral_results)
        periph_accuracies.append(correct / total if total > 0 else 0)

    all_wpm = [r.wpm for s in sessions for r in s.speed_results] + \
              [r.speed_wpm for s in sessions for r in s.rsvp_results]
    all_comp = [r.comprehension_score for s in sessions for r in s.speed_results] + \
               [r.comprehension_score for s in sessions for r in s.rsvp_results]

    avg_periph = sum(periph_accuracies) / len(periph_accuracies) if periph_accuracies else 0

    return {
        "total_sessions": len(sessions),
        "avg_wpm": round(sum(all_wpm) / len(all_wpm), 1) if all_wpm else 0,
        "avg_comprehension": round(sum(all_comp) / len(all_comp), 2) if all_comp else 0,
        "avg_peripheral_accuracy": round(avg_periph, 2),
        "wpm_history": [round(w, 1) for w in wpm_history],
        "comprehension_history": [round(c, 2) for c in comp_history],
        "peripheral_history": [round(p, 2) for p in periph_accuracies],
    }


@router.get("/drills")
async def get_drills():
    return memory_store.get_all_drills()
