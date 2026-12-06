# 10 · Launch checklist (per release)

**Krijo Studio · Phase 10 · 1 December 2026**
The site is already live (main `b34b009`). This checklist is for every release from R0 onward. Each line marked 🔑 needs Rinor's explicit yes in chat at that moment; an earlier yes does not carry over.

## A. Before merge

| # | Check | Done when |
|---|---|---|
| A1 | Working tree split into reviewed commits (DASH-011) | `git status` clean on the release branch |
| A2 | Backend tests | `pytest -q` all pass on a local test DB |
| A3 | Frontend | `pnpm build` passes; `npx tsc --noEmit` 0 errors; `pnpm lint` 0 errors |
| A4 | i18n regenerated | `pnpm i18n` → "en: complete", "de: complete" |
| A5 | Prices in sync | `test_prices_sync.py` passes; bot facts match `prices.json` (TEST-010 when built) |
| A6 | Visual changes | mockup picked by Rinor; before/after screenshots at 375 px and 1440 px 🔑 |
| A7 | Copy | no invented claims; no "për biznese të vogla" in social copy; no "Auditim falas" in bios; no country lists or lek/denar; no call/meeting wording; "ditë pune" wording |
| A8 | Legal pages | if privacy/terms changed → lawyer flag recorded |

## B. Database and config

| # | Check | Done when |
|---|---|---|
| B1 | Migrations tested on a Neon branch, never on prod first | upgrade + downgrade run on the branch |
| B2 | Prod DB update 🔑 | Rinor says yes for this specific update; run the safe script (`63a8ad2`) |
| B3 | Env vars 🔑 | new vars set in Vercel Production only (e.g. `INVOICES_ENABLED` stays unset until ARBK registration; `NEXT_PUBLIC_VERCEL_ANALYTICS` only after Web Analytics is enabled) |
| B4 | Previews isolated (SEC-010) | Preview env has its own `DATABASE_URL`; until then: **never open admin on a preview, never upload files, never submit forms there** |

## C. Deploy 🔑

| # | Step |
|---|---|
| C1 | Rinor says yes to this deploy |
| C2 | Merge to `main` → Vercel production build |
| C3 | Watch build log; no new errors |

## D. After deploy (same day)

| # | Check | Tool |
|---|---|---|
| D1 | Home, /cmimet, /kontakt, /ai, /punet, /en, /de load on phone | built-in browser |
| D2 | No console errors | `read_console_messages` |
| D3 | Lighthouse mobile a11y ≥ 98, best practices 100 on 5 pages | Lighthouse 13.6 |
| D4 | Form → lead appears in admin (use a clearly test lead on **production only with Rinor's yes**, then delete) 🔑 | admin |
| D5 | Chat answers a price question correctly — **no live chat tests without Rinor's yes** 🔑 | site chat |
| D6 | Email: info@ receives; DMARC report normal | Gmail |
| D7 | Cron ran at 07:00 UTC next day (check response/logs) | Vercel logs |
| D8 | Note release in `docs/sdlc/backlog.csv` (status → done) | — |

## E. Rollback
Vercel → Deployments → previous production deployment → "Promote". DB migrations are written to be backward-compatible (add columns/tables, never drop in the same release).

## F. Social launch (separate gates)

| # | Check |
|---|---|
| F1 | Style picked (SOC-002) 🔑 |
| F2 | One draft piece approved 🔑 |
| F3 | Opening set approved, **each post** 🔑 |
| F4 | Profile checklist 05c §6 complete |
| F5 | Post, pin "Fillo këtu", log in the content table |
