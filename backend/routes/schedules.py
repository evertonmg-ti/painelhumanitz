from fastapi import APIRouter, Depends, HTTPException
from auth_core import get_user
from scheduler import (
    load_schedules,
    create_restart_schedule,
    create_message_schedule,
    delete_schedule,
    update_schedule
)

router = APIRouter(prefix="/api/schedules", tags=["Schedules"])

# =========================
# LIST
# =========================

@router.get("")
def list_schedules(user: str = Depends(get_user)):
    schedules = load_schedules()
    return [s for s in schedules if s["user"] == user]

# =========================
# CREATE RESTART
# =========================

@router.post("/restart")
def create_restart(data: dict, user: str = Depends(get_user)):
    cron = data.get("cron")

    if not cron:
        raise HTTPException(status_code=400, detail="Cron obrigatório")

    job_id = create_restart_schedule(cron, user)
    return {"status": "scheduled", "id": job_id}

# =========================
# CREATE MESSAGE
# =========================

@router.post("/message")
def create_message(data: dict, user: str = Depends(get_user)):
    cron = data.get("cron")
    message = data.get("message")

    if not cron or not message:
        raise HTTPException(
            status_code=400,
            detail="Cron e mensagem obrigatórios"
        )

    job_id = create_message_schedule(cron, message, user)
    return {"status": "scheduled", "id": job_id}

# =========================
# UPDATE
# =========================

@router.put("/{job_id}")
def edit_schedule(job_id: str, data: dict, user: str = Depends(get_user)):
    if "cron" not in data:
        raise HTTPException(400, "Cron obrigatório")

    update_schedule(job_id, data, user)
    return {"status": "updated"}

# =========================
# DELETE
# =========================

@router.delete("/{job_id}")
def remove(job_id: str, user: str = Depends(get_user)):
    delete_schedule(job_id, user)
    return {"status": "deleted"}

