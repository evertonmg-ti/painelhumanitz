from fastapi import APIRouter, Depends, HTTPException, Body
import os
import pwd
import grp

from auth_core import get_user  # ✅ CORRETO

router = APIRouter(prefix="/api/config-files", tags=["Config Files"])

CONFIG_DIR = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer"

ALLOWED_CONFIG_FILES = {
    "F_ConnectedPlayers.txt": "Lista jogadores conectados",
    "WelcomeMessage.txt": "Mensagem ao logar no servidor",
    "PlayerConnectedLog.txt": "Logs dos jogadores conectados",
    "PlayerIDMapped.txt": "Mapeamento de ID dos jogadores",
    "F_BannedPlayers.txt": "Jogadores banidos",
}

# ======================================================
# LISTAR
# ======================================================
@router.get("")
def list_config_files(user: str = Depends(get_user)):
    files = []

    for fname, desc in ALLOWED_CONFIG_FILES.items():
        path = os.path.join(CONFIG_DIR, fname)
        if os.path.exists(path):
            files.append({
                "file": fname,
                "label": desc
            })

    return files

# ======================================================
# LER
# ======================================================
@router.get("/{filename}")
def read_config_file(filename: str, user: str = Depends(get_user)):
    if filename not in ALLOWED_CONFIG_FILES:
        raise HTTPException(status_code=403, detail="Arquivo não permitido")

    path = os.path.join(CONFIG_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")

    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    return {
        "file": filename,
        "description": ALLOWED_CONFIG_FILES[filename],
        "content": content
    }

# ======================================================
# SALVAR
# ======================================================
@router.post("/{filename}")
def save_config_file(
    filename: str,
    payload: dict = Body(...),
    user: str = Depends(get_user)
):
    if filename not in ALLOWED_CONFIG_FILES:
        raise HTTPException(status_code=403, detail="Arquivo não permitido")

    path = os.path.join(CONFIG_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")

    content = payload.get("content")
    if content is None:
        raise HTTPException(status_code=400, detail="Conteúdo vazio")

    try:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)

        uid = pwd.getpwnam("humanitz").pw_uid
        gid = grp.getgrnam("humanitz").gr_gid
        os.chown(path, uid, gid)
        os.chmod(path, 0o664)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erro ao salvar arquivo: {str(e)}"
        )

    return {"status": "saved", "file": filename}

