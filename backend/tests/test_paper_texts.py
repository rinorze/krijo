"""DASH-023: each client paper's text comes from docs/business/papers, without the studio notes, and the admin fills
only the name, the reference and the enquiry's services. Lawyer papers stay locked."""

from app import papers
from app.starting_points import PAPERS
from tests.conftest import H
from tests.test_jobs import JOBS, LOCKED, add


def test_the_texts_are_built_from_the_documents():
    built = papers.build()
    assert built == papers.texts(), "run: python -m app.papers"
    assert list(built) == [k for k, *_ in PAPERS]
    assert all(t["sq"] for t in built.values())
    english = {k for k, t in built.items() if "en" in t}
    assert len(english) == 12 and {"enquiry", "first_payment", "case_study"} <= english and "welcome" not in english


def test_studio_notes_and_lawyer_questions_stay_out():
    for key, t in papers.texts().items():
        for lang in ("sq", "en"):
            text = t.get(lang, "")
            for word in ("Shënim në admin", "Shënim i brendshëm", "**", "Pyetje për juristin", "DRAFT", "Kur përdoret"):
                assert word not in text, (key, lang, word)
    incident = papers.texts()["incident"]
    assert incident["draft"] and incident["sq"].startswith("Njoftimi për klientin")
    assert "kush e verifikoi" not in papers.texts()["first_payment"]["sq"]


def test_fill_keeps_every_other_gap():
    r = papers.fill("first_payment", "sq", ref="KS-2026-007", contact="Arta Krasniqi")
    assert r["text"].startswith("Konfirmim pagese\n\nPërshëndetje Arta, më [data]")
    assert "KS-2026-007" in r["text"] and "[referenca]" not in r["text"]
    assert r["left"] == ["[data]", "[shuma]"]
    welcome = papers.fill("welcome", "sq", ref="KS-1", contact="Arta")["text"]
    assert welcome.startswith("Përshëndetje Arta,") and "miraton [emri]" in welcome
    assert "[ ]" not in papers.fill("case_study", "en", ref="KS-1")["left"]
    assert papers.fill("offer", "en", ref="KS-1")["text"].startswith("Hello [name],")


def test_copy_text_from_a_job(admin):
    lead = admin.post("/api/admin/leads", json={"business": "Vita", "contact_name": "Besa Gashi"}, headers=H).json()
    job = add(admin, ["website", "logo"], lead_id=lead["id"]).json()["job"]
    by_kind = {p["kind"]: p for p in job["papers"]}
    assert by_kind["enquiry"]["has_en"] and not by_kind["welcome"]["has_en"]
    sq = admin.get(f"/api/admin/job-papers/{by_kind['enquiry']['id']}/text").json()
    names = [s["name_en"] for s in job["services"]]
    assert sq["text"].startswith("Përshëndetje Besa, e morëm kërkesën tuaj për ")
    assert job["ref"] in sq["text"] and sq["lang"] == "sq" and not sq["draft"]
    # what the print page shows above the text
    assert (sq["title"], sq["ref"], sq["to"], sq["langs"]) == ("Pranimi i kërkesës", job["ref"], "Vita", ["sq", "en"])
    en = admin.get(f"/api/admin/job-papers/{by_kind['enquiry']['id']}/text", params={"lang": "en"}).json()
    assert en["text"] == (
        f"Hello Besa, we have received your request for {' and '.join(names)}. "
        f"Could you tell us a little about [first question for this service]? Your project reference is {job['ref']}."
    )
    assert en["left"] == ["[first question for this service]"]
    assert en["title"] == "Enquiry received"
    welcome = by_kind["welcome"]["id"]
    assert admin.get(f"/api/admin/job-papers/{welcome}/text", params={"lang": "en"}).status_code == 404
    assert admin.get(f"/api/admin/job-papers/{welcome}/text", params={"lang": "de"}).status_code == 422
    for kind in LOCKED:
        r = admin.get(f"/api/admin/job-papers/{by_kind[kind]['id']}/text")
        assert r.status_code == 409 and "lawyer" in r.json()["detail"]
    assert admin.get("/api/admin/job-papers/999999/text").status_code == 404
    assert admin.get(JOBS, params={"lead_id": lead["id"]}).json()[0]["papers"][0]["has_en"] is True


def test_copy_text_needs_the_owner(client):
    assert client.get("/api/admin/job-papers/1/text").status_code == 401
