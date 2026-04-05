from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
import json
import os
import subprocess
import uuid
from datetime import datetime

# ==========================
# CONFIG
# ==========================

SCHEDULES_FILE = "schedules.json"
SERVICE_NAME = "tssgameserver"
RCON_CONFIG = {
    "host": "127.0.0.1",
    "port": 9062,
    "password": "Human5000#"
}

# ==========================
# SCHEDULER
# ==========================

scheduler = BackgroundScheduler(timezone="UTC")
scheduler.start()

# ==========================
# UTILS
# ==========================

def cron_to_trigger(cron: str) -> CronTrigger:
    """
    Converte string cron em CronTrigger
    """
    minute, hour, day, month, day_of_week = cron.split()
    return CronTrigger(
        minute=minute,
        hour=hour,
        day=day,
        month=month,
        day_of_week=day_of_week
    )


def load_schedules():
    if not os.path.exists(SCHEDULES_FILE):
        return []

    with open(SCHEDULES_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_schedules(schedules):
    with open(SCHEDULES_FILE, "w", encoding="utf-8") as f:
        json.dump(schedules, f, indent=2)


# ==========================
# JOBS
# ==========================

def restart_job():
    subprocess.run(["systemctl", "restart", SERVICE_NAME])


#def message_job(message: str):
#    # Ajuste aqui se você já tiver RCON implementado
#    # Exemplo placeholder:
#    subprocess.run([
#        "/humanitz/LinuxGSM-master/lgsm/functions/command_send.sh",
#        message
#    ])

def message_job(message: str):
    try:
        cmd = [
            "/usr/local/bin/mcrcon",           # caminho absoluto (OBRIGATÓRIO)
            "-H", RCON_CONFIG["host"],
            "-P", str(RCON_CONFIG["port"]),
            "-p", RCON_CONFIG["password"],
            f"admin {message}"           # ⬅ comando correto do Humanitz
        ]

        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=10
        )

        if result.stderr:
            print("RCON STDERR:", result.stderr)

    except Exception as e:
        print("Erro ao enviar mensagem RCON:", e)


# ==========================
# CREATE SCHEDULES
# ==========================

def create_restart_schedule(cron: str, user: str):
    job_id = str(uuid.uuid4())

    trigger = cron_to_trigger(cron)

    scheduler.add_job(
        restart_job,
        trigger,
        id=job_id,
        replace_existing=True
    )

    schedules = load_schedules()
    schedules.append({
        "id": job_id,
        "type": "restart",
        "cron": cron,
        "user": user,
        "created_at": datetime.utcnow().isoformat()
    })

    save_schedules(schedules)
    return job_id


def create_message_schedule(cron: str, message: str, user: str):
    job_id = str(uuid.uuid4())

    trigger = cron_to_trigger(cron)

    scheduler.add_job(
        message_job,
        trigger,
        args=[message],
        id=job_id,
        replace_existing=True
    )

    schedules = load_schedules()
    schedules.append({
        "id": job_id,
        "type": "message",
        "cron": cron,
        "message": message,
        "user": user,
        "created_at": datetime.utcnow().isoformat()
    })

    save_schedules(schedules)
    return job_id


# ==========================
# UPDATE / DELETE
# ==========================

def delete_schedule(job_id: str, user: str):
    schedules = load_schedules()

    schedules = [s for s in schedules if not (s["id"] == job_id and s["user"] == user)]

    try:
        scheduler.remove_job(job_id)
    except Exception:
        pass

    save_schedules(schedules)


def update_schedule(job_id: str, payload: dict, user: str):
    schedules = load_schedules()

    for s in schedules:
        if s["id"] == job_id and s["user"] == user:
            s["cron"] = payload["cron"]

            trigger = cron_to_trigger(payload["cron"])

            if s["type"] == "restart":
                scheduler.reschedule_job(job_id, trigger=trigger)

            elif s["type"] == "message":
                s["message"] = payload.get("message", s["message"])
                scheduler.modify_job(
                    job_id,
                    trigger=trigger,
                    args=[s["message"]]
                )

            save_schedules(schedules)
            return

    raise Exception("Schedule não encontrado")


# ==========================
# LOAD ON STARTUP
# ==========================

def load_jobs_on_startup():
    schedules = load_schedules()

    for s in schedules:
        try:
            trigger = cron_to_trigger(s["cron"])

            if s["type"] == "restart":
                scheduler.add_job(
                    restart_job,
                    trigger,
                    id=s["id"],
                    replace_existing=True
                )

            elif s["type"] == "message":
                scheduler.add_job(
                    message_job,
                    trigger,
                    args=[s["message"]],
                    id=s["id"],
                    replace_existing=True
                )

        except Exception as e:
            print(f"Erro ao carregar schedule {s['id']}: {e}")


# Executa no import
load_jobs_on_startup()

