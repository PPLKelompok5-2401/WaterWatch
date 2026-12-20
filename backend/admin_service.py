"""
MICROSERVICE 4: admin_service.py (Port 5004)
- Anggota 5: Verifikasi Laporan, Update Status Penanganan & CRUD Tanggapan Admin (/api/admin/reports/{id}/responses)
- Anggota 7: CRUD Tiket Bantuan (/api/tickets & /api/tickets/mine)
"""
import os
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn

from db import Base, engine, SessionLocal, get_db, get_allowed_origins
from models import UserModel, ReportModel, ReportStatusHistoryModel, ReportResponseModel, TicketModel
from schemas import (
    RejectReportRequest,
    UpdateHandlingStatusRequest,
    AdminResponseRequest,
    AdminResponseUpdateRequest,
    TicketCreateRequest,
    TicketUpdateRequest,
    serialize_report,
    serialize_response,
)
from auth_utils import require_admin, get_current_user, get_optional_user
from seed import ensure_defaults

MONTHS_ID = [
    "", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
]


def format_timestamp() -> str:
    now = datetime.now()
    return f"{now.day} {MONTHS_ID[now.month]} {now.year}, {now.strftime('%H.%M')}"


def serialize_ticket(t: TicketModel) -> dict:
    return {
        "id": f"#{t.id}" if not t.id.startswith("#") else t.id,
        "subject": t.subject,
        "sender": t.sender,
        "initials": t.initials,
        "priority": t.priority,
        "status": t.status,
        "time": t.time_label,
    }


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


# =========================================================================
# ANGGOTA 5: VERIFIKASI LAPORAN, STATUS PENANGANAN & CRUD TANGGAPAN ADMIN
# =========================================================================
@app.get("/api/admin/reports")
def list_all_reports_for_admin(
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    reports = db.query(ReportModel).order_by(ReportModel.created_at.desc()).all()
    return [serialize_report(r, include_reporter_name=True) for r in reports]


@app.post("/api/admin/reports/{report_id}/approve")
def approve_report(
    report_id: str,
    admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    report.verification_status = "Disetujui"
    if not report.handling_status:
        report.handling_status = "Belum Ditangani"
    report.rejection_reason = None
    db.add(
        ReportStatusHistoryModel(
            report_id=report.id,
            changed_by=admin.id,
            date_label=format_timestamp(),
            status="Laporan disetujui",
            notes="Laporan telah diverifikasi Admin dan dipublikasikan.",
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report, include_reporter_name=True)


@app.post("/api/admin/reports/{report_id}/reject")
def reject_report(
    report_id: str,
    payload: RejectReportRequest,
    admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    reason = payload.reason.strip() or "Bukti foto belum cukup jelas untuk diverifikasi."
    report.verification_status = "Ditolak"
    report.handling_status = None
    report.rejection_reason = reason
    db.add(
        ReportStatusHistoryModel(
            report_id=report.id,
            changed_by=admin.id,
            date_label=format_timestamp(),
            status="Laporan ditolak",
            notes=reason,
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report, include_reporter_name=True)


@app.patch("/api/admin/reports/{report_id}/handling-status")
def update_handling_status(
    report_id: str,
    payload: UpdateHandlingStatusRequest,
    admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    if report.verification_status != "Disetujui":
        raise HTTPException(status_code=400, detail="Status penanganan hanya untuk laporan yang telah disetujui.")
    report.handling_status = payload.handlingStatus
    note = (payload.note or "").strip() or f"Status penanganan diperbarui menjadi {payload.handlingStatus}."
    db.add(
        ReportStatusHistoryModel(
            report_id=report.id,
            changed_by=admin.id,
            date_label=format_timestamp(),
            status=f"Status penanganan: {payload.handlingStatus}",
            notes=note,
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report, include_reporter_name=True)


@app.get("/api/reports/{report_id}/timeline")
def get_report_timeline(
    report_id: str,
    current_user: Optional[UserModel] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    if report.verification_status != "Disetujui":
        if not current_user or (current_user.id != report.user_id and current_user.role != "admin"):
            raise HTTPException(status_code=403, detail="Akses riwayat laporan privat ditolak.")
    return [
        {"date": h.date_label, "title": h.status, "note": h.notes}
        for h in report.status_histories
    ]


# --- CRUD TANGGAPAN ADMIN (Create, Read, Update, Delete) ---
@app.get("/api/admin/reports/{report_id}/responses")
def list_admin_responses(
    report_id: str,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    return [serialize_response(r) for r in report.responses]


@app.post("/api/admin/reports/{report_id}/responses", status_code=201)
def add_admin_response(
    report_id: str,
    payload: AdminResponseRequest,
    admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Laporan tidak ditemukan.")
    if not payload.response_text.strip():
        raise HTTPException(status_code=400, detail="Isi tanggapan tidak boleh kosong.")
    db.add(
        ReportResponseModel(
            report_id=report.id,
            admin_id=admin.id,
            response_text=payload.response_text.strip(),
        )
    )
    db.commit()
    db.refresh(report)
    return serialize_report(report, include_reporter_name=True)


@app.put("/api/admin/reports/{report_id}/responses/{response_id}")
def update_admin_response(
    report_id: str,
    response_id: int,
    payload: AdminResponseUpdateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not payload.response_text.strip():
        raise HTTPException(status_code=400, detail="Isi tanggapan tidak boleh kosong.")
    resp = (
        db.query(ReportResponseModel)
        .filter(ReportResponseModel.id == response_id, ReportResponseModel.report_id == report_id)
        .first()
    )
    if not resp:
        raise HTTPException(status_code=404, detail="Tanggapan tidak ditemukan.")
    resp.response_text = payload.response_text.strip()
    db.commit()
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    return serialize_report(report, include_reporter_name=True)


@app.delete("/api/admin/reports/{report_id}/responses/{response_id}")
def delete_admin_response(
    report_id: str,
    response_id: int,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    resp = (
        db.query(ReportResponseModel)
        .filter(ReportResponseModel.id == response_id, ReportResponseModel.report_id == report_id)
        .first()
    )
    if not resp:
        raise HTTPException(status_code=404, detail="Tanggapan tidak ditemukan.")
    db.delete(resp)
    db.commit()
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    return serialize_report(report, include_reporter_name=True)


# =========================================================================
# ANGGOTA 7: CRUD TIKET BANTUAN (/api/tickets & /api/tickets/mine)
# =========================================================================
@app.get("/api/tickets/mine")
def list_my_tickets(
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tickets = (
        db.query(TicketModel)
        .filter(TicketModel.user_id == current_user.id)
        .order_by(TicketModel.created_at.desc())
        .all()
    )
    return [serialize_ticket(t) for t in tickets]


@app.get("/api/tickets")
def list_tickets(
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    tickets = db.query(TicketModel).order_by(TicketModel.created_at.desc()).all()
    return [serialize_ticket(t) for t in tickets]


@app.post("/api/tickets", status_code=201)
def create_ticket(
    payload: TicketCreateRequest,
    current_user: Optional[UserModel] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    if not payload.subject.strip():
        raise HTTPException(status_code=400, detail="Subjek kendala wajib diisi.")
    sender_name = (payload.sender or "").strip() or (current_user.name if current_user else "Warga")
    count = db.query(TicketModel).count()
    tid = f"TKT-{100 + count + 1:03d}"
    while db.query(TicketModel).filter(TicketModel.id == tid).first():
        count += 1
        tid = f"TKT-{100 + count + 1:03d}"
    initials = "".join(p[0] for p in sender_name.split()[:2]).upper() or "WR"

    t = TicketModel(
        id=tid,
        user_id=current_user.id if current_user else None,
        subject=payload.subject.strip(),
        sender=sender_name,
        initials=initials,
        priority=payload.priority if payload.priority in ["Rendah", "Sedang", "Tinggi"] else "Sedang",
        status="Terbuka",
        time_label=format_timestamp(),
    )
    db.add(t)
    db.commit()
    db.refresh(t)
    return serialize_ticket(t)


@app.put("/api/tickets/{ticket_id}")
def update_ticket(
    ticket_id: str,
    payload: TicketUpdateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    clean_id = ticket_id.lstrip("#")
    t = db.query(TicketModel).filter(TicketModel.id == clean_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Tiket bantuan tidak ditemukan.")
    if payload.subject is not None and payload.subject.strip():
        t.subject = payload.subject.strip()
    if payload.status is not None and payload.status.strip():
        t.status = payload.status.strip()
    if payload.priority is not None and payload.priority.strip():
        t.priority = payload.priority.strip()
    db.commit()
    db.refresh(t)
    return serialize_ticket(t)


@app.delete("/api/tickets/{ticket_id}")
def delete_ticket(
    ticket_id: str,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    clean_id = ticket_id.lstrip("#")
    t = db.query(TicketModel).filter(TicketModel.id == clean_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Tiket bantuan tidak ditemukan.")
    db.delete(t)
    db.commit()
    return {"message": f"Tiket {clean_id} berhasil dihapus."}


@app.get("/")
def health():
    return {"service": "admin_service", "port": int(os.getenv("ADMIN_SERVICE_PORT", 5004)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("ADMIN_SERVICE_PORT", 5004))
    uvicorn.run("admin_service:app", host="0.0.0.0", port=port, reload=False)
