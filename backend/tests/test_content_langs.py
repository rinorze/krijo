"""DASH-026: page text is edited and published per language; the public API gives each language its own text."""

from tests.conftest import H


def test_each_language_is_drafted_and_published_on_its_own(admin, client):
    assert admin.put("/api/admin/content/home/en", json={"fields": {"h": "Websites that bring customers"}}, headers=H).status_code == 200
    r = admin.put("/api/admin/content/home/de", json={"fields": {"h": "Websites, die Kunden bringen"}}, headers=H).json()
    assert r["dirty"] == ["home"] and r["dirty_langs"] == {"home": ["de", "en"]}

    r = admin.post("/api/admin/content/home/publish?lang=en", headers=H).json()
    assert r["dirty_langs"] == {"home": ["de"]}
    assert client.get("/api/public/content?lang=en").json() == {"home": {"h": "Websites that bring customers"}}
    assert client.get("/api/public/content?lang=de").json() == {}  # still a draft
    assert client.get("/api/public/content?lang=sq").json() == {}

    r = admin.post("/api/admin/content/home/discard?lang=de", headers=H).json()
    assert r["dirty_langs"] == {} and r["pages"]["home"]["de"]["h"]["draft"] == ""
    assert admin.post("/api/admin/content/home/publish?lang=mk", headers=H).status_code == 404


def test_publish_without_a_language_still_publishes_them_all(admin, client):
    admin.put("/api/admin/content/pricing/sq", json={"fields": {"sub": "Çmime fikse."}}, headers=H)
    admin.put("/api/admin/content/pricing/en", json={"fields": {"sub": "Fixed prices."}}, headers=H)
    assert admin.post("/api/admin/content/pricing/publish", headers=H).json()["dirty_langs"] == {}
    assert client.get("/api/public/content?lang=sq").json()["pricing"]["sub"] == "Çmime fikse."
    assert client.get("/api/public/content?lang=en").json()["pricing"]["sub"] == "Fixed prices."
