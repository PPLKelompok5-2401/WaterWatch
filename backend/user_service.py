"""
MICROSERVICE 1: user_service.py (Port 5001)
Penanggung Jawab: Developer 1 (Naila)
- Fitur 1: Register, Login, Logout, Profile (/api/me) dengan JWT & PBKDF2 + Kelola Pengguna Admin (/api/users)
- Fitur 2: Master Kategori Laporan CRUD (/api/categories)
"""
import os
import uuid
from contextlib import asynccontextmanager
from typing import List
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn

from db import Base, engine, SessionLocal, get_db, get_allowed_origins
from models import UserModel, CategoryModel, ReportModel
from schemas import (
    LoginRequest,
    RegisterRequest,
    UpdateProfileRequest,
    AdminUserCreateRequest,
    AdminUserUpdateRequest,
    CategoryBase,
    CategoryOut,
)
from auth_utils import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_admin,
)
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
# FITUR 1: AUTENTIKASI PENGGUNA (JWT + PBKDF2) & DATA PENGGUNA ADMIN
# =========================================================================
@app.post("/api/login")
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(UserModel).filter(UserModel.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email atau kata sandi salah.")
    if user.account_status != "Aktif":
        raise HTTPException(status_code=403, detail="Akun Anda sedang ditangguhkan oleh Administrator.")
    token = create_access_token(user)
    return {
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
        },
        "access_token": token,
    }


@app.post("/api/register", status_code=201)
def register_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    name = payload.name.strip()
    email = payload.email.strip().lower()
    if not name:
        raise HTTPException(status_code=400, detail="Nama lengkap wajib diisi.")
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Kata sandi minimal 8 karakter.")
    existing = db.query(UserModel).filter(UserModel.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email sudah terdaftar. Silakan masuk menggunakan akun Anda.")

    new_user = UserModel(
        id=f"usr-{uuid.uuid4().hex[:10]}",
        name=name,
        email=email,
        password_hash=hash_password(payload.password),
        role="user",
        account_status="Aktif",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    token = create_access_token(new_user)
    return {
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role,
        },
        "access_token": token,
    }


@app.post("/api/logout")
def logout_user():
    return {"message": "Sesi berhasil diakhiri."}


@app.get("/api/me")
def get_me(current_user: UserModel = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
    }


@app.put("/api/profile")
def update_profile(
    payload: UpdateProfileRequest,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.name = payload.name.strip()
    db.commit()
    db.refresh(current_user)
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
    }


@app.get("/api/users")
def list_users_for_admin(
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    users = db.query(UserModel).order_by(UserModel.created_at.desc()).all()
    colors = [
        "bg-blue-100 text-blue-700",
        "bg-cyan-100 text-cyan-700",
        "bg-indigo-100 text-indigo-700",
        "bg-violet-100 text-violet-700",
        "bg-orange-100 text-orange-700",
    ]
    result = []
    for idx, u in enumerate(users):
        initials = "".join(p[0] for p in u.name.split()[:2]).upper() or "US"
        total_reports = db.query(ReportModel).filter(ReportModel.user_id == u.id).count()
        result.append({
            "id": u.id,
            "name": u.name,
            "initials": initials,
            "color": colors[idx % len(colors)],
            "email": u.email,
            "role": u.role,
            "total": total_reports,
            "status": u.account_status,
        })
    return result


@app.post("/api/users", status_code=201)
def admin_create_user(
    payload: AdminUserCreateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Kata sandi minimal 8 karakter.")
    existing = db.query(UserModel).filter(UserModel.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email sudah digunakan.")
    u = UserModel(
        id=f"usr-{uuid.uuid4().hex[:10]}",
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        account_status=payload.account_status,
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return {"id": u.id, "name": u.name, "email": u.email, "role": u.role, "status": u.account_status}


@app.put("/api/users/{user_id}")
def admin_update_user(
    user_id: str,
    payload: AdminUserUpdateRequest,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    u = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")
    if payload.name is not None:
        u.name = payload.name.strip()
    if payload.role is not None:
        u.role = payload.role.strip()
    if payload.account_status is not None:
        u.account_status = payload.account_status.strip()
    db.commit()
    db.refresh(u)
    return {"id": u.id, "name": u.name, "email": u.email, "role": u.role, "status": u.account_status}


@app.delete("/api/users/{user_id}")
def admin_delete_user(
    user_id: str,
    admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Tidak dapat menghapus akun admin yang sedang login.")
    u = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")
    db.delete(u)
    db.commit()
    return {"message": f"Pengguna {user_id} berhasil dihapus."}


# =========================================================================
# FITUR 2: MASTER KATEGORI LAPORAN CRUD (Tabel `categories`)
# =========================================================================
@app.get("/api/categories", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(CategoryModel).order_by(CategoryModel.id.asc()).all()


@app.post("/api/categories", response_model=CategoryOut, status_code=201)
def create_category(
    payload: CategoryBase,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(CategoryModel).filter(CategoryModel.name == payload.name.strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Nama kategori sudah ada.")
    cat = CategoryModel(name=payload.name.strip(), description=payload.description.strip())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@app.put("/api/categories/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: int,
    payload: CategoryBase,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(CategoryModel).filter(CategoryModel.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan.")
    cat.name = payload.name.strip()
    cat.description = payload.description.strip()
    db.commit()
    db.refresh(cat)
    return cat


@app.delete("/api/categories/{category_id}")
def delete_category(
    category_id: int,
    _admin: UserModel = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(CategoryModel).filter(CategoryModel.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan.")
    in_use = db.query(ReportModel).filter(ReportModel.category_name == cat.name).count()
    if in_use > 0:
        raise HTTPException(status_code=400, detail="Kategori masih terikat dengan laporan aktif.")
    db.delete(cat)
    db.commit()
    return {"message": "Kategori berhasil dihapus."}


@app.get("/")
def health():
    return {"service": "user_service", "port": int(os.getenv("USER_SERVICE_PORT", 5001)), "status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("USER_SERVICE_PORT", 5001))
    uvicorn.run("user_service:app", host="0.0.0.0", port=port, reload=False)
