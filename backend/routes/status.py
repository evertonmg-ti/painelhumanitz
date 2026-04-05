from fastapi import APIRouter, Depends
import subprocess
import os
from datetime import datetime
from auth_core import get_user

router = APIRouter(prefix="/api/status", tags=["status"])

SERVICE_NAME = "tssgameserver"

PLAYERS_FILE = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer/F_ConnectedPlayers.txt"
CONFIG_FILE = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer/GameServerSettings.ini"


# ======================================================
# UTIL
# ======================================================
def run_cmd(cmd):
    return subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )


def get_players():
    players = []

    try:
        if not os.path.exists(PLAYERS_FILE):
            return players

        with open(PLAYERS_FILE, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue

                # Formato: nome|NETID|STEAMID
                parts = line.split("|")
                if len(parts) >= 3:
                    players.append({
                        "name": parts[0],
                        "netid": parts[1],
                        "steamid": parts[2]
                    })
    except Exception:
        pass

    return players


def get_max_players():
    try:
        if not os.path.exists(CONFIG_FILE):
            return None

        with open(CONFIG_FILE, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if line.startswith("MaxPlayers="):
                    return int(line.split("=", 1)[1])

    except Exception:
        return None

    return None


# ======================================================
# STATUS
# ======================================================
@router.get("")
def get_status(user=Depends(get_user)):
    try:
        # Estado do serviço
        state = run_cmd(["systemctl", "is-active", SERVICE_NAME]).stdout.strip()
        running = state == "active"

        players = get_players()
        max_players = get_max_players()

        uptime = None
        started_at = None

        if running:
            result = run_cmd([
                "systemctl",
                "show",
                SERVICE_NAME,
                "--property=ActiveEnterTimestamp"
            ])

            if "=" in result.stdout:
                ts = result.stdout.split("=", 1)[1].strip()

                # Exemplo:
                # Thu 2026-01-15 21:47:00 -03
                ts = ts.rsplit(" ", 1)[0]  # remove timezone "-03"

                start_time = datetime.strptime(
                    ts, "%a %Y-%m-%d %H:%M:%S"
                )

                now = datetime.now()
                delta = now - start_time

                days = delta.days
                hours = delta.seconds // 3600
                minutes = (delta.seconds % 3600) // 60

                uptime = f"{days}d {hours}h {minutes}m"
                started_at = start_time.strftime("%d/%m/%Y %H:%M:%S")

        return {
            "service": SERVICE_NAME,
            "state": state,
            "running": running,
            "uptime": uptime,
            "started_at": started_at,
            "players_online": len(players),
            "max_players": max_players,
            "players": players
        }

    except Exception as e:
        return {
            "service": SERVICE_NAME,
            "state": "error",
            "running": False,
            "uptime": None,
            "started_at": None,
            "players_online": 0,
            "max_players": None,
            "players": [],
            "error": str(e)
        }


# ======================================================
# ACTIONS
# ======================================================
@router.post("/start")
def start_service(user=Depends(get_user)):
    subprocess.run(["systemctl", "start", SERVICE_NAME])
    return {"status": "started"}


@router.post("/stop")
def stop_service(user=Depends(get_user)):
    subprocess.run(["systemctl", "stop", SERVICE_NAME])
    return {"status": "stopped"}


@router.post("/restart")
def restart_service(user=Depends(get_user)):
    subprocess.run(["systemctl", "restart", SERVICE_NAME])
    return {"status": "restarted"}

