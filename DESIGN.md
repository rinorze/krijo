# Krijo Studio — design system (K3)

This file describes the site as it is built: the "K3" canvas in `docs/design-canvas`, implemented in `frontend/src/dc/*.tsx` and `*.css`. It replaces the earlier Onest/Literata draft from 18 November 2026, which was not used. When a page and this file disagree, fix one of them so they match again.

## Principles

- **White, calm, one accent.** White pages, near-black text, one navy for actions and one blue for links and highlights. Colour lives inside product mock-ups (the chat, the booking calendar, the case-study site), not in page backgrounds.
- **One typeface.** Inter for everything, set by `next/font` as `--font-inter`. Hierarchy comes from size, weight and grey, never from a second font.
- **Lines, not boxes.** Sections are separated by a 1px rule (`#E6E8EC`). Grids of cards use the "rule" pattern: a 1px gap over a grey background, so the cards share hairline borders. Avoid heavy borders and drop shadows on page sections.
- **Honest proof.** Sample work is labelled "Koncept". No invented clients, logos, reviews, ratings, team members or numbers. Unconfirmed business details (NRB, phone, WhatsApp, IBAN, address) come from admin → Settings → Business and stay hidden until they're filled in (`isPlaceholder` in `src/lib/sq.ts`).
- **Studio voice.** The copy says "ne" (we). No founder name or face. Albanian first, written for business owners, with no jargon.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#111318` | Headings and body text on white |
| `--navy` | `#0B2A5C` | Primary buttons, the logo mark, the offer bar, the share image |
| `--navy-hover` | `#081F47` | Primary button hover |
| `--blue` | `#2458B3` | Links (`.lnk`), tags, the highlighted word in a headline, selected states |
| tint | `#EDF2FF` | Tag background, selected chips, soft highlights |
| `--muted` | `#6E7580` | Body paragraphs (`.p`, `.sm`) |
| `--faint` | `#69717D` | Small text: captions, metadata, breadcrumbs (`.xs`). Passes 4.5:1 on white; don't go lighter. |
| grey headline | `#878E99` | The second, quieter line of a two-part headline (`.g`). Large text only. |
| `--rule` | `#E6E8EC` | Section dividers, card borders, table lines |
| surface | `#F4F5F7` / `#FAFAFB` | Inputs, inactive tabs, quiet panels |
| success | `#1F9D61` | Confirmed, done, paid |

Small text must keep at least 4.5:1 contrast on its background. `#8A919C` failed this and was replaced site-wide.

## Type

All Inter, sentence case. Negative tracking grows with size.

| Class | Size | Weight | Tracking | Use |
|---|---|---|---|---|
| `.h1` | `clamp(46px, 6.6vw, 88px)`, line-height .98 | 600 | -0.05em | One per page, in the hero |
| `.h2` | `clamp(32px, 4vw, 52px)`, line-height 1.04 | 600 | -0.042em | Section headings |
| `.h3` | 19px | 600 | -0.015em | Card and step titles |
| `.p` | 16px, line-height 1.65 | 400 | 0 | Body |
| `.sm` | 14px | 400 | 0 | Secondary body |
| `.xs` | 13px | 400–600 | 0 | Captions, metadata |
| `.tag` | 12px, uppercase | 600 | 0.04em | Section labels in a blue pill |

Two-part headlines put the second line in `.g` grey ("Uebsajte që sjellin klientë, / jo vetëm vizita.").

## Layout

- **Gutter:** one variable, `--gutter`, is 48px on desktop and 20px at 900px and below. The nav, every section and the footer use it, so all left edges line up.
- **Width:** content sits in `.wrap`. Hero headlines are centred. Most sections put the heading on the left with the content to its right, or the heading above a grid.
- **Sections:** `.sec` has 112px vertical padding on desktop and 80px on smaller screens, with a top rule.
- **Grids:** use `repeat(auto-fit, minmax(min(280px, 100%), 1fr))`, so nothing overflows on a 320px phone.
- **No sideways scroll:** every page is checked at 320, 360, 390, 414, 768, 834, 1024, 1280, 1440 and 1920px.

## Shape and depth

- Buttons: 40px tall, radius 9px, padding 0 16px, 14px semibold.
  - `.btn` is navy on white.
  - `.btn.w` is white with a hairline border.
- Cards and grids: radius 12–14px, with hairline borders through the "rule" pattern.
- Floating product sheets (`.sheet`): radius 12px, with a 1px ring plus a soft long shadow. Use them only for mock-ups that should look like real screens.
- Pills (radius 999px) are only for tags, chips and status badges, never for main buttons.

## Components

- **Nav:**
  - the Krijo mark (navy rounded square, two linked white dots; `src/app/icon.svg`, `frontend/public/brand/logo/`) plus "Krijo Studio";
  - page links;
  - a WhatsApp icon (only when the number is set);
  - the navy "Auditim falas" button, which goes to `/#auditimi`.
  - A skip link goes to `#main`.
- **Offer bar:** a navy strip above the nav that can be closed. It holds a long line on desktop and a short one on phones.
- **Footer:**
  - an optional closing band;
  - link columns;
  - the newsletter;
  - © Krijo Studio, plus the NRB once it's set, plus Prishtinë;
  - links to /privatesia and /kushtet.
- **Forms:**
  - The contact form is multi-step. Answers are picked by tapping, one question per screen, and name and contact come last.
  - The audit box sits on the home page at `#auditimi`.
  - The booking calendar is on /kontakt (`#rezervo`).
  - Every form has a honeypot field and sends the `X-Krijo: 1` header.
- **Legal pages:** `LegalPage` with `Legal.css`. They use a narrow 820px reading column. On phones, tables stack into labelled blocks.
- **Client portal (`/portal`):** its own small layout (`Portal.css`). It is never indexed and never framed.

## Motion

Short and functional: 150–250ms colour, opacity and transform changes, and a short slide between form steps. Respect `prefers-reduced-motion`. Don't show scrollbars on horizontal chip rows or inside mock-ups.

## Accessibility checklist

- Exactly one `<main id="main">` per page, and one `<h1>`.
- Tabs use `role="tab"` with `aria-selected`, not `aria-pressed`.
- Decorative marks get `aria-hidden="true"`.
- Small text is at least `#69717D` on white.
- Every interactive element can be reached by keyboard, with a visible focus ring.
