"""The 13 service starting points.

These are only the first versions. Once saved, the owner's edits in the admin win and are never overwritten.
Client questions and message drafts are in Albanian (the first message also in English and German); the owner's
own checklists are in English. No prices live here: frontend/src/content/prices.json is the price list.
"""

import copy

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .models import JobCounter, StartingPoint
from .util import today_local

WEB, SOFT, BRAND, AI, GROW = "Websites and stores", "Software and apps", "Logo and brand", "AI and automation", "SEO, social and care"

# Added after each service's own questions.
SHARED_QUESTIONS = [
    "Shërbimi është për një biznes apo për ju si person privat?",
    "Kush merr vendimin dhe kush i miraton hapat?",
    "Në cilën gjuhë doni të punojmë?",
    "Ku preferoni të shkruajmë: WhatsApp, Viber apo email?",
    "Cila është gjëja më e rëndësishme për ju në këtë projekt?",
    "Çfarë mund ta ndalë ose ta vonojë punën?",
    "A keni një buxhet në mendje? Mund të shkruani «Nuk e di».",
]

# Copied by hand. The owner fills in the [brackets] and checks every message first.
DRAFTS = [
    {
        "title": "Brief request",
        "text": "Përshëndetje [emri], faleminderit që na shkruat. Që ta kuptojmë më mirë projektin, ju lutemi përgjigjuni këtyre pyetjeve:\n\n[pyetjet]\n\nNëse nuk jeni të sigurt për diçka, shkruani «Nuk e di».",
    },
    {
        "title": "Access request",
        "text": "Përshëndetje [emri], për të vazhduar na duhen këto qasje:\n\n[lista]\n\nJu lutemi na ftoni me rolin që shkruan te secila. Llogaritë mbeten tuajat. Mos na dërgoni fjalëkalime.",
    },
    {
        "title": "Quote ready",
        "text": "Përshëndetje [emri], oferta [referenca] është gati: [linku]\n\nAty shkruan çfarë përfshihet, çfarë nuk përfshihet dhe sa kushton. Mund të pyesni ose të kërkoni ndryshime para se të vendosni.",
    },
    {
        "title": "Approval request",
        "text": "Përshëndetje [emri], [faza] është gati për shikim: [linku]\n\nNa shkruani nëse është në rregull ose çfarë duhet të ndryshojmë. Pa përgjigjen tuaj nuk e quajmë të miratuar.",
    },
    {
        "title": "Scope change",
        "text": "Përshëndetje [emri], ky është ndryshimi që kërkuat: [ndryshimi]\n\nÇmimi: [çmimi]\nAfati: [data]\n\nE nisim vetëm pasi ta pranojnë me shkrim të dyja palët.",
    },
    {
        "title": "Final approval",
        "text": "Përshëndetje [emri], projekti [referenca] është gati për kontrollin e fundit: [linku]\n\nNa shkruani nëse është në rregull ose çfarë duhet të rregullojmë.",
    },
    {
        "title": "Handover",
        "text": "Përshëndetje [emri], kjo është lista e dorëzimit për [referenca]:\n\n[lista]\n\nJu lutemi kontrolloni që i keni marrë të gjitha dhe që mund të hyni në çdo llogari.",
    },
    {
        "title": "Support close",
        "text": "Përshëndetje [emri], mbështetja e përfshirë për [referenca] përfundon më [data].\n\nNëse keni vënë re ndonjë problem, na shkruani para kësaj date. Mirëmbajtja pas saj është me zgjedhjen tuaj.",
    },
]


def _sp(key, name_en, name_sq, grp, status, price_type, first, **lists):
    return {
        "key": key,
        "name_en": name_en,
        "name_sq": name_sq,
        "grp": grp,
        "status": status,
        "price_type": price_type,
        "content": {
            "first": dict(zip(("sq", "en", "de"), first, strict=True)),
            **lists,
            "questions": lists["questions"] + SHARED_QUESTIONS,
            "drafts": DRAFTS,
        },
    }


SERVICES = [
    _sp(
        "website", "Website", "Uebsajt", WEB, "brief", "from",
        (
            ["Çfarë doni të bëjnë vizitorët në faqe?", "Cilat faqe dhe gjuhë ju duhen?"],
            ["What should visitors do on the website?", "Which pages and languages do you need?"],
            ["Was sollen Besucher auf der Website tun?", "Welche Seiten und Sprachen brauchen Sie?"],
        ),
        questions=[
            "Çfarë shisni dhe kujt ia shisni?",
            "Kush i shkruan tekstet dhe kush i jep fotot?",
            "A ju duhen formularë ose rezervime? Ku duhet të shkojnë kërkesat?",
            "A e keni domenin? Në emrin e kujt është?",
            "Cilat faqe ju pëlqejnë dhe pse?",
        ],
        access=[
            "Domain and DNS: the client owns them and invites Krijo if changes are needed",
            "Hosting: the client's account, with a project role for Krijo",
            "Analytics and Search Console: user access, if used",
            "Logo, photos and text the client is allowed to use",
        ],
        checks=[
            "The number of pages, templates and languages is clear",
            "It's agreed who writes and approves the text",
            "The domain owner is confirmed, and any email on the domain is listed",
            "Forms, bookings and connected services are listed",
            "Outside costs are listed, with who pays each one",
            "The launch date doesn't depend on missing content",
        ],
        included=["Agreed pages and languages", "Phone and computer layouts", "Contact form test", "Basic search setup", "Written guide"],
        not_included=["Paid photos, fonts or plugins", "Extra pages, languages or bookings unless the offer lists them", "Search ranking promises"],
        client_tasks=["Send text, photos and business details", "Keep ownership of the domain and accounts", "Check and approve each step in writing"],
        steps=[
            "Brief and page list approved",
            "Design and text approved",
            "Pages, forms and search basics built",
            "Phone, speed, keyboard and form tests passed",
            "Test version approved",
            "Launch checked",
        ],
        handover=["Accounts, owners and renewal dates listed", "Form delivery tested after launch", "Written guide and backup notes sent", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "store", "Online store", "Dyqan online", WEB, "brief", "from",
        (
            ["Sa produkte keni dhe ku dërgoni?", "Si paguajnë klientët tani?"],
            ["How many products do you have, and where do you deliver?", "How do customers pay now?"],
            ["Wie viele Produkte haben Sie und wohin liefern Sie?", "Wie bezahlen Ihre Kunden derzeit?"],
        ),
        questions=[
            "A i keni produktet në një listë me çmime, variante dhe foto?",
            "Kush e kontrollon stokun dhe kush i përgatit porositë?",
            "Sa kushton dërgesa dhe cilin postier përdorni?",
            "Si i trajtoni kthimet dhe kthimin e parave?",
            "Cilat mënyra pagese i keni tashmë të aprovuara?",
        ],
        access=[
            "Store account: the client owns it and gives Krijo a staff role",
            "Payment and delivery accounts: the client owns them; test access only",
            "Sample product file and product photos",
            "Delivery prices and return rules approved by the client",
        ],
        checks=[
            "A small product file has been test-imported",
            "The payment provider has approved the business",
            "Payment, delivery and platform fees are listed, with who pays each one",
            "Returns, refunds and stock rules are clear",
            "Limited or regulated products are identified",
            "Connections to other systems are priced separately",
        ],
        included=["Agreed products and categories", "Cart and checkout setup", "Agreed payment and delivery options", "Test orders", "Written order guide"],
        not_included=["Payment approval by the provider", "Product photos or text unless the offer lists them", "Courier, payment and platform fees", "Automatic marketing messages"],
        client_tasks=["Send correct products, prices and stock", "Open and own the payment and delivery accounts", "Approve delivery and return rules"],
        steps=[
            "Products and order steps approved",
            "Sample product import approved",
            "Product, cart and checkout design approved",
            "Order, refund, stock and delivery tests passed",
            "Test order approved",
            "Launch and first real order checked with the client",
        ],
        handover=["Order, refund and stock guide sent", "Product export and undo steps explained", "Account owners and fees listed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "redesign", "Redesign", "Ridizajnim", WEB, "brief", "from",
        (
            ["Çfarë nuk funksionon tani në faqe?", "Çfarë duhet të mbetet?"],
            ["What doesn't work on the website now?", "What must stay?"],
            ["Was funktioniert auf der Website derzeit nicht?", "Was soll bleiben?"],
        ),
        questions=[
            "Cili është linku i faqes së tanishme?",
            "Kush ka qasje te faqja, hostingu dhe domeni?",
            "Cilat faqe, gjuhë ose formularë duhet të mbeten?",
            "A përdorni email me këtë domen?",
            "A mund t'i ndalni ndryshimet në faqe gjatë kalimit?",
        ],
        access=[
            "Current website, hosting and DNS: invited access",
            "Analytics and Search Console: user access, if used",
            "Export of the current content",
            "List of connected services and who owns each one",
        ],
        checks=[
            "A backup exists and a restore has been tested",
            "Every current address is listed, with a plan to keep or redirect it",
            "Email on the domain is listed and won't be affected",
            "The client may use the content, photos and fonts",
            "Old systems and connections are understood",
            "There's a written way to undo the change",
        ],
        included=["List of what stays and what changes", "New design for the agreed pages", "Agreed redirects", "Test version", "Check after launch"],
        not_included=["Recovering lost accounts", "Repairing unknown old systems", "Search ranking promises"],
        client_tasks=["Give invited access", "Choose what stays and what goes", "Stop content changes during the move"],
        steps=[
            "Backup and address list finished",
            "List of what stays and changes approved",
            "New design approved",
            "Test version, redirects and forms checked",
            "Launch and undo plan approved",
            "Main pages and forms checked after launch",
        ],
        handover=["Final redirect list sent", "Old backup location and deletion date agreed", "Account owners listed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "software", "Web app or software", "Aplikacion web ose softuer", SOFT, "ask", "brief",
        (
            ["Kush do ta përdorë?", "Cila detyrë duhet të funksionojë e para?"],
            ["Who will use it?", "Which one task must work first?"],
            ["Wer wird es nutzen?", "Welche eine Aufgabe muss zuerst funktionieren?"],
        ),
        questions=[
            "Si e bëni këtë punë sot, hap pas hapi?",
            "Çfarë duhet të shohë ose të ndryshojë secili përdorues?",
            "Cilat të dhëna do të ruhen? A ka të dhëna personale?",
            "Me cilat sisteme duhet të lidhet?",
            "Si do ta dini që versioni i parë është gati?",
            "Kush do të kujdeset për sistemin më pas?",
        ],
        access=[
            "Code storage and hosting: the client's accounts, with roles for Krijo",
            "Test access to connected systems",
            "Sample data with personal details removed",
            "Name of the person responsible for the data",
        ],
        checks=[
            "The first version and how it will be approved are written down",
            "User roles and permissions are clear",
            "Personal data is listed, and the need for a data agreement is checked",
            "Connected systems and their limits have been tested",
            "Hosting, support and outside costs are listed, with who pays each one",
            "Work that needs research first is offered as a separate paid step",
        ],
        included=["The agreed first version", "User roles", "Tests for the agreed tasks", "Setup notes and guide"],
        not_included=["Features outside the first version", "Outside services and hosting fees", "Cleaning old data unless the offer lists it", "Ongoing care without a care plan"],
        client_tasks=["Explain the real steps and exceptions", "Own the accounts and data", "Test each version and reply in writing"],
        steps=[
            "First version and user roles approved",
            "Clickable sample approved",
            "Small working versions tested",
            "Permissions, data and full-task tests passed",
            "Client test approved",
            "Launch and undo plan approved",
        ],
        handover=["Code, accounts and data owners listed", "Setup, backup and recovery notes sent", "Support limits agreed in writing", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "mobile", "Mobile app", "Aplikacion mobil", SOFT, "ask", "brief",
        (
            ["Pse ju duhet aplikacion dhe jo uebsajt?", "Për iPhone, Android apo të dyja?"],
            ["Why do you need an app instead of a website?", "iPhone, Android or both?"],
            ["Warum brauchen Sie eine App statt einer Website?", "Für iPhone, Android oder beides?"],
        ),
        questions=[
            "Cila detyrë duhet të funksionojë e para?",
            "A duhet të punojë pa internet?",
            "A ju duhen njoftime, kamera, vendndodhje ose leje të tjera?",
            "A do të ketë llogari, abonime ose pagesa?",
            "A keni llogari zhvilluesi te Apple ose Google?",
            "Kush do ta testojë dhe kush do t'i përgjigjet Apple ose Google?",
        ],
        access=[
            "Apple and Google developer accounts: the client owns them and invites Krijo",
            "Privacy text approved by the client",
            "Icons, photos and text the client is allowed to use",
            "Test phones, test account and list of testers",
        ],
        checks=[
            "A website wouldn't be enough for the main task",
            "The client's developer accounts are ready, with current fees checked on the official pages",
            "Data, permissions, privacy text and account deletion are planned",
            "Current Apple and Google review and testing rules are checked",
            "Offline use, notifications and payments are clear",
            "The client knows Apple and Google decide on approval and timing",
        ],
        included=["The agreed first version", "Agreed iPhone or Android versions", "Test version", "Help preparing the store page"],
        not_included=["Approval by Apple or Google", "Publishing date promises", "Developer account and store fees", "Ongoing updates without a care plan"],
        client_tasks=["Open and own the developer accounts", "Find the testers needed", "Approve the privacy text and store page"],
        steps=[
            "Phones and first version approved",
            "Main screens approved",
            "Test version approved",
            "Phone, permission and accessibility tests passed",
            "Store page and privacy text approved",
            "Submitted from the client's account, with review questions handled",
        ],
        handover=["Code, signing and store account owners listed", "Update and crash check steps explained", "Support limits agreed in writing", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "logo", "Logo", "Logo", BRAND, "brief", "fixed",
        (
            ["Cili është emri i saktë?", "Ku do të përdoret logoja?"],
            ["What is the exact name?", "Where will the logo be used?"],
            ["Wie lautet der genaue Name?", "Wo wird das Logo verwendet?"],
        ),
        questions=[
            "Çfarë bën biznesi dhe për kë është?",
            "Cilat tri fjalë duhet t'i përshkruajnë ndjesinë e logos?",
            "Cilat stile ju pëlqejnë dhe cilat jo?",
            "A keni logo, ngjyra ose shkronja që duhet të mbeten?",
            "A do të shtypet, qëndiset ose vendoset në tabelë?",
        ],
        access=["Current logo and original files, if any", "Photos of where the logo will be used", "Exact spelling approved by the client"],
        checks=[
            "The exact name and spelling are confirmed in writing",
            "A name or trademark search is recommended and isn't promised by Krijo",
            "The number of ideas and changes is clear",
            "Print, sign or embroidery needs are listed",
            "Font and image licences allow the planned use",
        ],
        included=["Agreed number of ideas", "Agreed changes to one idea", "Color, black and white versions", "SVG, PDF and transparent PNG files"],
        not_included=["Trademark search or legal protection", "Printing", "Full brand guide", "Choosing a business name"],
        client_tasks=["Confirm the exact name", "Choose one person to decide", "Approve one idea and the final files"],
        steps=[
            "Brief and exact name approved",
            "Different ideas shown in black and white",
            "One idea approved",
            "Small, one-color and contrast tests passed",
            "Final logo approved",
        ],
        handover=["All agreed files sent", "Which-file-for-what list sent", "Font licences listed", "Other uses to quote separately listed"],
    ),
    _sp(
        "branding", "Branding", "Identitet vizual", BRAND, "brief", "fixed",
        (
            ["Çfarë duhet të kuptojnë njerëzit për ju?", "Ku do të përdoret identiteti?"],
            ["What should people understand about you?", "Where will the brand be used?"],
            ["Was sollen Menschen über Sie verstehen?", "Wo wird die Marke verwendet?"],
        ),
        questions=[
            "Kush janë klientët tuaj dhe pse ju zgjedhin?",
            "Si duhet të tingëllojë biznesi kur shkruan?",
            "Në cilat gjuhë do të përdoret?",
            "Cilat materiale ju duhen, p.sh. kartëvizitë, postime ose tabela?",
            "Kush do t'i përdorë skedarët pas dorëzimit?",
        ],
        access=["Current logo, colors, fonts and documents", "Examples of where the brand is used", "Design workspace invitation, if needed"],
        checks=[
            "The languages, items and templates are counted",
            "The business name is final",
            "One person makes the final decision",
            "Font and image licences allow the planned use",
            "Printing and other outside costs are listed, with who pays each one",
        ],
        included=["Brand direction", "Agreed logo versions", "Colors, fonts and writing style", "Agreed items and brand guide"],
        not_included=["Trademark search or legal protection", "Printing", "Paid fonts or photos", "Items that aren't in the offer"],
        client_tasks=["Explain the customers and goals", "Send current materials", "Approve the direction and final guide"],
        steps=[
            "What the brand should say approved",
            "Visual and writing direction approved",
            "Logo, colors and fonts made",
            "Tested on the agreed items",
            "Final guide and files approved",
        ],
        handover=["Original and ready-to-use files sent", "Brand guide sent", "Font licences and contrast rules listed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "rebranding", "Rebranding", "Rebrandim", BRAND, "brief", "brief",
        (
            ["Çfarë duhet të ndryshojë dhe çfarë duhet të mbetet?", "Ku përdoret tani identiteti i vjetër?"],
            ["What must change, and what must stay?", "Where is the old brand used now?"],
            ["Was soll sich ändern und was soll bleiben?", "Wo wird die alte Marke derzeit verwendet?"],
        ),
        questions=[
            "Pse doni ta ndryshoni tani?",
            "A ndryshon edhe emri apo vetëm pamja?",
            "Cilat pjesë i njohin klientët dhe duhet të mbeten?",
            "Cilat faqe, profile dhe materiale duhet të ndryshohen?",
            "A keni materiale të shtypura që duhen përdorur më parë?",
            "Kur doni të kaloni te identiteti i ri?",
        ],
        access=["Old logo, brand files and licences", "List of profiles, websites, signs and printed items", "Name of the owner of each account", "Invited access for agreed changes"],
        checks=[
            "Everything that will change or stay is listed",
            "A name or trademark check is recommended and isn't promised by Krijo",
            "Each item has an owner, cost and date",
            "Website, email and link changes have a way to be undone",
            "Printed stock and outside costs are listed, with who pays each one",
        ],
        included=["Review of the old brand", "List of what stays and changes", "New brand direction and agreed files", "Change plan with owners and dates"],
        not_included=["Trademark search or legal protection", "Printing and signs", "Changes in accounts the client can't access", "Items that aren't in the offer"],
        client_tasks=["List every place the old brand is used", "Choose what stays", "Tell their own partners and customers"],
        steps=[
            "Old brand and where it's used reviewed",
            "List of what stays and changes approved",
            "New direction approved",
            "Final brand approved",
            "Change dates and undo plan approved",
            "Agreed places changed and checked",
        ],
        handover=["New files and brand guide sent", "List of what changed and what's left sent", "Safe place for the old files agreed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "chatbot", "AI chatbot", "Chatbot AI", AI, "brief", "from",
        (
            ["Cilave pyetje duhet t'u përgjigjet?", "Kur duhet ta marrë bisedën një person?"],
            ["Which questions should it answer?", "When should a person take over?"],
            ["Welche Fragen soll er beantworten?", "Wann soll ein Mensch übernehmen?"],
        ),
        questions=[
            "Ku do të përdoret: në faqe, WhatsApp, Instagram apo diku tjetër?",
            "Nga cilat faqe ose dokumente të miratuara do të përgjigjet?",
            "Çfarë nuk duhet të thotë ose të bëjë kurrë?",
            "A mund të shkruajnë njerëzit të dhëna shëndetësore ose private?",
            "Në cilat gjuhë duhet të përgjigjet?",
            "Afërsisht sa biseda keni në muaj?",
            "Kush i përditëson përgjigjet kur ndryshon diçka?",
        ],
        access=[
            "Approved answers, opening hours, services and rules",
            "Website or message channel: the client's account, with a role for Krijo",
            "AI service: agreed account owner and spending limit",
            "Example questions with personal details removed",
        ],
        checks=[
            "A chatbot is really needed, and the job is written down",
            "Private data and the need for a data agreement are checked",
            "A first clinic chatbot doesn't collect health data",
            "Channel rules and limits are checked for the planned use",
            "AI and channel costs have a limit, with who pays each one",
            "There's a person to take over, an off switch and a data deletion date",
            "People are clearly told they're talking to AI",
        ],
        included=["Answers from approved information", "Clear AI label", "Handover to a person", "Tests with difficult questions", "Off switch guide"],
        not_included=["Medical, legal or other expert advice", "Promises that it never makes mistakes", "Messages to people who didn't write first", "AI and channel costs unless the offer lists them"],
        client_tasks=["Approve every information source", "Name the person who takes over", "Tell Krijo when information changes"],
        steps=[
            "Job, sources and limits approved",
            "Handover and data deletion rules approved",
            "Chatbot built from approved sources",
            "Unknown, difficult and private data questions tested",
            "Test results approved",
            "Started with a limit, then checked",
        ],
        handover=["Sources, limits and test results sent", "Off switch and update steps explained", "Costs and account owners listed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "agent", "AI agent or automation", "Agjent AI ose automatizim", AI, "brief", "brief",
        (
            ["Çfarë e nis detyrën?", "Çfarë duhet ta miratojë një person?"],
            ["What starts the task?", "What must a person approve?"],
            ["Was startet die Aufgabe?", "Was muss ein Mensch genehmigen?"],
        ),
        questions=[
            "Si e bëni këtë detyrë sot, hap pas hapi?",
            "Cilat programe dhe llogari përdor?",
            "Çfarë lejohet të ndryshojë dhe çfarë jo?",
            "Çfarë duhet të ndodhë kur ka gabim ose kërkesa vjen dy herë?",
            "A përdor të dhëna personale ose private?",
            "Sa herë në ditë ose në muaj ndodh?",
            "Kush e kontrollon dhe kush mund ta ndalë?",
        ],
        access=[
            "Written steps and examples with personal details removed",
            "Test accounts for connected services, owned by the client",
            "Only the smallest role or permission needed",
            "Agreed spending limit and account owner",
        ],
        checks=[
            "A simpler rule or manual task wouldn't work better",
            "The starting event, steps, limits and stop rules are written down",
            "A person approves messages, changes and anything that can't be undone",
            "Private data and the need for a data agreement are checked",
            "Mistakes, repeats and outages have a safe result",
            "There's a record of actions, spending limit and off switch",
            "It doesn't send cold, bulk or fake messages",
        ],
        included=["Written task steps", "Version that only suggests actions", "Agreed approval step", "Record of actions and off switch", "Tests with mistakes and repeats"],
        not_included=["Cold, bulk or fake messages", "Unlimited access or spending", "Actions without the agreed approval", "Outside service costs unless the offer lists them"],
        client_tasks=["Explain normal and unusual cases", "Own the accounts and choose who approves", "Test the results before it starts"],
        steps=[
            "Steps, limits and approver approved",
            "Version that only suggests actions tested",
            "Approval step, record and off switch added",
            "Mistakes, repeats and outage tests passed",
            "Sample results approved in writing",
            "Started with limits, then checked",
        ],
        handover=["Steps, permissions and costs listed", "Stop, restart and manual steps explained", "Record of actions and its deletion date explained", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "seo", "SEO and Google profile", "SEO dhe profili në Google", GROW, "brief", "from",
        (
            ["Kush duhet t'ju gjejë dhe ku?", "Kush mund ta ndryshojë faqen?"],
            ["Who should find you, and where?", "Who can edit the website?"],
            ["Wer soll Sie finden und wo?", "Wer kann die Website bearbeiten?"],
        ),
        questions=[
            "Cilat shërbime janë më të rëndësishme?",
            "Në cilat qytete dhe gjuhë punoni vërtet?",
            "A keni profil në Google? Kush është pronari?",
            "Çfarë ndryshimesh ose pune SEO janë bërë më parë?",
            "Si e dini sot që një klient ju ka gjetur në internet?",
        ],
        access=[
            "Website editor role, if changes are included",
            "Search Console and analytics: user access, if used",
            "Google Business Profile: the client owns it and gives a manager role, if it's included",
            "Correct business details and real service areas",
        ],
        checks=[
            "The current pages, indexing and main problems are recorded first",
            "The business qualifies for a Google profile, if it's included",
            "Location pages are useful and aren't near copies",
            "Every review is real and not paid for or rewarded",
            "The number of pages, languages and changes is clear",
            "The client knows rankings can't be promised",
        ],
        included=["First check of the website", "Agreed website or profile changes", "Written list of changes", "Report using the agreed data"],
        not_included=["Ranking or customer number promises", "Fake, paid or rewarded reviews", "Near-copy town pages", "Cold or bulk messages"],
        client_tasks=["Confirm all business facts", "Give invited access", "Approve text, page and address changes"],
        steps=[
            "First check finished",
            "Goals, pages and facts approved",
            "Agreed changes made",
            "Indexing, links and business details checked",
            "Report explained in writing",
        ],
        handover=["Before, after and change list sent", "Open problems and next steps listed", "Account owners listed", "Access Krijo no longer needs removed"],
    ),
    _sp(
        "social", "Social media", "Rrjete sociale", GROW, "brief", "from",
        (
            ["Cili është qëllimi kryesor?", "Kush i jep fotot dhe kush i miraton postimet?"],
            ["What is the main goal?", "Who supplies photos and approves posts?"],
            ["Was ist das Hauptziel?", "Wer liefert Fotos und genehmigt Beiträge?"],
        ),
        questions=[
            "Cilat rrjete përdorni dhe kush i ka në pronësi llogaritë?",
            "Kë doni të arrini dhe në cilat gjuhë?",
            "Sa postime dhe cilat formate ju duhen?",
            "Kush u përgjigjet komenteve dhe mesazheve?",
            "Çfarë nuk duhet të shfaqet ose të thuhet?",
        ],
        access=[
            "Business accounts: the client owns them and gives a role only if needed",
            "Logo, colors and approved business facts",
            "Photos, videos and music the client may use",
            "Name of the person who approves posts",
        ],
        checks=[
            "The networks, formats, languages and number of posts are clear",
            "The client may use the photos, videos and music",
            "People in photos or videos have agreed to be shown",
            "It's agreed who answers comments and messages",
            "Filming, ads and outside costs are separate and listed",
            "No fake people, reviews, results or mass messages",
            "Ongoing work has a clear start, scope and end",
        ],
        included=["Agreed number and type of posts", "Post plan", "Text and design drafts", "Written approval before publishing", "Short report"],
        not_included=["Follower, view or sales promises", "Cold or bulk messages", "Ad spending", "Filming or message replies unless the offer lists them"],
        client_tasks=["Keep ownership of every account", "Send photos and correct information", "Approve each post in writing"],
        steps=["Goals and limits approved", "Post plan approved", "Text and designs approved", "Approved posts published as agreed", "Short report sent"],
        handover=["Agreed files and post plan sent", "Open posts and tasks listed", "Krijo's account access removed", "End of the work confirmed in writing"],
    ),
    _sp(
        "care", "Care", "Mirëmbajtje", GROW, "brief", "from",
        (
            ["Për çfarë duhet të kujdesemi?", "Ku është hostuar dhe kush i ka në pronësi llogaritë?"],
            ["What needs looking after?", "Where is it hosted, and who owns the accounts?"],
            ["Worum sollen wir uns kümmern?", "Wo wird es gehostet und wem gehören die Konten?"],
        ),
        questions=[
            "Me çfarë është ndërtuar dhe kush e ka ndërtuar?",
            "Çfarë problemesh përsëriten?",
            "A bëhen kopje rezervë? A është provuar rikthimi i tyre?",
            "Cilat ndryshime duhet të përfshihen çdo muaj?",
            "Kur është më mirë të bëhen përditësimet?",
            "Cilat shërbime paguani tani dhe kur rinovohen?",
        ],
        access=[
            "Website and hosting: invited role with only the access needed",
            "Domain and DNS: the client stays the owner",
            "Backup location and past update notes",
            "List of services, renewal dates and contacts",
        ],
        checks=[
            "A backup restore has been tested somewhere safe",
            "Old software, security problems and unknown parts are reviewed",
            "Updates and changes have clear monthly limits",
            "Hosting and outside costs are listed, with who pays each one",
            "Repairs needed before care starts are priced separately",
            "The start, end and cancellation steps are written down",
        ],
        included=["Agreed updates and backups", "Agreed small changes", "Record of changes", "Short report"],
        not_included=["Promises that nothing will go wrong", "Large changes or old problems", "Outside service fees unless the offer lists them", "Work outside the agreed limits"],
        client_tasks=["Keep ownership of every account", "Pay agreed outside costs on time", "Approve expensive or risky changes"],
        steps=[
            "System, accounts and problems reviewed",
            "Backup restore tested",
            "Limits and start date approved",
            "Updates made with a way to undo them",
            "Changes recorded and report sent",
        ],
        handover=["Latest backup and instructions sent", "Account owners and renewal dates listed", "Open problems listed", "Krijo's access removed at the end"],
    ),
]

NOT_READY = {
    "checklist": "",
    "sample_url": "",
    "limits": "",
    "confirmed": {"checklist": False, "sample": False, "limits": False, "price": False},
}


def ensure_starting_points(db: Session) -> None:
    """Add any missing starting points. Saved ones are never changed, so the owner's edits stay."""
    keys = [s["key"] for s in SERVICES]
    if db.scalar(select(func.count()).select_from(StartingPoint).where(StartingPoint.key.in_(keys))) == len(keys):
        return
    rows = [{**copy.deepcopy(s), "delivery": copy.deepcopy(NOT_READY), "version": 1, "position": i} for i, s in enumerate(SERVICES)]
    db.execute(insert(StartingPoint).values(rows).on_conflict_do_nothing(index_elements=["key"]))
    db.commit()


# The client papers, in order: kind, name, stage, and whether it stays locked until a lawyer approves it.
PAPERS = [
    ("enquiry", "Enquiry received", "before", False),
    ("brief", "Brief request and questions", "before", False),
    ("summary", "Project summary", "before", False),
    ("offer", "Offer", "before", False),
    ("agreement", "Service agreement", "before", True),
    ("service_pages", "Service pages", "before", True),
    ("data_agreement", "Data agreement", "before", True),
    ("consumer_info", "Consumer information and withdrawal form", "before", True),
    ("first_payment", "First 50% recorded", "before", False),
    ("welcome", "Welcome letter", "before", False),
    ("access_list", "Materials and access list", "before", False),
    ("approval", "Design or stage approval", "during", False),
    ("change_request", "Change request", "during", False),
    ("ai_test", "AI test and permissions sheet", "during", False),
    ("launch_checklist", "Domain, email and launch checklist", "during", False),
    ("delay_note", "Delay, pause or problem note", "during", False),
    ("incident", "Data incident checklist and notice", "during", False),
    ("final_check", "Final check", "end", False),
    ("second_payment", "Second 50% recorded", "end", False),
    ("delivery_sheet", "Delivery sheet", "end", False),
    ("handover", "Handover receipt", "end", False),
    ("care_plan", "Care plan offer and agreement", "end", True),
    ("thank_you", "Thank-you letter and feedback request", "end", False),
    ("case_study", "Case study and photo permission", "end", True),
    ("ending", "Complaint, ending and access removal", "end", False),
]


def next_ref(db: Session) -> str:
    """The next job reference, like KS-2026-014. The database does the counting, so two saves can't share a number."""
    year = today_local(db).year
    add = insert(JobCounter).values(year=year, last=1)
    add = add.on_conflict_do_update(index_elements=["year"], set_={"last": JobCounter.last + 1})
    return f"KS-{year}-{db.scalar(add.returning(JobCounter.last)):03}"
