"""
Helper inisialisasi awal saat microservice dijalankan.
Memastikan tabel, 5 kategori default, dan 1 akun Default Admin siap tanpa menyuntikkan akun demo.
"""
from sqlalchemy.orm import Session
from migrate import seed_production_defaults, ensure_schema_columns, run_migration


def ensure_defaults(db: Session):
    ensure_schema_columns()
    seed_production_defaults(db, reset_admin_password=False)


if __name__ == "__main__":
    run_migration()
