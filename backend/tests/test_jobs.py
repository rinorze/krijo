"""Starting points, jobs and the client papers checklist."""

import copy
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from pathlib import Path

import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from sqlalchemy import CheckConstraint, inspect, select, text, update
from sqlalchemy.engine import make_url

from app import models, starting_points
from app.config import get_settings
from app.db import Base, SessionLocal, engine, utcnow
from app.util import today_local
from tests.conftest import H

SP = "/api/admin/starting-points"
KEYS = ["website", "store", "redesign", "software", "mobile", "logo", "branding", "rebranding", "chatbot", "agent", "seo", "social", "care"]
LISTS = ["questions", "access", "checks", "included", "not_included", "client_tasks", "steps", "handover", "drafts"]
READY = {
    "checklist": "Pages, forms, speed and backups checked",
    "sample_url": "https://example.com/koncept",
    "limits": "Up to 10 pages",
    "confirmed": {"checklist": True, "sample": True, "limits": True, "price": True},
}


def edit(sp: dict, **changes) -> dict:
    body = {k: copy.deepcopy(sp[k]) for k in ("name_en", "name_sq", "status", "price_type", "content", "delivery")}
    return {**body, **changes}


# ---------------------------------------------------------------- starting points


def test_all_starting_points_load_once_and_keep_edits(admin):
    first = admin.get(SP).json()
    assert [s["key"] for s in first] == KEYS
    assert all(len(s["content"]["first"][lang]) == 2 for s in first for lang in ("sq", "en", "de"))
    assert all(s["content"][part] for s in first for part in LISTS)
    assert not any(s["status"] == "available" for s in first)
    saved = admin.put(f"{SP}/website", json=edit(first[0], name_en="My website"), headers=H).json()
    assert saved["version"] == 2
    again = admin.get(SP).json()
    assert len(again) == 13
    assert again[0]["name_en"] == "My website"


def test_changing_only_the_status_keeps_the_version(admin):
    sp = admin.get(SP).json()[0]
    assert admin.put(f"{SP}/website", json=edit(sp, status="ask"), headers=H).json()["version"] == 1


@pytest.mark.parametrize("missing", ["checklist", "sample_url", "limits", "c:checklist", "c:sample", "c:limits", "c:price"])
def test_available_now_needs_every_detail_and_tick(admin, missing):
    sp = admin.get(SP).json()[0]
    delivery = copy.deepcopy(READY)
    if missing.startswith("c:"):
        delivery["confirmed"][missing[2:]] = False
    else:
        delivery[missing] = "  "
    assert admin.put(f"{SP}/website", json=edit(sp, status="available", delivery=delivery), headers=H).status_code == 422
    assert admin.get(SP).json()[0]["status"] == "brief"


def test_available_service_cannot_lose_a_check(admin):
    sp = admin.get(SP).json()[0]
    ok = admin.put(f"{SP}/website", json=edit(sp, status="available", delivery=READY), headers=H)
    assert ok.status_code == 200
    less = copy.deepcopy(READY)
    less["confirmed"]["price"] = False
    assert admin.put(f"{SP}/website", json=edit(ok.json(), delivery=less), headers=H).status_code == 422
    assert admin.get(SP).json()[0]["delivery"] == READY


@pytest.mark.parametrize("url", ["javascript:alert(1)", "example.com", "https://"])
def test_sample_link_must_be_a_web_address(admin, url):
    sp = admin.get(SP).json()[0]
    assert admin.put(f"{SP}/website", json=edit(sp, delivery={**READY, "sample_url": url}), headers=H).status_code == 422


def test_unknown_starting_point_is_not_found(admin):
    sp = admin.get(SP).json()[0]
    assert admin.put(f"{SP}/nothing", json=edit(sp), headers=H).status_code == 404


def test_starting_points_hold_no_prices_or_promises(admin):
    data = admin.get(SP).json()
    assert len(data) == 13
    text = json.dumps(data, ensure_ascii=False).lower().replace("mos na dërgoni fjalëkalime", "")
    for word in ("€", "password", "fjalëkalim", "passwort", "invoice", "faturë", "iban", "tvsh", "24 orë", "brenda ditës", "telefonatë"):
        assert word not in text, word


def test_starting_points_need_the_owner_and_the_csrf_header(client):
    assert client.get(SP).status_code == 401
    assert client.put(f"{SP}/website", json={}, headers=H).status_code == 401


def test_starting_point_changes_need_the_csrf_header(admin):
    sp = admin.get(SP).json()[0]
    assert admin.put(f"{SP}/website", json=edit(sp)).status_code == 403


# ---------------------------------------------------------------- jobs, services and papers

JOBS = "/api/admin/jobs"
LOCKED = {"agreement", "service_pages", "data_agreement", "consumer_info", "care_plan", "case_study"}


def new_lead(admin, name="Vita") -> int:
    return admin.post("/api/admin/leads", json={"business": name}, headers=H).json()["id"]


def add(admin, keys, **body):
    return admin.post(JOBS, json={"keys": keys, **body}, headers=H)


def new_job(admin, keys=("website",)) -> tuple[int, dict]:
    lead_id = new_lead(admin)
    r = add(admin, list(keys), lead_id=lead_id)
    assert r.status_code == 200, r.text
    return lead_id, r.json()["job"]


def patch_service(admin, service_id, **body):
    return admin.patch(f"/api/admin/job-services/{service_id}", json=body, headers=H)


def patch_paper(admin, paper_id, status):
    return admin.patch(f"/api/admin/job-papers/{paper_id}", json={"status": status}, headers=H)


def jobs_of(admin, **owner):
    r = admin.get(JOBS, params=owner)
    assert r.status_code == 200, r.text
    return r.json()


def test_one_job_holds_several_services_and_25_papers(admin):
    lead_id, job = new_job(admin, ["website", "logo"])
    assert re.fullmatch(r"KS-\d{4}-001", job["ref"])
    assert [s["key"] for s in job["services"]] == ["website", "logo"]
    assert all(s["status"] == "gathering" and s["price_eur"] is None for s in job["services"])
    assert len(job["papers"]) == len({p["kind"] for p in job["papers"]}) == 25
    assert all(p["status"] == "not_sent" and p["dates"] == {} for p in job["papers"])
    assert {p["kind"] for p in job["papers"] if p["locked"]} == LOCKED
    assert jobs_of(admin, lead_id=lead_id) == [job]


def test_a_client_can_have_jobs_too(admin):
    client_id = admin.post("/api/admin/clients", json={"name": "Vita", "email": "vita@example.com"}, headers=H).json()["id"]
    job = add(admin, ["seo"], client_id=client_id).json()["job"]
    assert jobs_of(admin, client_id=client_id) == [job]


def test_adding_to_a_job_keeps_its_reference(admin):
    lead_id, job = new_job(admin)
    more = add(admin, ["logo"], lead_id=lead_id, job_id=job["id"]).json()["job"]
    assert more["id"] == job["id"] and more["ref"] == job["ref"]
    assert [s["key"] for s in more["services"]] == ["website", "logo"]
    assert len(more["papers"]) == 25
    assert len(jobs_of(admin, lead_id=lead_id)) == 1


def test_job_must_belong_to_the_chosen_owner(admin):
    _, job = new_job(admin)
    other = new_lead(admin, "Other")
    assert add(admin, ["logo"], lead_id=other, job_id=job["id"]).status_code == 404
    assert jobs_of(admin, lead_id=other) == []


@pytest.mark.parametrize("target", [{}, {"lead_id": 1, "client_id": 1}])
def test_a_job_needs_exactly_one_owner(admin, target):
    assert add(admin, ["website"], **target).status_code == 422
    assert admin.get(JOBS, params=target).status_code == 422


def test_unknown_owners_and_services_are_refused(admin):
    lead_id = new_lead(admin)
    assert add(admin, ["website", "nothing"], lead_id=lead_id).status_code == 422
    assert add(admin, [], lead_id=lead_id).status_code == 422
    assert add(admin, ["website"], lead_id=lead_id + 999).status_code == 404
    assert admin.get(JOBS, params={"client_id": 999}).status_code == 404
    assert jobs_of(admin, lead_id=lead_id) == []


def test_the_same_service_asks_first(admin):
    lead_id, job = new_job(admin)
    # a new job and the same job both count, and the other new service isn't saved either
    for extra in ({}, {"job_id": job["id"]}):
        asked = add(admin, ["website", "logo"], lead_id=lead_id, **extra).json()
        assert asked == {"job": None, "duplicates": ["Website"]}
    assert jobs_of(admin, lead_id=lead_id) == [job]
    second = add(admin, ["website"], lead_id=lead_id, allow_duplicate=True).json()["job"]
    assert second["ref"].endswith("-002")
    assert len(jobs_of(admin, lead_id=lead_id)) == 2


def test_picking_a_service_twice_in_one_step_adds_it_once(admin):
    _, job = new_job(admin, ["website", "website"])
    assert [s["key"] for s in job["services"]] == ["website"]


def test_editing_a_starting_point_does_not_change_existing_work(admin):
    lead_id, job = new_job(admin)
    sp = admin.get(SP).json()[0]
    content = {**sp["content"], "questions": ["Only this one?"]}
    saved = admin.put(f"{SP}/website", json=edit(sp, name_en="New name", content=content), headers=H).json()
    assert saved["version"] == 2
    assert jobs_of(admin, lead_id=lead_id) == [job]
    new = add(admin, ["website"], lead_id=lead_id, allow_duplicate=True).json()["job"]["services"][0]
    assert (new["name_en"], new["version"], new["content"]["questions"]) == ("New name", 2, ["Only this one?"])


def test_jobs_created_at_the_same_time_get_different_references():
    def one(_):
        with SessionLocal() as s:
            ref = starting_points.next_ref(s)
            s.commit()
            return ref

    with ThreadPoolExecutor(8) as pool:
        refs = list(pool.map(one, range(8)))
    assert sorted(r.rsplit("-", 1)[1] for r in refs) == [f"{n:03}" for n in range(1, 9)]


def test_references_keep_counting_past_999(db):
    year = today_local(db).year
    db.add(models.JobCounter(year=year, last=999))
    db.commit()
    assert starting_points.next_ref(db) == f"KS-{year}-1000"


def test_the_same_service_added_at_the_same_time_still_asks(admin, db):
    """Another save is adding Website to this lead. Ours has to wait for it, then ask."""
    admin.get(SP)
    lead_id = new_lead(admin)
    db.scalar(select(models.Lead).where(models.Lead.id == lead_id).with_for_update())
    with ThreadPoolExecutor(1) as pool:
        ours = pool.submit(add, admin, ["website"], lead_id=lead_id)
        time.sleep(0.8)
        assert not ours.done()
        sp = db.scalar(select(models.StartingPoint).where(models.StartingPoint.key == "website"))
        job = models.Job(ref="KS-2000-001", lead_id=lead_id)
        db.add(job)
        db.flush()
        copied = {k: getattr(sp, k) for k in ("key", "name_en", "name_sq", "version", "content", "price_type")}
        db.add(models.JobService(job_id=job.id, **copied))
        db.commit()
        assert ours.result(10).json() == {"job": None, "duplicates": ["Website"]}


def test_answers_and_ticks_saved_together_are_all_kept(admin, db):
    """Another save is changing this service. Ours has to wait for it and keep its answer and tick."""
    lead_id, job = new_job(admin)
    service_id = job["services"][0]["id"]
    row = db.scalar(select(models.JobService).where(models.JobService.id == service_id).with_for_update())
    with ThreadPoolExecutor(1) as pool:
        ours = pool.submit(
            patch_service, admin, service_id, answer={"key": "questions:1", "text": "Ours"}, tick={"key": "checks:1", "done": True}
        )
        time.sleep(0.8)
        assert not ours.done()
        row.answers = {"questions:0": "Theirs"}
        row.ticks = ["checks:0"]
        db.commit()
        assert ours.result(10).status_code == 200
    saved = jobs_of(admin, lead_id=lead_id)[0]["services"][0]
    assert saved["answers"] == {"questions:0": "Theirs", "questions:1": "Ours"}
    assert sorted(saved["ticks"]) == ["checks:0", "checks:1"]


def test_answers_and_ticks_can_be_cleared(admin):
    _, job = new_job(admin)
    sid = job["services"][0]["id"]
    saved = patch_service(admin, sid, answer={"key": "first:0", "text": " Rezervime "}, tick={"key": "steps:0", "done": True}).json()
    assert saved["answers"] == {"first:0": "Rezervime"} and saved["ticks"] == ["steps:0"]
    assert patch_service(admin, sid, tick={"key": "steps:0", "done": True}).json()["ticks"] == ["steps:0"]
    cleared = patch_service(admin, sid, answer={"key": "first:0", "text": "  "}, tick={"key": "steps:0", "done": False}).json()
    assert cleared["answers"] == {} and cleared["ticks"] == []


@pytest.mark.parametrize("key", ["checks:99", "questions:-1", "questions:01", "questions:²", "name:0", "questions", "first:2", ""])
def test_bad_keys_are_refused(admin, key):
    lead_id, job = new_job(admin)
    sid = job["services"][0]["id"]
    assert patch_service(admin, sid, answer={"key": key, "text": "x"}, status="ready").status_code == 422
    assert patch_service(admin, sid, tick={"key": key, "done": True}, status="ready").status_code == 422
    assert jobs_of(admin, lead_id=lead_id) == [job]


def test_answers_and_ticks_use_their_own_lists(admin):
    _, job = new_job(admin)
    sid = job["services"][0]["id"]
    assert patch_service(admin, sid, answer={"key": "checks:0", "text": "x"}).status_code == 422
    assert patch_service(admin, sid, tick={"key": "questions:0", "done": True}).status_code == 422


def test_price_is_never_zero_and_no_plan_starts(admin, db):
    _, job = new_job(admin, ["care"])
    sid = job["services"][0]["id"]
    assert patch_service(admin, sid, price_eur=450).json()["price_eur"] == 450
    for bad in (0, -5, 10.5, True, "450"):
        assert patch_service(admin, sid, price_eur=bad).status_code == 422, bad
    kept = patch_service(admin, sid, status="checking").json()
    assert kept["price_eur"] == 450 and kept["status"] == "checking"
    assert patch_service(admin, sid, price_eur=None).json()["price_eur"] is None
    assert db.scalars(select(models.Subscription)).all() == []


@pytest.mark.parametrize("body", [{"status": "done"}, {"status": None}, {"price_type": "free"}, {"price_type": None}])
def test_unknown_service_values_are_refused(admin, body):
    _, job = new_job(admin)
    assert patch_service(admin, job["services"][0]["id"], **body).status_code == 422


def test_paper_status_and_dates(admin, db):
    _, job = new_job(admin)
    offer = next(p for p in job["papers"] if p["kind"] == "offer")
    today = today_local(db).isoformat()
    assert patch_paper(admin, offer["id"], "sent").json()["dates"] == {"sent": today}
    waiting = patch_paper(admin, offer["id"], "waiting").json()
    assert waiting["status"] == "waiting" and waiting["dates"] == {"sent": today, "waiting": today}
    assert patch_paper(admin, offer["id"], "signed").status_code == 422
    cleared = patch_paper(admin, offer["id"], "not_sent").json()
    assert cleared["status"] == "not_sent" and cleared["dates"] == {}


def test_agreements_stay_locked(admin):
    lead_id, job = new_job(admin)
    locked = [p for p in job["papers"] if p["kind"] in LOCKED]
    assert len(locked) == 6
    for p in locked:
        assert patch_paper(admin, p["id"], "sent").status_code == 409, p["kind"]
    assert jobs_of(admin, lead_id=lead_id) == [job]


def test_job_changes_are_in_the_audit_log(admin, db):
    lead_id, job = new_job(admin)
    sid = job["services"][0]["id"]
    patch_service(admin, sid, price_eur=490, status="ready")
    patch_service(admin, sid, answer={"key": "first:0", "text": "Private answer"})
    patch_paper(admin, next(p["id"] for p in job["papers"] if p["kind"] == "offer"), "sent")
    add(admin, ["logo"], lead_id=lead_id, job_id=job["id"])
    rows = db.scalars(select(models.AuditLog).order_by(models.AuditLog.id)).all()
    log = [(a.action, a.detail) for a in rows if a.action.startswith("job.")]
    assert [a for a, _ in log] == ["job.create", "job.service", "job.paper", "job.add"]
    assert all(job["ref"] in d for _, d in log)
    assert "490" in log[1][1] and "ready" in log[1][1]
    assert not any("Private answer" in d for _, d in log)


def test_jobs_need_the_owner(client):
    assert client.get(JOBS, params={"lead_id": 1}).status_code == 401
    assert client.post(JOBS, json={}, headers=H).status_code == 401
    assert client.patch("/api/admin/job-services/1", json={}, headers=H).status_code == 401
    assert client.patch("/api/admin/job-papers/1", json={}, headers=H).status_code == 401


def test_job_changes_need_the_csrf_header(admin):
    _, job = new_job(admin)
    assert admin.post(JOBS, json={}).status_code == 403
    assert admin.patch(f"/api/admin/job-services/{job['services'][0]['id']}", json={}).status_code == 403
    assert admin.patch(f"/api/admin/job-papers/{job['papers'][0]['id']}", json={}).status_code == 403


def test_unknown_services_and_papers_are_not_found(admin):
    assert patch_service(admin, 999, status="ready").json() == {"detail": "Not found."}
    assert patch_paper(admin, 999, "sent").json() == {"detail": "Not found."}


# ---------------------------------------------------------------- keeping work safe when leads change


def convert(admin, lead_id, **body) -> int:
    r = admin.post(f"/api/admin/leads/{lead_id}/convert", json=body, headers=H)
    assert r.status_code == 200, r.text
    return r.json()["client_id"]


@pytest.mark.parametrize("existing", [False, True])
def test_converting_a_lead_moves_its_work(admin, existing):
    older, body = [], {}
    if existing:
        body["client_id"] = admin.post("/api/admin/clients", json={"name": "Vita", "email": "v@example.com"}, headers=H).json()["id"]
        older = [add(admin, ["website"], client_id=body["client_id"]).json()["job"]]
    lead_id, job = new_job(admin)
    patch_service(admin, job["services"][0]["id"], answer={"key": "first:0", "text": "Rezervime"})
    before = jobs_of(admin, lead_id=lead_id)
    client_id = convert(admin, lead_id, **body)
    assert jobs_of(admin, client_id=client_id) == older + before


def test_deleting_leads_keeps_client_work_only(admin, db):
    kept_lead, kept = new_job(admin)
    client_id = convert(admin, kept_lead, new=True)
    gone_lead, _ = new_job(admin, ["logo"])
    for lead_id in (kept_lead, gone_lead):
        assert admin.delete(f"/api/admin/leads/{lead_id}", headers=H).status_code == 200
    assert jobs_of(admin, client_id=client_id) == [kept]
    assert db.scalars(select(models.Job.ref)).all() == [kept["ref"]]
    assert db.scalars(select(models.JobService.key)).all() == ["website"]
    assert len(db.scalars(select(models.JobPaper.id)).all()) == 25


def test_a_deleted_job_number_is_not_used_again(admin):
    lead_id, first = new_job(admin)
    admin.delete(f"/api/admin/leads/{lead_id}", headers=H)
    _, second = new_job(admin)
    assert first["ref"].endswith("-001") and second["ref"].endswith("-002")


def test_work_added_to_a_converted_lead_goes_to_the_client(admin):
    lead_id, job = new_job(admin)
    client_id = convert(admin, lead_id)
    assert add(admin, ["website"], lead_id=lead_id).json()["duplicates"] == ["Website"]
    new = add(admin, ["logo"], lead_id=lead_id).json()["job"]
    assert jobs_of(admin, client_id=client_id) == [job, new]
    assert jobs_of(admin, lead_id=lead_id) == [job, new]


@pytest.mark.parametrize("change", ["nothing", "add", "answer", "paper"])
def test_cleanup_keeps_a_lead_with_recent_work(admin, db, change):
    lead_id, job = new_job(admin)
    old = utcnow() - timedelta(days=400)
    db.execute(update(models.Lead).where(models.Lead.id == lead_id).values(updated_at=old))
    db.commit()
    if change == "add":
        add(admin, ["logo"], lead_id=lead_id, job_id=job["id"])
    if change == "answer":
        patch_service(admin, job["services"][0]["id"], answer={"key": "first:0", "text": "Po"})
    if change == "paper":
        patch_paper(admin, next(p["id"] for p in job["papers"] if p["kind"] == "offer"), "sent")
    r = admin.get("/api/cron/reminders", headers={"Authorization": "Bearer test-cron-secret"})
    assert r.json()["leads_deleted"] == (1 if change == "nothing" else 0)
    assert len(db.scalars(select(models.Job.id)).all()) == (0 if change == "nothing" else 1)


def test_work_added_while_a_lead_is_converted_still_moves(admin, db):
    """Another save is adding a job to this lead. Converting has to wait for it and move that job too."""
    lead_id = new_lead(admin)
    db.scalar(select(models.Lead).where(models.Lead.id == lead_id).with_for_update())
    with ThreadPoolExecutor(1) as pool:
        ours = pool.submit(convert, admin, lead_id)
        time.sleep(0.8)
        assert not ours.done()
        db.add(models.Job(ref="KS-2000-001", lead_id=lead_id))
        db.commit()
        client_id = ours.result(10)
    assert [j["ref"] for j in jobs_of(admin, client_id=client_id)] == ["KS-2000-001"]


@pytest.mark.parametrize("kind", ["service", "paper"])
def test_saving_work_while_its_lead_is_deleted_is_not_found(admin, db, kind):
    """Both take the lead's lock first. Otherwise each could wait for the other, and one would fail."""
    lead_id, job = new_job(admin)
    lead = db.scalar(select(models.Lead).where(models.Lead.id == lead_id).with_for_update())
    with ThreadPoolExecutor(1) as pool:
        if kind == "service":
            ours = pool.submit(patch_service, admin, job["services"][0]["id"], answer={"key": "first:0", "text": "Po"})
        else:
            ours = pool.submit(patch_paper, admin, next(p["id"] for p in job["papers"] if p["kind"] == "offer"), "sent")
        time.sleep(0.8)
        assert not ours.done()
        db.delete(lead)
        db.commit()
        assert ours.result(10).status_code == 404


# ---------------------------------------------------------------- database update

NEW_TABLES = {"starting_points", "job_counters", "jobs", "job_services", "job_papers"}


def drop_everything():
    Base.metadata.drop_all(engine)
    with engine.begin() as c:
        c.execute(text("DROP TABLE IF EXISTS alembic_version"))


def test_migrations_match_the_models():
    """The models build the test tables, but production is built by the migrations. They have to agree."""
    url = make_url(get_settings().database_url)  # what the migrations use; conftest checked the engine is a test database
    assert (url.host, url.port, url.database) == (engine.url.host, engine.url.port, engine.url.database)
    cfg = Config()  # no alembic.ini: its logging setup would turn off loggers for the other tests
    cfg.set_main_option("script_location", str(Path(__file__).resolve().parent.parent / "alembic"))
    drop_everything()
    try:
        command.upgrade(cfg, "head")
        with engine.connect() as c:
            assert NEW_TABLES <= set(inspect(c).get_table_names())
            only_new = {"include_name": lambda name, kind, _: kind != "table" or name in NEW_TABLES}
            only_new["include_object"] = lambda obj, name, kind, *_: kind != "table" or name in NEW_TABLES
            assert compare_metadata(MigrationContext.configure(c, opts=only_new), Base.metadata) == []
            # the comparison above doesn't look at check rules
            for table in ("jobs", "job_services"):
                rules = {x["name"] for x in inspect(c).get_check_constraints(table)}
                assert rules == {x.name for x in Base.metadata.tables[table].constraints if isinstance(x, CheckConstraint)}
        command.downgrade(cfg, "c4d9a1e7b520")
        with engine.connect() as c:
            left = set(inspect(c).get_table_names())
        assert not NEW_TABLES & left
        later = {"do_not_contact", "proposals", "proposal_items"}  # added by later migrations, so they are gone too
        assert left == set(Base.metadata.tables) - NEW_TABLES - later | {"alembic_version"}
    finally:
        drop_everything()
