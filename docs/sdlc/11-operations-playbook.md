# 11 · Operations playbook and SOPs

**Krijo Studio · Phase 11 · 1 December 2026**
One operator, chat-only, 50/50 payments, max 3 active projects. Every SOP uses the papers in [`docs/business/papers/`](../business/papers/README.md) and messages in [`emails-sq.md`](../business/emails-sq.md); English equivalents in [05a](05a-sales-paperwork-pack.md).

---

## 1. Weekly rhythm (OPS-002)

| Day | Morning (deep work, 3 h) | Afternoon (1-2 h) |
|---|---|---|
| Mon | client builds | inbound + next actions; week plan |
| Tue | client builds | 5 warm intros (T1-T3); social post approval |
| Wed | client builds | questionnaires → summaries → offers |
| Thu | client builds | 5 warm intros; partner message; reel approval |
| Fri | admin, invoices/payments, backups check | KPIs (04 §6.4), suppression check, plan next week |
| Sat | — | scheduled post only (approved earlier) |
| Sun | off | off |

Rule: client work before marketing; replies in working days; no reply-time promises.

## 2. SOPs

### SOP-01 · New enquiry → offer
1. Reply in the same channel with **B1** (05b T4). Create/update the Lead (source, channel, next action).
2. Send the questionnaire (**T5**, 05a §2). Next action = +3 working days.
3. Answers in → write **summary** paper → wait for "po/yes".
4. Build the **offer** (proposal-sq/en; later DASH-020) from `prices.json`; validity 14 days; show both 50/50 halves.
5. Ask once if they want a reminder (B5). No reminder without a yes.
6. "No" → close. "Stop" → suppression list.

### SOP-02 · Accepted offer → start
1. "E pranoj ofertën [ref]" received → send **agreement** ⚖️ + service sheet ⚖️ (+ data agreement ⚖️ if personal data; + consumer info ⚖️ if a private buyer).
2. First 50% arrives → **first_payment** confirmation → set the delivery date **from today** (not before money arrives).
3. **welcome** + **access_list**. Create project from template; tasks with dates.
4. Capacity check: > 3 active projects → offer a later start date.

### SOP-03 · Build and approval
1. Follow the project template phases. Daily short progress note only when something changes.
2. Version ready → **approval** paper with link. Changes inside the offer are included; outside → **change_request** with price and new date.
3. Delay → **delay_note** the same day, with a new date.
4. AI assistant → **ai_test** paper: client tests, approves in writing before going live.

### SOP-04 · Final, payment, launch, handover
1. **final_check** with the site-build QA checklist (WEB-040: real services, real reviews only, phone-first, speed, a11y).
2. Written approval → request the second 50% → **second_payment** confirmation.
3. **launch_checklist** (domain, DNS, email, SSL, forms, analytics only if enabled) → publish.
4. **delivery_sheet** + **handover**: all access transferred; support end date stated.
5. After 7-14 days: **thank_you** (private feedback) → **case_study** ⚖️ permission (separate from any discount decision) → review request T8 (same for everyone, no reward).

### SOP-05 · Care plan month
1. 1st working day: backups verified, updates applied, uptime/form test.
2. Content edits as requested within the plan's allowance.
3. Last working day: short written report (what was done, what's next).
4. Renewal/price change: written notice per the care agreement ⚖️.

### SOP-06 · AI assistant operations
1. Weekly: read 10 random transcripts per client; fix wrong answers in the facts.
2. Monthly: chat count vs allowance (500/1,500/5,000); warn at 80% before charging extra (€10 per 100).
3. Health data never stored beyond what the data agreement allows; bot never gives diagnoses.
4. Provider outage: chain falls back automatically; scripted replies if all fail.

### SOP-07 · Payments (until registration)
1. Method agreed per client in writing (bank transfer default).
2. No "faturë", "TVSH" or registration number in any paper; `INVOICES_ENABLED` stays off.
3. Record every payment in the project's activity with date, amount, method.
4. After ARBK registration + accountant: fill [EMRI LIGJOR]/[NRB]/[ADRESA], turn invoices on 🔑, review payments.md.

### SOP-08 · Complaints and endings
1. Acknowledge in writing within 2 working days; state what we will check and by when.
2. Use the **ending** paper: complaint record, closure, access removal.
3. Data deletion requests: delete, confirm in writing, keep only the suppression entry.

### SOP-09 · Data incident
1. Contain (revoke keys/sessions), note time and scope.
2. Fill the **incident** checklist; lawyer review before notifying (draft).
3. If client data affected: notify the client in writing; AIP notification per lawyer advice.

### SOP-10 · Social posting
1. Draft from the 90-day calendar (05c §4) in the chosen style.
2. Send Rinor the draft 2 days ahead 🔑; post only after yes.
3. Same post to IG + FB (+ Threads text). Story the same day.
4. Answer DMs/comments using the flows in 05c §5; log real enquiries in Leads.

### SOP-11 · Release
Follow [10-launch-checklist.md](10-launch-checklist.md). Deploys, prod DB updates, env changes, Cloudflare/Vercel config changes: each needs Rinor's yes.

### SOP-12 · Monthly review (first Friday)
1. KPIs vs targets (04 §6.4); write 3 lines: what worked, what didn't, one change.
2. Delete non-responding contacts per `/privatesia` promises; check suppression list.
3. Backlog: move done items, re-rank top 10.
4. Check prices in `prices.json` vs papers, bot and EU table (STR-005).

## 3. Tools map

| Job | Tool |
|---|---|
| Leads, clients, projects, papers, payments | Krijo admin (secret path, TOTP) |
| Email | Gmail (krijostudiohq) via Brevo SMTP; inbound Cloudflare routing; public address info@ |
| Chat with clients | Viber, WhatsApp, IG/FB DMs |
| Files | Vercel Blob via admin/portal (never upload on previews) |
| Research | Codex CLI (read-only, no secrets) |
| Social design | HyperFrames/GSAP, Figma/HTML exports |
