# Going live

How to put krijo.studio into production. The site (Next.js, `frontend/`) and the API (FastAPI, `backend/`) deploy as one Vercel project through Vercel Services (`vercel.json`). `/api/*` goes to the API and everything else goes to the site.

## 1. Accounts and services

| Service | What it does | How to set it up |
|---|---|---|
| Vercel **Pro** | Hosting, the daily cron, analytics | The Hobby plan is for non-commercial use only, so a paid studio site needs Pro. |
| Neon Postgres | Database | Add it from the Vercel Marketplace. It sets `DATABASE_URL` for you. |
| Vercel Blob | Files uploaded in the client portal | Storage → Create → Blob. It sets `BLOB_READ_WRITE_TOKEN`. |
| Resend | Lead, booking, portal-code and invoice emails | Verify the `krijo.studio` domain. Resend gives you DNS records: DKIM at `resend._domainkey`, plus MX and SPF on the `send` subdomain for bounces. Emails still go out from `info@krijo.studio`. |
| Anthropic | The AI assistant on /ai and in the site chat | Create an API key and **set a monthly spend limit** in the console. |

## 2. Environment variables (Vercel → Settings → Environment Variables, Production)

| Name | Value |
|---|---|
| `SITE_URL` | `https://www.krijo.studio` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.krijo.studio` |
| `DATABASE_URL` | set by Neon |
| `BLOB_READ_WRITE_TOKEN` | set by Vercel Blob |
| `RESEND_API_KEY` | from Resend |
| `EMAIL_FROM` | `Krijo Studio <info@krijo.studio>` (this is the default) |
| `NOTIFY_EMAIL` | the inbox that gets new leads and bookings |
| `GEMINI_API_KEY` | from Google AI Studio, with billing on so chats are not used to train Google's models. The chat's main model. |
| `GROQ_API_KEY` | from console.groq.com. First backup when Gemini fails. |
| `ANTHROPIC_API_KEY`, `CEREBRAS_API_KEY`, `MISTRAL_API_KEY` | optional (Cerebras needs a paid plan). If set, Anthropic is tried first, then Gemini, Groq, Cerebras and Mistral. Add them to the processors list on /privatesia too. Without any AI key the chat falls back to scripted answers. |
| `AI_DAILY_CAP` | optional, default `500` model replies per day. Once the cap is reached, the chat switches to scripted answers. |
| `CRON_SECRET` | a long random string. Vercel sends it to `/api/cron/reminders` every day at 07:00 UTC. |
| `REVALIDATE_SECRET` | a long random string. Text you publish in admin refreshes the site. |
| `IP_SALT` | a long random string, used to hash visitor IPs |
| `ADMIN_LOGIN_PATH` | a secret path such as `hyr-7c2e91`. Admin sign-in opens only at `/hyr-7c2e91`. Without it, sign-in stays closed in production. |
| `NEXT_PUBLIC_PAGESPEED_KEY` | optional Google PageSpeed key for the audit box. Restrict it to the domain. |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | for iPhone and Android alerts on new leads and chats. Run `uv run python -m app.cli vapid` once in `backend/` and paste both lines. Keep the pair: with a new pair, each phone has to turn alerts on again. |

The build runs `node scripts/i18n.mjs` first. It writes the English and German pages from the Albanian source and the dictionaries in `frontend/src/i18n/`. After you change Albanian text in `src/dc`, `src/components` or `src/content`, run `npm run i18n -- --check` in `frontend/` and add any new lines it lists to `en.json` and `de.json`. Pages: `/en`, `/de` and their sub-pages. The blog and legal pages stay Albanian.

Generate the random strings with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(40))"
```

## 3. Database and owner account

Run these from `backend/`, with the production `DATABASE_URL` in the shell:

```powershell
uv run alembic upgrade head
```

Vercel doesn't run this for you. When a new version adds files to `alembic/versions`, back up the database and run this **before** you deploy that version. Otherwise the new admin pages will fail.

```powershell
uv run python -m app.cli create-owner --email hello@krijo.studio --name "Krijo Studio"
```

```powershell
uv run python -m app.cli seed
```

`seed` adds the starting project templates. It skips them if templates already exist.

Sign in at `https://www.krijo.studio/<ADMIN_LOGIN_PATH>` and set up the authenticator app when it asks.

## 4. Fill in admin → Settings → Business

The site hides the NRB, WhatsApp button, phone and bank details until real values are saved here. Fill in:

- business number (NRB): shown in the footer and on invoices;
- WhatsApp number in international format (`+383…`): adds the WhatsApp icon to the header;
- phone and email;
- bank name and IBAN: shown on invoices, since payment is by bank transfer.

## 5. Check before you point the domain

Load all the production variables into the shell, then run this from `backend/`:

```powershell
uv run python -m app.cli check
```

Every `MISSING` line must be gone. `CHECK` lines list optional items that are still empty.

## 6. Domain

In Vercel → Domains, add `www.krijo.studio` as the main domain and `krijo.studio` as a redirect to it. Then add the DNS records Vercel shows in Cloudflare, set to "DNS only" (grey cloud).

## 7. After it is live

- Send a test lead from /kontakt and confirm the email arrives.
- Book a test call and check the confirmation email.
- In admin → Clients, add a test client, open **Client portal** and give your own email access. Then sign in at /portal with the emailed code and upload a small file.
- Share the home page link in WhatsApp and check the preview image.
- Add the site to Google Search Console and submit `https://www.krijo.studio/sitemap.xml`.
