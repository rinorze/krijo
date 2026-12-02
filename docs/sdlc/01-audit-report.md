# 01 · Current-state audit (Phase 1)

Krijo Studio · audited 1 Dec 2026 · live site at `main` b34b009 (Vercel, fra1) · code at branch `feat/studio-site-and-admin` (63a8ad2 + uncommitted work)

**How this was done.** The live site was crawled page by page from its sitemap (32 URLs: status, title, description, canonical, hreflang, JSON-LD, OG image, `lang`). Lighthouse 13.6 (mobile, simulated throttling) was run on 5 key pages. Headers and `robots.txt` were read. The admin was audited from source (21 screens, 15 routers, 40 tables) and from the 30 Nov signed-in view; I did not sign in to `/admin` and did not try to. All four social profiles were opened today, signed out. Earlier audits were reused where still true and are cited: `reports/krijo-live-launch-audit.md`, `reports/seo-audit-2026-11-26.md`, `reports/Krijo security review (Codex).md`, `research_notes/Krijo profiles and content strategy/admin_review.md`, `…/site_review.md`.

**Important context the master prompt doesn't know.** Krijo relaunched on 26 Nov 2026; this is not a cold start. Several things the prompt asks for were already decided against by the owner and are treated as constraints, not gaps (see §0).

---

## 0. Standing decisions that override the master prompt

| Prompt asks for | Owner's decision (date) | How this plan handles it |
|---|---|---|
| Booking calendar, discovery calls, call scripts, cold calling, voicemail | **Chat only**: WhatsApp, Viber, email, site forms. No calls, video or booked meetings (24 Nov) | Discovery call → written questionnaire. Call scripts → chat scripts. Booking → "written review slot" at most. |
| Cold email at scale | Held until a Kosovo lawyer checks it (Law 04/L-109 art. 92 consent; 29 Nov, 1 Dec) | Templates are written but marked LOCKED; inbound and warm channels first. |
| Comment-keyword DM funnels | Rejected (1 Dec course review) | Use "Na shkruani" links and the site chat instead. |
| Google Business Profile | Skip: an online-only, chat-only studio isn't eligible (27 Nov) | Local SEO = site content + directories, not GBP. |
| Macedonia / Albania country pages, lek/denar | Remove country lists and the lek switch (1 Dec; local, not live yet) | Market research still covers the region; public copy stays "Kosovo + online". |
| Instalments / bank transfer / invoices | 50/50 split, method agreed per client; never claim registration, VAT or invoices (29 Nov) | Proposal and contract templates use 50/50 only. |
| Free audit in bios | Never "Auditim falas" in a bio (29 Nov) | Bios list services + krijo.studio. |
| Founder face / personal brand | Studio voice "ne", no face (18–19 Nov) | Social = motion design and screen work. |
| Redesign straight to live | Clickable mockups and a choice first (30 Nov) | Phase 6 produces mockups; nothing visual ships without a yes. |
| Live database changes | Each needs its own yes (30 Nov) | Migrations are prepared and tested, not run on production. |

---

## 1. Scorecard

| Area | Score /10 | One-line verdict |
|---|---|---|
| 5-second clarity (home) | 7 | "Uebsajte që sjellin klientë" + live demo is clear; the header still carries three competing offers (founding −20%, free audit, packages). |
| Positioning & copy | 6 | Honest and specific (fixed prices, chat-only, ownership). Live copy still names Macedonia/Albania and "për biznese" phrasing the owner dislikes. |
| Information architecture | 6 | Core pages exist in SQ/EN/DE. Missing: per-service pages, process page, FAQ page, industries pages, EN/DE blog and legal. |
| Trust signals | 3 | No real client, testimonial or review yet; one concept case (Vita Dental). Honest labelling helps, but proof is the biggest gap. |
| Conversion | 7 | WhatsApp/Viber/email, 8-step form, price calculator, AI chat, founding offer. Form is long; no lead magnet besides "auditim falas". |
| Visual design | 7 | Consistent navy system and new C3 logo; some sections still read template-like (owner rejected earlier versions twice). |
| Performance | 7 | LCP 1.0–1.4 s and CLS 0 everywhere. Home TBT 1,210 ms (mobile) → INP risk. |
| Accessibility | 8 | Lighthouse 96–98. Grey #6E7580 on light greys fails 4.5:1 in tabs/buttons; one heading-order and one table-header issue. |
| Technical SEO | 8 | Lighthouse SEO 100 on all 5; sitemap, robots, canonical, hreflang, JSON-LD, OG all present. EN/DE served with `lang="sq"`. |
| Local SEO | 3 | No GBP by decision; no directory listings; blog only in Albanian (5 posts). |
| Security | 6 | HSTS, nosniff, referrer and permissions policies, TOTP admin, rate limits. CSP is only `frame-ancestors`; 9 medium findings from the 26 Nov review still to verify; DMARC `p=none`. |
| Admin dashboard | 6 | Broad (CRM, chats, clients, projects, invoices, portal, CMS, jobs, starting points). Fragmented navigation, no proposals, no unified contact, some dead or off-strategy screens. |
| Social media | 2 | All four profiles branded and consistent, but **0 posts, 0 followers** on IG/Threads/TikTok; FB posts archived. No funnel yet. |
| Brand | 7 | C3 logo live everywhere; kit in `brand/kit/`. Social visual style still undecided (v1–v4 rejected). |
| **Overall** | **5.9** | Strong technical base and honest offer; weakest on proof, content and distribution. |

---

## 2. Website audit (K1) — findings

### 2.1 Page inventory (live, from sitemap)

| Page | SQ | EN | DE | Notes |
|---|---|---|---|---|
| Home | `/` | `/en` | `/de` | demo, services, industries, process, CTA |
| Services | `/sherbimet` | `/en/services` | `/de/leistungen` | A + B gallery (approved 30 Nov) |
| AI chatbot | `/ai` | `/en/ai-chatbot` | `/de/ki-chatbot` | |
| Pricing + calculator | `/cmimet` | `/en/pricing` | `/de/preise` | |
| Work | `/punet` | `/en/work` | `/de/projekte` | 7 labelled concepts |
| Case | `/punet/vita-dental` | ✓ | ✓ | concept only |
| About | `/rreth-nesh` | ✓ | ✓ | |
| Contact | `/kontakt` | ✓ | ✓ | |
| Blog | `/blog` + 5 posts | — | — | SQ only |
| Privacy / Terms | `/privatesia`, `/kushtet` | — | — | SQ only |
| Client portal | `/portal` | | | disallowed in robots |
| Machine-readable | `/llms.txt`, `/cmimet.md` | | | good for AI search |

**Missing pages** (prompt §5.1): one page per service, Process, FAQ, Industries (one per beachhead), EN/DE legal, EN/DE blog, Thank-you pages (form success is inline), Cookies page (footer links "Cookies" — check target).

### 2.2 Issues

| ID | Issue | Evidence | Sev | Impact | Effort | Prio |
|---|---|---|---|---|---|---|
| WEB-001 | Live copy still lists Macedonia/Albania, "Ku punojmë" with lek and denar prices, delivery to "Kosovë, Shqipëri dhe Maqedoni" | live `/rreth-nesh`, `/kontakt` FAQ, footer, `/` Dyqan online card | High | H | L | **P0** (fix is built locally, needs deploy yes) |
| WEB-002 | No real client proof: zero testimonials, logos, reviews or case results | `/punet` says "koncepte me emra të shpikur" | High | H | M | **P0** (first 3 clients → case studies) |
| WEB-003 | Header shows three CTAs at once: founding banner, "Auditim falas" button, "Shiko paketat" | home header text | Med | M | L | P1 |
| WEB-004 | Contact page title is "Kontakt dhe auditim falas" and many CTAs say "Kërko auditim falas"; free audit is the main front-end offer but has no defined deliverable page | `/kontakt` title; home CTAs | Med | M | L | P1 |
| WEB-005 | 8-step contact form ("1/8") is long for mobile chat-first buyers | `/kontakt` | Med | M | M | P1 (A/B a 3-step version) |
| WEB-006 | No per-service landing pages (web, shop, chatbot, logo, social, SEO) → weak for "krijim uebsajti Prishtinë"-type searches | sitemap | Med | H | M | P1 |
| WEB-007 | Blog, privacy and terms exist only in Albanian; EN/DE nav links to SQ pages | sitemap, hreflang=0 on those pages | Low | M | M | P2 |
| WEB-008 | "Rezervime me kujtesë SMS" and "Konfirmim me SMS" shown in demo/industry copy, but no SMS provider is set up | home "Klinika" card | Med | M | L | P1 (label as option or remove) |
| WEB-009 | "Delivery time" wording mixed: "ditë" vs "ditë pune" | About table "7–21 ditë pune" vs services "7–14 ditë" | Low | M | L | P2 (owner decides) |
| WEB-010 | "Mjetet" marquee lists 37 tools incl. Stripe, Paysera, Microsoft Clarity, Make — some aren't used yet | home + About | Low | L | L | P3 (keep only used tools) |
| WEB-011 | Vita Dental "Pas" headline clipped on phones | memory 1 Dec | Low | L | L | P2 |
| WEB-012 | Owner rejects "për biznese të vogla" phrasing; still in footer, Pricing Start card and `ai.py` | memory 1 Dec | Low | L | L | P2 (ask before removing) |

### 2.3 Performance and accessibility (Lighthouse mobile, 1 Dec)

| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 76 | 96 | 96 | 100 | 1.0 s | 0 | **1,210 ms** |
| `/sherbimet` | 86 | 96 | 96 | 100 | 1.1 s | 0 | 550 ms |
| `/cmimet` | 93 | 96 | 96 | 100 | 1.4 s | 0 | 300 ms |
| `/kontakt` | 86 | 98 | 96 | 100 | 1.0 s | 0 | 570 ms |
| `/ai` | 98 | 96 | 96 | 100 | 1.2 s | 0 | 160 ms |

Budget in the prompt: LCP < 2.0 s ✅, CLS < 0.1 ✅, INP < 200 ms ⚠️ (no field data yet; high TBT predicts slow INP on low-end Android).

| ID | Issue | Evidence | Impact | Effort | Prio |
|---|---|---|---|---|---|
| PERF-001 | Home main-thread work 3.5 s, TBT 1.2 s (animated demo, tools marquee, chat widget hydrate at load) | Lighthouse `mainthread-work-breakdown` | H | M | **P1** |
| PERF-002 | Console error on every page: `/1ad908255477bfae/script.js` 404 served as HTML (Vercel Analytics script with analytics off) | Lighthouse `errors-in-console` | M | L | **P0** (turn on Web Analytics or remove `<Analytics/>`) |
| PERF-003 | 14 KiB legacy JS polyfills; 28 KiB unused JS on `/cmimet` | Lighthouse | L | L | P3 |
| A11Y-001 | `#6E7580` on `#EFF1F3`/`#F1F2F4` = 4.1:1 (tabs, toggles, demo text) | Lighthouse color-contrast | M | L | **P1** (darken to `#5B6270` ≈ 5.3:1) |
| A11Y-002 | Heading order jumps (h3 without h2) on `/kontakt` | Lighthouse | L | L | P2 |
| A11Y-003 | Comparison table cells lack header association on `/cmimet` | Lighthouse td-has-header | L | L | P2 |

### 2.4 SEO

| ID | Issue | Evidence | Impact | Effort | Prio |
|---|---|---|---|---|---|
| SEO-001 | `/en` and `/de` pages are served with `<html lang="sq">` | raw HTML of all 21 EN/DE URLs | M | M | **P1** (root layout per locale) |
| SEO-002 | Blog/legal pages have no hreflang (correct today, but EN/DE nav sends users to SQ) | crawl | L | M | P2 |
| SEO-003 | Two blog titles too long (72–78 chars) | crawl | L | L | P3 |
| SEO-004 | Search Console not confirmed set up; no field (CrUX) data yet | memory 26 Nov | M | L | **P1** |
| SEO-005 | No local directory listings (Clutch, GoodFirms, Kosovo directories) and no backlinks | — | M | M | P2 |
| SEO-006 | Keyword gaps: no pages targeting "web design Prishtinë", "krijim uebsajti", "agjenci marketingu Kosovë", "chatbot shqip" | sitemap vs. keywords | H | M | **P1** (service + city pages, see PRD) |

### 2.5 Security headers (live)

Present: HSTS (1 yr, includeSubDomains), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP `frame-ancestors 'self'`. Missing: script-src CSP, `frame-ancestors 'none'` on portal/admin. DMARC `p=none`. See SEC-* below.

---

## 3. Admin dashboard audit (K2)

Source: code (21 screens, 5,386 lines in `frontend/src/admin`, 15 backend routers, 40 tables) + signed-in view on 30 Nov (6 screens, view only). I did not sign in today.

### 3.1 Inventory and classification

| Screen | What it does | Verdict | Why |
|---|---|---|---|
| Overview | KPIs, pipeline, tasks, deadlines, unpaid, MRR | **Improve** | Needs "Today" queue, next actions, source ROI |
| Leads | List, filter, stages, notes, convert | **Improve** | Kanban view, loss reason, stage history, duplicates |
| Chats | Site chat inbox, reply, AI resume | **Keep / Merge** into Inbox | |
| Communications (Codex, uncommitted) | Gmail + Zernio send screen | **Remove for now** | not connected, not approved, conflicts with "drafts first" |
| Clients | CRUD, CSV export, recurring services | **Keep / Improve** | merge with leads via one Contact |
| Projects | Phases, checklist, approvals | **Keep** | |
| Jobs (branch) | KS-YYYY-NNN jobs, services, 25 tracked papers | **Keep** | new, matches the papers plan |
| Starting points (branch) | 13 service starting points + editor | **Keep** | |
| Invoices + print | Drafts, send, reminders, VAT | **Hide behind flag** | owner isn't registered; must not send invoices |
| Templates | Delivery templates → projects | **Keep** | |
| Services (Codex, 27 lines) | stub | **Merge** into a real Services & Prices catalog | |
| Research & tools | Kosovo prospects JSON | **Merge** into Lead-gen module | static file in bundle |
| Hospitality websites | concept list | **Remove from nav** | one-off sales aid; move to Brand kit |
| Content | 5 fields × 10 pages, SQ only | **Improve** | 3 locales, preview, revisions |
| Brand kit | logos, signature, profile texts | **Keep** | |
| Client portal admin | invites, switches, files | **Keep** | |
| Settings | business, offer, chat, alerts | **Keep** | trim invoice/VAT fields while unregistered |
| Security | sessions, audit, recovery codes | **Keep** | |
| Push card | owner alerts | **Keep** | |
| **Missing** | Proposals, unified Contacts/Inbox, Lead-gen lists with consent, Sequences (manual), Social planner, Automations log, Reports, Services & Prices catalog as single source | **Build** | see PRD |

### 3.2 Issues

| ID | Issue | Evidence | Impact | Effort | Prio |
|---|---|---|---|---|---|
| DASH-001 | Navigation has 9 "Workspace" items in non-workflow order (Communications, Services, Research, Hospitality before Leads) | `frontend/src/dc/AdminSide.tsx:51–66` | H | L | **P0** |
| DASH-002 | Leads and clients are separate identities; conversion copies data, no duplicate matching | `admin_crm.py:240–294` | H | L | P1 |
| DASH-003 | No proposals module; estimates exist only as form answers | admin_review.md | H | M | **P1** |
| DASH-004 | Invoices can be sent and auto-reminded though the business isn't registered | `admin_billing.py`, `cron.py:38–57` | H | L | **P0** (flag off by default) |
| DASH-005 | Content editor is SQ only, while the site is SQ/EN/DE; API allows MK | `Content.tsx:14`, `admin_site.py:23` | M | M | P1 |
| DASH-006 | Saved replies hard-coded in `savedReplies.ts`, one has a timing placeholder | admin_review.md | M | L | P1 |
| DASH-007 | Call links on lead/client panels contradict chat-only. **Re-checked 1 Dec (Phase 8): no `tel:` links exist on any branch; phone numbers open WhatsApp. Only remnant: brand-kit note "within a day of the call" (fixed on `fix/r0-safe-fixes`).** | `Leads.tsx:291` (WhatsApp link), `kitData.ts:14` | L | L | P2 (closed on branch) |
| DASH-008 | Chat transcript stored as one JSON array; overlapping writes can drop messages (partly fixed 977b50d) | `public.py:189–216` | M | M | P2 |
| DASH-009 | Lead sources: Viber missing, default should be "Unknown" (fixed locally, uncommitted) | memory 1 Dec | L | L | P1 |
| DASH-010 | Founding "Spots used" = 1 while no client took a place | memory 29–30 Nov | M | L | P1 (owner yes) |
| DASH-011 | Uncommitted Codex screens (Communications, Services) mixed into the working tree with approved fixes | `git status` 118 changed files | H | M | **P0** (split into reviewed commits) |
| DASH-012 | No automations log; cron runs silently | `cron.py` | M | M | P2 |

### 3.3 Data model (summary)

40 tables: admin users/sessions/audit/rate limits, settings, content entries, leads + activity, subscribers, bookings (legacy), chats, tasks, clients + subscriptions + portal users/codes/sessions, project templates, starting points, jobs + services + papers, projects + phases + tasks + approvals + files + messages + activity, invoices + items. Gaps: `contacts`, `consent_events`, `suppression`, `proposals`, `proposal_versions`, `payment_milestones`, `services`/`prices` tables (prices live in `frontend/src/content/prices.json`), `content_items` for social, `automation_runs`. Full ERD in `07-architecture.md`.

### 3.4 Security (from the 26 Nov source review; status to re-verify in Phase 9)

| ID | Finding | Sev | Prio |
|---|---|---|---|
| SEC-001 | Chat session not bound to the browser (K-01) | Med | P1 |
| SEC-002 | Portal code verification races and targeted lockout (K-02, K-03) | Med | P1 |
| SEC-003 | Portal sessions survive access switch-off (K-04) | Med | **P0** |
| SEC-004 | Admin re-auth and factor replay limits (K-05, K-06) | Med | P1 |
| SEC-005 | AI daily budget can be exceeded under concurrency (K-08) | Med | P1 |
| SEC-006 | Email fallbacks log content incl. portal codes (K-09) | Med | **P0** |
| SEC-007 | CSP has no script policy; portal frameable same-origin (L-01) | Low | P2 |
| SEC-008 | DMARC `p=none` (L-02) | Low | P2 (move to quarantine after 2 weeks of clean reports) |
| SEC-009 | Codex created a `krijo_preview_*` database and role on the live Neon server | Med | P1 (owner decides on deletion) |
| SEC-010 | Vercel previews share production `DATABASE_URL` | High | **P0** (separate preview DB) |

---

## 4. Social media audit (K3–K6), 1 Dec 2026, signed out

| Platform | Handle / name | Bio | Avatar/cover | Posts | Followers | Link | Funnel |
|---|---|---|---|---|---|---|---|
| Instagram | @krijostudio.ks / Krijo Studio | ✅ agreed bio | ✅ C3 | **0** | 0 | ✅ krijo.studio (bio text) | auto-reply on (Albanian) |
| Facebook | /krijostudio.ks / Krijo Studio | ✅ Intro | ✅ C3 + simple navy cover | 6 archived; only auto cover/profile posts | not shown | ✅ | Messenger auto-reply on |
| Threads | @krijostudio.ks | ✅ | ✅ | **0** ("No threads yet") | 0 | ✅ krijo.studio | manual |
| TikTok | @krijostudio.ks / display "krijostudio" | ✅ | ✅ | **0** | 0 | ✅ krijo.studio | none |

| ID | Issue | Impact | Effort | Prio |
|---|---|---|---|---|
| SOC-001 | No content anywhere; profiles look empty to anyone who checks Krijo after seeing the site | H | M | **P0** (opening carousel + 3 reels, after style pick) |
| SOC-002 | Social visual style not chosen (A paper / C colour / B real photo) — blocks all content | H | L | **P0** (owner decision) |
| SOC-003 | TikTok display name "krijostudio" (can change after 4 Dec) | L | L | P1 |
| SOC-004 | No pinned "Fillo këtu" post / no highlights (IG) | M | L | P1 |
| SOC-005 | Instagram link field must be set in the phone app | M | L | P1 |
| SOC-006 | No LinkedIn / Behance; Behance is where Balkan studios show brand work | M | L | P2 |
| SOC-007 | Similar names: Krijoweb Studio (3.7K), KRIJO Design Studio — brand confusion risk | M | M | P2 (trademark search) |

---

## 5. Brand audit

| Element | State | Verdict |
|---|---|---|
| Logo | C3 "E larta" stacked KRIJO/STUDIO, custom letters, live 29 Nov | Keep. K alone only for favicon/badge. |
| Colour | Navy `#0B2A5C` + greys; grey text contrast issue (A11Y-001) | Keep; fix one grey token. |
| Type | Inter on site; social exploring Instrument Serif / Archivo | Decide social type in the style pick; keep site Inter. |
| Voice | Studio "ne", plain Albanian, no hype, written promises | Strong and consistent. |
| Consistency | Same bio and avatar on all four platforms; email signature unified | Good. |
| Kit | `brand/kit/` (logo guide PDF, in-use sheet), admin Brand kit page | Good. |

---

## 6. Inaccessible sources (Phase 1)

| URL | Reason | What I need |
|---|---|---|
| https://www.krijo.studio/admin (secret login path) | Auth required; I won't sign in | Nothing urgent: code + 30 Nov view used. For the UAT pass, you sign in and I watch read-only. |
| Instagram insights, FB Page insights | Owner-only | Not needed until content exists |
| Search Console / Vercel Analytics data | Not set up / off | Turn on (PERF-002, SEO-004) |
| Neon backups, Vercel env | Owner accounts | Only for Phase 10 |

---

## 7. Quick wins (≤ 1 hour each, no design approval needed)

1. PERF-002 — stop the 404 analytics script error (turn on Web Analytics in Vercel, or remove the component).
2. A11Y-001 — darken the secondary grey token to pass 4.5:1.
3. DASH-001 — reorder admin navigation to the real workflow.
4. DASH-004 / DASH-007 — invoices behind an off-by-default flag; remove call links.
5. SEO-001 — correct `lang` on EN/DE.
6. WEB-008 — stop showing SMS as included until an SMS provider exists.
7. Deploy the already-built 1 Dec fixes (Macedonia/lek removal, Viber source) — needs your yes.

Items 1–6 are implemented on a branch in Phase 8 (see `09-test-report.md`). Item 7 and every deploy wait for your yes.
