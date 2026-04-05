from fastapi import APIRouter, Depends, HTTPException
from auth_core import get_user
import os
import re
import json
from datetime import datetime

router = APIRouter(prefix="/api/players", tags=["Players"])

PLAYER_LOG = "/humanitz/LinuxGSM-master/serverfiles/TSSGame/PlayerConnectedLog.txt"
CONNECTED_PLAYERS = "/humanitz/LinuxGSM-master/serverfiles/TSSGame/F_ConnectedPlayers.txt"
CLANS_FILE = "/humanitz/LinuxGSM-master/serverfiles/TSSGame/player_clans.json"


def parse_player_log():
    players = {}

    if not os.path.exists(PLAYER_LOG):
        return players

    with open(PLAYER_LOG, "r", encoding="utf-8", errors="ignore") as f:
        for line in f:
            m = re.search(
                r"Player (Connected|Disconnected) (.+?) NetID\((\d+)\) \((.+?)\)",
                line
            )
            if not m:
                continue

            event, name, netid, date_str = m.groups()

            try:
                last_seen = datetime.strptime(date_str, "%m/%d/%Y %H:%M")
            except ValueError:
                continue

            players[netid] = {
                "netid": netid,
                "name": name,
                "last_seen": last_seen.isoformat()
            }

    return players


def get_online_netids():
    online = set()

    if not os.path.exists(CONNECTED_PLAYERS):
        return online

    with open(CONNECTED_PLAYERS, "r", encoding="utf-8", errors="ignore") as f:
        for line in f:
            m = re.search(r"NetID\((\d+)\)", line)
            if m:
                online.add(m.group(1))

    return online


def load_clans():
    if not os.path.exists(CLANS_FILE):
        return {}
    try:
        with open(CLANS_FILE, "r") as f:
            return json.load(f)
    except Exception:
        return {}


def save_clans(data):
    with open(CLANS_FILE, "w") as f:
        json.dump(data, f, indent=2)


@router.get("")
def list_players(user: str = Depends(get_user)):
    players = parse_player_log()
    online = get_online_netids()
    clans = load_clans()

    result = []

    for netid, data in players.items():
        clan_info = clans.get(netid, {})

        result.append({
            "netid": netid,
            "name": data["name"],
            "online": netid in online,
            "last_seen": data["last_seen"],
            "clan": clan_info.get("clan"),
            "comment": clan_info.get("comment")
        })

    return result


@router.post("/clan/{netid}")
def set_player_clan(netid: str, payload: dict, user: str = Depends(get_user)):
    clan = payload.get("clan")
    comment = payload.get("comment", "")

    if not clan:
        raise HTTPException(400, "Clan obrigatório")

    clans = load_clans()
    clans[netid] = {
        "clan": clan,
        "comment": comment
    }

    save_clans(clans)
    return {"status": "saved"}


@router.delete("/clan/{netid}")
def remove_player_clan(netid: str, user: str = Depends(get_user)):
    clans = load_clans()

    if netid in clans:
        del clans[netid]
        save_clans(clans)

    return {"status": "removed"}

