# WaterWatch — Platform Pelaporan Air & Sanitasi Jabodetabek

Repositori resmi **Kelompok 5 (PPLKelompok5-2401)** dengan arsitektur **Monorepo Microservices**:
- `frontend/`: React + Vite + TypeScript + Tailwind + Leaflet (Peta Interaktif Jabodetabek)
- `backend/`: 4 Microservices Python FastAPI (Port `5001`–`5004`) + 1 API Gateway (Port `5000`) + SQLAlchemy (TiDB Cloud / SQLite)

## Pembagian Tim (7 Anggota Lengkap — 7 CRUD Penuh + Portal Artikel User)

| Urutan PR | Anggota | Peran & Entitas CRUD | Ruang Lingkup |
| :---: | :--- | :--- | :--- |
| **Tahap 1** | **Fazril** | **Reports CRUD** + Base & Peta | Base Monorepo, `CreateReport`, `Dashboard`, `PrivateReportDetail`, `EditReportModal`, `LocationPickerMap`, `ReportLocationMap`, `jabodetabek.ts`, Base `AdminPanel.tsx`, Base Infra Backend + `report_service.py` (Reports CRUD) |
| **PR #2** | **Naila** | **Users CRUD + Categories CRUD** | `Auth.tsx`, `feature2_categoryService.ts`, Edit/Hapus Users & Modal Master Kategori di `AdminPanel.tsx`, `user_service.py` (Port 5001) |
| **PR #3** | **Hany** | **Report Photos CRUD** | `feature3b_reportPhotoService.ts`, `ReportPhotosManager.tsx`, `report_service.py` (`/api/reports/{id}/photos` CRUD) |
| **PR #4** | **Fadil** | **Report Responses CRUD & Verifikasi** | `feature8` (responses), Modal Tanggapan Admin di `AdminPanel.tsx`, `admin_service.py` (Verifikasi & `/responses` CRUD) |
| **PR #5** | **Brillyan** | **Articles CRUD** + Publik & Peta | `Home.tsx`, `PublicReports.tsx`, `ReportDetail.tsx`, `SimulationMap.tsx`, Edit Artikel di `AdminPanel.tsx`, `public_service.py` (Port 5003) |
| **PR #6** | **Adit** | **Tickets CRUD** + Pytest QA | `SupportTicketModal.tsx`, `feature8` (tickets), Edit/Hapus Tiket di `AdminPanel.tsx`, `admin_service.py` (`/api/tickets` CRUD), `tests/test_microservices.py` |
| **PR #7 (PM)** | **Alif** | **Artikel Edukasi User & Publik** + PM | `UserArticlesSection.tsx`, `ArticleDetailModal.tsx`, halaman `/artikel` (`Articles.tsx`), integrasi artikel di `Dashboard.tsx`, `Home.tsx`, `Header.tsx`, `Footer.tsx`, field `content` artikel di `public_service.py` & `AdminPanel.tsx`, `tests/test_articles_alif.py` |

## Menjalankan Lokal

### Frontend
```powershell
cd frontend
npm install
copy .env.example .env
npm run build
npm run dev
```

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
python migrate.py
pytest tests/test_microservices.py -v
python run_all.py
```

### Deploy Vercel
Hubungkan repo `PPLKelompok5-2401/WaterWatch` ke Vercel, set **Root Directory = `frontend`**, dan isi Environment Variable `VITE_API_URL` dengan URL backend aktif.
