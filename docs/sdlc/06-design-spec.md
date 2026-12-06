# 06 · Design spec: tokens, components, page templates, dashboard IA

**Krijo Studio · Phase 6 · 1 December 2026**
Current system: "K3" in [`frontend/src/app/globals.css`](../../frontend/src/app/globals.css) + page CSS in `frontend/src/dc/*.css`; admin in [`frontend/src/components/admin/admin.css`](../../frontend/src/components/admin/admin.css). Brand kit (C3 logo, live since 29 Nov) in `brand/kit/`.

> **Gate (owner rule).** Any visible change ships only after Rinor picks from a **clickable mockup** (artifact or preview). This spec defines the rules; it is not approval for a redesign. The previous design (c847f85) is an anti-reference. Rinor wants simple designs, full-logo icons, K mark only in the browser tab and notification badge.

---

## 1. Principles

| # | Principle | In practice |
|---|---|---|
| 1 | **Written, not shouted** | Plain sentences, real prices, dates. No glow, glass, gradients-as-decoration, stock 3D. |
| 2 | **One action per screen** | One filled button; everything else is a link (WEB-020). |
| 3 | **Phone first** | Buyers come from Viber/WhatsApp on a phone. Design at 375 px, then widen. |
| 4 | **Real or labelled** | Every visual of work is either Krijo's own, a client's with written permission, or carries the "Koncept" label in the image. |
| 5 | **Readable by everyone** | WCAG 2.2 AA minimum: 4.5:1 body text, 3:1 large text and UI parts, 24 px targets, visible focus. |

## 2. Tokens

### 2.1 Colour (current values, measured contrast)

| Token | Hex | Use | on #FFF | on #EFF1F3 | Verdict |
|---|---|---|---|---|---|
| `--ink` | #111318 | text, headings | 18.6 | 16.4 | ✅ |
| `--navy` | #0B2A5C | brand surfaces, primary button | — | — | white on navy 14.0 ✅ |
| `--navy-hover` | #081F47 | hover | — | — | ✅ |
| `--blue` | #2458B3 | links, accents | 6.7 | 5.9 | ✅ |
| `--muted` | #6E7580 | secondary text | 4.65 | **4.10** | ⚠️ fails on light grey surfaces (A11Y-001) |
| `--faint` | #69717D | captions | 4.93 | 4.35 | ⚠️ fails on light grey |
| `--rule` | #E6E8EC | borders | — | — | decorative only |
| (used 10×) | #878E99 | small labels | **3.30** | 2.92 | ❌ text; OK for icons ≥ 3:1 on white only |
| (used 10×) | #9AA0A9 | placeholders | **2.63** | 2.33 | ❌ text |
| surfaces | #FFFFFF · #FAFAFB · #F4F5F7 · #EFF1F3 · #EDF2FF | backgrounds | | | |

**DES-001 (P1, = A11Y-001 / WEB-032):** `--muted` → **#5B6270** (6.13 on white, 5.41 on #EFF1F3) and point `--faint` at the same value. Replace hard-coded `#6E7580` (72 uses in site CSS, about 20 in admin CSS/TSX) with `var(--muted)`.
**DES-002 (P2):** #878E99 and #9AA0A9 only for icons, borders and disabled states, never for text that carries meaning. Placeholders → `--muted`.

### 2.2 Type

| Role | Font | Size (mobile → desktop) | Weight | Line height |
|---|---|---|---|---|
| Display (hero) | Inter (next/font) | 40 → 64 px | 600 | 1.05 |
| H2 | Inter | 28 → 40 px | 600 | 1.15 |
| H3 | Inter | 20 → 24 px | 600 | 1.3 |
| Body | Inter | 16 → 17 px | 400 | 1.55 |
| Small / meta | Inter | 14 px | 500 | 1.45 |
| Price | Inter, tabular numerals | 32 → 44 px | 600 | 1 |

Rule: ≤ 2 weights per screen besides headings; never below 14 px for meaningful text; headings in order (fixes A11Y-002).
Social graphics follow the style Rinor picks (A Letër = paper + Instrument Serif; C = blue + condensed Archivo) — separate from the site; avoid Bricolage and cream+serif+coloured italic (AI defaults).

### 2.3 Space, radius, elevation

| Token | Value |
|---|---|
| `--gutter` | 48 px desktop / 20 px ≤ 900 px (exists) |
| Spacing scale | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 |
| Section padding | 64 px mobile / 96 px desktop |
| Radius | 8 px inputs/buttons · 12 px cards · 999 px chips |
| Elevation | border `--rule` first; one shadow `0 1px 2px rgb(17 19 24 / .06)` for floating chat only |
| Touch target | ≥ 44 × 44 px (exceeds WCAG 2.2's 24 px) |

### 2.4 Motion
150-200 ms ease-out for hover/press; 250 ms for panels. `prefers-reduced-motion`: no marquee, no auto-playing demo (supports PERF-001: demo and marquee load after interaction or idle).

## 3. Components

| Component | States | Rules |
|---|---|---|
| Button primary (navy) | default, hover, focus (2 px #2458B3 outline + 2 px offset), disabled, loading | one per screen |
| Button secondary (outline) / link | same | |
| **Price card** | default, recommended | name, price, **50/50 line** (WEB-023), pages, languages, working days, support days, 1 CTA |
| **Channel chooser** | Viber · WhatsApp · Email · Form | replaces "Call"; used by "Na shkruani" (WEB-020) |
| Form field | default, focus, error (text + icon, not colour only), success | label above input, never placeholder-only |
| Step form | 1/3 progress text | WEB-029 variant |
| Concept badge | "Koncept" chip, top-left of every concept image | rule 4 |
| FAQ (details/summary) | open/closed | native element for a11y |
| Comparison table | `th scope` headers | fixes A11Y-003 |
| Chat widget | closed, open, typing, hand-off message, error | loads on idle (PERF-001) |
| Empty state | icon-less text + 1 action | e.g. "Projektet e para po punohen" on proof page |

## 4. Page templates (new, from 05-PRD)

### 4.1 Service page (WEB-022) — `/sherbimet/[slug]`
1. H1 = service + promise in one line; price + 50/50 + working days directly under it.
2. "Çfarë merrni" list (from `prices.json` package).
3. "Si punojmë" 5 steps: Na shkruani → Pyetësori → Oferta → 50% & puna → Miratimi, 50% & publikimi.
4. Example: Krijo's own work or labelled concept.
5. FAQ (4-6, incl. ownership, who pays AI/Meta usage for AI page).
6. CTA band: "Na shkruani" + channel chooser.

### 4.2 Questionnaire page (WEB-021) — `/pyetesori`
Service picker → common 10 questions (05a §2.1) → service questions (§2.2) → channel + language → submit. Save progress in localStorage; every field optional except name + channel.

### 4.3 Proof page (WEB-028) — `/punet`
Two sections: "Projekte të vërteta" (empty state until permission) and "Koncepte" (badge on every card). Concepts list: café, guesthouse, salon, construction (dental stays on the site only if Rinor wants; never in social).

## 5. Dashboard IA (DASH-001)

```
Overview            today: overdue next actions, new leads, payments due, capacity (≤ 3 projects)
── Sales
   Leads            pipeline stages (05b §1.1), source, score, next action
   Proposals        (DASH-020) offer builder from prices.json
   Clients          one contact record (DASH-021)
── Delivery
   Projects (Jobs)  tasks, approvals, files, papers (DASH-023)
   Approvals
   Chats            transcripts
── Money
   Billing          invoices OFF until registration (DASH-004)
   Subscriptions    AI + care MRR
── Site
   Content          SQ/EN/DE (DASH-026)
   Files · Brand kit
── Tools (collapsed)
   Research · Hospitality · Communications · Services   (Codex screens; review before release)
Settings
```
Rules: no `tel:` links (DASH-007); every list has an empty state and a "next action" column; numbers in Overview come from records only.

## 6. Accessibility checklist (per release)

- Lighthouse a11y ≥ 98 on `/`, `/cmimet`, `/kontakt`, `/ai`, `/punet` (mobile).
- Keyboard: every action reachable, visible focus, chat widget traps focus only when open, Esc closes.
- `lang` attribute correct per locale (SEO-001).
- Images: alt text; concept images say "Koncept" in alt.
- Forms: errors announced (`aria-live="polite"`), labels linked.
- Colour is never the only signal (price "recommended", errors).

## 7. Mockup process (owner gate)

1. Build 2 options as clickable mockups (artifact or local preview, fictional data, no live DB).
2. Send Rinor the link + 3-line difference summary.
3. Implement only the picked option, on a branch.
4. Screenshot before/after at 375 px and 1440 px in the PR.
5. Deploy only after a separate yes.

## 8. Design backlog items

| ID | Item | Pri | I/E |
|---|---|---|---|
| DES-001 | `--muted`/`--faint` → #5B6270; replace hard-coded #6E7580 | P1 | M/L |
| DES-002 | #878E99 / #9AA0A9 only for icons, borders, disabled | P2 | L/L |
| DES-003 | Price card with 50/50 line (mockup first) | P1 | M/L |
| DES-004 | Channel chooser component replacing call buttons | P1 | M/L |
| DES-005 | Service page template (mockup first) | P1 | H/M |
| DES-006 | Questionnaire page (mockup first) | P1 | H/M |
| DES-007 | Proof page split real/concept (mockup first) | P1 | H/L |
| DES-008 | Dashboard nav grouping (mockup first) | P0 | H/L |
