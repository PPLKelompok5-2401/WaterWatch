"""
Script Migrasi Database & Setup Akun Default Admin WaterWatch (TiDB Cloud / SQLite)

Cara menjalankan:
    python migrate.py
    python migrate.py --reset-admin-password   (jika Anda mengubah DEFAULT_ADMIN_PASSWORD di .env)

Fungsi:
1. Otomatis membuat database `waterwatch_db` di TiDB Cloud (jika memakai TiDB/MySQL dan database belum ada).
2. Membuat seluruh 8 tabel (users, categories, reports, report_photos, report_status_histories, report_responses, articles, tickets).
3. Mengisi 5 master kategori default WaterWatch.
4. Membuat 1 akun Default Admin dari variabel `.env` (DEFAULT_ADMIN_EMAIL & DEFAULT_ADMIN_PASSWORD) — TANPA akun demo/data palsu.
"""
import argparse
import os
from dotenv import load_dotenv
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from db import Base, engine, SessionLocal, ensure_database_exists, DATABASE_URL
from models import UserModel, CategoryModel
from auth_utils import hash_password

load_dotenv()

DEFAULT_CATEGORIES = [
    ("Kualitas Air", "Perubahan warna, bau, atau rasa pada air bersih warga."),
    ("Pencemaran", "Pencemaran limbah pada sungai, kali, atau sumber air."),
    ("Kebocoran Pipa", "Kebocoran atau kerusakan pipa distribusi air bersih."),
    ("Drainase", "Penyumbatan sampah atau kerusakan saluran drainase."),
    ("Sanitasi", "Masalah fasilitas sanitasi lingkungan dan bau saluran."),
]


def seed_production_defaults(db: Session, reset_admin_password: bool = False) -> None:
    # 1. Seed 5 Master Kategori Default (idempotent)
    for name, desc in DEFAULT_CATEGORIES:
        exists = db.query(CategoryModel).filter(CategoryModel.name == name).first()
        if not exists:
            db.add(CategoryModel(name=name, description=desc))
    db.commit()

    # 2. Seed 1 Akun Default Admin dari .env (idempotent, tanpa akun demo)
    admin_name = os.getenv("DEFAULT_ADMIN_NAME", "Admin Pusat").strip()
    admin_email = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@waterwatch.id").strip().lower()
    admin_password = os.getenv("DEFAULT_ADMIN_PASSWORD", "AdminWaterWatch#2026")

    existing_admin = db.query(UserModel).filter(UserModel.email == admin_email).first()
    if not existing_admin:
        db.add(
            UserModel(
                id="admin-01",
                name=admin_name,
                email=admin_email,
                password_hash=hash_password(admin_password),
                role="admin",
                account_status="Aktif",
            )
        )
        db.commit()
        print(f"[MIGRATE] Akun Default Admin dibuat: {admin_email} (role=admin)")
    elif reset_admin_password:
        existing_admin.name = admin_name
        existing_admin.password_hash = hash_password(admin_password)
        existing_admin.role = "admin"
        existing_admin.account_status = "Aktif"
        db.commit()
        print(f"[MIGRATE] Password Akun Default Admin diperbarui: {admin_email}")
    else:
        print(f"[MIGRATE] Akun Default Admin sudah tersedia: {admin_email}")



def ensure_schema_columns() -> None:
    """Menambahkan kolom baru (latitude, longitude pada reports & user_id pada tickets) secara aman jika tabel lama sudah ada."""
    insp = inspect(engine)
    existing_tables = set(insp.get_table_names())
    is_sqlite = DATABASE_URL.startswith("sqlite")
    float_type = "REAL" if is_sqlite else "DOUBLE"

    alter_statements = []
    if "reports" in existing_tables:
        rep_cols = {c["name"] for c in insp.get_columns("reports")}
        if "latitude" not in rep_cols:
            alter_statements.append(f"ALTER TABLE reports ADD COLUMN latitude {float_type} NULL")
        if "longitude" not in rep_cols:
            alter_statements.append(f"ALTER TABLE reports ADD COLUMN longitude {float_type} NULL")

    if "tickets" in existing_tables:
        tkt_cols = {c["name"] for c in insp.get_columns("tickets")}
        if "user_id" not in tkt_cols:
            alter_statements.append("ALTER TABLE tickets ADD COLUMN user_id VARCHAR(64) NULL")

    if "articles" in existing_tables:
        art_cols = {c["name"] for c in insp.get_columns("articles")}
        if "content" not in art_cols:
            alter_statements.append("ALTER TABLE articles ADD COLUMN content TEXT NULL")

    if alter_statements:
        with engine.connect() as conn:
            for stmt in alter_statements:
                conn.execute(text(stmt))
                print(f"[MIGRATE] Skema diperbarui: {stmt}")
            conn.commit()

def run_migration(reset_admin_password: bool = False) -> None:
    db_label = "SQLite Lokal (waterwatch.db)" if DATABASE_URL.startswith("sqlite") else "TiDB Cloud / MySQL"
    print(f"[MIGRATE] Target database: {db_label}")
    ensure_database_exists()
    Base.metadata.create_all(bind=engine)
    ensure_schema_columns()
    print("[MIGRATE] Seluruh 8 tabel & kolom koordinat Jabodetabek berhasil dibuat / diverifikasi.")

    db = SessionLocal()
    try:
        seed_production_defaults(db, reset_admin_password=reset_admin_password)
    finally:
        db.close()
    print("[MIGRATE] Migrasi selesai tanpa akun demo.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Migrasi database WaterWatch & setup Default Admin.")
    parser.add_argument(
        "--reset-admin-password",
        action="store_true",
        help="Perbarui password akun default admin sesuai DEFAULT_ADMIN_PASSWORD di .env",
    )
    args = parser.parse_args()
    run_migration(reset_admin_password=args.reset_admin_password)
