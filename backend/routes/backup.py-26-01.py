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
# GLOBAL STATE
# =========================
backup_state = {
    "running": False,
    "progress": 0,
    "error": None,
    "file": None
}

# =========================
# UTILS
# =========================
def get_dir_size(path):
    total = 0
    for root, _, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
            except OSError:
                pass
    return total

# =========================
# BACKUP WORKER
# =========================
def backup_worker(filename: str):
    global backup_state

    target = os.path.join(BACKUP_DIR, filename)
    total_size = get_dir_size(SOURCE_DIR)

    try:
        proc = subprocess.Popen(
            ["tar", "-czf", target, "-C", SOURCE_DIR, "."],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )

        while proc.poll() is None:
            if os.path.exists(target):
                current = os.path.getsize(target)
                backup_state["progress"] = min(
                    int((current / total_size) * 100), 99
                )

        proc.wait()
        backup_state["progress"] = 100
        backup_state["file"] = filename

    except Exception as e:
        backup_state["error"] = str(e)

    finally:
        backup_state["running"] = False

# =========================
# CREATE BACKUP
# =========================
@router.post("")
def create_backup(user: str = Depends(get_user)):
    if backup_state["running"]:
        raise HTTPException(409, "Backup já em andamento")

    filename = f"backup_{datetime.now().strftime('%Y-%m-%d_%H-%M')}.tar.gz"

    backup_state.update({
        "running": True,
        "progress": 0,
        "error": None,
        "file": None
    })

    thread = threading.Thread(
        target=backup_worker,
        args=(filename,),
        daemon=True
    )
    thread.start()

    return {"status": "started"}

# =========================
# STATUS (POLLING)
# =========================
@router.get("/status")
def get_backup_status(user: str = Depends(get_user)):
    return backup_state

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
# RESTORE (BLOCKED IF RUNNING)
# =========================
@router.post("/restore/{filename}")
def restore_backup(filename: str, user: str = Depends(get_user)):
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
# DELETE BACKUP
# =========================
@router.delete("/{filename}")
def delete_backup(filename: str, user: str = Depends(get_user)):
    path = os.path.join(BACKUP_DIR, filename)

    if not os.path.exists(path):
        raise HTTPException(404, "Backup não encontrado")

    try:
        os.remove(path)
        return {"status": "deleted"}
    except Exception as e:
        raise HTTPException(500, str(e))

