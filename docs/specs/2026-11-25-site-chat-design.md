# Site chat with an owner inbox: design

Date: 25 Nov 2026. Status: waiting for the owner's approval. Nothing is built yet.

## Why

Visitors should be able to ask a question on any page and get an answer right away. When they want a person, the owner should be able to answer them from the admin panel, so the conversation doesn't depend on someone typing a phone number into WhatsApp.

The owner wants three things:
- ready questions with ready answers;
- AI for anything else, with limits so nobody can overuse it or get bad answers from it;
- the owner answering visitors personally.

The owner picked **inbox + WhatsApp**: replies go out from the admin panel, and the chat also has a "Vazhdo në WhatsApp" button. The WhatsApp/Viber number is the owner's personal one. The owner chose to keep it shown everywhere it shows now: the contact page, the menu, the QR code, and now the chat.

## Goals

- A chat bubble on every public page. It opens a panel with a greeting, a few quick questions and a text box.
- Quick questions answer at once, from fixed text, with no AI cost.
- Free text gets an AI answer (Gemini, then Groq, then the scripted fallback, as `app/ai.py` does today), within hard limits.
- "Dua të flas me një person" asks for a name and an email or WhatsApp number, creates a lead and emails the owner.
- An admin **Chats** inbox where the owner reads every widget conversation and replies.
- The owner's reply shows in the visitor's open chat. If the visitor has left and gave an email, the reply goes by email, with a link that reopens the chat.

## Non-goals

- Live sockets, typing indicators or "seen" ticks. Polling is enough at this traffic, and the site runs on Vercel serverless.
- Syncing WhatsApp. A visitor who moves to WhatsApp carries on in the WhatsApp app, outside the inbox.
- File or image uploads in the chat.
- Push notifications. The owner hears by email.
- The chat on the admin or client-portal pages.

## Anti-goals: these would count as failure even if the code works

- The AI passing as a person. Every AI message is labelled "Asistenti AI". Every owner message is labelled "Krijo Studio".
- Promising a reply time, or saying anything the site doesn't already say. The AI keeps the existing prompt rules: facts only from `KRIJO_FACTS`, no calls, no invented proof.
- One visitor, or a bot, using up the daily AI budget.
- A chat that looks like a third-party widget stuck onto the site. It uses the site's own type, colours and the `Arrow` icon.

## Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | **Our own widget plus an admin inbox, with a WhatsApp button** | More to build: a widget, endpoints, a migration and an inbox page. In return, everything stays in our own database and design, uses our AI chain and limits, and sets no cookies. | **Chosen by the owner** |
| B | Widget answers, and "talk to a person" only opens WhatsApp | Least work, but the owner can't answer inside the site and nothing gets logged | Not chosen |
| C | A third-party chat (Tawk, Crisp, Tidio) | Fast to add, but it brings a new data processor and cookies, its own look, and its own AI or none | Rejected |

## How it works

### 1. The widget (frontend)

Where it shows:
- It's a client component, `frontend/src/components/SiteChat.tsx`, rendered once in `app/(site)/layout.tsx`. That means it's on every public page and nowhere else.
- It's hidden on `/ai`, because that page already has its own demo chat. *My call.*

The bubble:
- 56px, fixed at the bottom right, with a 16px offset plus the safe-area inset.
- It carries an `aria-label`.
- It shows a dot when there's an owner reply the visitor hasn't seen.

The panel:
- On desktop it's about 380×560 and anchored above the bubble.
- Under 640px it's a full-screen sheet with a close button.
- It traps focus while open, Esc closes it, and it respects `prefers-reduced-motion`.

Header:
- "Krijo Studio"
- Under it: "Ju përgjigjemi personalisht, në ditë pune."
- A WhatsApp button, linking to `waLink(biz.whatsapp)` with the text "Përshëndetje Krijo Studio, kam një pyetje." It's hidden while the number is a placeholder.

First view:
- Greeting: "Përshëndetje! Zgjidhni një pyetje më poshtë ose shkruani tuajën."
- The quick questions below it, as chips.

Under the text box, a short line: "Përgjigjet e shpejta i jep asistenti AI. Për një person, zgjidhni 'Dua të flas me një person'."

The conversation token lives in `localStorage` (`krijo-chat`), so the chat survives page changes and coming back later.

Opening the panel loads the history: `GET /api/public/chat/{token}`. Two links open it straight away:
- `/?chat=<token>`, the link in the reply email;
- `#chat`.

Polling:
- Only while the panel is open and the tab is visible.
- Every 6s for the first 2 minutes after the last activity, then every 30s.
- It stops when the panel closes.
- While the panel is closed, one check per page load sets the bubble dot. The widget stores the number of messages the visitor has seen in `localStorage`, next to the token. The dot shows when there's an owner message past that number.
- No other part of the public site is fixed to the bottom of the screen, so the bubble doesn't cover anything. I checked: the only `position: fixed` is in the admin CSS.

### 2. Quick questions

These are the defaults. They're stored in settings, so the owner can edit them (see 6).

| Chip | Answer |
|---|---|
| Sa kushton një uebsajt? | Start €390, Biznes €790, Dyqan €1.490, pa TVSH. Payment 50/50. Link: krijo.studio/cmimet |
| Sa kohë zgjat? | About 7, 14 or 21 days for each plan; the clock starts once the content is in |
| Si punojmë? | Everything in writing (WhatsApp, Viber, email), a short questionnaire, a fixed written offer, no calls |
| Auditim falas | What the audit covers, delivered in writing with no obligation. Link: krijo.studio/#auditimi |
| Chatbot AI për biznesin tim | The AI chatbot price from `prices.json` and what it does. Link: krijo.studio/ai |
| Dua të flas me një person | Opens the contact step (see 4) |

The default texts are built from the same price values as the site. `test_prices_sync` gets extended so that a price change breaks the test if a default answer goes stale. A quick answer is saved with `source: "quick"` and counts toward the 40-message limit, but not toward any AI limit.

After a quick answer, the chips that haven't been used yet stay visible under it, so the visitor can keep tapping.

### 3. Free text and the AI limits

A free-text message goes to `POST /api/public/chat`, as it does today, with `channel: "widget"` and the current page path.

The limits run in this order:
1. **Owner has taken over.** Once the owner has replied in a conversation, the AI goes quiet in it for good. New visitor messages are only saved and flag the conversation as unread. The widget shows them as sent.
2. **AI off.** If the owner turned AI off in Settings → Chat, the reply comes from the scripted fallback (`ai.reply(..., allow_model=False)`).
3. **Per-conversation cap.** At most 6 AI replies per conversation. After that, the reply is fixed: "Për më shumë, ju lidhim me një person." The contact step and the WhatsApp button come with it.
4. **Existing limits stay as they are:**
   - 30 messages per visitor per hour;
   - 40 messages per conversation;
   - 1000 characters per message;
   - 500 AI replies a day for the whole site (`ai_daily_cap`). Past that, scripted replies take over.

The AI prompt stays as it is in `app/ai.py`, plus one rule: when the visitor asks for a person, a call, a meeting or something the facts don't cover, point them to "Dua të flas me një person".

### 4. "Dua të flas me një person"

The chat shows a small form:
- name;
- email or WhatsApp number (one of the two is required);
- an optional line: "Çfarë ju duhet?"

It calls `POST /api/public/chat/{token}/contact`, which:
- saves the contact details on the conversation and sets `needs_human = true`;
- creates a **Lead**. The source is a new value, `chat`: the `Lead.source` pattern is widened to allow it, and the Leads page shows it. The lead's message is a short transcript of the conversation, and `lead.details.chat_id` links back to it;
- emails the owner through `notify.owner(db, "chat", …)`, with the link `/admin/chats/{id}`;
- answers in the chat: "Faleminderit, {emri}. Ju shkruajmë këtu, ose në email / WhatsApp, sapo ta shohim." The WhatsApp button is offered too, for anyone who'd rather go there now.

The contact endpoint is limited to 5 calls per visitor per hour. A second submit in the same conversation updates the details. It doesn't create a second lead.

### 5. Owner replies and delivery

`POST /api/admin/chats/{id}/reply {text}` adds `{role: "owner", source: "owner"}` and pauses the AI in that conversation.

If the visitor is gone, the reply goes by email:
- "Gone" means `last_seen_at` is more than 2 minutes old, they left an email, and Resend is configured.
- Subject: "Përgjigje nga Krijo Studio".
- The email has the reply text and a button, "Vazhdoni bisedën", pointing to `SITE_URL/?chat=<token>`.
- At most one email per conversation every 10 minutes. Replies inside that window go out together in the next email.

If they left only a WhatsApp number, the inbox shows a **Hap WhatsApp** button. It opens `wa.me/<number>?text=<reply>` so the owner can send it from their own phone. Nothing is sent automatically.

The owner also gets an email when a visitor writes again in a conversation the owner has already taken over. Same 10-minute throttle.

### 6. Admin

**Sidebar.** A new item, "Chats", at `/admin/chats`, in the first group next to Leads. Its badge counts open conversations with unread visitor messages. The admin interface is in English like the rest, so the label is "Chats". *My call.*

**List.**
- Each row shows:
  - the contact name, or "Visitor #id";
  - the last message, cut short;
  - the time;
  - badges for "Wants a person", "Unread" and "AI off".
- Filters: Open (the default) and All.
- Only `channel = "widget"` conversations show. The `/ai` demo chats are left out.
- The list polls every 15s while the page is open.

**Thread.**
- Messages are styled by role, and each one is tagged Quick, AI, Scripted or You.
- The page it started on, and the contact details.
- A reply box with a saved-replies menu: the "WhatsApp quick replies" set from `kitData.ts`, moved into one shared module.
- Actions:
  - Send;
  - Close or Reopen;
  - turn the AI back on for this chat;
  - Open the lead;
  - Hap WhatsApp, when there's a number.

**Settings → Chat** is a new section, stored as the site setting `chat`:
- `on`: shows or hides the widget across the site;
- `ai_on`;
- the greeting text;
- the quick-question list: up to 6 question-and-answer pairs. "Dua të flas me një person" is fixed and always last;
- under Notifications, a new switch: `chat`.

### 7. Data model

There's one Alembic migration after `cc10c22f8368_initial_schema`. It adds columns to `chat_conversations`:

| Column | Type | Meaning |
|---|---|---|
| channel | str(10), default `"demo"` | `widget` or `demo` |
| status | str(10), default `"open"` | `open` or `closed` |
| needs_human | bool | the visitor asked for a person |
| ai_paused | bool | the owner replied, or turned the AI off for this chat |
| ai_replies | int | how many AI replies so far, for the cap of 6 |
| owner_unread | bool | visitor messages the owner hasn't read |
| last_seen_at | datetime, nullable | the visitor's last poll or message |
| owner_emailed_at | datetime, nullable | for the 10-minute email throttle |
| visitor_emailed_at | datetime, nullable | same throttle, for emails to the visitor |
| page | str(200) | the path where the chat started |
| contact_name, contact_email, contact_phone | str | from the contact step |
| lead_id | FK leads, nullable | set by the contact step |

Messages stay in the JSON list, with two new keys: `at` (ISO time) and `source` (`quick`, `ai`, `scripted`, `owner` or `system`). `role` is `user`, `assistant` or `owner`. Older messages without these keys still read correctly. `ai.reply` only gets `user` and `assistant` turns, and owner turns are mapped to `assistant`.

The cron already deletes conversations after 90 days of no activity. That stays. A lead created from a chat follows the lead rules, not the chat rules.

### 8. API

Public endpoints. The token works as the key: it's long and random, from `new_token()`.
- `POST /api/public/chat`: as now, plus `channel`, `page` and an optional `quick` (a chip id). It returns `{conversation, reply, messages: [new ones], needs_contact: bool}`. `reply` stays because the `/ai` demo (`Ai.tsx`, line 170) reads it. When the owner has taken over, `reply` is empty.
- `GET /api/public/chat/{token}?after=<n>`: returns the messages after index n and updates `last_seen_at`. Limited to 900 calls per visitor per hour. The `/ai` demo keeps working with its current shape.
- `POST /api/public/chat/{token}/contact`.
- `GET /api/public/site` adds `chat: {on, greeting, quick: [{id, q}]}`. The answers stay on the server.

Admin endpoints. All of them need the owner session, like the other admin routes.
- `GET /api/admin/chats?status=open|all`
- `GET /api/admin/chats/{id}`. Opening it marks it read.
- `POST /api/admin/chats/{id}/reply`
- `PATCH /api/admin/chats/{id}`, with `{status?, ai_paused?}`
- The sidebar counts add `chats_unread`.

### 9. Privacy page

The current row "Asistenti AI në faqe" becomes "Biseda në faqe". It covers:
- what's stored: the messages, the page, and the name and contact if the visitor gives them;
- who processes it: Google Gemini, with Groq as the backup, only for the AI answers; Resend for the reply emails;
- how long it's kept: 90 days.

The widget sets no cookies. `localStorage` holds only the conversation token.

### 10. Tests

Backend (pytest), added to the existing suite:
- A quick question answers without any AI call and is saved with `source: "quick"`.
- After 6 AI replies, the 7th message gets the handoff text and no AI call.
- An owner reply pauses the AI. The next visitor message gets no automatic reply and sets `owner_unread`.
- Polling returns only newer messages, including the owner's reply.
- The contact step:
  - creates one lead with source `chat`;
  - emails the owner (`send_email` is mocked);
  - a repeat submit updates the details without making a second lead.
- The reply email goes out only when the visitor is gone and has an email, and only once per 10 minutes.
- The inbox lists only `widget` conversations. The admin endpoints answer 401 without a session.
- The settings toggles work: with `on` off the widget doesn't show, and with `ai_on` off replies are scripted.
- The default quick answers match `prices.json`.

Frontend checks:
- `tsc` passes.
- In the browser at 1366px and 375px:
  - the bubble doesn't cover page buttons;
  - the panel opens and closes;
  - a chip answers;
  - free text answers;
  - the contact step makes a lead;
  - an owner reply sent from the admin shows up in the open widget within one polling cycle;
  - there are no console errors.

## Left to the builder

- The exact copy of the default answers. It must use only facts the site already states, the `€390` style and the studio voice.
- The visual details of the panel, within the site's tokens: radius, shadow, message bubbles.
- Whether the chat's page-path guard lives in the layout or inside the component.
- The order of the work in the plan.
