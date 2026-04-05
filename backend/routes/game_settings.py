from fastapi import APIRouter, Depends, HTTPException
from auth_core import get_user
import os

router = APIRouter(prefix="/api/game-settings", tags=["Game Settings"])

GAME_SETTINGS_FILE = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer/GameServerSettings.ini"

@router.get("")
def read_settings(user: str = Depends(get_user)):
    if not os.path.exists(GAME_SETTINGS_PATH):
        raise HTTPException(404, "GameServerSettings.ini não encontrado")

    with open(GAME_SETTINGS_PATH, "r", encoding="utf-8") as f:
        return {"content": f.read()}


@router.post("")
def save_settings(data: dict, user: str = Depends(get_user)):
    content = data.get("content")
    if content is None:
        raise HTTPException(400, "Conteúdo inválido")

    with open(GAME_SETTINGS_PATH, "w", encoding="utf-8") as f:
        f.write(content)

    return {"status": "saved"}

