"""
Automated Testing (Pytest) End-to-End 7 CRUD Penuh WaterWatch v3 (4 Microservices + JWT)
1. CRUD Users (Anggota 1)
2. CRUD Categories (Anggota 2)
3. CRUD Reports (Anggota 3)
4. CRUD Report Photos (Anggota 4)
5. CRUD Report Responses & Verifikasi (Anggota 5)
6. CRUD Articles (Anggota 6)
7. CRUD Tickets (Anggota 7)
"""
import io
import os
import sys
import uuid
from pathlib import Path
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from migrate import run_migration
from user_service import app as user_app
from report_service import app as report_app
from public_service import app as public_app
from admin_service import app as admin_app


def test_all_7_crud_entities_end_to_end():
    run_migration()

    admin_email = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@waterwatch.id")
    admin_password = os.getenv("DEFAULT_ADMIN_PASSWORD", "AdminWaterWatch#2026")
    suffix = uuid.uuid4().hex[:6]

    # =====================================================================
    # CRUD 1 (Users) & CRUD 2 (Categories) — user_service.py (Port 5001)
    # =====================================================================
    with TestClient(user_app) as user_client:
        admin_login = user_client.post("/api/login", json={"email": admin_email, "password": admin_password})
        assert admin_login.status_code == 200
        admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

        # Register warga
        warga_email = f"warga_{suffix}@test.id"
        reg = user_client.post("/api/register", json={"name": "Budi Santoso", "email": warga_email, "password": "password123"})
        assert reg.status_code == 201
        warga_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

        # CRUD 1: Admin Create, Read, Update, Delete user
        u_create = user_client.post(
            "/api/users",
            json={"name": "User Temp", "email": f"temp_{suffix}@test.id", "password": "password123", "role": "user"},
            headers=admin_headers,
        )
        assert u_create.status_code == 201
        temp_uid = u_create.json()["id"]
        assert user_client.get("/api/users", headers=admin_headers).status_code == 200
        assert user_client.put(f"/api/users/{temp_uid}", json={"name": "User Updated", "account_status": "Ditangguhkan"}, headers=admin_headers).status_code == 200
        assert user_client.delete(f"/api/users/{temp_uid}", headers=admin_headers).status_code == 200

        # CRUD 2: Categories Create, Read, Update, Delete
        c_create = user_client.post(
            "/api/categories",
            json={"name": f"Kategori {suffix}", "description": "Deskripsi kategori uji"},
            headers=admin_headers,
        )
        assert c_create.status_code == 201
        cid = c_create.json()["id"]
        assert user_client.get("/api/categories").status_code == 200
        assert user_client.put(f"/api/categories/{cid}", json={"name": f"Kategori Edit {suffix}", "description": "Updated"}, headers=admin_headers).status_code == 200
        assert user_client.delete(f"/api/categories/{cid}", headers=admin_headers).status_code == 200

    # =====================================================================
    # CRUD 3 (Reports) & CRUD 4 (Report Photos) — report_service.py (Port 5002)
    # =====================================================================
    with TestClient(report_app) as report_client:
        # Koordinat di luar Jabodetabek (mis. Surabaya) harus ditolak HTTP 400
        invalid_payload = {
            "title": "Uji Luar Jabodetabek",
            "category": "Kebocoran Pipa",
            "description": "Koordinat Surabaya.",
            "location": "Surabaya",
            "region": "Depok",
            "urgency": "Rendah",
            "photo": "http://localhost:5000/uploads/sample.jpg",
            "latitude": -7.2575,
            "longitude": 112.7521,
        }
        assert report_client.post("/api/reports", json=invalid_payload, headers=warga_headers).status_code == 400

        payload = {
            "title": "Pipa Bocor Margonda",
            "category": "Kebocoran Pipa",
            "description": "Air mengalir deras di pinggir jalan.",
            "location": "Margonda Raya",
            "region": "Depok",
            "urgency": "Tinggi",
            "photo": "http://localhost:5000/uploads/sample.jpg",
            "latitude": -6.3728,
            "longitude": 106.8321,
        }
        r_create = report_client.post("/api/reports", json=payload, headers=warga_headers)
        assert r_create.status_code == 201
        assert abs(r_create.json()["latitude"] - (-6.3728)) < 0.001
        assert abs(r_create.json()["longitude"] - 106.8321) < 0.001
        report_id = r_create.json()["id"]

        # Read & Update Report
        assert report_client.get(f"/api/reports/me/{report_id}", headers=warga_headers).status_code == 200
        r_upd = report_client.put(f"/api/reports/{report_id}", json={"title": "Pipa Bocor Margonda Edited"}, headers=warga_headers)
        assert r_upd.status_code == 200
        assert r_upd.json()["title"] == "Pipa Bocor Margonda Edited"

        # CRUD 4: Report Photos Create, Read, Update, Delete
        fake_png = io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * 64)
        p_create = report_client.post(
            f"/api/reports/{report_id}/photos",
            files={"file": ("bukti2.png", fake_png, "image/png")},
            data={"image_alt": "Foto tampak dekat"},
            headers=warga_headers,
        )
        assert p_create.status_code == 201
        photo_id = p_create.json()["id"]
        assert len(report_client.get(f"/api/reports/{report_id}/photos", headers=warga_headers).json()) >= 2

        p_upd = report_client.put(
            f"/api/reports/{report_id}/photos/{photo_id}",
            data={"image_alt": "Foto tampak dekat (diedit)"},
            headers=warga_headers,
        )
        assert p_upd.status_code == 200
        assert p_upd.json()["alt"] == "Foto tampak dekat (diedit)"

        assert report_client.delete(f"/api/reports/{report_id}/photos/{photo_id}", headers=warga_headers).status_code == 200

        # Buat laporan kedua khusus untuk uji Delete Report (CRUD 3 Delete)
        r_del_target = report_client.post("/api/reports", json=payload, headers=warga_headers).json()["id"]
        assert report_client.delete(f"/api/reports/{r_del_target}", headers=warga_headers).status_code == 200

    # =====================================================================
    # CRUD 6 (Articles) — public_service.py (Port 5003)
    # =====================================================================
    with TestClient(public_app) as public_client:
        a_create = public_client.post(
            "/api/articles",
            json={"title": f"Artikel Uji {suffix}", "category": "Edukasi Air", "status": "Draft"},
            headers=admin_headers,
        )
        assert a_create.status_code == 201
        aid = a_create.json()["id"]
        assert public_client.get("/api/articles").status_code == 200
        assert public_client.put(f"/api/articles/{aid}", json={"title": f"Artikel Edit {suffix}", "status": "Published"}, headers=admin_headers).status_code == 200
        assert public_client.delete(f"/api/articles/{aid}", headers=admin_headers).status_code == 200

    # =====================================================================
    # CRUD 5 (Report Responses) & CRUD 7 (Tickets) — admin_service.py (Port 5004)
    # =====================================================================
    with TestClient(admin_app) as admin_client:
        assert admin_client.post(f"/api/admin/reports/{report_id}/approve", headers=admin_headers).status_code == 200

        # CRUD 5: Report Responses Create, Read, Update, Delete
        resp_create = admin_client.post(
            f"/api/admin/reports/{report_id}/responses",
            json={"response_text": "Tim lapangan segera menuju lokasi."},
            headers=admin_headers,
        )
        assert resp_create.status_code == 201
        resp_list = admin_client.get(f"/api/admin/reports/{report_id}/responses", headers=admin_headers).json()
        assert len(resp_list) == 1
        resp_id = resp_list[0]["id"]

        resp_upd = admin_client.put(
            f"/api/admin/reports/{report_id}/responses/{resp_id}",
            json={"response_text": "Tim lapangan sudah tiba di lokasi."},
            headers=admin_headers,
        )
        assert resp_upd.status_code == 200
        assert "sudah tiba" in resp_upd.json()["adminResponses"][0]

        resp_del = admin_client.delete(
            f"/api/admin/reports/{report_id}/responses/{resp_id}",
            headers=admin_headers,
        )
        assert resp_del.status_code == 200
        assert len(resp_del.json()["adminResponses"]) == 0

        # CRUD 7: Tickets Create (by warga), Read (mine & admin), Update (admin), Delete (admin)
        t_create = admin_client.post(
            "/api/tickets",
            json={"subject": "Kendala unggah foto di HP", "priority": "Tinggi"},
            headers=warga_headers,
        )
        assert t_create.status_code == 201
        tid = t_create.json()["id"].lstrip("#")
        assert len(admin_client.get("/api/tickets/mine", headers=warga_headers).json()) >= 1
        assert admin_client.get("/api/tickets", headers=admin_headers).status_code == 200
        assert admin_client.put(f"/api/tickets/{tid}", json={"status": "Dijawab", "priority": "Sedang"}, headers=admin_headers).status_code == 200
        assert admin_client.delete(f"/api/tickets/{tid}", headers=admin_headers).status_code == 200
