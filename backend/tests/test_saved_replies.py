"""DASH-025: saved replies A to E come from emails-sq.md, can be edited and reset, never promise a reply time,
and set F stays locked until the lawyer answers."""

from app import replies
from app.models import AuditLog
from tests.conftest import H


def test_the_library_is_built_from_the_document():
    built = replies.parse(replies.SOURCE.read_text("utf-8"))
    assert built == replies.defaults(), "run: python -m app.replies"
    assert [g["key"] for g in built["groups"]] == list("ABCDE")
    ids = [i["id"] for g in built["groups"] for i in g["items"]]
    assert ids[:2] == ["A1", "A2"] and "B12" in ids and not any(i.startswith("F") for i in ids)
    assert all(i["text"] for g in built["groups"] for i in g["items"])
    assert built["locked"]["key"] == "F" and "lawyer" in built["locked"]["note"]


def test_no_default_reply_promises_a_reply_time():
    assert [i for i, x in replies.by_id().items() if replies.TIMING.search(x["text"])] == []
    for bad in ("Brenda [DITA] ju shkruajmë", "Ju kthejmë përgjigje brenda 2 ditësh.", "We reply within 24 hours", "Ju shkruajmë [ORA]"):
        assert replies.TIMING.search(bad), bad
    for fine in ("Mbështetja përfundon më [data].", "brenda një muaji nga publikimi", "brenda faqes"):
        assert not replies.TIMING.search(fine), fine


def test_edit_reset_and_refusals(admin, db):
    lib = admin.get("/api/admin/replies").json()
    b2 = next(i for g in lib["groups"] for i in g["items"] if i["id"] == "B2")
    assert b2["edited"] is False and b2["text"] == b2["default_text"]
    assert "text" not in lib["locked"]  # set F has no text to copy

    r = admin.put("/api/admin/replies/B2", json={"text": "  Start kushton 290 €.  "}, headers=H)
    assert r.status_code == 200, r.text
    b2 = next(i for g in r.json()["groups"] for i in g["items"] if i["id"] == "B2")
    assert (b2["edited"], b2["text"]) == (True, "Start kushton 290 €.")

    r = admin.put("/api/admin/replies/B2", json={"text": "Ju shkruajmë brenda [DITA]."}, headers=H)
    assert r.status_code == 422 and "në ditë pune" in r.json()["detail"]
    assert admin.put("/api/admin/replies/F1", json={"text": "Përshëndetje"}, headers=H).status_code == 404
    assert admin.put("/api/admin/replies/B2", json={"text": ""}, headers=H).status_code == 422

    r = admin.delete("/api/admin/replies/B2", headers=H)
    b2 = next(i for g in r.json()["groups"] for i in g["items"] if i["id"] == "B2")
    assert b2["edited"] is False and b2["text"] == b2["default_text"]
    assert [x.action for x in db.query(AuditLog).filter(AuditLog.action.like("reply.%")).order_by(AuditLog.id)] == ["reply.edit", "reply.reset"]


def test_replies_need_a_signed_in_admin(client):
    assert client.get("/api/admin/replies", headers=H).status_code in (401, 403)
    assert client.put("/api/admin/replies/B2", json={"text": "x"}, headers=H).status_code in (401, 403)
