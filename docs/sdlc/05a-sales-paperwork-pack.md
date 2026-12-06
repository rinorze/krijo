# 05a · Sales paperwork pack (sq + en)

**Krijo Studio · Phase 5 · 1 December 2026**

> ⚖️ **Lawyer flag.** Everything marked **⚖️** must be checked by a Kosovo-licensed lawyer before it is sent to a paying client: the service agreement, service sheets (Annex A), data-processing agreement, consumer information + withdrawal form, care-plan agreement and case-study permission. Until ARBK registration, the fields [EMRI LIGJOR], [NRB], [ADRESA] stay blank and no paper says "faturë" or "TVSH".
> **Chat-only.** No paper asks for a call, meeting or video. The kickoff call in the master prompt is replaced by the written questionnaire (§2). Call scripts are replaced by chat scripts (§4).

---

## 1. What already exists (source of truth, Albanian)

| Stage | Papers (admin key) | File | ⚖️ |
|---|---|---|---|
| Before start | enquiry, brief, summary, offer, agreement, service_pages, data_agreement, consumer_info, first_payment, welcome, access_list | [01-para-fillimit.md](../business/papers/01-para-fillimit.md) | agreement, service_pages, data_agreement, consumer_info |
| During work | approval, change_request, ai_test, launch_checklist, delay_note, incident | [02-gjate-punes.md](../business/papers/02-gjate-punes.md) | incident (draft) |
| At the end | final_check, second_payment, delivery_sheet, handover, care_plan, thank_you, case_study, ending | [03-ne-fund.md](../business/papers/03-ne-fund.md) | care_plan, case_study |
| Service sheets | 13 sheets (Annex A) | [sherbimet.md](../business/papers/sherbimet.md) | yes |
| Contract | full contract sq / en | [contract-sq.md](../business/contract-sq.md) · [contract-en.md](../business/contract-en.md) | yes |
| Proposal | offer template sq / en | [proposal-sq.md](../business/proposal-sq.md) · [proposal-en.md](../business/proposal-en.md) | no |
| Messages | 40 templates, sets A-F | [emails-sq.md](../business/emails-sq.md) | set F locked |
| Payments | method per client, 50/50 | [payments.md](../business/payments.md) | — |

Gaps closed in this file: **DOC-003** written questionnaire (sq+en) · **DOC-002** English texts for 11 client-facing papers · **DOC-004** chat objection bank (12, sq+en) · **DOC-005** lawyer checklist.

---

## 2. DOC-003 · Written questionnaire (replaces the kickoff call)

Send after the first reply (B1), as a message or as the `/pyetesori` page (WEB-021). The client can answer "Nuk e di / I don't know" anywhere.

### 2.1 Common part (every service)

| # | Shqip | English |
|---|---|---|
| 1 | Si quhet biznesi dhe çfarë bëni, me një fjali? | What is the business called and what do you do, in one sentence? |
| 2 | Kush janë klientët tuaj kryesorë dhe nga vijnë (qyteti, diaspora, turistë)? | Who are your main customers and where do they come from (city, diaspora, tourists)? |
| 3 | Çfarë doni të bëjë një klient pasi e sheh punën tonë (të shkruajë, të rezervojë, të blejë, të vijë)? | What should a customer do after seeing our work (write, book, buy, visit)? |
| 4 | Si e bëni këtë sot dhe çfarë ju merr më shumë kohë? | How do you handle this today and what takes most of your time? |
| 5 | Cilat materiale i keni gati: logo, foto, tekste, çmimore, menu? | Which materials are ready: logo, photos, texts, price list, menu? |
| 6 | A keni domen, faqe ose email biznesi? Kush i ka qasjet? | Do you have a domain, website or business email? Who holds the access? |
| 7 | A ka ndonjë datë që duhet ta kemi parasysh (hapje, sezon, fushatë)? | Is there a date we should plan for (opening, season, campaign)? |
| 8 | Kush e miraton punën nga ana juaj? | Who approves the work on your side? |
| 9 | A keni caktuar buxhet? (Mund të shkruani "jo ende".) | Have you set a budget? ("Not yet" is fine.) |
| 10 | Në cilin kanal dhe në cilën gjuhë t'ju shkruajmë? | Which channel and language should we use to write to you? |

### 2.2 Service-specific questions

| Service | Shqip | English |
|---|---|---|
| Website | Cilat faqe ju duhen (p.sh. Ballina, Shërbimet, Galeria, Kontakti)? Në sa gjuhë? Tri faqe që ju pëlqejnë dhe pse? | Which pages do you need (e.g. Home, Services, Gallery, Contact)? In how many languages? Three sites you like and why? |
| Online shop | Sa produkte keni? Si i dërgoni dhe ku? Si paguajnë klientët sot? Kush e mban stokun? | How many products? How and where do you deliver? How do customers pay today? Who manages stock? |
| AI assistant | Cilat janë 10 pyetjet që ju bëjnë më shpesh? Në cilin kanal (faqe, WhatsApp, Instagram, Messenger, Viber)? Kur duhet ta marrë bisedën një person? A përmbajnë bisedat të dhëna shëndetësore ose të ndjeshme? | What are the 10 questions you get most? Which channel (site, WhatsApp, Instagram, Messenger, Viber)? When should a person take over? Do chats contain health or other sensitive data? |
| Logo / identity | Çfarë duhet të ndiejë dikush kur e sheh logon? Ngjyra ose forma që nuk i doni? Ku do të përdoret (tabelë, uniformë, rrjete)? | What should someone feel when they see the logo? Colours or shapes to avoid? Where will it be used (sign, uniform, socials)? |
| Care plan | Sa shpesh ndryshoni përmbajtjen? Kush e ka ndërtuar faqen dhe ku është e hostuar? | How often do you change content? Who built the site and where is it hosted? |

Closing line — sq: *Faleminderit. Brenda [X] ditëve pune ju dërgojmë një përmbledhje të shkurtër për ta konfirmuar, pastaj ofertën me çmim dhe datë.* · en: *Thank you. Within [X] working days we will send a short summary to confirm, then the offer with price and date.*

---

## 3. DOC-002 · English texts for client-facing papers

Albanian remains the source; these are the English equivalents for diaspora/EU clients. Brackets are filled before sending.

**enquiry** — Hello [name], thank you for writing to us about [topic]. [Direct answer to their question.] So we can prepare an accurate offer, could you answer a few short questions? You can reply under each one.

**brief** — see §2.

**summary** — Hello [name], today you handle [task] like this: [current way]. With [project] you want to [goal]. We will prepare [work]. Outside this scope: [limits]. You provide [materials] by [date]. [Name] approves the work. Target date: [date]. Still to clarify: [issue]. Have we understood correctly? Tell us what to correct.

**offer** — Hello [name], attached is offer [reference], valid until [date]. The included work and total are under [section]. Payment: 50% before we start and 50% after you approve the final version, before launch. If it suits you, reply "I accept offer [reference]". For any change, write to us before accepting.

**first_payment** — Hello [name], we confirm we received [amount] on [date] for [reference], the first 50%. Work starts on [date] and the planned delivery date is [date]. The next step is [step].

**approval** — Hello [name], version [n] of [project] is ready: [link]. Please check it on your phone and computer. Reply "Approved" or list the changes in one message. Changes within the offer are included; anything outside it we will quote first.

**change_request** — Hello [name], the change you asked for, [change], is outside offer [reference]. It costs [amount] and moves the delivery date by [n] working days. Reply "Yes" to add it, or "No" to keep the original plan.

**final_check** — Hello [name], the finished version is ready: [link]. Please go through the checklist we attached. Once you approve it in writing, we ask for the second 50% and then publish.

**second_payment** — Hello [name], we confirm we received the second payment of [amount] on [date] for [reference]. We will publish on [date] and send the delivery list with all access details.

**handover** — Hello [name], [project] is live. Attached is the delivery list: domain, hosting, logins, files and guides. These are yours. Support is included until [date]. Please confirm you have received everything.

**thank_you** — Hello [name], thank you for working with us. If you have a minute, how was the process for you? Your answer stays private unless you allow us to quote it.

**case_study** ⚖️ — Hello [name], may we show [project] on our website and social media, with [what: screenshots, before/after, your words]? We will send you the text before publishing, and you can withdraw permission at any time by writing to us. Reply "Yes" or "No"; either answer is fine.

---

## 4. DOC-004 · Chat objection bank (replaces call scripts)

B1-B7 exist in [emails-sq.md](../business/emails-sq.md). New ones are numbered B8-B12. Same rule: answer once, then stop if they don't continue.

| # | Objection | Shqip | English |
|---|---|---|---|
| B2 | "How much?" | (exists) | Start €290 for up to 5 pages in one language; Biznes €490 for up to 10 pages in two; Dyqan €790 with up to 50 products. 50% upfront, 50% after your approval, before launch. Which one is closest to what you need? |
| B4 | "Too expensive" | (exists) | Understood. Which part of the site do you need from day one? We can check whether a smaller package covers it. |
| B5 | "I'll think about it" | (exists) | Of course. Here is the offer [link]. Should we write to you on a date that suits you, or would you rather write to us? |
| B6 | "We already have a site" | (exists) | What would you like to change on your current site? Send the link and tell us where it falls short. |
| B7 | "My nephew does it" | (exists) | That's fine, thank you for telling us. If a question comes up about [topic], you can write to us here. |
| B8 | "Can we talk on the phone?" | Ne punojmë vetëm me shkrim, që çdo marrëveshje të mbetet e shkruar dhe ta keni gjithmonë. Na shkruani pyetjen këtu dhe ju përgjigjemi në ditë pune. Nëse preferoni, mund të na dërgoni mesazh zanor dhe ne ju përgjigjemi me shkrim. | We work in writing only, so every agreement stays written and you always have it. Write your question here and we'll answer within working days. You can also send a voice note and we'll reply in writing. |
| B9 | "Instagram is enough for me" | Instagrami është i mirë për t'u parë. Faqja ndihmon kur dikush ju kërkon në Google ose ka nevojë për orarin, çmimet ose një rezervim pa pritur përgjigje. A ju ndodh që klientët pyesin të njëjtat gjëra shpesh? | Instagram is great for being seen. A website helps when someone searches for you on Google or needs your hours, prices or a booking without waiting for a reply. Do customers often ask you the same questions? |
| B10 | "Will the bot make mistakes?" | Asistenti përgjigjet vetëm nga informacioni që e miratoni ju. Kur nuk e di përgjigjen ose kur kërkohet një person, e kalon bisedën te ju. Para aktivizimit e provoni vetë dhe e miratoni me shkrim. | The assistant answers only from information you approve. When it doesn't know or a person is needed, it passes the chat to you. Before it goes live you test it yourself and approve it in writing. |
| B11 | "Who owns the site?" | Pas pagesës së dytë, domeni, faqja, tekstet dhe fotot që na i keni dhënë janë tuajat. Ju i dorëzojmë të gjitha qasjet. | After the second payment, the domain, site, texts and the photos you gave us are yours. We hand over all access. |
| B12 | "Can I pay in instalments?" | Pagesa është 50% në fillim dhe 50% pas miratimit, para publikimit. Nuk ofrojmë këste, por mund të fillojmë me një paketë më të vogël dhe ta zgjerojmë më vonë. | Payment is 50% at the start and 50% after approval, before launch. We don't offer instalments, but we can start with a smaller package and extend it later. |

---

## 5. DOC-005 · Lawyer checklist (send as one written request)

| # | Paper | Question for the lawyer |
|---|---|---|
| 1 | Service agreement (sq/en) | Valid as an electronic acceptance ("E pranoj ofertën")? Liability cap? Jurisdiction for diaspora clients? |
| 2 | Service sheets (Annex A) | Is "~7/14/21 working days" binding? Remedy if late? |
| 3 | Data agreement | Matches Law 06/L-082 on personal data; processor role for chatbot data; sub-processors list (Anthropic, Google, Groq, Cerebras, Mistral, Neon, Vercel, Resend, Brevo) |
| 4 | Consumer info + withdrawal form | When is a buyer a consumer; 14-day withdrawal vs work already started |
| 5 | Care plan | Auto-renewal and notice period; price change notice |
| 6 | Case study permission | Withdrawal of consent; use of client photos |
| 7 | Cold email / cold DM (LEAD-020) | Law 04/L-109 art. 92 and 04/L-094: is a first B2B email to a published business address allowed? Required opt-out text? |
| 8 | Founding offer | Any consumer-law issue with "first X clients" wording |
| 9 | Before registration | Can Krijo accept a deposit before ARBK registration? (Accountant too) |
| 10 | DACH work (later) | Impressum/Datenschutz duties when Krijo builds German sites |
