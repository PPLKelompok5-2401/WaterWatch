"""
Launcher Otomatis WaterWatch Backend v2
Menjalankan API Gateway (Port 5000) + 4 Microservices Python (Port 5001 - 5004):
    python run_all.py
"""
import os
import subprocess
import sys
import time
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

ROOT_DIR = Path(__file__).resolve().parent

SERVICES = [
    ("user_service.py   (Dev 1 - Auth & Kategori)", "user_service:app", int(os.getenv("USER_SERVICE_PORT", 5001))),
    ("report_service.py (Dev 2 - Laporan & Saya)", "report_service:app", int(os.getenv("REPORT_SERVICE_PORT", 5002))),
    ("public_service.py (Dev 3 - Publik & Stats)", "public_service:app", int(os.getenv("PUBLIC_SERVICE_PORT", 5003))),
    ("admin_service.py  (Dev 4 - Admin & Tiket)", "admin_service:app", int(os.getenv("ADMIN_SERVICE_PORT", 5004))),
    ("gateway.py        (API Gateway Utama)", "gateway:app", int(os.getenv("PORT", 5000))),
]


def main():
    processes = []
    print("=" * 74)
    print("WaterWatch Backend Microservices v2 (Python FastAPI + JWT + TiDB Cloud)")
    print("=" * 74)
    try:
        for label, target, port in SERVICES:
            print(f"[START] {label} -> http://127.0.0.1:{port}/docs")
            proc = subprocess.Popen(
                [sys.executable, "-m", "uvicorn", target, "--host", "0.0.0.0", "--port", str(port)],
                cwd=str(ROOT_DIR),
            )
            processes.append(proc)
            time.sleep(0.4)

        print("\nSemua 4 Microservices + API Gateway (Port 5000) aktif. Tekan Ctrl+C untuk berhenti.")
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nMenghentikan seluruh microservices WaterWatch...")
        for proc in processes:
            proc.terminate()


if __name__ == "__main__":
    main()
