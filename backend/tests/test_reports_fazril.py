"""
Unit Test Tahap 1 (Fazril): Validasi koordinat Jabodetabek & CRUD Reports di report_service.py.
End-to-end test 7 CRUD penuh akan dilengkapi di tests/test_microservices.py pada PR #7.
"""
import sys
from pathlib import Path
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from report_service import app as report_app, validate_jabodetabek_coords


def test_report_service_health_and_jabodetabek_bounds():
    with TestClient(report_app) as client:
        res = client.get("/")
        assert res.status_code == 200
        assert res.json()["service"] == "report_service"

    lat, lng = validate_jabodetabek_coords(-6.3728, 106.8321, "Depok")
    assert -6.80 <= lat <= -5.95
    assert 106.35 <= lng <= 107.30
