# Krijo Studio — design system

## Overview

A light, calm studio site that makes building a website feel already handled. White pages and cool pale panels carry plain Albanian copy. Midnight-navy ink gives headlines and actions their weight. Colour gathers in soft blue, mint and lavender atmospheres where a working chatbot, a price and a delivery date float as white objects. A bookish serif speaks only at chosen moments: the chapter heading, the price, the numeral, the word that says "done".

The system is built from three references only: Calendly, Notion and OpenAI. Wise and Tomorro are no longer sources, so the forest/jade palette, Unbounded prices, the uppercase monument and the green footer are gone.

| Taken from | What Krijo keeps | What Krijo changes |
| --- | --- | --- |
| Calendly | Midnight ink (#071a31) for text and actions; centered promise over a luminous stage; blurred sky/mint/lavender fields with fine rhythmic bars; white floating task card with a pale rim; connected noun/result capsules; serif chapter headings and big coloured serif numerals; nested plan panels with a luminous sleeve on the recommended plan; dark navy closing island; 20px-radius rounded-rectangle buttons; 120px chapters | Canvas is white, not cream (cream is a Krijo anti-reference); islands at 48px instead of 64px; numerals deepened to pass contrast; metric cards show offer facts, not customer proof |
| Notion | One pastel word token inside the headline; tight, large grotesk display; bento feature cards with a real product fragment cropped by the card; a small black line-drawn companion; sentence-case labels; the quiet tall closing field; the footer's short serif thought | No action blue (#0075de survives only as the focus ring); no duotone portraits until real, permissioned clients exist |
| OpenAI | Restraint: white canvas, colour kept inside framed media; secondary actions on a 4%-ink wash; outlined product tabs; image-first editorial cards with the caption outside the image; small 12–14px metadata; the closing wash; spare footer labels | Pills are not used for buttons (Calendly and Notion both forbid it); no cyan lozenge, because the word token already does that job |

### Essentials

- **The promise sits over a working object.** Centered Onest 500 headline (80px desktop, -0.035em) with one mint word token, a 560px support line, two rounded-rectangle actions, then a 1120px luminous stage holding the chat card and floating price/date readouts. Never a left-copy/right-mockup split.
- **Navy, not black or blue.** `ink` (#071a31) carries text and the primary action. There is no bright brand fill. Colour comes from the service tints and the atmospheres.
- **Colour is concentrated.** `canvas` and `paper` cover about 90% of a page. Atmospheres appear in four places only: the hero stage, the offer-facts band, the steps square and the recommended plan's sleeve.
- **Two voices.** Onest for the promise and every explanation. Literata for chapter headings, prices, numerals, the outcome word and the footer note. The serif is a change of speaker, never a second headline style.
- **Softness by role.** 20px buttons, 32px cards, 48px islands, 12px media and sheets, pills only for the word token, nav, tabs and readouts.
- **Proof is honest.** Work is shown as "Koncept" cards. No logos, stars, review counts or invented numbers. The coloured numerals state Krijo's own offer terms (days, starting price, languages). Unconfirmed facts stay in brackets: `[numri]`, `[çmimi]`, `[NIPT / nr. i biznesit]`.
- **The ending is a destination.** A tall quiet closing band, then a navy island with a short human line, a serif note, three link columns and contact tiles.

## Colors

Light-first. Dark is for system pages and night-mode chat screens.

### Neutrals

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | `#ffffff` | `#08121f` | Page background. |
| `paper` | `#f5f6f8` | `#0f1b2b` | Hero enclosure, feature cards, plan columns, closing band. Cool, never cream. |
| `raised` | `#ffffff` | `#15243a` | Floating objects: nav, chat card, readouts, plan panels, offer cards. |
| `stage` | `#e4e6e9` | `#0c1828` | Underlay beneath an atmosphere only. |
| `line` | `#dfe3e8` | `#24344b` | Hairlines, FAQ rules, tab outline. |
| `wash` | ink at 5% | on-ink at 8% | Secondary button, selected tab, plus tiles. |
| `wash-strong` | ink at 10% | on-ink at 14% | Hover of wash surfaces. |
| `ink` | `#071a31` | `#eef2f7` | Text and primary action. 17:1 on canvas. |
| `ink-hover` | `#0e396a` | `#ffffff` | Primary hover. |
| `ink-muted` | `#56636d` | `#a3afbd` | Support copy and metadata. 6.2:1 on canvas, 5.7:1 on paper. |
| `focus` | `#0075de` | `#6bb1ff` | Focus rings only. |
| `signal` | `#0d8079` | `#5ddfd7` | Online dot, checks, wordmark period, token dot. 4.8:1. Always beside a word. |
| `danger` | `#b4271d` | `#ff8a7d` | Form errors only. |

### The dark island

| Token | Value | Use |
| --- | --- | --- |
| `deep` | `#071a31` (dark theme `#10243f`) | Footer island. |
| `on-deep` | `#f5f7fa` | Text on deep (16:1). |
| `on-deep-muted` | `#aab6c4` | Labels and the serif note (8.5:1). |
| `on-deep-signal` | `#5ddfd7` | Wordmark period and focus on deep. |
| `on-deep-line` / `on-deep-wash` | white at 14% / 6% | Divider, tile edges and fills. |

### Service tints and numerals

Each service owns one tint everywhere: chips, icon discs, project media, glow fields. Text on every tint is `ink` (12:1 or better).

| Token | Light | Dark | Service |
| --- | --- | --- | --- |
| `sky` | `#c3dffe` | `#183456` | Website |
| `mint` | `#baf0ec` | `#123f3d` | Chatbot, the word token |
| `lavender` | `#e2d6ff` | `#2c2550` | Logo and identity |
| `peach` | `#ffe5cc` | `#3d2a1a` | Social media |
| `num-blue` / `num-teal` / `num-violet` | `#1f7ae0` / `#0d8079` / `#7c5ce6` | `#6bb1ff` / `#5ddfd7` / `#b89ffa` | The three offer numerals, in that order. All above 4.2:1 on white. |

Never: a cream or beige page, cobalt or action-blue buttons, lime, neon, forest green, a dark glowing hero, gradient text.

## Typography

- **Onest** (Google Fonts; Latin, Latin Extended, Cyrillic) stands in for Calendly Sans, NotionInter and OpenAI Sans. Inter is not used: it belongs to an earlier Krijo look that is an anti-reference. Weights 400, 500, 600. Headlines are 500, never bold.
- **Literata** (Google Fonts; Latin, Cyrillic) stands in for Wulkan Text and Lyon Text. Roman only, weights 400 and 500, optical size 72 at display sizes.

| Role | Face | Weight | Size / line | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| `display` | Onest | 500 | clamp(42px, 6vw, 80px) / 1.04 | -0.035em | Hero promise only, two lines in 820px. |
| `heading-lg` | Onest | 500 | clamp(34px, 4.2vw, 56px) / 1.08 | -0.03em | Chapter headings, within 720px. |
| `heading` | Onest | 500 | clamp(30px, 3vw, 36px) / 1.15 | -0.025em | Closing band. |
| `heading-serif` | Literata | 500 | clamp(32px, 4vw, 48px) / 1.1 | -0.03em | Steps chapter and FAQ headings only. |
| `numeral` | Literata | 400 | clamp(56px, 7vw, 88px) / 1 | -0.03em | Offer facts. |
| `price` | Literata | 500 | 40px / 1.05 | -0.02em | Plan prices. |
| `outcome` | Literata | 500 | 34px / 1.1 | -0.02em | The completion word, once per page. |
| `title` | Onest | 600 | 22px / 1.3 | -0.012em | Card titles, plan names. |
| `item` | Onest | 500 | 20px / 1.35 | -0.01em | Step rows, FAQ questions (18px on phones). |
| `lead` | Onest | 400 | 19px / 1.5 | -0.006em | Support copy, max 560px, `ink-muted` (17px on phones). |
| `body` | Onest | 400 | 16px / 1.6 | 0 | Paragraphs. |
| `label` | Onest | 500 | 14px / 1.3 | 0 | Sentence-case section labels and card captions. Never uppercase. |
| `small` | Onest | 400 | 14px / 1.45 | 0 | Metadata, reassurance. |
| `action` | Onest | 500 | 16px / 1 (14px in nav) | 0 | Buttons. |
| `footer-label` | Onest | 500 | 12px / 1.33 | 0.01em | Footer column labels. |
| `thought` | Literata | 400 | 17px / 1.55 | 0 | Footer note; quotations once real ones exist. |

Rules: sentence case everywhere. Keep line height at 1.04 or more on any line with Albanian capitals (Ç, Ë). Subset both faces to Latin, Latin Extended and Cyrillic.

## Layout

- Content max 1200px; side padding 24px desktop, 16px phones. Section islands are inset 24px from the viewport (8px on phones).
- Chapter padding 120px desktop, 96px under 1024px, 72px on phones. Heading block to content 64px.
- Centered heading blocks within 720px; leads within 560px; FAQ at 770px; hero stage at 1120px.
- Card padding and grid gaps 24px. Paired actions 12px apart.
- Grids: bento is two equal cards then one full-width card; plans three across; concepts three across; steps chapter is 532px list beside a 580px square with 88px between. Everything goes to one column under 720px; plans become a horizontal snap rail under 1024px.

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 120.

## Corner radius

| Token | Value | Use |
| --- | --- | --- |
| `radius-xs` | 8px | Chips, nav hit areas, step numbers, plus tiles. |
| `radius-sm` | 12px | Project media, interface sheets, icon tiles. |
| `radius-md` | 20px | Buttons (16px for 40px nav buttons), chat card. |
| `radius-lg` | 32px | Feature cards, plan panels, offer cards; islands on phones. |
| `radius-xl` | 48px | Islands, stage, closing band, footer. |
| `radius-pill` | 999px | Word token, nav bar, tabs, readouts, language switch. Never buttons. |

## Surfaces and depth

- `shadow-float` (Calendly floating panel, cool slate tint): nav, chat card, readouts, the recommended plan.
- `shadow-paper` (Notion paper elevation): interface sheets inside feature cards and the offer cards.
- Everything else is flat: tiles, FAQ, footer, ordinary cards, project media.
- The chat card carries an 8px pale outer rim (white at 45%) on top of its shadow.

## Components

| Component | Source | Spec |
| --- | --- | --- |
| Button | Calendly, Notion, OpenAI | 48px, 20px corners, Onest 500 16px. `primary` ink fill; `secondary` wash fill, turns `raised` on paper; `outline` 1.5px ink, fills on hover; `inverse` on deep; `link` with a 3px arrow nudge; `sm` 40px with 16px corners. Focus: 2px `focus` ring at 2px offset. |
| Chip | Notion | 28px, 8px corners, 13px 500. One tint per service; outlined "Koncept"; status chip = `signal` dot + word. |
| Tabs | OpenAI | One outlined pill capsule, 4px inset, 40px tabs, selected on `wash`. Content and demo change together. Scrolls sideways on phones. |
| Word token | Notion | Mint pill at 0.84em of the headline with a `signal` dot; one per page. |
| Readout | Calendly | White pill capsule: 40px tinted disc, 13px label, 17px 600 tabular value. Two or three per scene. |
| Outcome capsule | Calendly | Sans noun 30px + Literata word 34px in 56px capsules with 24px corners, joined by a pinched bridge. Once per page. |
| Chat card | Calendly, Notion | 360px white card, pale rim, scripted Albanian booking ending in a mint confirm line, "Koncept" chip, line-drawn cup-and-moon companion at its corner. |
| Stage | Calendly | `stage` underlay, three 80px-blurred fields (sky, mint, lavender), a 140px band of white bars of varying width, chat card centered, readouts at the edges. |
| Offer facts | Calendly | Three white cards with gentle alternating tilts over an atmosphere band: label, coloured Literata numeral, one line. Offer terms only. |
| Feature card | Notion | `paper` card, label + title + 32px black circular arrow, a white interface sheet cropped by the card edge. Two equal, then one wide. |
| Capability row | Calendly | Numbered rows under a Literata heading with hairlines; the active row is ink, the rest `ink-muted`; a square stage beside them holds the outcome capsule. |
| Price card | Calendly | White panel inside a pale column with an 8px inset. Literata price, calendar delivery row, `signal` checks. Only the recommended plan gets the luminous sleeve, a fit label ("Për klinika") and the primary action. |
| Project card | OpenAI | Square media with 12px corners, 18px 500 title underneath, 14px metadata starting with **Koncept**. No box around the caption. |
| FAQ row | Calendly, Notion | Literata heading, 770px list, 80px rows, `line` rules, 32px wash plus tile whose icon turns to ×. |
| Nav | Calendly | Floating 64px white pill with `shadow-float`: wordmark, four links, SQ/EN/MK, WhatsApp action. Phones: wordmark, WhatsApp, outline menu button. |
| Closing band | Notion, OpenAI | 520px-tall `paper` island, one heading, one line, two actions. No glow, no illustration. |
| Footer | Calendly, Notion | `deep` island, 96px top padding: 54px closing line, Literata note, wordmark, three link columns, 48px contact tiles, registration placeholder and copyright. |

## Imagery and graphics

- **Atmospheres.** Three oversized, heavily blurred ellipses in sky, mint and lavender over the `stage` underlay, inside a 48px-radius box. No visible edges. Only in the four places listed above.
- **Rhythmic bars.** A horizontal band of white SVG rectangles whose widths vary gradually (1–4px, 9px apart) behind the floating object. Never a dotted texture.
- **Line-drawn companion.** Black 2px round-capped linework with white fill and selective solid black shapes, much smaller than the interface it sits beside. The default is a coffee cup and a moon (the chat is answered at 21:47). Not a founder, not a face.
- **Product fragments.** Simplified white interface sheets with real Albanian labels: a menu with a price being edited, today's bookings marked "Nga chatbot-i", an identity applied to a sign and a post. No device mockups, no stock photos, no fake app chrome.
- **Photography, once shot.** Real shopfronts, receptions and rooms in Prishtina, Tirana and Skopje, with permission, natural colour, inside 12px square frames with captions underneath.
- **Icons.** One outline family on a 24px box, 2px round strokes, `currentColor`. Globe (website), chat (chatbot), pen nib (logo), grid (social), check, arrow, diagonal arrow, plus, calendar, tag, send, menu, mail, camera, talk. Service icons sit on their tint.

## Section recipes

1. **Promise over a working stage.** Paper island inset 24px holds the floating nav; label, display with token, lead, two actions, a reassurance line; then the 1120px stage. On a 360px phone the first 800px must show the headline, both actions and the top of the chat card.
2. **Offer facts.** Atmosphere band, centered label + heading-lg, three tilted cards.
3. **Services.** Label, heading-lg, tabs; bento of two cards and one wide card.
4. **Steps.** Literata heading over four capability rows beside a square stage with the outcome capsule and a domain readout.
5. **Plans.** Label, "Çmim fiks. Datë fikse.", lead; three nested plan columns.
6. **Concepts.** Section bar with a 22px label and "Shiko të gjitha"; three editorial cards.
7. **Questions.** Literata heading, FAQ list.
8. **Closing band**, then **footer island**.

## Writing

Warmly decisive and practical. Speak as the studio ("ne") to the owner ("ti"); never "I". Name the task before the technology: bookings, missed messages, the menu, the price list.

| Role | Pattern | Example |
| --- | --- | --- |
| Hero | The job, then a short confident completion, 6–10 words | "Faqja jote, gati për 14 ditë." |
| Support | What the owner gets, ending in what they stop worrying about | "Me çmim fiks dhe datë dorëzimi që e di që ditën e parë." |
| Chapter heading | Benefit first, plain | "Rezervime edhe kur je i zënë" |
| Action | Short verb phrase | "Shiko paketat", "Shkruaj në WhatsApp" |
| Closing line | A human benefit | "Ne e ndërtojmë. Ti e zotëron." |

Never invent proof or promises: no client logos, ratings, counts, response-time guarantees or refund terms until they are real. Avoid "revolucionar", "zgjidhje inovative", "AI e fuqishme", exclamation marks and emoji.

## Do and don't

Do:
- Keep the display at weight 500 with tight tracking and one token.
- Keep buttons as 20px rounded rectangles; pills belong to the token, nav, tabs and readouts.
- Put prices and numerals in Literata, and keep the serif to its listed roles.
- Show real product fragments and label every sample "Koncept".
- Let the closing band be mostly empty.

Don't:
- Use cream, beige, forest green, lime, cobalt or action blue as a surface or button.
- Use Inter, Anton, Instrument Serif or Unbounded.
- Spread atmospheres to ordinary sections or put text on a glow without a white card.
- Use uppercase eyebrows or uppercase headlines.
- Add shadows to every card.
- Use full app chrome or device mockups.

## Motion and responsive

- Controls: 150ms colour/background transitions, `cubic-bezier(.4,0,.2,1)`. Tabs 300ms `cubic-bezier(.6,0,.4,1)`. Offer cards may ease their tilt over 200ms on hover.
- The chat card types its script once on load (240ms per bubble, 900ms apart), then rests. Readouts settle 400ms later with a 12px rise.
- `prefers-reduced-motion`: everything shows its final state immediately. No looping animation, parallax or hero video.
- Under 1024px: steps chapter stacks; plans become a snap rail. Under 720px: nav collapses; actions go full width and stack; the stage stacks readouts below the chat card; all grids go to one column; islands drop to 32px corners and 8px insets; the footer goes two-up.
- Test on a mid-range Android over 4G.

## Logo

No logo file yet. Set the wordmark `krijo.` in Onest 600 at -0.04em, lowercase, with the period in `signal` (`on-deep-signal` on the footer). Do not draw a symbol until the identity is designed.
