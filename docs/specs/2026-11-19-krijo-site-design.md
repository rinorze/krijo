# Krijo Studio: real site, CRM and client portal

Date: 2026-11-19. Source design: the Krijo Studio Claude Design canvas (v52), copied into `docs/design-canvas/` for reference.

## Intent

Replace the coming-soon page on krijo.studio with the real studio website, and give the founder a working back office:
leads, bookings, clients, projects, invoices, site text, templates and a client portal. Everything the canvas shows as a
mock must work with real data ("Full CRM real").

Audience: small-business owners in Kosovo, Albania and North Macedonia (clinics, restaurants, guesthouses). The site is
Albanian at launch, built so English and Macedonian can be added without restructuring.

## Goals

- The 10 site pages from the canvas, faithful to the K3 style: white, Inter only, navy accent `#0B2A5C`, near-black ink,
  1px rules, full-width attached navbar and footer.
- Every form on the site writes to the database: contact (3 steps), booking, free audit, newsletter, pricing estimate,
  AI demo chat.
- Admin panel with the 12 canvas screens working on real data.
- Client portal: clients sign in with an emailed one-time code and see progress, approvals, files, invoices, messages.
- Fast, accessible, good SEO (metadata, sitemap, Open Graph, structured data).

## Non-goals (for now)

- Online card payments (invoices are sent and marked paid by hand).
- English/Macedonian copy (structure only).
- Multi-user team roles (one owner account, structure allows more later).

## Anti-goals

- Fake proof: no invented testimonials, logos or numbers. Mock work stays labelled "Koncept"/"Demo", and real business
  details stay as `[BRACKET]` placeholders until the owner fills them in from Settings/Content.
- A site that breaks when the API is down: public pages fall back to built-in copy.

## Approaches considered

1. **Chosen: Next.js + FastAPI in one Vercel project (Vercel Services), Neon Postgres.** One repo, one deploy, the domain
   already points at this Vercel project. `/api/*` is routed to the Python service, everything else to Next.js.
2. Next.js on Vercel + FastAPI on a separate host (Railway/Fly/Render). Works, but two deploys, CORS, and a second bill.
3. Astro site + FastAPI. Astro is great for static marketing pages, but the admin and portal are app-like; Next.js covers
   both with one framework.

Database: Neon Postgres (serverless Postgres, Vercel marketplace, branches per preview) over Supabase, because the
backend is our own FastAPI service and we do not need Supabase's auth/storage layer.

## Stack

- `frontend/`: Next.js 16 (App Router, TypeScript, React 19), `next/font` Inter, plain CSS with K3 design tokens.
- `backend/`: Python 3.12, FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, psycopg 3. Run with uv.
- Postgres: local `krijo` database for development (port 5433), Neon in production.
- Email: Resend HTTP API; without a key, emails are printed to the API log.
- AI chat: Anthropic API (`claude-haiku-5-5`); without a key, a scripted Albanian fallback answers.
- Files: Vercel Blob in production, local `backend/uploads/` in development.
- Reminders: Vercel Cron calls `/api/cron/reminders` (booking reminders, overdue invoices), protected by `CRON_SECRET`.
- Analytics: Vercel Web Analytics (no cookies, so no consent banner).

## Security decisions

- Owner login: email + password (argon2id) then a TOTP code (authenticator app), with one-time recovery codes.
- Sessions: random token in an httpOnly, Secure, SameSite=Lax cookie; only its SHA-256 hash is stored. 12 h idle,
  7 days max. Sessions listed and revocable on the Security screen.
- Brute force: 5 failed attempts locks the account for 15 minutes; per-IP rate limits on public forms and login.
- CSRF: state-changing admin/portal requests require a custom header (`X-Krijo: 1`) that cross-site forms cannot send,
  plus SameSite cookies.
- Audit log of logins, failures and every admin change.
- Public forms: honeypot field, length limits, rate limits.
- Owner account is created from the command line (`uv run python -m app.cli create-owner`), never from the web.

## Content editing

The Content screen edits, per page and language: SEO title, SEO description, hero title and hero subtitle, plus
key business facts (founding-offer spots, contact details). Saves are drafts; "Publish" makes them live and asks the
site to revalidate. Pages fall back to the canvas copy when a field is empty.

## Invoices

Numbering `KRJ-<year>-<4 digits>`, prefix and next number from Settings. Invoices render as a printable HTML page
(browser "Save as PDF"), shown to clients in the portal when status is sent/paid/overdue.

## URL map (Albanian)

| Page | Path |
|---|---|
| Main | `/` |
| Services | `/sherbimet` |
| AI | `/ai` |
| Pricing | `/cmimet` |
| Work | `/punet` |
| Case | `/punet/[slug]` |
| About | `/rreth-nesh` |
| Contact | `/kontakt` |
| Journal | `/blog` |
| Post | `/blog/[slug]` |
| Admin | `/admin/...` |
| Portal | `/portal/...` |

## Left to the builder

Component breakdown, exact table columns, test layout. Recorded in `docs/BUILD.md` as the work goes.
