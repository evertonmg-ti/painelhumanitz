from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from auth_core import get_user
import os
import subprocess

router = APIRouter(prefix="/api/logs", tags=["Logs"])

LOG_DIR = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer/Saved/Logs/"

# =========================
# LIST LOG FILES
# =========================
@router.get("")
def list_logs(user: str = Depends(get_user)):
    if not os.path.exists(LOG_DIR):
        return []

    files = []

    for f in sorted(os.listdir(LOG_DIR), reverse=True):
        path = os.path.join(LOG_DIR, f)
        if os.path.isfile(path):
            files.append({
                "name": f,
                "size": os.path.getsize(path)
            })

    return files


# =========================
# DOWNLOAD LOG
# =========================
@router.get("/download/{filename}")
def download_log(filename: str, user: str = Depends(get_user)):
    path = os.path.join(LOG_DIR, filename)

    if not os.path.exists(path):
        raise HTTPException(404, "Log não encontrado")

    return FileResponse(
        path,
        filename=filename,
        media_type="text/plain"
    )


# =========================
# SEARCH INSIDE LOG
# =========================
@router.get("/search/{filename}")
def search_log(
    filename: str,
    q: str = Query(..., min_length=1),
    limit: int = Query(200, le=1000),
    user: str = Depends(get_user)
):
    path = os.path.join(LOG_DIR, filename)

    if not os.path.exists(path):
        raise HTTPException(404, "Log não encontrado")

    try:
        # grep + tail para performance
        cmd = f"grep -i '{q}' '{path}' | tail -n {limit}"
        result = subprocess.run(
            cmd,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        lines = result.stdout.splitlines()

        return {
            "file": filename,
            "query": q,
            "lines": lines
        }

    except Exception as e:
        raise HTTPException(500, str(e))

