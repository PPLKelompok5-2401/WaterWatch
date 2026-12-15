"""
MICROSERVICE 3: public_service.py (Port 5003) — SKELETON TAHAP 1
- [TODO - PR #6 Brillyan]: Endpoint /api/public/reports, /api/public/stats, dan CRUD /api/articles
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
    title="WaterWatch Public Reports, Articles & Stats Service (Microservice 3 - Port 5003)",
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


# [TODO - PR #6 Brillyan]: Tambahkan endpoint /api/public/reports, /api/articles (CRUD), dan /api/public/stats di sini.


@app.get("/")
def health():
    return {"service": "public_service", "port": int(os.getenv("PUBLIC_SERVICE_PORT", 5003)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("PUBLIC_SERVICE_PORT", 5003))
    uvicorn.run("public_service:app", host="0.0.0.0", port=port, reload=False)
