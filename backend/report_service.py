"""
MICROSERVICE 2: report_service.py (Port 5002)
- Anggota 3 (Fazril): CRUD Laporan Warga (/api/reports, /api/reports/me)
- Anggota 4: CRUD Bukti Foto Laporan (/api/reports/{id}/photos & /api/reports/upload-photo)
"""
import os
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import uvicorn

from db import Base, engine, SessionLocal, get_db, get_allowed_origins
from models import UserModel, ReportModel, CategoryModel, ReportPhotoModel, ReportStatusHistoryModel
from schemas import CreateReportRequest, UpdateReportRequest, serialize_report, serialize_photo
from auth_utils import get_current_user
from seed import ensure_defaults

UPLOADS_DIR = Path(__file__).resolve().parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

REGION_MARKERS = {
    "Jakarta Pusat": ("48%", "38%"),
    "Jakarta Utara": ("52%", "26%"),
    "Jakarta Barat": ("28%", "44%"),
    "Jakarta Selatan": ("44%", "64%"),
    "Jakarta Timur": ("64%", "50%"),
    "Bekasi": ("76%", "52%"),
    "Depok": ("50%", "72%"),
    "Tangerang": ("20%", "58%"),
    "Bogor": ("38%", "84%"),
}

# Koordinat geografis pusat masing-masing wilayah Jabodetabek (Latitude, Longitude)
REGION_COORDS = {
    "Jakarta Pusat": (-6.1865, 106.8341),
    "Jakarta Utara": (-6.1384, 106.8640),
    "Jakarta Barat": (-6.1674, 106.7637),
    "Jakarta Selatan": (-6.2615, 106.8106),
    "Jakarta Timur": (-6.2250, 106.9004),
    "Bekasi": (-6.2383, 106.9756),
    "Depok": (-6.4025, 106.7942),
    "Tangerang": (-6.1783, 106.6319),
    "Bogor": (-6.5971, 106.8060),
}

# Batas geografis (Bounding Box) Jabodetabek
JABODETABEK_LAT_MIN, JABODETABEK_LAT_MAX = -6.80, -5.95
JABODETABEK_LNG_MIN, JABODETABEK_LNG_MAX = 106.35, 107.30


def validate_jabodetabek_coords(lat: Optional[float], lng: Optional[float], region: str) -> tuple[float, float]:
    if lat is None or lng is None:
        return REGION_COORDS.get(region, (-6.2088, 106.8456))
    if not (JABODETABEK_LAT_MIN <= lat <= JABODETABEK_LAT_MAX and JABODETABEK_LNG_MIN <= lng <= JABODETABEK_LNG_MAX):
        raise HTTPException(
            status_code=400,
            detail="Titik koordinat peta harus berada di dalam wilayah Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi).",
        )
    return round(float(lat), 6), round(float(lng), 6)

MONTHS_ID = [
    "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
]


def format_indonesian_date() -> str:
    now = datetime.now()
    return f"{now.day} {MONTHS_ID[now.month]} {now.year}"


def format_indonesian_timestamp() -> str:
    now = datetime.now()
    return f"{now.day} {MONTHS_ID[now.month][:3]} {now.year}, {now.strftime('%H.%M')}"


async def save_uploaded_image(file: UploadFile, prefix: str) -> tuple[str, str, int]:
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Gunakan file JPG, PNG, atau WebP.")
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Ukuran foto maksimal 5 MB.")

    ext = Path(file.filename or "photo.jpg").suffix.lower() or ".jpg"
    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        ext = ".jpg"
    filename = f"{int(time.time() * 1000)}_{prefix}_{uuid.uuid4().hex[:6]}{ext}"
    (UPLOADS_DIR / filename).write_bytes(content)

    base_url = os.getenv("BASE_URL", "http://localhost:5000").rstrip("/")
    return f"{base_url}/uploads/{filename}", file.content_type, len(content)


def _check_report_owner_or_admin(report: ReportModel, current_user: UserModel) -> None:
    if report.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Akses ditolak: Anda bukan pemilik laporan ini.")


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
    title="WaterWatch Report & Photo Service (Microservice 2 - Port 5002)",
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

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.middleware("http")
async def add_tunnel_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["ngrok-skip-browser-warning"] = "true"
    return response


# =========================================================================
# UPLOAD FOTO STANDALONE (Dipanggil sebelum POST /api/reports)
# =========================================================================
@app.post("/api/reports/upload-photo")
async def upload_standalone_photo(
    file: UploadFile = File(...),
    _current_user: UserModel = Depends(get_current_user),
):
    photo_url, mime_type, size_bytes = await save_uploaded_image(file, "upload")
    return {"photo_url": photo_url, "mime_type": mime_type, "size_bytes": size_bytes}


# =========================================================================
# ANGGOTA 3: DASHBOARD LAPORAN SAYA (/api/reports/me) & CRUD LAPORAN (/api/reports)
# =========================================================================
@app.get("/api/reports/me")
def get_my_reports(
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(ReportModel).filter(ReportModel.user_id == current_user.id)
    if status and status != "Semua":
        query = query.filter(ReportModel.verification_status == status)
    if category and category != "Semua Kategori":
        query = query.filter(ReportModel.category_name == category)
    reports = query.order_by(ReportModel.created_at.desc()).all()
    result = [serialize_report(r) for r in reports]
    if q:
        q_low = q.lower()
        result = [r for r in result if q_low in f"{r['title']} {r['description']}".lower()]
    return result


@app.get("/api/reports/me/{report_id}")
def get_my_report_detail(
    report_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)
    return serialize_report(report)


@app.post("/api/reports", status_code=201)
def create_report(
    payload: CreateReportRequest,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    new_id = f"WW-{datetime.now().strftime('%y%m%d')}-{uuid.uuid4().hex[:4].upper()}"
    cat = db.query(CategoryModel).filter(CategoryModel.name == payload.category).first()
    full_location = payload.location if payload.region in payload.location else f"{payload.location}, {payload.region}"
    marker_left, marker_top = REGION_MARKERS.get(payload.region, ("50%", "50%"))
    lat, lng = validate_jabodetabek_coords(payload.latitude, payload.longitude, payload.region)

    report = ReportModel(
        id=new_id,
        user_id=current_user.id,
        category_id=cat.id if cat else None,
        category_name=payload.category,
        title=payload.title.strip(),
        description=payload.description.strip(),
        location=full_location,
        region=payload.region,
        urgency=payload.urgency,
        verification_status="Menunggu Verifikasi",
        handling_status=None,
        rejection_reason=None,
        date_label=format_indonesian_date(),
        marker_left=marker_left,
        marker_top=marker_top,
        latitude=lat,
        longitude=lng,
    )
    db.add(report)
    db.flush()

    db.add(
        ReportPhotoModel(
            report_id=report.id,
            photo_url=payload.photo,
            image_alt=f"Foto pendukung untuk {report.title}",
        )
    )
    db.add(
        ReportStatusHistoryModel(
            report_id=report.id,
            changed_by=current_user.id,
            date_label=format_indonesian_timestamp(),
            status="Laporan dikirim",
            notes="Laporan masuk ke antrean verifikasi Admin.",
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report)


@app.put("/api/reports/{report_id}")
def update_my_report(
    report_id: str,
    payload: UpdateReportRequest,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)
    if current_user.role != "admin" and report.verification_status != "Menunggu Verifikasi":
        raise HTTPException(
            status_code=400,
            detail="Laporan hanya dapat diubah saat statusnya masih Menunggu Verifikasi.",
        )

    if payload.title is not None and payload.title.strip():
        report.title = payload.title.strip()
    if payload.category is not None and payload.category.strip():
        cat = db.query(CategoryModel).filter(CategoryModel.name == payload.category.strip()).first()
        report.category_name = payload.category.strip()
        report.category_id = cat.id if cat else None
    if payload.description is not None and payload.description.strip():
        report.description = payload.description.strip()
    if payload.region is not None and payload.region.strip():
        report.region = payload.region.strip()
        marker_left, marker_top = REGION_MARKERS.get(report.region, ("50%", "50%"))
        report.marker_left = marker_left
        report.marker_top = marker_top
    if payload.location is not None and payload.location.strip():
        loc = payload.location.strip()
        report.location = loc if report.region in loc else f"{loc}, {report.region}"
    if payload.urgency is not None and payload.urgency.strip():
        report.urgency = payload.urgency.strip()
    if payload.latitude is not None or payload.longitude is not None:
        lat, lng = validate_jabodetabek_coords(payload.latitude, payload.longitude, report.region)
        report.latitude = lat
        report.longitude = lng

    db.add(
        ReportStatusHistoryModel(
            report_id=report.id,
            changed_by=current_user.id,
            date_label=format_indonesian_timestamp(),
            status="Laporan diperbarui",
            notes="Informasi laporan diperbarui oleh pelapor.",
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report)


@app.delete("/api/reports/{report_id}")
def delete_my_report(
    report_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)
    if current_user.role != "admin" and report.verification_status != "Menunggu Verifikasi":
        raise HTTPException(
            status_code=400,
            detail="Laporan yang sudah diverifikasi tidak dapat dihapus oleh pelapor.",
        )
    db.delete(report)
    db.commit()
    return {"message": f"Laporan {report_id} berhasil dihapus."}


# =========================================================================
# ANGGOTA 4: CRUD BUKTI FOTO LAPORAN (/api/reports/{report_id}/photos)
# =========================================================================
@app.get("/api/reports/{report_id}/photos")
def list_report_photos(
    report_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    if report.verification_status != "Disetujui":
        _check_report_owner_or_admin(report, current_user)
    return [serialize_photo(p) for p in report.photos]


@app.post("/api/reports/{report_id}/photos", status_code=201)
async def add_report_photo(
    report_id: str,
    file: UploadFile = File(...),
    image_alt: Optional[str] = Form(default=None),
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)

    photo_url, mime_type, size_bytes = await save_uploaded_image(file, report_id)
    photo = ReportPhotoModel(
        report_id=report.id,
        photo_url=photo_url,
        image_alt=(image_alt or "").strip() or f"Foto pendukung untuk {report.title}",
        mime_type=mime_type,
        size_bytes=size_bytes,
    )
    db.add(photo)
    db.commit()
    db.refresh(photo)
    return serialize_photo(photo)


@app.put("/api/reports/{report_id}/photos/{photo_id}")
async def update_report_photo(
    report_id: str,
    photo_id: int,
    image_alt: Optional[str] = Form(default=None),
    file: Optional[UploadFile] = File(default=None),
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)

    photo = (
        db.query(ReportPhotoModel)
        .filter(ReportPhotoModel.id == photo_id, ReportPhotoModel.report_id == report_id)
        .first()
    )
    if not photo:
        raise HTTPException(status_code=404, detail="Foto laporan tidak ditemukan.")

    if image_alt is not None and image_alt.strip():
        photo.image_alt = image_alt.strip()

    if file is not None and file.filename:
        photo_url, mime_type, size_bytes = await save_uploaded_image(file, report_id)
        photo.photo_url = photo_url
        photo.mime_type = mime_type
        photo.size_bytes = size_bytes

    db.commit()
    db.refresh(photo)
    return serialize_photo(photo)


@app.delete("/api/reports/{report_id}/photos/{photo_id}")
def delete_report_photo(
    report_id: str,
    photo_id: int,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    _check_report_owner_or_admin(report, current_user)

    photo = (
        db.query(ReportPhotoModel)
        .filter(ReportPhotoModel.id == photo_id, ReportPhotoModel.report_id == report_id)
        .first()
    )
    if not photo:
        raise HTTPException(status_code=404, detail="Foto laporan tidak ditemukan.")
    if len(report.photos) <= 1:
        raise HTTPException(
            status_code=400,
            detail="Laporan harus memiliki minimal 1 foto pendukung. Unggah foto pengganti terlebih dahulu.",
        )
    db.delete(photo)
    db.commit()
    return {"message": f"Foto #{photo_id} berhasil dihapus."}


@app.get("/")
def health():
    return {"service": "report_service", "port": int(os.getenv("REPORT_SERVICE_PORT", 5002)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("REPORT_SERVICE_PORT", 5002))
    uvicorn.run("report_service:app", host="0.0.0.0", port=port, reload=False)
