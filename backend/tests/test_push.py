from app import push
from app.config import get_settings
from app.models import PushSubscription

from tests.conftest import H
SUB = {"endpoint": "https://push.example.com/abc123", "keys": {"p256dh": "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQ", "auth": "tBHItJI5svbpez7KI4CCXg"}, "device": "iPhone"}


def _keys(monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "vapid_public_key", "BPublicKeyForTests")
    monkeypatch.setattr(s, "vapid_private_key", "private-key-for-tests")


def test_subscribe_needs_server_keys(admin, monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "vapid_public_key", None)
    monkeypatch.setattr(s, "vapid_private_key", None)
    assert admin.get("/api/admin/push").json()["enabled"] is False
    assert admin.post("/api/admin/push", json=SUB, headers=H).status_code == 409


def test_subscribe_is_idempotent_and_listed(admin, db, monkeypatch):
    _keys(monkeypatch)
    assert admin.post("/api/admin/push", json=SUB, headers=H).status_code == 200
    assert admin.post("/api/admin/push", json=SUB, headers=H).status_code == 200
    st = admin.get("/api/admin/push").json()
    assert st["enabled"] and st["public_key"] == "BPublicKeyForTests"
    assert [d["device"] for d in st["devices"]] == ["iPhone"]


def test_owner_alert_pushes_and_drops_dead_devices(admin, client, db, monkeypatch):
    import pywebpush

    _keys(monkeypatch)
    admin.post("/api/admin/push", json=SUB, headers=H)
    admin.post("/api/admin/push", json={**SUB, "endpoint": "https://push.example.com/gone"}, headers=H)
    calls = []

    class Gone:
        status_code = 410

    def fake(subscription_info, data, **kw):
        calls.append((subscription_info["endpoint"], data))
        if subscription_info["endpoint"].endswith("/gone"):
            raise pywebpush.WebPushException("gone", response=Gone())

    monkeypatch.setattr(pywebpush, "webpush", fake)
    client.post("/api/public/leads", json={"name": "Ana", "business": "Furra Ana", "email": "ana@example.com", "services": ["Uebsajt"]})
    assert len(calls) == 2
    assert '"Lead i ri: Furra Ana"' in calls[0][1] and '"/admin/leads"' in calls[0][1]
    db.expire_all()
    assert [s.endpoint for s in db.query(PushSubscription)] == ["https://push.example.com/abc123"]


def test_plain_text_for_lock_screen():
    assert push.plain("<p>Hej&nbsp;<b>Ana</b></p><p>Rreth</p>") == "Hej Ana · Rreth"
    assert len(push.plain("x" * 500)) == 160
