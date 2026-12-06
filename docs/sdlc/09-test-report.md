# 09 · Test report: release R0 "safe fixes"

**Krijo Studio · Phase 8-9 · 1 December 2026**
Branch: `fix/r0-safe-fixes` in worktree `C:\Users\rinor\Desktop\krijo-r0`, based on `63a8ad2` (feature branch `feat/studio-site-and-admin`). **Committed 2 Dec 2026 as 99d5922, b35ace6, 0147059 (Rinor's yes); not pushed, not merged, not deployed.** The 118 uncommitted files in the main checkout were not touched.

---

## 1. What changed (52 files, +255 / −210)

| ID | Change | Files |
|---|---|---|
| DASH-004 | New setting `invoices_enabled` (env `INVOICES_ENABLED`, default **off**). While off: admin "send" and "remind" return 409 with a clear message; the daily cron sends **no** invoice reminders. Housekeeping and retention in the cron still run. | `backend/app/config.py`, `routers/admin_billing.py`, `routers/cron.py` |
| DASH-004 test | `test_invoices_switched_off_send_nothing` + test setup turns invoices on for the existing billing tests | `backend/tests/test_launch.py`, `tests/conftest.py` |
| PERF-002 / WEB-031 | Vercel Analytics renders only when `NEXT_PUBLIC_VERCEL_ANALYTICS=1` → no more 404 script error on every page | `frontend/src/components/SiteAnalytics.tsx` |
| A11Y-001 / DES-001 / WEB-032 | Text greys `#6E7580`, `#69717D`, `#8A919C` and text uses of `#9AA0A9` → `#5B6270` (6.1:1 on white, 5.4:1 on #EFF1F3). Icons, borders and "+" signs keep their lighter grey. Generated EN/DE pages regenerated with `scripts/i18n.mjs`. | `globals.css`, 30 site/admin CSS/TSX files, `i18n/gen/*` |
| DASH-007 | Only remnant of call wording: brand-kit note "within a day of the call" → "within a working day of the questionnaire answers". (No `tel:` links exist anywhere; audit row corrected.) | `frontend/src/admin/kitData.ts` |

## 2. Results

| Check | Command | Result |
|---|---|---|
| Backend tests | `pytest -q` (local throwaway Postgres, `TEST_DATABASE_URL` → localhost, DB name contains "test") | **165 passed** |
| New test catches the bug | removed the cron guard, ran the new test | **failed** at `invoice_reminders == 0` as expected; guard restored |
| Type check | `npx tsc --noEmit` (after build generated route types) | **0 errors** |
| Lint | `pnpm lint` | **0 errors**, 4 warnings (pre-existing unused vars) |
| Production build | `pnpm build` (runs i18n generator first) | **compiled, 59 static pages** |
| Lighthouse 13.6 mobile, a11y + best practices, local `next start` of the branch build | see table | |

| Page | A11y before (1 Dec, live) | A11y after (branch) | Best practices before → after | Remaining a11y issue |
|---|---|---|---|---|
| `/` | 96 | **100** | 96 → **100** | — |
| `/sherbimet` | 96 | **100** | 96 → **100** | — |
| `/cmimet` | 96 | **100** | 96 → **100** | `td-has-header` still flagged (A11Y-003, weight did not lower score) |
| `/kontakt` | 98 | 98 | 96 → **100** | `heading-order` (A11Y-002) |
| `/ai` | 96 | **100** | 96 → **100** | — |

"Before" numbers are the live site from 01-audit §2.3; "after" is the local production build, so performance was not compared (different machine/network).

## 3. Not done in R0 (and why)

| ID | Reason |
|---|---|
| DASH-001 nav order | visible admin change → mockup first (06 §7, DES-008) |
| SEO-001 `<html lang>` per locale | needs separate root layouts for `(site)`, `en`, `de`, `admin`, `portal`, `concepts` — larger refactor, P1 in R1 |
| WEB-008 "SMS" wording | copy decision; appears in concept cards in `Main.tsx`, `Ai.tsx`, `Case.tsx`, `Work.tsx` (all also modified in the uncommitted work) → Rinor decides: remove or label "opsion" |
| WEB-001 Macedonia/Albania removal | already built in the uncommitted working tree (approved), waiting for its own deploy |
| SEC-010 preview DB | Vercel + Neon config change → needs Rinor's yes (ADR-003) |
| SEC-006, SEC-003 | code fixes planned for R1 with their own tests |

## 4. Risks of merging R0

- **Merge conflicts:** 19 of the 52 touched files are also modified in the uncommitted working tree: 11 source files (`backend/app/config.py`, `admin/Leads.tsx`, `admin/kitData.ts`, `AuditBox.css`, `admin/admin.css`, `dc/AdminSide.tsx`, `dc/Ai.tsx`, `dc/Main.tsx`, `dc/Pricing.tsx`, `dc/Services.css`, `dc/SiteFooter.tsx`) plus 8 generated EN/DE files. Outside `config.py` and `kitData.ts`, the R0 edits there are single-colour swaps, so conflicts are mechanical. Recommended order: commit the reviewed uncommitted work first (DASH-011), then rebase R0, re-run the colour swap and `pnpm i18n`.
- **Invoices off in production:** after deploy, sending an invoice from the admin fails with a 409 message until `INVOICES_ENABLED=1` is set in Vercel. This is intended (no invoices before registration).
- **Analytics off:** page-view analytics stay off until Web Analytics is enabled in Vercel **and** `NEXT_PUBLIC_VERCEL_ANALYTICS=1` is set.

## 5. Test plan for R1-R3 (to add with each feature)

| ID | Test | For |
|---|---|---|
| TEST-001 | Questionnaire submit creates a Lead with source `questionnaire`, no phone-call field | WEB-021 |
| TEST-002 | Price cards and calculator show 50/50 halves that sum to the price (rounding rule: first half rounds up) | WEB-023 |
| TEST-003 | Suppressed contact: template send blocked, opt-out link present in every email | DASH-022 |
| TEST-004 | Proposal totals = `prices.json` items + extras; accepted proposal creates project + first-payment task | DASH-020 |
| TEST-005 | Preview env cannot reach prod DB (env check at startup refuses prod host when `VERCEL_ENV=preview`) | SEC-010 |
| TEST-006 | No email body / portal code in logs when Resend is missing | SEC-006 |
| TEST-007 | Portal session rejected right after access is switched off | SEC-003 |
| TEST-008 | Atomic AI cap under 20 concurrent chats | SEC-005 |
| TEST-009 | `<html lang>` = en/de on every `/en`, `/de` URL | SEO-001 |
| TEST-010 | Bot facts (prices, 50/50, delivery days) match `prices.json` and papers | RISK-03 |
| TEST-011 | Lighthouse a11y ≥ 98 and best practices 100 on 5 key pages, every release | DES |
| TEST-012 | Lead retention: cron deletes outreach-sourced non-responders after 3 months, as `/privatesia` promises (current code: 365 days for all leads) | privacy |

**Finding TEST-012 (P1):** `cron.py` deletes unconverted leads after **365 days**, while [`outreach.md`](../business/outreach.md#ligji-dhe-sjellja) promises on `/privatesia` that non-responding outreach contacts are deleted after **3 months**. Today no outreach contacts exist (cold outreach is locked), so there is no breach yet; align before LEAD-020 is ever unlocked.
