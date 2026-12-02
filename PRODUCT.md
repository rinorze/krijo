# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- **Frontend:** Next.js 16 (`frontend/`).
- **Backend:** FastAPI with a Postgres database (`backend/`).
- **Hosting:** both deploy as one Vercel project through Vercel Services (`vercel.json`). `/api/*` goes to the API.
- **Services:** the database is Neon Postgres. Email goes through Resend and files are stored in Vercel Blob. The site chat runs on Anthropic (Claude Haiku).
- **Admin:** a full CRM at a secret sign-in path (`ADMIN_LOGIN_PATH`), with a password plus an authenticator app.
- **Client portal:** clients sign in at `/portal` with a code sent by email.
- **Go-live steps:** see `DEPLOY.md`.

## Users

Owners and managers of small businesses in Kosovo, Albania and North Macedonia. Most are not technical and often reach out over WhatsApp from a phone. The first target groups, all confirmed, are:

- dental and aesthetic clinics
- restaurants and cafés
- guesthouses and car rentals that serve tourists and the diaspora

Any other small business is also welcome. Their job: get a business online that brings bookings and enquiries, and answer customers in Albanian, English or Macedonian without hiring staff.

## Product Purpose

Krijo Studio (krijo.studio) sells websites, logos and branding, social media, and AI chatbots or assistants (WhatsApp, Viber, Instagram and website chat) at affordable fixed prices. Success means booked projects, monthly chatbot and care subscriptions, and clients who can edit their own site.

## Positioning

Fixed, published prices with a delivery date, a free written audit, and a chat assistant on the site that really answers in Albanian. Fixed prices alone no longer set Krijo apart: Hostinkos (€390 / €595) and PorositWeb (from €500) publish packages too. The difference is the combination of a written audit before any sale, a dated 14-day plan, AI assistants, and the client owning everything.

## Operating Context

- Clients first make contact through WhatsApp, Instagram DMs or the site.
- Proposals are priced from fixed packages.
- Delivery takes 7, 14 or 21 days.
- Clients edit their own content in the CMS.
- Chatbots run on monthly plans.
- Payment is 50% at the start and 50% after the client approves the site, before launch.

## Capabilities and Constraints

The public pages and calculator read `frontend/src/content/prices.json`. The backend checks assistant pricing against that catalog in `backend/tests/test_prices_sync.py`. Update this brief when the catalog changes. Prices are without VAT.

| Service | Price |
|---|---|
| Website Start (up to 5 pages, about 7 days) | €290 |
| Website Biznes (up to 10 pages, 2 languages, about 14 days) | €490 |
| Online shop "Dyqan" (up to 50 products, about 21 days) | €790 |
| Custom "Me porosi" | from €1,200 |
| Redesign | €290 |
| Extras | €30 per extra page, €60 per extra language, €90 for online booking, €80 for a blog, €15 per page of copywriting, €120 for photography, €60 for migration, €20 for business email, +30% for a rush job |
| Logo / full identity | €120 / €290 |
| Social media management | €150 / month |
| Google Business and local SEO | €80, then €120 / month for SEO |
| AI chatbot Start | €190 + €100 / month |
| AI chatbot Rezervime | €390 + €150 / month |
| AI chatbot Pro | €690 + €250 / month |
| Care plans (Bazë / Standard / Plus) | €100 / €150 / €250 per month |

Offer terms, pending the owner's confirmation:
- 20% off for the first 10 clients, who agree to be shown as a case study (decided 27 Nov 2026: the discount is never tied to a review; every client is asked for a review the same way, with nothing in return);
- +30% for a rush deadline;
- payment by bank transfer, 50% at the start and 50% before launch, once the client approves the final version (no instalments).

Languages: Albanian first, then English and Macedonian.

Undecided:
- business registration (ARBK) and accountant;
- business phone and WhatsApp number;
- Macedonian translator;
- final launch date;
- the purpose of teamfollowup.ai;
- first-month budget.

## Brand Commitments

- Name: Krijo Studio ("krijo" means "create" in Albanian).
- Krijo is a solo founder, and the brand speaks as a studio ("ne", "we") without showing a face. This was confirmed on 18 Nov 2026.
- The old site's look (commit c847f85), directions A and B, and the 3pika and Skica looks are anti-references.

## Evidence on Hand

There are no real client projects, testimonials, reviews or press yet. All work shown must be labelled as a concept ("Koncept"). Phone numbers, dates, reply times and capacity numbers stay as bracketed placeholders until confirmed.

## Product Principles

1. Show the price and the date up front, because certainty is the product.
2. Prove things with demos, not claims. The chatbot shown must actually work in Albanian.
3. Speak plainly in the client's language.
4. Never fabricate proof.
5. The client owns everything: domain, content and access.

## Accessibility & Inclusion

- Must support Albanian (ë, ç) and Macedonian Cyrillic.
- Must work well on mid-range phones over mobile data.
