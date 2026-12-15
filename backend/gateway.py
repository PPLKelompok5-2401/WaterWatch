"""
API GATEWAY: gateway.py (Port 5000)
Satu pintu masuk untuk Frontend Vercel & Cloudflare Tunnel (`BASE_URL`),
menangani CORS dinamis (`ALLOWED_ORIGINS`), meneruskan header `Authorization` JWT,
serta melayani static `/uploads`.
"""
import os
from pathlib import Path
from dotenv import load_dotenv
import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

from db import get_allowed_origins

load_dotenv()

USER_SERVICE_URL = f"http://127.0.0.1:{os.getenv('USER_SERVICE_PORT', '5001')}"
REPORT_SERVICE_URL = f"http://127.0.0.1:{os.getenv('REPORT_SERVICE_PORT', '5002')}"
PUBLIC_SERVICE_URL = f"http://127.0.0.1:{os.getenv('PUBLIC_SERVICE_PORT', '5003')}"
ADMIN_SERVICE_URL = f"http://127.0.0.1:{os.getenv('ADMIN_SERVICE_PORT', '5004')}"

UPLOADS_DIR = Path(__file__).resolve().parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

app = FastAPI(
    title="WaterWatch API Gateway (Port 5000)",
    description="API Gateway Python untuk 4 Microservices WaterWatch.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


def resolve_target_service(path: str) -> str:
    if path.startswith("/api/reports/") and path.endswith("/timeline"):
        return ADMIN_SERVICE_URL

    if (
        path.startswith("/api/login")
        or path.startswith("/api/register")
        or path.startswith("/api/logout")
        or path.startswith("/api/me")
        or path.startswith("/api/profile")
        or path.startswith("/api/users")
        or path.startswith("/api/categories")
    ):
        return USER_SERVICE_URL

    if path.startswith("/api/reports"):
        return REPORT_SERVICE_URL

    if path.startswith("/api/public") or path.startswith("/api/articles"):
        return PUBLIC_SERVICE_URL

    if path.startswith("/api/admin") or path.startswith("/api/tickets"):
        return ADMIN_SERVICE_URL

    return ""


@app.get("/")
def gateway_health():
    return {
        "gateway": "WaterWatch API Gateway",
        "version": "2.0.0",
        "port": int(os.getenv("PORT", 5000)),
        "base_url": os.getenv("BASE_URL", "http://localhost:5000"),
        "microservices": {
            "user_service": USER_SERVICE_URL,
            "report_service": REPORT_SERVICE_URL,
            "public_service": PUBLIC_SERVICE_URL,
            "admin_service": ADMIN_SERVICE_URL,
        },
    }


@app.api_route("/api/{full_path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def proxy_api(full_path: str, request: Request):
    path = f"/api/{full_path}"
    target_base = resolve_target_service(path)
    if not target_base:
        return Response(
            content=f'{{"error": "Endpoint tidak ditemukan: {request.method} {path}"}}',
            status_code=404,
            media_type="application/json",
        )

    target_url = f"{target_base}{path}"
    if request.url.query:
        target_url = f"{target_url}?{request.url.query}"

    body = await request.body()
    forward_headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() not in {"host", "content-length"}
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            upstream = await client.request(
                method=request.method,
                url=target_url,
                content=body,
                headers=forward_headers,
            )
    except httpx.RequestError as exc:
        return Response(
            content=f'{{"error": "Microservice tujuan tidak tersedia: {exc}"}}',
            status_code=502,
            media_type="application/json",
        )

    excluded = {"content-encoding", "transfer-encoding", "connection", "content-length"}
    resp_headers = {k: v for k, v in upstream.headers.items() if k.lower() not in excluded}
    resp_headers["ngrok-skip-browser-warning"] = "true"
    origin = request.headers.get("origin")
    if origin:
        resp_headers["Access-Control-Allow-Origin"] = origin
        resp_headers["Access-Control-Allow-Credentials"] = "true"

    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        headers=resp_headers,
    )


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    uvicorn.run("gateway:app", host="0.0.0.0", port=port, reload=False)
