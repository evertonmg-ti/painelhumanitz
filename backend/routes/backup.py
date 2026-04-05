from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from auth_core import get_user
import os
import subprocess
import threading
from datetime import datetime

router = APIRouter(prefix="/api/backup", tags=["Backup"])

SOURCE_DIR = "/humanitz/LinuxGSM-master/serverfiles/TSSGame"
BACKUP_DIR = "/humanitz/LinuxGSM-master/backup"

os.makedirs(BACKUP_DIR, exist_ok=True)

# =========================
# GLOBAL STATE (THREAD SAFE)
# =========================
backup_state = {
    "running": False,
    "progress": 0,
    "error": None,
    "file": None
}

state_lock = threading.Lock()

# =========================
# BACKUP WORKER
# =========================
def backup_worker(filename: str):
    global backup_state
    target = os.path.join(BACKUP_DIR, filename)

    try:
        with state_lock:
            backup_state["progress"] = 30

        # compactação
        subprocess.run(
            ["tar", "-czf", target, "-C", SOURCE_DIR, "."],
            check=True
        )

        with state_lock:
            backup_state["progress"] = 90
            backup_state["file"] = filename

    except Exception as e:
        with state_lock:
            backup_state["error"] = str(e)

    finally:
        with state_lock:
            backup_state["progress"] = 100
            backup_state["running"] = False

# =========================
# CREATE BACKUP
# =========================
@router.post("")
def create_backup(user: str = Depends(get_user)):
    with state_lock:
        if backup_state["running"]:
            raise HTTPException(409, "Backup já em andamento")

        filename = f"backup_{datetime.now().strftime('%Y-%m-%d_%H-%M')}.tar.gz"

        backup_state.update({
            "running": True,
            "progress": 10,
            "error": None,
            "file": None
        })

    thread = threading.Thread(
        target=backup_worker,
        args=(filename,),
        daemon=True
    )
    thread.start()

    return {"status": "started", "file": filename}

# =========================
# STATUS
# =========================
@router.get("/status")
def get_backup_status(user: str = Depends(get_user)):
    with state_lock:
        return backup_state.copy()

# =========================
# LIST
# =========================
@router.get("")
def list_backups(user: str = Depends(get_user)):
    return sorted(os.listdir(BACKUP_DIR), reverse=True)

# =========================
# DOWNLOAD
# =========================
@router.get("/download/{filename}")
def download_backup(filename: str, user=Depends(get_user)):
    path = os.path.join(BACKUP_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(404, "Backup não encontrado")

    return FileResponse(path, filename=filename)

# =========================
# RESTORE
# =========================
@router.post("/restore/{filename}")
def restore_backup(filename: str, user: str = Depends(get_user)):
    with state_lock:
        if backup_state["running"]:
            raise HTTPException(409, "Backup em andamento")

    path = os.path.join(BACKUP_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(404, "Backup não encontrado")

    subprocess.run(
        ["tar", "-xzf", path, "-C", SOURCE_DIR],
        check=True
    )

    return {"status": "restored"}

# =========================
# DELETE
# =========================
@router.delete("/{filename}")
def delete_backup(filename: str, user: str = Depends(get_user)):
    path = os.path.join(BACKUP_DIR, filename)

    if not os.path.exists(path):
        raise HTTPException(404, "Backup não encontrado")

    os.remove(path)
    return {"status": "deleted"}

