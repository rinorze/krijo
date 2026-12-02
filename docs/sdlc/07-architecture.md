# 07 · Architecture: current system, data model, ADRs, build vs buy

**Krijo Studio · Phase 7 · 1 December 2026**
Sources: [`vercel.json`](../../vercel.json), [`backend/app/models.py`](../../backend/app/models.py) (33 tables), [`backend/app/routers/`](../../backend/app/routers/), [`.env.example`](../../.env.example) (names only, no values read), [DEPLOY.md](../../DEPLOY.md), [Codex security review](<../../reports/Krijo security review (Codex).md>), [admin_review.md](../../research_notes/Krijo%20profiles%20and%20content%20strategy/admin_review.md).

---

## 1. Current system

```
                     ┌───────────────────────── Vercel project (fra1) ─────────────────────────┐
 Visitor (phone) ──► │  rewrites  /api/*  ─────────────►  backend service (FastAPI, Python)     │
                     │            /*      ─────────────►  frontend service (Next.js 16, React 19)│
                     │  cron 07:00 UTC  ──► /api/cron/reminders                                   │
                     └──────────┬───────────────────────────────┬─────────────────────────────────┘
                                │ BACKEND_URL binding            │
                                ▼                               ▼
                    Neon Postgres (fra1)              Vercel Blob (files)
                    33 tables, Alembic (6 revs)
                                │
     ┌──────────────┬───────────┼──────────────┬─────────────────────┬─────────────────┐
     ▼              ▼           ▼              ▼                     ▼                 ▼
  Resend        Anthropic   Gemini/Groq/   Web Push (VAPID)     Firecrawl/OpenAI   Cloudflare DNS
 (site mail)    (chat)      Cerebras/      (admin alerts)       (admin research)   + Email Routing
                            Mistral                                                   → Gmail
                            (fallback chain)                                          ← Brevo SMTP
```

| Layer | What | Notes |
|---|---|---|
| Public site | Next.js App Router, SQ source + generated EN/DE (`frontend/scripts/i18n.mjs`), `prices.json` single source | `<html lang>` always `sq` (SEO-001) |
| Admin | SPA-style screens under secret `ADMIN_LOGIN_PATH`, password + TOTP | Codex screens uncommitted (DASH-011) |
| Portal | `/portal`, emailed codes | SEC-002/003 |
| API | FastAPI routers: `public`, `auth`, `portal`, `cron`, `admin_*` (crm, work, jobs, billing, site, chat, comms, mail, push, research, hospitality) | |
| Data | Postgres via SQLAlchemy; Alembic migrations | prod DB changes need Rinor's yes each time |
| AI | `ai.py` provider chain Anthropic → Gemini → Groq → Cerebras → Mistral; facts prompt from `prices.json`; daily budget guard | SEC-005 budget race |
| Jobs | Vercel cron daily → reminders (invoices, tasks) | DASH-004 invoices flag |

## 2. Data model (ERD, current core + proposed)

```
AdminUser 1─* AdminSession          AuditLog   RateHit   Setting   ContentEntry
                                                                 
Lead 1─* LeadActivity               Subscriber (newsletter)      PushSubscription
  │ (convert copies data)            ChatConversation (messages as one JSON array → DASH-032)
  ▼
Client 1─* ClientUser 1─* PortalSession / PortalCode
  │  1─* Subscription
  │  1─* Invoice 1─* InvoiceItem
  │  1─* ClientActivity
  │  1─* Job 1─* JobService ; Job 1─* JobPaper          (StartingPoint, JobCounter)
  └─ 1─* Project 1─* ProjectPhase 1─* ProjectTask
                 1─* Approval   1─* FileItem   1─* Message
ProjectTemplate (seeds phases/tasks)          Booking (concept/hospitality)   Task (generic)

PROPOSED (R2)
Contact ──┬── Lead (contact_id)          Contact 1─* Consent (channel, basis, source, given_at, withdrawn_at)
          └── Client (contact_id)        Suppression (business_name, channel, reason, created_at)  ← checked before any send
Proposal 1─* ProposalItem (catalog_key, qty, price_snapshot) ── accepted → Job/Project + first_payment task
AutomationRun (job, started_at, result, detail)                       ChatMessage (conversation_id, role, text, at)
```

Migration rule: each proposed table = its own Alembic revision, tested on a **Neon branch**, applied to prod only after Rinor's yes (memory: prod DB updates need their own yes; live update from 1 Dec has NOT run).

## 3. Architecture decision records

### ADR-001 · Keep one repo, Next.js + FastAPI on Vercel Services — **Accepted**
Context: one operator; site, admin, portal and API already live. Decision: no split into separate deployments or a headless CMS. Consequence: one deploy affects everything → strong preview isolation needed (ADR-003).

### ADR-002 · Postgres on Neon (fra1) — **Accepted**
EU region, branching for previews, serverless pricing fits low traffic. Keep SQLAlchemy + Alembic.

### ADR-003 · Previews get their own database — **Proposed, P0 (SEC-010)**
Context: Vercel previews use the production `DATABASE_URL`; any preview test writes to live data. Codex also created a `krijo_preview_*` DB and role on the live Neon server (SEC-009).
Decision: create a Neon **branch** `preview` from prod (schema + anonymised or empty data); set `DATABASE_URL` for the Preview environment only to that branch; set `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, AI keys for Preview to test/empty values so previews can't email clients or spend AI budget.
Consequences: preview data resets; migrations tested on the branch first. **Needs Rinor's yes** (Vercel env change + Neon change; both are account/config changes).

### ADR-004 · Build vs buy: GoHighLevel (and other agency CRMs) — **Rejected for now**

| Criterion | Keep own admin | GoHighLevel |
|---|---|---|
| Cost | already built; Vercel + Neon usage | vendor list price $97 (Starter) / $297 (Unlimited) per month (verify on vendor page before deciding) |
| Fit with chat-only | papers, questionnaire, Viber/WhatsApp logging fit our process | strong at calendars, calls, SMS funnels — the parts we don't use |
| Albanian UI/papers | yes (25 papers, sq) | translation work, template rebuild |
| Data location | EU (Neon fra1) | US-based vendor; DPA needed |
| Lock-in | none | high (funnels, automations) |
| Missing pieces | proposals, consent, automations log (R2, ~2-3 weeks of work) | has these |

Decision: build the 4 missing modules (DASH-020/021/022/027). Revisit if > 20 active clients or if SMS/WhatsApp Business API automation becomes necessary.

### ADR-005 · Vector search: pgvector in Neon before Pinecone — **Accepted (when needed)**
Today the bot answers from a facts prompt (prices, terms), no retrieval. When client bots need document search (menus, FAQs > ~30 items), use `pgvector` in the client's schema on Neon: no extra vendor, no extra DPA, same backups. Pinecone only if one index exceeds what Neon handles comfortably (millions of vectors) — not expected this year.

### ADR-006 · AI provider chain with daily budget — **Accepted, fix SEC-005**
Keep Anthropic first (quality in Albanian), free/cheap fallbacks after. Make the budget counter atomic (single UPDATE … RETURNING) so concurrent chats can't overspend. Add TEST-010 (bot facts = `prices.json`).

### ADR-007 · Email split — **Accepted**
Resend for site/system mail (`send.krijo.studio`), Brevo SMTP for human mail from Gmail, Cloudflare Email Routing inbound. Outreach never via Resend. DMARC to quarantine after 2 clean weeks (SEC-008).

### ADR-008 · Papers as Markdown templates → PDF on the server — **Proposed (DASH-023)**
Templates stay in `docs/business/papers/*.md` (one source, reviewable by the lawyer); the API fills brackets from Job/Client data and renders HTML → PDF; stored in Blob; `JobPaper` logs sent date.

### ADR-009 · No online card payments until registered — **Accepted**
Bank transfer 50/50 by agreement; no Stripe/Paysera integration; tools marquee must not imply it (WEB-010).

## 4. Security plan (from 01 §SEC and the Codex review)

| Order | Item | Why first |
|---|---|---|
| 1 | SEC-010 / ADR-003 preview DB | live data at risk from any preview |
| 2 | SEC-006 no logged codes/bodies | portal codes visible in logs |
| 3 | SEC-003 portal sessions end on access off | revoked client keeps access |
| 4 | DASH-004 invoices flag | legal risk before registration |
| 5 | SEC-001/002/004/005 | chat binding, code races, admin re-auth, AI budget |
| 6 | SEC-007/008 | CSP scripts, DMARC |
| 7 | SEC-009 | remove stray preview DB/role (owner yes) |

Secrets: only in Vercel env; `.env` never committed; no secrets in docs. Codex's login files in `%LOCALAPPDATA%` are never opened.

## 5. Running costs (to be confirmed by Rinor from the billing pages)

| Item | Plan | Monthly (approx.) | Source |
|---|---|---|---|
| Vercel | check current plan (Hobby is not for commercial use; Pro $20/user) | $0-20 | vercel.com/pricing (verify) |
| Neon | free or Launch | $0-19 | neon.com/pricing (verify) |
| Resend | free 3,000/mo | $0 | |
| Brevo | free ~300/day | $0 | email-setup.md |
| Cloudflare DNS + Email Routing | free | $0 | |
| Anthropic + fallbacks | usage, capped by daily budget | capped by `ai_daily_cap` (500 chats/day default, `config.py`) | |
| Domain krijo.studio | yearly | ~€2-4/mo equivalent | registrar |

**ARC-001 (P1):** confirm the Vercel plan allows commercial use (Hobby terms say non-commercial).

## 6. Environments

| Env | DB | Mail | AI | Who can use admin |
|---|---|---|---|---|
| Local | local Postgres / Neon dev branch | console | test keys | developer |
| Preview | **Neon `preview` branch** (ADR-003) | disabled | disabled or tiny budget | nobody on real data |
| Production | Neon main | Resend live | live keys | Rinor only |

## 7. Architecture backlog items

| ID | Item | Pri | I/E |
|---|---|---|---|
| ARC-001 | Confirm the Vercel plan allows commercial use (Hobby is non-commercial) | P1 | H/L |
| ARC-002 | ADR-003: Neon `preview` branch + Preview-only env values (owner yes) | P0 | H/M |
| ARC-003 | Contact + Consent + Suppression tables (Alembic, tested on a branch) | P1 | H/M |
| ARC-004 | Proposal + ProposalItem tables | P1 | H/M |
| ARC-005 | ChatMessage rows instead of a JSON array; AutomationRun log | P2 | M/M |
| ARC-006 | Atomic AI daily cap counter (ADR-006, SEC-005) | P1 | M/L |
| ARC-007 | Papers → PDF renderer (ADR-008) | P1 | H/M |
