# WaterWatch Backend Microservices v3 (7 CRUD Penuh — Siap Dibagi 7 Anggota)

Repositori khusus **Backend Microservices WaterWatch** yang telah dilengkapi **7 Entitas CRUD penuh (Create, Read, Update, Delete)** dengan autentikasi JWT & proteksi Role Admin:

| Anggota | Entitas CRUD | Microservice & Port | Endpoint Utama |
| :--- | :--- | :--- | :--- |
| **Anggota 1** | **Users** (Auth & Kelola Pengguna) | `user_service.py` (`5001`) | `/api/register`, `/api/login`, `/api/users` (GET/POST/PUT/DELETE) |
| **Anggota 2** | **Categories** (Master Kategori) | `user_service.py` (`5001`) | `/api/categories` (GET/POST/PUT/DELETE) |
| **Anggota 3** | **Reports** (Laporan Warga) | `report_service.py` (`5002`) | `/api/reports`, `/api/reports/me` (GET/POST/PUT/DELETE) |
| **Anggota 4** | **Report Photos** (Bukti Foto) | `report_service.py` (`5002`) | `/api/reports/{id}/photos` (GET/POST/PUT/DELETE) |
| **Anggota 5** | **Report Responses** & Verifikasi | `admin_service.py` (`5004`) | `/api/admin/reports/{id}/responses` (GET/POST/PUT/DELETE), `approve/reject` |
| **Anggota 6** | **Articles** (Artikel Edukasi) | `public_service.py` (`5003`) | `/api/articles` (GET/POST/PUT/DELETE), `/api/public/reports`, `/api/public/stats` |
| **Anggota 7** | **Tickets** (Tiket Bantuan) & Gateway | `admin_service.py` (`5004`) + `gateway.py` (`5000`) | `/api/tickets`, `/api/tickets/mine` (GET/POST/PUT/DELETE) |

## Migrasi & Menjalankan
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python migrate.py
pytest tests/test_microservices.py -v
python run_all.py
```
