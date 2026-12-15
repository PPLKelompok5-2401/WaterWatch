"""
MICROSERVICE 1: user_service.py (Port 5001) — SKELETON TAHAP 1
- [TODO - PR #2 Naila]: Endpoint Auth JWT (/api/login, /api/register, /api/me, /api/logout) & CRUD Users (/api/users)
- [TODO - PR #4 Anggota 2]: Endpoint CRUD Master Kategori (/api/categories)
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
    title="WaterWatch User & Category Service (Microservice 1 - Port 5001)",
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


# [TODO - PR #2 Naila]: Tambahkan endpoint Auth JWT & CRUD /api/users di sini.
# [TODO - PR #4 Anggota 2]: Tambahkan endpoint CRUD /api/categories di sini.


@app.get("/")
def health():
    return {"service": "user_service", "port": int(os.getenv("USER_SERVICE_PORT", 5001)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("USER_SERVICE_PORT", 5001))
    uvicorn.run("user_service:app", host="0.0.0.0", port=port, reload=False)
