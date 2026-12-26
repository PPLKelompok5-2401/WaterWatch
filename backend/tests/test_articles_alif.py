"""
Unit & Integration Test PR #7 (Alif):
Verifikasi endpoint Artikel Edukasi publik untuk Dashboard User & Halaman Artikel:
- Hanya artikel berstatus Published yang tampil saat query status=Published
- Artikel Draft tidak bocor pada filter pengguna
- Detail artikel & field content (isi artikel) tersimpan dan terbaca dengan benar
"""
import os
import sys
import uuid
from pathlib import Path
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from user_service import app as user_app
from public_service import app as public_app


def test_published_articles_visibility_and_content():
    admin_email = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@waterwatch.id")
    admin_pass = os.getenv("DEFAULT_ADMIN_PASSWORD", "AdminWaterWatch#2026")
    suffix = uuid.uuid4().hex[:6]

    with TestClient(user_app) as user_client, TestClient(public_app) as public_client:
        login_res = user_client.post("/api/login", json={"email": admin_email, "password": admin_pass})
        assert login_res.status_code == 200
        admin_headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

        # 1. Buat artikel Published dengan isi content lengkap
        pub_res = public_client.post(
            "/api/articles",
            json={
                "title": f"Panduan Air Bersih {suffix}",
                "category": "Edukasi Air",
                "content": "Langkah sederhana menjaga kejernihan air rumah tangga di Jabodetabek.",
                "status": "Published",
            },
            headers=admin_headers,
        )
        assert pub_res.status_code == 201
        pub_id = pub_res.json()["id"]
        assert "Jabodetabek" in pub_res.json()["content"]

        # 2. Buat artikel Draft (tidak boleh muncul di filter Published)
        draft_res = public_client.post(
            "/api/articles",
            json={
                "title": f"Draft Internal {suffix}",
                "category": "Sanitasi",
                "content": "Belum dipublikasikan.",
                "status": "Draft",
            },
            headers=admin_headers,
        )
        assert draft_res.status_code == 201
        draft_id = draft_res.json()["id"]

        # 3. Query publik dengan status=Published hanya mengembalikan artikel terbit
        list_pub = public_client.get("/api/articles", params={"status": "Published"})
        assert list_pub.status_code == 200
        pub_ids = [a["id"] for a in list_pub.json()]
        assert pub_id in pub_ids
        assert draft_id not in pub_ids

        # 4. Detail artikel per ID dapat dibaca tanpa login
        detail_res = public_client.get(f"/api/articles/{pub_id}")
        assert detail_res.status_code == 200
        assert detail_res.json()["title"] == f"Panduan Air Bersih {suffix}"

        # Cleanup
        assert public_client.delete(f"/api/articles/{pub_id}", headers=admin_headers).status_code == 200
        assert public_client.delete(f"/api/articles/{draft_id}", headers=admin_headers).status_code == 200
