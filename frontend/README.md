# WaterWatch Frontend v5 (Utuh Tanpa Pemecahan AdminPanel + 7 CRUD Penuh + Peta Jabodetabek)

Repositori khusus **Frontend WaterWatch** yang mempertahankan seluruh kode `AdminPanel.tsx` secara utuh dalam satu file (2275 baris — lanjutan dari 1.406 baris `v2`, tanpa pemangkasan) sekaligus melengkapi seluruh **7 CRUD penuh** dan **Peta Interaktif Leaflet khusus Jabodetabek**.

## Fitur Lengkap yang Tersedia
1. **Users CRUD:** Register/Login JWT, Tambah, Toggle Status, Edit Penuh (Nama/Role/Status), dan Hapus Pengguna di `AdminPanel.tsx`.
2. **Categories CRUD:** Modal Kelola Master Kategori (Create, Read, Update, Delete) langsung di `AdminPanel.tsx`.
3. **Reports CRUD:** Buat Laporan + Pilih Titik Peta Jabodetabek (`CreateReport.tsx`), Edit & Hapus Laporan (`Dashboard.tsx`, `PrivateReportDetail.tsx`, `EditReportModal.tsx`).
4. **Report Photos CRUD:** Tambah, Edit Keterangan/Ganti File, dan Hapus Bukti Foto (`ReportPhotosManager.tsx`).
5. **Report Responses & Verifikasi CRUD:** Setujui, Tolak, Update Status Penanganan, dan Modal CRUD Tanggapan Admin di `AdminPanel.tsx`.
6. **Articles CRUD:** Tambah, Publish/Draft, Edit Penuh, dan Hapus Artikel di `AdminPanel.tsx`.
7. **Tickets CRUD:** Kirim & Pantau Tiket Warga (`SupportTicketModal.tsx`), Jawab/Buka Lagi, Edit Penuh, dan Hapus Tiket di `AdminPanel.tsx`.
8. **Peta Interaktif Jabodetabek (Leaflet):** `SimulationMap.tsx`, `LocationPickerMap.tsx`, `ReportLocationMap.tsx`, `jabodetabek.ts`.

## Menjalankan
```powershell
npm install
copy .env.example .env
npm run dev
```
