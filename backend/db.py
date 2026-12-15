"""
Konfigurasi Pool Koneksi Database WaterWatch (TiDB Cloud MySQL + SSL / Fallback SQLite)
"""
import os
from pathlib import Path
from urllib.parse import quote_plus
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent


def is_tidb_configured() -> bool:
    if os.getenv("DATABASE_URL", "").strip().startswith("mysql"):
        return True
    host = os.getenv("DB_HOST", "").strip()
    user = os.getenv("DB_USERNAME", "").strip()
    password = os.getenv("DB_PASSWORD", "").strip()
    database = os.getenv("DB_DATABASE", "").strip()
    is_placeholder = user.startswith("ISI_") or password.startswith("ISI_")
    return bool(host and user and database and not is_placeholder)


def build_database_url(include_database: bool = True) -> str:
    explicit_url = os.getenv("DATABASE_URL", "").strip()
    if explicit_url:
        return explicit_url

    host = os.getenv("DB_HOST", "").strip()
    user = os.getenv("DB_USERNAME", "").strip()
    password = os.getenv("DB_PASSWORD", "").strip()
    database = os.getenv("DB_DATABASE", "").strip()
    port = os.getenv("DB_PORT", "4000").strip()

    is_placeholder = user.startswith("ISI_") or password.startswith("ISI_")
    if host and user and database and not is_placeholder:
        if include_database:
            return f"mysql+pymysql://{quote_plus(user)}:{quote_plus(password)}@{host}:{port}/{database}"
        return f"mysql+pymysql://{quote_plus(user)}:{quote_plus(password)}@{host}:{port}/"

    sqlite_path = BASE_DIR / "waterwatch.db"
    return f"sqlite:///{sqlite_path.as_posix()}"


def get_connect_args(db_url: str) -> dict:
    if db_url.startswith("sqlite"):
        return {"check_same_thread": False}
    ca_path = os.getenv("TIDB_CA_PATH", "").strip()
    if ca_path and os.path.exists(ca_path):
        return {"ssl": {"ca": ca_path}}
    return {"ssl": {"check_hostname": False}}


DATABASE_URL = build_database_url(include_database=True)

engine_kwargs = {"pool_pre_ping": True}
if not DATABASE_URL.startswith("sqlite"):
    engine_kwargs.update({
        "pool_size": 10,
        "max_overflow": 20,
        "pool_recycle": 3600,
    })

engine = create_engine(DATABASE_URL, connect_args=get_connect_args(DATABASE_URL), **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_database_exists():
    """Untuk MySQL / TiDB Cloud: otomatis menjalankan CREATE DATABASE IF NOT EXISTS."""
    if not is_tidb_configured() or os.getenv("DATABASE_URL", "").strip():
        return
    db_name = os.getenv("DB_DATABASE", "").strip()
    if not db_name:
        return
    server_url = build_database_url(include_database=False)
    tmp_engine = create_engine(server_url, connect_args=get_connect_args(server_url))
    try:
        with tmp_engine.connect() as conn:
            conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"))
            conn.commit()
    finally:
        tmp_engine.dispose()


def get_allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    fe = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    if fe and fe not in origins:
        origins.append(fe)
    return origins or ["*"]
