# WaterWatch — Platform Pelaporan Air & Sanitasi Jabodetabek

Repositori resmi **Kelompok 5 (PPLKelompok5-2401)** dengan arsitektur **Monorepo Microservices**:
- `frontend/`: React + Vite + TypeScript + Tailwind + Leaflet (Peta Interaktif Jabodetabek)
- `backend/`: 4 Microservices Python FastAPI (Port `5001`–`5004`) + 1 API Gateway (Port `5000`) + SQLAlchemy (TiDB Cloud / SQLite)

## Pembagian Tugas & Urutan Pull Request (7 Anggota = 7 CRUD Penuh)

| Urutan PR | Anggota | Entitas CRUD | Ruang Lingkup |
| :---: | :--- | :--- | :--- |
| **Tahap 1** | **Fazril** | **Reports** + Base & Peta | Base Skeleton Monorepo, `CreateReport`, `Dashboard`, `PrivateReportDetail`, `EditReportModal`, `LocationPickerMap`, `ReportLocationMap`, Base `AdminPanel.tsx` (>1.406 baris), Base Infra Backend + `report_service.py` (Reports CRUD) |
| **PR #2** | **Naila** | **Users** (Auth & Pengguna) | `Auth.tsx` + Edit/Hapus Users di `AdminPanel.tsx` + `user_service.py` (Auth JWT & `/api/users` CRUD) |
| **PR #3** *(Paralel dgn #2)* | **Anggota 4** | **Report Photos** | `feature3b_reportPhotoService.ts` + `ReportPhotosManager.tsx` + `report_service.py` (`/api/reports/{id}/photos` CRUD) |
| **PR #4** *(Setelah #2)* | **Anggota 2** | **Categories** | `feature2_categoryService.ts` + Modal Master Kategori di `AdminPanel.tsx` + `user_service.py` (`/api/categories` CRUD) |
| **PR #5** *(Setelah #4)* | **Fadil** | **Report Responses** & Verifikasi | `feature8` (responses) + Modal Tanggapan Admin di `AdminPanel.tsx` + `admin_service.py` (Verifikasi & `/responses` CRUD) |
| **PR #6** *(Setelah #5)* | **Brillyan** | **Articles** + Publik & Peta | `Home.tsx`, `PublicReports.tsx`, `ReportDetail.tsx`, `SimulationMap.tsx` + Edit Artikel di `AdminPanel.tsx` + `public_service.py` |
| **PR #7** *(Setelah #6)* | **Anggota 7** | **Tickets** + Pytest End-to-End | `SupportTicketModal.tsx` + `feature8` (tickets) + Edit/Hapus Tiket di `AdminPanel.tsx` + `admin_service.py` (`/api/tickets` CRUD) + `tests/test_microservices.py` |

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
python run_all.py
```

### Deploy Vercel
Hubungkan repo `PPLKelompok5-2401/WaterWatch` ke Vercel, set **Root Directory = `frontend`**, dan isi Environment Variable `VITE_API_URL` dengan URL backend aktif.
