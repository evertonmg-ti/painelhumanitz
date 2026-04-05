from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import asyncio

router = APIRouter()

LOG_FILE = "/humanitz/LinuxGSM-master/serverfiles/HumanitZServer/Saved/Logs/HumanitZServer.log"

@router.websocket("/ws/console")
async def console_ws(ws: WebSocket):
    await ws.accept()

    process = await asyncio.create_subprocess_exec(
        "tail", "-n", "100", "-f", LOG_FILE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE
    )

    try:
        while True:
            line = await process.stdout.readline()
            if not line:
                await asyncio.sleep(0.1)
                continue

            await ws.send_text(line.decode(errors="ignore"))

    except WebSocketDisconnect:
        pass
    finally:
        process.terminate()

