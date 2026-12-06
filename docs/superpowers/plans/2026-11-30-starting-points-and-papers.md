# Starting Points and Papers Checklist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let Rinor add one or more services to a lead or client and get a ready checklist for each, plus a tracker for the 25 client papers.

**Architecture:** A new router, `admin_jobs.py`, works with five new tables. A job belongs to **either** a lead or a client, never both. Converting the lead moves its jobs to the client. Adding a service saves a full copy of its starting point. One React component, `Jobs.tsx`, is used in both the lead and client panels. Starting points are edited on the Templates page.

**Tech Stack:** FastAPI, SQLAlchemy 2, Alembic, Postgres; Next.js 16 client components and the existing admin UI parts. No new packages.

**Spec:** `docs/superpowers/specs/2026-11-30-services-and-client-papers-design.md` ("Part 1 in detail")

**Execution:** Native, in this session. Rinor approved the spec and part 1 on 30 Nov 2026, with "I'll write the build steps and start part 1" as the offer. **Deploying and changing the production database need a separate yes.**

## Global Constraints

- Nothing is ever sent. Copy only copies text. Drafts never include passwords, reply-time promises, calls, invoices, VAT or bank details.
- Custom work has no price until Rinor enters one. A price is a whole number of euros from 1 up, or empty. Never show €0. Part 1 never creates a monthly plan (`Subscription`).
- Starting points hold no price numbers. `frontend/src/content/prices.json` stays the public price list.
- Service statuses: `available`, `brief`, `ask`, `off`. They don't change the public website.
- `available` needs a delivery checklist, an `http(s)` sample link and known limits, plus a tick for checklist, sample, limits and price.
- Paper statuses: `not_sent`, `sent`, `waiting`, `done`. Agreements stay locked and always answer 409.
- References look like `KS-2026-014`: the studio's local year, then a counter for that year with at least three digits. Numbers are never reused.
- Every route needs `current_admin` and `require_csrf_header`. Changes to services, prices and statuses go in the audit log.
- `DESIGN.md` styles. No sideways scrolling at 320, 360, 390, 414, 768, 834, 1024, 1280, 1440 or 1920. Everything works with the keyboard.
- Run the database update (`alembic upgrade head`) **before** this code goes live.

## Review Focus

1. **An old lead with recent work:** changing a job updates `lead.updated_at`, so the 12-month cleanup keeps the lead. Test in Task 3.
2. **Deleting a converted lead:** the client's jobs stay. Deleting a lead that wasn't converted deletes its jobs. Test in Task 3.
3. **Two quick changes to different answers on one service:** both are kept. Test in Task 2.
4. **Adding work to a lead that's already a client:** the job goes to the client. Test in Task 3.
5. **A bad answer or tick key, such as `checks:99`:** returns 422 and saves nothing. Test in Task 2.

## Files

| File | What it does |
|---|---|
| `backend/app/starting_points.py` (new) | The 13 starting points, the 25 papers, `ensure_starting_points`, and `next_ref` |
| `backend/app/routers/admin_jobs.py` (new) | All the new routes and their responses |
| `backend/app/models.py` | `StartingPoint`, `JobCounter`, `Job`, `JobService`, `JobPaper` |
| `backend/app/routers/admin_crm.py` | `convert_lead` locks the lead and moves its jobs |
| `backend/app/main.py` | Adds the router |
| `backend/alembic/versions/d41f7a90c6e5_jobs_and_starting_points.py` (new) | The new tables, after `c4d9a1e7b520` |
| `backend/tests/test_jobs.py` (new) | Backend tests |
| `frontend/src/admin/Jobs.tsx` (new) | The work section used for leads and clients |
| `frontend/src/admin/StartingPoints.tsx` (new) | The starting point list and editor |
| `frontend/src/admin/{Leads,Clients,Templates}.tsx`, `components/admin/admin.css` | Where the new parts appear, and their styles |

---

### Task 1: Starting points

**Files:** create `starting_points.py`, `admin_jobs.py`, `test_jobs.py`; change `models.py`, `main.py`

**Interfaces, produces:**
- `StartingPoint(id, key unique, name_en, name_sq, grp, status, price_type, content: dict, delivery: dict, version: int, position: int)`
- `content` has `first: {sq: [2], en: [2], de: [2]}`, then the lists `questions, access, checks, included, not_included, client_tasks, steps, handover`, then `drafts: [{title, text}]`
- `delivery` has `{checklist, sample_url, limits}` as text and `confirmed: {checklist, sample, limits, price}` as true or false
- `ensure_starting_points(db: Session) -> None` adds missing keys with `INSERT … ON CONFLICT DO NOTHING`. It never updates a saved row.
- `GET /api/admin/starting-points`, `PUT /api/admin/starting-points/{key}`. A change to names, price type or content adds 1 to `version`.

- [ ] **Step 1: Write the failing tests**

```python
KEYS = ["website", "store", "redesign", "software", "mobile", "logo", "branding", "rebranding", "chatbot", "agent", "seo", "social", "care"]

def test_all_starting_points_load_once_and_keep_edits(admin):
    first = admin.get(SP).json()
    assert [s["key"] for s in first] == KEYS
    assert all(len(s["content"]["first"][lang]) == 2 for s in first for lang in ("sq", "en", "de"))
    assert all(s["content"][part] for s in first for part in LISTS)
    body = edit(first[0], name_en="My website")
    assert admin.put(f"{SP}/website", json=body, headers=H).json()["version"] == 2
    again = admin.get(SP).json()
    assert len(again) == 13 and again[0]["name_en"] == "My website"

def test_available_now_needs_every_detail_and_tick(admin):      # each missing part → 422; all present → 200
def test_available_service_cannot_lose_a_check(admin):           # unticking while available → 422
def test_sample_link_must_be_a_web_address(admin):               # "javascript:alert(1)" → 422
def test_starting_points_hold_no_prices_or_promises():           # no "€", "password", "fjalëkalim", "invoice", "faturë", "24 or" in SERVICES
def test_jobs_routes_need_the_owner_and_the_csrf_header(client, admin):  # signed out → 401; PUT without H → 403
```

- [ ] **Step 2:** Run `.venv/Scripts/python.exe -m pytest tests/test_jobs.py -q`. Expected: it fails because the routes return 404.
- [ ] **Step 3:** Add the model, the content, `ensure_starting_points` and both routes. Starting statuses: `software` and `mobile` are `ask`; the rest are `brief`. Nothing starts as `available`. Price types: `software`, `mobile`, `rebranding` and `agent` are `brief`; `logo` and `branding` are `fixed`; the rest are `from`.
- [ ] **Step 4:** Run the same tests. Expected: they pass.

### Task 2: Jobs, services and papers

**Files:** change `models.py`, `starting_points.py`, `admin_jobs.py`, `test_jobs.py`

**Interfaces, produces:**
- `Job(id, ref unique, lead_id → leads CASCADE, client_id → clients CASCADE, created_at)`, with a check that exactly one owner is set
- `JobService(id, job_id, key, name_en, name_sq, version, content copy, answers: dict, ticks: list, price_type, price_eur: int | None, status)`. Statuses are `gathering`, `checking`, `ready` and `stopped`. The database also requires `price_eur > 0`.
- `JobPaper(id, job_id, kind, status, dates: dict)`, unique on `(job_id, kind)`; `JobCounter(year primary key, last)`
- `PAPERS: list[(kind, name, stage, locked)]`, 25 rows. Locked: `agreement`, `service_pages`, `data_agreement`, `consumer_info`, `care_plan`, `case_study`.
- `next_ref(db: Session) -> str` uses one `INSERT … ON CONFLICT (year) DO UPDATE SET last = last + 1 RETURNING last`
- `GET /api/admin/jobs?lead_id=|client_id=` returns the jobs with their services and papers
- `POST /api/admin/jobs {lead_id | client_id, job_id?, keys, allow_duplicate}` returns `{job, duplicates}`. It locks the owner row first. If a key is already on any of that owner's jobs and `allow_duplicate` is false, it saves nothing and returns `job: null` with the names.
- `PATCH /api/admin/job-services/{id} {answer?: {key, text}, tick?: {key, done}, price_type?, price_eur?, status?}` locks the service row first. Answer keys are `first:n` or `questions:n`. Tick keys are `access:n`, `checks:n`, `steps:n` or `handover:n`.
- `PATCH /api/admin/job-papers/{id} {status}`. `not_sent` clears `dates`; any other status saves today's local date under its own name.

- [ ] **Step 1: Write the failing tests**

```python
def test_one_job_holds_several_services_and_25_papers(admin):   # 2 services, 25 papers, ref matches r"KS-\d{4}-001"
def test_adding_to_a_job_keeps_its_reference(admin):
def test_job_must_belong_to_the_chosen_owner(admin):             # another lead's job_id → 404
def test_the_same_service_asks_first(admin):                     # job is None, duplicates == ["Website"]; allow_duplicate adds it
def test_editing_a_starting_point_does_not_change_existing_work(admin):
def test_jobs_created_at_the_same_time_get_different_references(admin):
    # 8 threads, each with its own SessionLocal, call next_ref and commit → 8 different references
def test_answers_and_ticks_saved_together_are_all_kept(admin):   # 2 threads, different keys → both saved
def test_bad_keys_are_refused(admin):                            # "checks:99", "questions:-1", "name:0" → 422, nothing saved
def test_price_is_never_zero_and_no_plan_starts(admin, db):      # 0 → 422; null → None; 450 → 450; no Subscription rows
def test_paper_status_and_dates(admin):                          # sent → today's date; not_sent → {}
def test_agreements_stay_locked(admin):                          # each locked kind → 409
def test_changes_are_in_the_audit_log(admin, db):                # job.create, job.service, job.paper
```

- [ ] **Step 2:** Run the tests. Expected: the new ones fail with 404s or a missing `next_ref`.
- [ ] **Step 3:** Add the models, `PAPERS`, `next_ref` and the routes.
- [ ] **Step 4:** Run `tests/test_jobs.py`. Expected: all pass.

### Task 3: Keep work safe when leads change

**Files:** change `admin_crm.py`, `admin_jobs.py`, `test_jobs.py`

**Interfaces, uses:** `Job.lead_id` and `Job.client_id` from Task 2. **Produces:** `_touch(db: Session, job: Job) -> None`, which sets the lead's `updated_at`.

- [ ] **Step 1: Write the failing tests**

```python
@pytest.mark.parametrize("existing", [False, True])
def test_converting_a_lead_moves_its_work(admin, existing):     # same ref and answers on the client; its older job unchanged
def test_deleting_leads_keeps_client_work_only(admin, db):       # converted → job kept; not converted → job, services and papers gone
def test_work_added_to_a_converted_lead_goes_to_the_client(admin):
def test_cleanup_keeps_a_lead_with_recent_work(admin, client, db):
    # updated_at 400 days ago, then one answer, then the cron route → the lead is still there
```

- [ ] **Step 2:** Run the tests. Expected: they fail because work doesn't move yet and the old lead is deleted.
- [ ] **Step 3:** In `convert_lead`, lock the lead with `with_for_update=True`. Set the lead's jobs to `lead_id=None, client_id=c.id` in the same save. Call `_touch` after every job change. For a converted lead, read and add jobs on its client.
- [ ] **Step 4:** Run the full backend tests. Expected: all pass.

### Task 4: Database update

**Files:** create `d41f7a90c6e5_jobs_and_starting_points.py`; change `DEPLOY.md`

- [ ] **Step 1:** Write `test_migrations_match_the_models` in `tests/test_jobs.py`. On the test database, drop every table (including `alembic_version`), run `upgrade head`, then assert that Alembic's `compare_metadata` shows no difference for the five new tables. Run `downgrade c4d9a1e7b520` and assert that they're gone. Drop everything again at the end.
- [ ] **Step 2:** Run it. Expected: it fails because the tables are missing.
- [ ] **Step 3:** Write the update. It only adds tables, and `downgrade` removes only those five. In `DEPLOY.md`, say to run it before deploying this version.
- [ ] **Step 4:** Run the full backend tests. Expected: all pass. **Don't run anything on the production database.**

### Task 5: Work on leads and clients

**Files:** create `Jobs.tsx`; change `Leads.tsx`, `Clients.tsx`, `admin.css`

**Interfaces, uses:** the Task 1 and 2 routes, `useLoad`, `useAction`, `Pill`, `Field`, `Err`, `adminApi`. **Produces:** `<Jobs owner={{ lead_id } | { client_id }} language={"sq" | "en" | "de"} />`

- [ ] **Step 1:** Write `jobs_check.py` in the scratchpad. Like `admin_check.py`, it uses `next dev`, a fake backend, **no session cookie**, and blocks every other site. It checks:
  - adding two services in one step, and the duplicate warning before anything is added again
  - counts such as "Questions 1/9", and "Price not set" with no "€0" anywhere
  - failed answer, tick, price and paper saves go back to the old value
  - Copy puts the client's language on the clipboard and sends no request
  - locked papers have no control and show "Locked until the lawyer approves it"
  - every control can be reached and used with the keyboard, with no sideways scrolling at all 10 widths
- [ ] **Step 2:** Run it. Expected: it fails because the "Starting points" section isn't there.
- [ ] **Step 3:** Read the client component guide in `frontend/node_modules/next/dist/docs/`, then build the section. Use `<details>` for each service and for the papers. Answers save when you leave the box.
- [ ] **Step 4:** Run it again. Expected: all pass. View the pictures at 320, 768 and 1280.

### Task 6: Starting point editor

**Files:** create `StartingPoints.tsx`; change `Templates.tsx`, `admin.css`

- [ ] **Step 1:** Add checks to `jobs_check.py`: the "Project templates / Starting points" switch; the server's message appears when "Available now" is refused, and the typed text stays; saving sends one line per list item; no sideways scrolling at all 10 widths.
- [ ] **Step 2:** Run it. Expected: the new checks fail because the switch isn't there.
- [ ] **Step 3:** Build the list and the editor. Lists are text boxes with one item per line. Show the four ticks beside the details they confirm, and say "This doesn't change the website yet."
- [ ] **Step 4:** Run `jobs_check.py`, `admin_check.py`, the full backend tests, `npm run build`, `npx tsc --noEmit`, `npx eslint src` and `node scripts/i18n.mjs --check`. Expected: no failures, and only the 3 known ESLint warnings.
- [ ] **Step 5:** Commit on the feature branch. **Don't push to main.** Ask Rinor to approve the production database update and the deploy together, in that order.

## Self-review

- **Spec coverage:** starting points, saved copies and statuses are in Task 1. Several services, duplicate warnings, references, prices, papers and locks are in Task 2. Moving and deleting work is in Task 3. Copying messages, undoing failed saves, keyboard use and all 10 widths are in Tasks 5 and 6.
- **A simpler choice than the spec:** the spec says a job has a "lead and/or client". This plan allows exactly one, so deleting a lead can't delete a client's work.
- **How long signed papers are kept:** part 1 stores no signed papers, so this isn't needed yet. Decide it in part 3, with the lawyer.
- **Left for later:** creating papers, offer pages, signing, public pages and client forms (parts 2 to 5).
