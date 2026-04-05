from fastapi import FastAPI
from routes.auth import router as auth_router
from routes.config_files import router as config_files_router
from routes.console import router as console_router
from routes.schedules import router as schedules_router
from routes.status import router as status_router
from routes.metrics import router as metrics_router
from routes.backup import router as backup_router
from routes.game_settings import router as game_settings
from routes.logs import router as logs_router
from routes.players import router as players_router

app = FastAPI(title="Humanitz Panel API")

app.include_router(auth_router)
app.include_router(config_files_router)
app.include_router(console_router)
app.include_router(schedules_router)
app.include_router(status_router)
app.include_router(metrics_router)
app.include_router(backup_router)
app.include_router(game_settings)
app.include_router(logs_router)
app.include_router(players_router)

@app.get("/api/health")
def health():
    return {"status": "ok"}

