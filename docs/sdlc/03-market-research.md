# 03 · Market research: agencies, prices, buyers

**Krijo Studio · Phase 3 · 1 December 2026**
Database: [agencies-database.csv](agencies-database.csv) (84 agencies, built by [build_agencies_csv.py](research/build_agencies_csv.py)).
Earlier evidence reused: [kosovo_competitors.md](../../research_notes/Krijo%20Studio%20brand%20and%20social%20research/kosovo_competitors.md), [albania_macedonia_and_comparables.md](../../research_notes/Krijo%20Studio%20brand%20and%20social%20research/albania_macedonia_and_comparables.md), [market_update.md](../../research_notes/Krijo%20profiles%20and%20content%20strategy/market_update.md) (30 Nov), [ai_agent_market.md](../../research_notes/Krijo%20site%20and%20dashboard%20review/ai_agent_market.md), [balkan_agencies.md](../../research_notes/Krijo%20new%20design%20directions/balkan_agencies.md), [audience_and_content_strategy.md](../../research_notes/Krijo%20Studio%20brand%20and%20social%20research/audience_and_content_strategy.md).

> **Honesty rules used here.** Prices, ratings and client names are what each agency publishes about itself, on the date in the CSV `Checked_on` column. "~" marks my estimate (team size, quality scores). "unknown" means not observed. Nothing in this file is a claim Krijo can make about itself.
> **Access limits.** The Codex research run stopped at its usage limit (resets 2 Dec 2026, 04:17), so the database was built from notes already collected 18 Nov - 1 Dec plus new web checks. Instagram profiles behind a login wall show follower counts only. Clutch was read through listing pages; ratings with 1-2 reviews are weak evidence.

---

## 1. Coverage

| Tier | Region | Required | In the CSV |
|---|---|---|---|
| 1 | Kosovo | ≥ 20 | **32** (+ 28 more Kosovo/diaspora sellers in [market_update.md §1](../../research_notes/Krijo%20profiles%20and%20content%20strategy/market_update.md)) |
| 2 | Albania | ≥ 8 | **14** |
| 2 | North Macedonia | ≥ 6 | **9** |
| 2 | Croatia | ≥ 6 | **7** |
| 3 | Rest of Balkans / CEE | ≥ 5 | **7** (Serbia ×3, Montenegro, Slovenia ×2, Bosnia) |
| 4 | International benchmarks | ≥ 10 | **15** |
| | **Total** | ≥ 55 | **84** |

---

## 2. Market map

Two axes explain almost every seller in the database: **how the buyer meets the price** (published fixed price ↔ quote after a meeting) and **what the seller sells** (a site/brand deliverable ↔ an ongoing system that answers customers).

```
                        ONGOING SYSTEM (AI, care, automation)
                                     ▲
   AsistentiAI ($120-550/mo)         │        Sindikata, Kutia, TENTON,
   Agjenti AI (€249-499/mo)          │        Pluton, elitics (€45-65/h),
   Flowra (€200+€99/mo)              │        Syntrix, Karrota (Toong)
   Astra Flow (€229+€179/mo)         │        NeAgency (GEO)
   Digjital24 (€29/mo, DIY keys)     │
                                     │
   ───────────── KRIJO TARGET ───────┼──────────────────────────────────
   published price + written process │
   + site AND assistant + care       │
                                     │
PUBLISHED ◄──────────────────────────┼──────────────────────────► QUOTE /
FIXED PRICE                          │                             MEETING FIRST
   Hostinkos (€390/€595)             │        INIVOS, Misfit, TROKIT,
   Illyrian Pixel (€349/599/899)     │        Eris ($5K+), Koperativa,
   PorositWeb (from €500)            │        Trekuartista, Think B,
   Uebkos (shop €872)                │        Blank, Vatra, Degordian ($10K+),
   webdizajn.biz HR (€265-995)       │        Studio Size, Bruketa&
   Mjegulla DIY (€7.99/mo)           │
                                     ▼
                          ONE-OFF DELIVERABLE (site, logo, campaign)
```

**What the map shows**

1. **Bottom-left is crowded and price-led.** Five or more Kosovo/Albania sellers publish a site at €349-€600. A €290 Start site is the cheapest named done-for-you offer in the Kosovo table, but price alone is not a moat: Mjegulla sells a DIY builder at €7.99/month and its blog attacks "€500 websites".
2. **Top-left is new (2025-2026) and Albania-led.** Flowra, Astra Flow, AsistentiAI and Agjenti AI publish AI chatbot prices in Albanian. In Kosovo only Digjital24 publishes an AI price, and it pushes API keys and Meta fees onto the client.
3. **Top-right is engineering firms.** Kosovo has strong AI builders (Sindikata RAG, Kutia, TENTON, Syntrix) but they sell custom projects through calls, in English, to bigger buyers.
4. **Bottom-right is the creative elite.** Misfit, TROKIT, Koperativa, Trembelat, Studio Size and Bruketa& win on craft. None publishes SME prices.
5. **The empty quadrant is the dotted line in the middle:** a published price **plus** a written, dated process **plus** a site and an Albanian assistant from one studio **plus** a care plan, all by chat. Illyrian Pixel (site + care price, 50/50) and Flowra (site from €500 + bot) are the closest; neither is Kosovo-based, neither works chat-only by design.

---

## 3. White space (gaps Krijo can own honestly)

| ID | Gap | Evidence | Can Krijo own it now? |
|---|---|---|---|
| MKT-001 | **Written-only process.** Every Kosovo seller checked asks for a call, meeting or "konsultë". | Pluton, Ergini, Orana, elitics, Web Austria, PorositWeb, NeAgency all show call/meeting steps (CSV + market_update §1). | **Yes**, it is already Krijo's operating rule. Say it once, plainly: "Gjithçka me shkrim: Viber, WhatsApp ose email." |
| MKT-002 | **Site + Albanian assistant in one fixed-price offer, from Kosovo.** | Kosovo AI sellers are custom/quote; Albanian bot sellers sell SaaS or bots only. | **Yes**, packages exist in `prices.json`. Must show the hand-off to a person and who pays Meta/AI usage (Flowra and AsistentiAI already do). |
| MKT-003 | **Price shown with both 50/50 halves and a date.** | Only Illyrian Pixel shows the split; Uebkos and Hostinkos show timelines. | **Yes.** Show "€145 tani, €145 para publikimit" under each price. |
| MKT-004 | **Clear ownership on cancel.** | Redefine Web blog and Hostinkos "anti-AI site" message show buyer fear; most local pages are silent. | **Yes.** Write "Domeni, faqja dhe tekstet janë tuajat" in the FAQ and contract. |
| MKT-005 | **Care price published.** | Sfida.PRO €33/mo, Illyrian Pixel +€49/mo, Unikan $70-110/mo, Fiskai guide €100-500/mo. | Already published (€100/150/250). Gap is explaining what each plan does in hours or tasks. |
| MKT-006 | **Diaspora trades (CH/DE/AT) buying in Albanian.** | 3pika (trades), Digital Dynastie (CHF 499), Hostinkos DACH page, Balkan Web Sites Vienna (€250+). | **Later** (P2). Needs a German page and DACH price book (see 04-strategy §5). |
| MKT-007 | **Proof shown as real work.** | Skica (13.3K) wins with real phone footage of client sites; 3pika with launch reels. | **Not yet.** Krijo has zero clients. Concepts must be labelled "koncept", never as clients. |
| MKT-008 | **"AI search" (GEO) inside SEO.** | Only NeAgency sells GEO locally. Krijo already ships `llms.txt` and `cmimet.md`. | **Partly.** Can describe what is set up (llms.txt, schema); cannot promise rankings or AI citations. |

**Not white space (avoid):** cheapest-site race (Mjegulla, webdizajn.biz €265), influencer marketing (NeAgency 100+ influencers), enterprise AI (TENTON, Kutia), award-level branding (Studio Size).

---

## 4. Price benchmarks (EUR)

Currency conversions use 1 USD ≈ €0.92, 1 GBP ≈ €1.17, 1 CHF ≈ €1.05, 100 ALL ≈ €1.04 (rounded, early Dec 2026; check before quoting). All excl. VAT unless stated.

### 4.1 Websites

| Offer type | Kosovo | Albania / N. Macedonia | Croatia / rest of region | International | **Krijo now** |
|---|---|---|---|---|---|
| Starter site (3-5 pages) | Hostinkos €390; PorositWeb from €500 | Illyrian Pixel Basic €349; Balkan Web Sites (Vienna) €250 | webdizajn.biz Paket 10 €265 | LaunchWeb from €199; Digital Dynastie CHF 499 (~€525) | **€290** |
| Business site (8-10 pages, 2 langs) | Hostinkos €595; | Illyrian Pixel Business €599 / Premium €899; Vexo from €600; Unikan Medium $2,000 (~€1,840) | Paket 20 €464 / +SEO €663 | Nebs 4-7 pages; Redefine Web $2,500 (~€2,300); StudioMeyer €2,500 | **€490** |
| Online shop | Uebkos design €872; PorositWeb from €3,000; Hostinkos DACH shop €795 | Illyrian Pixel from €699; Shkulaku €1,500 | Paket 30 €995 | Redefine $4,500+ | **€790** |
| Custom / large | Eris $5,000+ min; PorositWeb from €1,500 | Illyrian Pixel from €1,200; Sfida from €1,500; Unikan Large $5,000 | Degordian $10,000+ | Flowout $15,000; Shrink £15,000 (~€17,500) | **from €1,200** |
| Hourly | Kaiyro <$25; Eris $50-99; elitics €45-65 | ABLIMITS/TOK $25-49; Unikan <$25 | Degordian $50-99 | — | **€20** |

**Reading:** Krijo is at or below the local floor on every website tier and 30-60% below Albania's published mid-tier. €20/hour is below every local agency rate observed (lowest seen: Kaiyro "<$25"). Recommendation for 04-strategy: keep website prices (they are live and approved), but raise the hourly rate to €30 for new quotes, because €20 signals "freelancer" and undercuts the care plans (€100 ÷ €20 = 5 h; €100 ÷ €30 ≈ 3.3 h, a more honest scope). **Needs Rinor's yes** (price change).

### 4.2 AI assistants

| Seller | Setup | Monthly | Allowance | Channels |
|---|---|---|---|---|
| Digjital24 (KS) | — | €29 | client's own OpenAI key | booking receptionist |
| AsistentiAI (AL) | — | $120 / $220 / $550 (~€110/€200/€505) | 1,000 / 3,000 / 10,000 replies | web, IG, Messenger; WhatsApp from tier 2 |
| Flowra (AL) | €200 / €350 / €500 | €99 / €199 / €399 | — | up to 4 channels; Meta fees separate |
| Astra Flow (AL) | €229 | €179 | — | web + commerce flows |
| Agjenti AI (AL) | €0 | €249 / €499 | — | done-for-you |
| Shkulaku (AL) | €600 assistant / €1,500 agent | — | 1 year support | — |
| Pluton (KS) | ~€1,500 (search snippet only) | quote | — | — |
| **Krijo** | **€190 / €390 / €690** | **€100 / €150 / €250** | **500 / 1,500 / 5,000 chats** | Start 1 channel; Rezervime + booking; Pro more |

**Reading:** Krijo's AI entry (€190 + €100) is almost identical to Flowra Starter (€200 + €99) and cheaper than Astra Flow. It is the only one counting *chats* rather than replies. Keep prices; add the two things Albanian sellers already explain: what happens when the bot hands off to a person, and who pays WhatsApp/Meta fees.

### 4.3 Care, social, brand, SEO

| Service | Market range seen | Krijo |
|---|---|---|
| Care / maintenance | €33/mo (Sfida) · +€49/mo (Illyrian) · $70-110/mo (Unikan) · €100-500/mo (Fiskai HR guide) | €100 / €150 / €250 per month |
| Social management | CHF 199/mo (Digital Dynastie); Inventive MK tiers (price on request) | €150 / month |
| SEO + Ads | Illyrian €189/mo | SEO €120 / month |
| Logo / identity | not published locally; international from ~€500 | €120 / €290 |
| Design subscription | ManyPixels $699-2,599/mo; Designjoy $4,995/mo | not offered |

**Reading:** Care Baza at €100 is above the Albanian care add-ons (€33-49). It is defensible only if the page says what's inside (backups, updates, X content edits, response window in working days). Logo at €120 is low; fine as an entry, but identity at €290 should list deliverables like Softriver/TROKIT do.

---

## 5. Target industries

Scored 1-5 on: need for chat/bookings, ability to pay €290-790 + monthly, how many exist in Kosovo, how easy to show proof, risk (regulated data, consumer law). Source counts are from Krijo's outreach prospect lists ([research_notes/Kosovo outreach prospects](../../research_notes/Kosovo%20outreach%20prospects/)), not a census.

| Industry | Chat/booking need | Pays | Volume | Proof ease | Risk (5 = low) | **Total /25** | Notes |
|---|---|---|---|---|---|---|---|
| Guesthouses, apartments, car rental (tourist + diaspora) | 5 | 4 | 4 | 5 | 4 | **22** | Diaspora writes on WhatsApp in summer; multilingual bot is the obvious sale. |
| Restaurants and cafés | 4 | 3 | 5 | 5 | 5 | **22** | Menu + reservations; visual proof easy. Low budgets. |
| Beauty salons, barbers, nail studios | 5 | 3 | 5 | 4 | 5 | **22** | Booking-heavy, Instagram-native buyers. |
| Dental and aesthetic clinics | 5 | 5 | 4 | 3 | 2 | **19** | High value, but health data + advertising rules → lawyer check; **never in social content** (owner rule). |
| Gyms, studios, coaches | 4 | 3 | 3 | 4 | 5 | **19** | Class schedules, trial sign-ups. |
| Trades and construction (incl. diaspora CH/DE) | 3 | 4 | 4 | 4 | 5 | **20** | Skica and 3pika prove demand; gallery + quote form. |
| Real estate agencies | 4 | 4 | 3 | 4 | 4 | **19** | Listings need CMS; leads by WhatsApp. |
| Accountants, lawyers, consultants | 3 | 4 | 3 | 3 | 4 | **17** | Trust sites; low chat need. |
| Driving schools, language schools, private courses | 4 | 3 | 3 | 4 | 4 | **18** | Enrolment questions repeat; good bot fit. |
| Online shops (small catalogues) | 3 | 3 | 3 | 3 | 2 | **14** | Payments + consumer law + returns → later. |

**Recommendation:** first 90 days focus on the three 22-point groups (hospitality/rental, food, beauty). Keep clinics on the site and in sales, but out of social content and with a written data-processing annex.

---

## 6. Ideal client profiles (ICPs)

All five are B2B and contactable through channels they already use (their own Viber/WhatsApp/Instagram business pages, inbound forms, introductions). None needs a call.

### ICP-1 · "Guesthouse / car rental with diaspora guests" (primary)
- **Who:** family business, 1-3 staff, Prizren, Peja, Rugova, Prishtina, Gjakova; 4-20 rooms or 5-30 cars.
- **Pain:** the same 10 questions (price, availability, pickup, deposit) on WhatsApp in 3 languages, often at night; Booking.com commission.
- **Buys:** Website Biznes €490 (SQ + EN/DE) + AI Rezervime €390 + €150/mo; care Baza.
- **Trigger:** spring (Mar-May) before the summer diaspora season.
- **Where:** Instagram, Facebook, Booking/Google Maps listings, diaspora groups (read only), introductions.
- **Objection:** "Booking.com already gives me guests." → Direct site cuts commission on returning guests; bot answers what Booking can't.

### ICP-2 · "Restaurant / café that wants a menu and reservations"
- **Who:** owner-run, Prishtina/Prizren/Ferizaj; active Instagram, no site or a broken one.
- **Pain:** menu PDF on Instagram; reservations by phone/DM; Google shows old info.
- **Buys:** Website Start €290 (+ booking €90) or Biznes; logo refresh €120; optional social €150/mo.
- **Trigger:** opening, new menu, new season.
- **Objection:** "Instagram is enough." → Menu link in bio that works, opening hours that Google can read.

### ICP-3 · "Salon / barber / nail studio fully booked through DMs"
- **Who:** 1-6 chairs, owner under 40, Instagram-first.
- **Pain:** answering "a ke termin nesër?" all day; no-shows.
- **Buys:** AI Start €190 + €100/mo or Rezervime; Website Start €290.
- **Trigger:** new location, hiring, holiday season.
- **Objection:** "A bot will sound robotic." → Live demo on krijo.studio answers in Albanian; person takes over any time.

### ICP-4 · "Diaspora trade business (CH/DE/AT) run by Albanians" (secondary, P2)
- **Who:** painters, plasterers, builders, cleaning firms in Switzerland/Germany/Austria; owner speaks Albanian, clients speak German.
- **Pain:** needs a German site that local customers trust, brief in Albanian.
- **Buys:** Website Biznes at the DACH price book (04-strategy §5), German copy checked by a native speaker.
- **Evidence:** 3pika, Digital Dynastie, Hostinkos DACH page, Balkan Web Sites Vienna.
- **Blocker:** German legal pages (Impressum/Datenschutz) and VAT treatment → accountant + lawyer.

### ICP-5 · "Clinic or practice that needs trust + bookings" (sales only, not social)
- **Who:** dental, aesthetic, physio clinics; 2-10 staff.
- **Buys:** Website Biznes + AI Rezervime; care Standard.
- **Blocker:** health data in chats → data-processing annex, no diagnosis by the bot, lawyer review. Owner rule: no dentist content in social.

---

## 7. Positioning options

| Option | Statement (sq / en) | Fits evidence | Risk |
|---|---|---|---|
| **A. "Me shkrim, me çmim, me datë"** (recommended) | sq: *Faqe interneti dhe asistentë AI me çmim fiks, datë dorëzimi dhe gjithçka me shkrim.* en: *Websites and AI assistants with a fixed price, a delivery date, and everything in writing.* | MKT-001, 002, 003 | Must be lived: no calls, answer in working days, dates kept. |
| B. "Faqja që përgjigjet" | sq: *Faqja juaj u përgjigjet klientëve, edhe kur jeni të zënë.* en: *A website that answers your customers, even when you're busy.* | MKT-002 | Over-promises if the bot fails; needs live proof. |
| C. "Për bizneset që punojnë me diasporën" | sq: *Faqe dhe asistentë për bizneset që presin mysafirë nga diaspora.* | ICP-1, ICP-4 | Narrows too early with zero clients. |
| D. Cheapest | "Faqja nga €290" | Price table | Race to the bottom vs €7.99 DIY. **Reject.** |

Recommendation: **A as the master line, B as the AI-page headline, C as a seasonal campaign (spring).** Final choice belongs to Rinor (04-strategy §1).

---

## 8. Ideas to steal (ranked, all honest)

1. Under each price: both 50/50 halves and the delivery window (Illyrian Pixel, Uebkos).
2. A written brief questionnaire instead of a kickoff call (TROKIT "Start with a better brief").
3. Show what the bot does after it answers: hand-off to a person, staff inbox (Astra Flow, Re-Structure "your approval").
4. Say who pays WhatsApp/Meta and AI usage (AsistentiAI, Flowra).
5. Show Krijo's own measured speed (Strani.mk "Lighthouse 100" widget) — only the real number from 01-audit.
6. A "Sa kushton një faqe në Kosovë" guide (Marketing One) — Krijo already has `/cmimet`; extend with the benchmarks above, without naming competitors.
7. One trade per post with real footage (Skica) — once clients exist.
8. Ownership-on-cancel FAQ (Redefine Web).
9. Per-page configurator (atlanticWest) — Krijo's calculator already does this.
10. Labelled concepts tied to a priced package (studiowebr).

---

## 9. Open questions for Rinor

- Q3-1: Raise the hourly rate from €20 to €30 for new quotes? (price change → needs your yes)
- Q3-2: Positioning A as the master line?
- Q3-3: Keep ICP-4 (diaspora DACH) for Q2 2027, after the German legal pages are checked?
