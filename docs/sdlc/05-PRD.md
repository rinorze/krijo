# 05 · Product requirements (PRD)

**Krijo Studio · Phase 5 · 1 December 2026**
Backlog: [backlog.csv](backlog.csv) (every ID below, plus all issues from [01-audit-report.md](01-audit-report.md)).
Companion packs: [05a-sales-paperwork-pack.md](05a-sales-paperwork-pack.md) · [05b-lead-gen-playbook.md](05b-lead-gen-playbook.md) · [05c-social-system.md](05c-social-system.md).

Priority: **P0** = blocks selling or is a live risk · **P1** = this month · **P2** = this quarter · **P3** = later. Impact / Effort: H/M/L.
Every visual change ships only after Rinor picks from a clickable mockup (owner rule). Every live database change, deploy, post and price change needs its own yes.

---

## 1. Goals

| ID | Goal | Measure (see 04 §6.4) |
|---|---|---|
| G-1 | Turn the site into a place a stranger trusts enough to send a written brief | enquiries/month ≥ 8 by Feb 2027 |
| G-2 | Run every client from first message to handover inside the admin, in writing | 100% of projects have a paper trail (enquiry → handover) |
| G-3 | Find the first 3 clients without cold outreach or calls | 3 deposits by 31 Jan 2027 |
| G-4 | Give the socials a visible body of work | ≥ 18 approved posts by 28 Feb 2027 |
| G-5 | Remove live risks (previews on the live DB, invoices before registration, logged codes) | SEC-010, DASH-004, SEC-006 closed |

## 2. Users

| User | Device | Job |
|---|---|---|
| Business owner (ICP-1…5, 03 §6) | phone, Viber/WhatsApp | understand price + date, send a brief, approve, pay 50/50, get their site |
| Rinor (owner, only operator) | laptop + phone | answer, quote, build, deliver, track money, post |
| Client in portal | phone | approve versions, upload materials, see papers and payments |

## 3. Non-goals (this cycle)
Calls/meetings/booking calendars · cold outreach · keyword-comment DM funnels · Google Business Profile for Krijo · Macedonia/Albania country pages or lek prices · online card payments · native apps · GoHighLevel or any CRM migration (ADR-004) · founder face content.

---

## 4. Website requirements

| ID | Requirement | Acceptance criteria | Pri | I/E |
|---|---|---|---|---|
| WEB-001 | Remove Macedonia/Albania country lists and lek/denar switch | No "Maqedoni", "Shqipëri" delivery lists, no ALL/MKD on any SQ/EN/DE page; `vat` map entry for N. Macedonia removed from `prices.json` only if no code reads it | P0 | H/L |
| WEB-020 | **One primary CTA** per screen: "Na shkruani" (opens chat choice Viber/WhatsApp/email/form). Audit and packages become secondary links | Header shows ≤ 2 actions; mockup approved | P1 | M/L |
| WEB-021 | **Written questionnaire page** `/pyetesori` (sq/en/de) replacing any "konsultë/takim" step; same questions as paper `brief` | Submits to Leads with source=questionnaire; no call field | P1 | H/M |
| WEB-022 | **Service pages**: `/sherbimet/uebsajt`, `/dyqan-online`, `/asistent-ai`, `/logo-identitet`, `/mirembajtje` with price, 50/50 halves, date, what's included, FAQ, one CTA | 5 pages × 3 languages; schema `Service` + `Offer`; Lighthouse SEO 100 | P1 | H/M |
| WEB-023 | **Show both 50/50 halves** under each price card and in the calculator | e.g. "€245 tani · €245 para publikimit" | P1 | M/L |
| WEB-024 | **AI hand-off explainer** on `/ai`: what the bot answers, when it passes to a person, who pays Meta/WhatsApp and AI usage | diagram + 3 FAQs; no performance claims | P1 | M/L |
| WEB-025 | **Care plans in tasks** (STR-003) | each plan lists tasks/month + response window in working days | P1 | M/L |
| WEB-026 | **Ownership FAQ**: domain, files, copy belong to client after second payment; what happens on cancel | on `/cmimet` and `/kontakt` | P1 | M/L |
| WEB-027 | **Bundles** "Faqe + Asistent" and "Fillimi" (STR-002) as offer cards, no extra discount | numbers from `prices.json` | P2 | M/L |
| WEB-028 | **Proof page** `/punet` split: "Projekte të vërteta" (empty state until permission) and "Koncepte" (labelled) | never mixes concept with client | P1 | H/L |
| WEB-029 | **3-step contact form** variant (name+channel → what you need → budget/date) | A/B vs 8-step for 30 days; record completion rate | P2 | M/M |
| WEB-030 | Per-locale `<html lang>` (SEO-001) | `/en/*` = en, `/de/*` = de | P1 | M/M |
| WEB-031 | Fix Vercel Analytics 404 (PERF-002) | no console error on any page | P0 | M/L |
| WEB-032 | Contrast token `#6E7580` → `#5B6270` on light greys (A11Y-001) | Lighthouse a11y ≥ 98 on 5 pages | P1 | M/L |
| WEB-033 | Home main-thread cut (PERF-001): lazy-load demo, chat widget on idle, marquee only used tools (WEB-010) | TBT < 400 ms mobile | P1 | H/M |
| WEB-034 | City + service landing pages (SEO-006): "web design Prishtinë", "krijim uebsajti", "chatbot shqip" | 6 pages, unique copy, no doorway duplicates | P2 | H/M |
| WEB-035 | EN/DE versions of blog index, privacy, terms (WEB-007) | lawyer review flag on legal pages | P2 | M/M |
| WEB-036 | Measured speed widget (03 §8 idea 5) showing Krijo's real Lighthouse score + date | value updated manually; no "100" unless true | P3 | L/L |
| WEB-040 | **Site-build QA checklist** for client sites (hero, real services, real reviews only, gallery, areas, contact, phone-first, speed, a11y) | used in every `final_check` paper | P1 | H/L |

## 5. Dashboard (admin) requirements

Existing modules (01 admin inventory): Overview, Leads, Clients, Jobs/Projects, Tasks, Approvals, Billing/Invoices, Subscriptions, Content, Files, Chat transcripts, Communications*, Services*, Research*, Hospitality*, Settings (* = uncommitted Codex screens).

| ID | Requirement | Acceptance criteria | Pri | I/E |
|---|---|---|---|---|
| DASH-001 | Nav in workflow order: Overview → Leads → Proposals → Clients → Projects → Approvals → Billing → Subscriptions → Content → Files → Settings; research/hospitality under "Tools" | `AdminSide.tsx` order; mockup approved | P0 | H/L |
| DASH-004 | `INVOICES_ENABLED=false` by default; cron sends no invoice reminders while off | test proves no email when flag off | P0 | H/L |
| DASH-007 | Remove `tel:` call links in Leads/Clients; replace with Viber/WhatsApp/email | no `tel:` in admin bundle | P0 | M/L |
| DASH-011 | Split the 118-file working tree into reviewed commits; Codex screens on their own branch | `git status` clean on the release branch | P0 | H/M |
| DASH-020 | **Proposals module** (DASH-003): build an offer from `prices.json` items + extras, show 50/50, generate paper `offer`, track sent/accepted/declined | proposal → accepted creates project + first-payment task | P1 | H/M |
| DASH-021 | **One contact record** (DASH-002): lead and client share a contact; conversion links, doesn't copy; duplicate warning on same phone/email | merge tool for duplicates | P1 | H/M |
| DASH-022 | **Consent + suppression list**: per-contact source, lawful basis, date, opt-out; suppressed contacts can't be messaged from templates | opt-out link in every email; suppression checked before send | P1 | H/M |
| DASH-023 | **Papers generator**: fill any of the 25 papers from contact/project data, sq or en, save PDF to project files, log sent date | all 25 keys from `papers/README.md` | P1 | H/M |
| DASH-024 | **Next action** on every lead/project (date + text); Overview lists overdue | no lead without next action after 24 h | P1 | M/L |
| DASH-025 | Saved replies editable in admin (DASH-006), stored in DB, grouped A-E as `emails-sq.md`; set F locked with a lawyer note | no timing placeholders | P1 | M/L |
| DASH-026 | Content editor for EN/DE (DASH-005) | each locale editable, fallback visible | P2 | M/M |
| DASH-027 | **Automations log** (DASH-012): every cron run, email, reminder with result | last 30 days visible | P2 | M/M |
| DASH-028 | Lead sources incl. Viber, default "Unknown" (DASH-009) | committed | P1 | L/L |
| DASH-029 | Founding counter shows real places taken; editable only with a reason note (DASH-010) | owner decides value | P1 | M/L |
| DASH-030 | **KPI panel**: enquiries, offers, deposits, MRR, churn, median questionnaire→offer days, on-time delivery % (04 §6.4) | numbers computed from records, no estimates | P2 | H/M |
| DASH-031 | **Capacity guard**: warn when > 3 active projects (RISK-05) | banner on Projects | P2 | M/L |
| DASH-032 | Chat transcripts as rows, not one JSON array (DASH-008) | concurrent writes keep all messages | P2 | M/M |

## 6. Security and platform requirements

| ID | Requirement | Pri |
|---|---|---|
| SEC-010 | Separate preview database (Neon branch) and preview-only env vars; previews can't reach prod data (ADR-003) | P0 |
| SEC-006 | Remove email-fallback logging of message bodies/portal codes | P0 |
| SEC-003 | Portal sessions end when access is switched off | P0 |
| SEC-001, -002, -004, -005 | Codex review K-01…K-08 fixes | P1 |
| SEC-007 | CSP script policy, frame-ancestors none on portal | P2 |
| SEC-008 | DMARC `p=quarantine` after 2 clean weeks | P2 |
| SEC-009 | Remove `krijo_preview_*` DB/role from live Neon (owner yes) | P1 |
| TEST-010 | Chatbot facts test: every price/term the bot states matches `prices.json` and papers | P1 |

## 7. Sales paperwork pack (summary; detail in 05a)

| ID | Requirement | Pri |
|---|---|---|
| DOC-001 | 25 papers exist in sq ([papers/README.md](../business/papers/README.md)); keep as source | done |
| DOC-002 | English versions of the 11 client-facing papers most likely sent to diaspora | P1 |
| DOC-003 | Written questionnaire (sq+en) replacing kickoff call — full text in 05a §2 | P1 |
| DOC-004 | Chat scripts replacing call scripts: objection bank (B1-B7) extended to 12 objections, sq+en | P1 |
| DOC-005 | Lawyer review list: agreement, service sheets, data agreement, consumer info, care plan, case study (all marked "Po" in README) | P0 before first deposit |
| DOC-006 | Proposal template aligned to live prices and 50/50 (proposal-sq/en) | P1 |

## 8. Lead generation (summary; detail in 05b)

| ID | Requirement | Pri |
|---|---|---|
| LEAD-001 | Warm-introduction system: 60-name list, message A1-A6, one follow-up, stop on no | P0 |
| LEAD-002 | Manual Google Maps research (10-minute test), no scraping, notes in Leads with source | P1 |
| LEAD-003 | Partner programme (accountants, photographers, print shops) with written terms | P2 |
| LEAD-004 | Inbound handling SLA in working days, no reply-time promise in public | P1 |
| LEAD-010 | Objection bank for chat (from reference D2-009, calls rejected) | P1 |
| LEAD-020 | Cold email: **LOCKED**; templates kept but not sendable until lawyer + DASH-022 | locked |
| LEAD-030 | Compliance checklist (05b §6) applied to every template | P0 |

## 9. Social (summary; detail in 05c)

| ID | Requirement | Pri |
|---|---|---|
| SOC-002 | Owner picks visual style A/B/C | P0 |
| SOC-001 | Opening set: 1 pinned "Fillo këtu" carousel + 3 reels + 5 posts, each approved | P0 |
| SOC-010 | 90-day calendar, 3 posts/week, pillars 40/30/20/10 | P1 |
| SOC-011 | DM/inbox flows: auto-reply (exists FB/IG), 4 saved replies, hand-off to Leads | P1 |
| SOC-012 | Profile checklist on IG/FB/Threads/TikTok (same bio, website link, highlights) | P1 |

## 10. Growth and offer items carried from 02

| ID | Item | Pri |
|---|---|---|
| GROW-002 | 6-question research chat with 5 owners (by chat), record exact words | P1 |
| GROW-004 | Industry concept sites shown only after someone writes first | P2 |
| OFF-001 | One-sentence offer + honest risk reversers ("e shihni para pagesës së dytë", "ndryshimet brenda ofertës përfshihen") | P1 |
| OFF-006 | "Website as a service" option (no upfront, 12-month minimum) — evaluate only, conflicts with 50/50 rule → owner decision | P3 |
| OPS-002 | Weekly time blocks (see 11-operations-playbook) | P1 |

## 11. Release plan

| Release | Contents | Gate |
|---|---|---|
| R0 "Safe fixes" (this session, branch only) | WEB-031, WEB-032 token, DASH-001, DASH-004, DASH-007, WEB-008 wording, SEO-001 if small | tests green; Rinor reviews diff; deploy needs yes |
| R1 "Trust" (Dec) | WEB-001 deploy, WEB-020/023/024/025/026/028, SOC-001/002, DOC-003, SEC-010/006/003 | mockups picked; lawyer list sent |
| R2 "Pipeline" (Jan) | DASH-020/021/022/023/024/025, LEAD-001/002, DOC-002/004 | founding clients in progress |
| R3 "Scale" (Feb-Mar) | WEB-022/034/035, DASH-026/027/030/031/032, SOC-010 | 3 case studies |
