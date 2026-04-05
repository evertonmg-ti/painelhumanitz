from fastapi import APIRouter, Depends
import psutil
from auth_core import get_user

router = APIRouter(prefix="/api/metrics", tags=["metrics"])


@router.get("")
def get_metrics(user=Depends(get_user)):
    # CPU
    cpu_percent = psutil.cpu_percent(interval=0.5)

    # RAM
    mem = psutil.virtual_memory()

    # DISK (root)
    disk = psutil.disk_usage("/")

    # NETWORK
    net = psutil.net_io_counters()

    return {
        "cpu": round(cpu_percent, 1),

        "ram": {
            "percent": round(mem.percent, 1),
            "used_mb": round(mem.used / 1024 / 1024, 1),
            "total_mb": round(mem.total / 1024 / 1024, 1),
        },

        "disk": {
            "percent": round(disk.percent, 1),
            "used_gb": round(disk.used / 1024 / 1024 / 1024, 1),
            "total_gb": round(disk.total / 1024 / 1024 / 1024, 1),
        },

        "network": {
            "rx_mb": round(net.bytes_recv / 1024 / 1024, 1),
            "tx_mb": round(net.bytes_sent / 1024 / 1024, 1),
        }
    }

