"""
MICROSERVICE 4: admin_service.py (Port 5004) — SKELETON TAHAP 1
- [TODO - PR #5 Fadil]: Verifikasi Laporan (approve/reject/handling-status/timeline) & CRUD Tanggapan Admin (/responses)
- [TODO - PR #7 Anggota 7]: CRUD Tiket Bantuan (/api/tickets & /api/tickets/mine)
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from db import Base, engine, SessionLocal, get_allowed_origins
from seed import ensure_defaults


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_defaults(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="WaterWatch Admin Verification, Responses & Tickets Service (Microservice 4 - Port 5004)",
    version="3.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_tunnel_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["ngrok-skip-browser-warning"] = "true"
    return response


# [TODO - PR #5 Fadil]: Tambahkan endpoint verifikasi laporan & CRUD /api/admin/reports/{id}/responses di sini.
# [TODO - PR #7 Anggota 7]: Tambahkan endpoint CRUD /api/tickets & /api/tickets/mine di sini.


@app.get("/")
def health():
    return {"service": "admin_service", "port": int(os.getenv("ADMIN_SERVICE_PORT", 5004)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("ADMIN_SERVICE_PORT", 5004))
    uvicorn.run("admin_service:app", host="0.0.0.0", port=port, reload=False)
