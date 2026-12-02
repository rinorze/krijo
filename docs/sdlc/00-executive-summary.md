# Krijo Studio · Executive summary (1 December 2026)

**Where we are.** krijo.studio is live with published fixed prices, an Albanian chat assistant, a full admin and a client portal. What's missing is not product but **proof and pipeline**: zero clients, empty social profiles, and a few live risks (previews write to the live database; invoices could be sent before registration). The market check of 84 agencies shows Krijo's prices sit at or below every local competitor, and one gap nobody fills in Kosovo: **a published price + a written, dated process + site and Albanian assistant from one studio, all by chat.**

**Positioning (proposed):** *Faqe interneti dhe asistentë AI me çmim fiks, datë dorëzimi dhe gjithçka me shkrim.* / *Websites and AI assistants with a fixed price, a delivery date and everything in writing.*

**First clients:** guesthouses/car rentals with diaspora guests, restaurants/cafés, salons. Found through warm introductions, inbound and partners. Cold outreach stays locked until a lawyer answers.

## Top 10 actions

### This week (1-7 Dec)
1. **Pick the social style** (A paper / C colour / B photo) so the opening post and first reels can be made. *(SOC-002, your decision)*
2. **Review and approve R0** on branch `fix/r0-safe-fixes`: invoices off until registration, analytics 404 gone, darker grey text → accessibility 100 on 4 of 5 pages, best practices 100 on all 5. *(09-test-report; commit, merge and deploy each need your yes)*
3. **Split the 118 uncommitted files** into reviewed commits; keep Codex's admin screens on their own branch. *(DASH-011)*
4. **Isolate previews from the live database** (Neon preview branch + preview-only env values). *(SEC-010 / ADR-003, needs your yes)*

### This month (December)
5. **Send the lawyer one written request** with the 10 questions in 05a §5 (agreement, data, consumer, case study, cold email, deposits before registration). Start ARBK registration with an accountant. *(DOC-005, RISK-01)*
6. **Warm-introduction sprint:** 60 names in Leads, ≤ 5 personal messages a day, one agreed reminder. *(LEAD-001)*
7. **Trust fixes on the site (mockups first):** one "Na shkruani" button, both 50/50 halves under each price, AI hand-off explainer, care plans in tasks, ownership FAQ, real/concept split on /punet. *(WEB-020…028)*

### This quarter (to 28 Feb 2027)
8. **3 founding clients delivered** using the papers and SOPs, at least 1 case study with written permission. *(04 §6.3)*
9. **Admin pipeline:** proposals, one contact record, consent + suppression list, papers → PDF, next action on every lead. *(DASH-020…025; GoHighLevel rejected, ADR-004)*
10. **Spring campaign for guesthouses** (Feb) + service pages and per-locale `<html lang>` for search. *(05c wk 9, WEB-022, SEO-001)*

## Decisions waiting for you

| ID | Decision | Recommendation |
|---|---|---|
| SOC-002 | Social style A / C / B | your pick |
| R0 | Commit, merge, deploy the safe fixes | yes, after the uncommitted work is split |
| SEC-010 | Separate preview database | yes |
| SEC-009 | Delete Codex's `krijo_preview_*` DB/role on live Neon | yes |
| Q3-2 | Master positioning line | option A |
| STR-004 | Hourly rate €20 → €30 for new quotes | yes |
| STR-005 | EU AI monthly fees are lower than Kosovo's (inverted) | EU = Kosovo × 1.5 |
| STR-001 | Pause selling social management until our own profile has 9 posts | yes |
| STR-002/003 | Show two bundles; spell out care plans | yes |
| WEB-008 | "SMS" in concept cards (no SMS provider) | remove or label "opsion" |
| — | Founding places: 10 or 9 | your call |
| LEAD-031 | Outreach doc says hello@, public address is info@ | align to info@ |

## Files
[01 audit](01-audit-report.md) · [02 references](02-reference-analysis.md) · [03 market](03-market-research.md) + [84 agencies](agencies-database.csv) · [04 strategy](04-strategy.md) · [05 PRD](05-PRD.md) + [138-item backlog](backlog.csv) · [05a papers](05a-sales-paperwork-pack.md) · [05b lead-gen](05b-lead-gen-playbook.md) · [05c social](05c-social-system.md) · [06 design](06-design-spec.md) · [07 architecture](07-architecture.md) · [09 tests](09-test-report.md) · [10 launch](10-launch-checklist.md) · [11 operations](11-operations-playbook.md)
