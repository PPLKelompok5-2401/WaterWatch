"""
MICROSERVICE 3: public_service.py (Port 5003)
Penanggung Jawab: Developer 3 (Brillyan)
- Fitur 5: Eksplorasi & Filter Laporan Publik (/api/public/reports) + Kelola Artikel Edukasi CRUD (/api/articles)
- Fitur 6: Kalkulasi & Agregasi Statistik Laporan (/api/public/stats)
"""
import os
from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn

from db import Base, engine, SessionLocal, get_db, get_allowed_origins
from models import UserModel, ReportModel, ArticleModel
from schemas import ArticleCreateRequest, ArticleUpdateRequest, serialize_report
from auth_utils import require_admin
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
    title="WaterWatch Public & Statistics Service (Microservice 3 - Port 5003)",
    version="2.0.0",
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


# =========================================================================
# FITUR 5: LAPORAN PUBLIK (Hanya Disetujui) & KELOLA ARTIKEL EDUKASI CRUD
# =========================================================================
@app.get("/api/public/reports")
def get_approved_public_reports(
    category: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(ReportModel).filter(ReportModel.verification_status == "Disetujui")
    if category and category != "Semua Kategori":
        query = query.filter(ReportModel.category_name == category)
    if region and region != "Semua Wilayah":
        query = query.filter(ReportModel.region == region)
    if status and status != "Semua Status":
        query = query.filter(ReportModel.handling_status == status)

    reports = query.order_by(ReportModel.created_at.desc()).all()
    serialized = [serialize_report(r, include_reporter_name=False) for r in reports]
    if q:
        q_low = q.lower()
        serialized = [
            r for r in serialized
            if q_low in f"{r['title']} {r['location']} {r['description']} {r['category']}".lower()
        ]
    return serialized


@app.get("/api/public/reports/{report_id}")
def get_public_report_detail(report_id: str, db: Session = Depends(get_db)):
    report = (
        db.query(ReportModel)
        .filter(ReportModel.id == report_id, ReportModel.verification_status == "Disetujui")
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Laporan publik tidak ditemukan atau belum disetujui.")
    return serialize_report(report, include_reporter_name=False)


def serialize_article(a: ArticleModel) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "category": a.category,
        "content": a.content or "",
        "date": a.date_label,
        "status": a.status,
        "image": a.image,
    }


@app.get("/api/articles")
def list_articles(
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(ArticleModel)
    if status and status != "Semua":
        query = query.filter(ArticleModel.status == status)
    if category and category != "Semua Kategori":
        query = query.filter(ArticleModel.category == category)
    articles = query.order_by(ArticleModel.id.desc()).all()
    serialized = [serialize_article(a) for a in articles]
    if q:
        q_low = q.lower()
        serialized = [
            a for a in serialized
            if q_low in f"{a['title']} {a['category']} {a['content']}".lower()
        ]
    return serialized


@app.get("/api/articles/{article_id}")
def get_article_detail(article_id: int, db: Session = Depends(get_db)):
    art = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artikel tidak ditemukan.")
    return serialize_article(art)


@app.post("/api/articles", status_code=201)
def create_article(
    payload: ArticleCreateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    art = ArticleModel(
        title=payload.title.strip(),
        category=payload.category.strip(),
        content=(payload.content or "").strip(),
        date_label=payload.date,
        status=payload.status,
        image=payload.image,
    )
    db.add(art)
    db.commit()
    db.refresh(art)
    return serialize_article(art)


@app.put("/api/articles/{article_id}")
def update_article(
    article_id: int,
    payload: ArticleUpdateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    art = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artikel tidak ditemukan.")
    if payload.title is not None:
        art.title = payload.title.strip()
    if payload.category is not None:
        art.category = payload.category.strip()
    if payload.content is not None:
        art.content = payload.content.strip()
    if payload.status is not None:
        art.status = payload.status.strip()
    if payload.image is not None:
        art.image = payload.image.strip()
    db.commit()
    db.refresh(art)
    return serialize_article(art)


@app.delete("/api/articles/{article_id}")
def delete_article(
    article_id: int,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    art = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artikel tidak ditemukan.")
    db.delete(art)
    db.commit()
    return {"message": f"Artikel {article_id} berhasil dihapus."}


# =========================================================================
# FITUR 6: AGREGASI & STATISTIK LAPORAN (/api/public/stats)
# =========================================================================
@app.get("/api/public/stats")
def get_public_stats(db: Session = Depends(get_db)):
    all_reports = db.query(ReportModel).all()
    approved = [r for r in all_reports if r.verification_status == "Disetujui"]
    return {
        "public": {
            "totalApproved": len(approved),
            "selesai": len([r for r in approved if r.handling_status == "Selesai"]),
            "sedangDitangani": len([r for r in approved if r.handling_status == "Sedang Ditangani"]),
            "belumDitangani": len([r for r in approved if r.handling_status == "Belum Ditangani"]),
        },
        "adminSummary": {
            "totalAll": len(all_reports),
            "menungguVerifikasi": len([r for r in all_reports if r.verification_status == "Menunggu Verifikasi"]),
            "disetujui": len(approved),
            "ditolak": len([r for r in all_reports if r.verification_status == "Ditolak"]),
        },
    }


@app.get("/")
def health():
    return {"service": "public_service", "port": int(os.getenv("PUBLIC_SERVICE_PORT", 5003)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("PUBLIC_SERVICE_PORT", 5003))
    uvicorn.run("public_service:app", host="0.0.0.0", port=port, reload=False)
