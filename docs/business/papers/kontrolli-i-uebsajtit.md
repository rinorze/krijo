# Kontrolli i uebsajtit para kontrollit final

Vetëm për studion. Plotësohet për çdo uebsajt, ridizajn ose dyqan, para se klientit t’i dërgohet [Kontrolli final](03-ne-fund.md#kontrolli-final). Çdo pikë merr “Po”, “Jo” ose “S’vlen” dhe një shënim. Nëse një pikë është “Jo”, versioni nuk dërgohet derisa të ndreqet, ose klientit i shkruhet qartë çfarë mungon dhe pse. Rezultati ruhet në admin, te shënimet e `final_check`.

Kontrolli bëhet në versionin që do t’i dërgohet klientit, në telefon dhe në kompjuter.

## Përmbajtja

| # | Pika | Si kontrollohet |
|---|---|---|
| 1 | **Pjesa e parë e faqes.** Emri i biznesit, çfarë bën, ku punon dhe një buton për veprimin kryesor shihen pa lëvizur poshtë, edhe në telefon. | Hapni ballinën në telefon. |
| 2 | **Shërbimet janë të vërteta.** Vetëm shërbimet që klienti i ofron sot, me emrat dhe çmimet që i ka konfirmuar me shkrim. Asnjë shërbim “shembull” nga dizajni. | Krahasoni me përgjigjet e pyetësorit dhe me mesazhin e konfirmimit. |
| 3 | **Vetëm vlerësime të vërteta.** Çdo vlerësim ka burim (p.sh. profili në Google) ose lejen e personit me shkrim. Asnjë vlerësim, yll ose numër klientësh i shpikur, as në tekst, as në të dhënat për Google. | Për secilin vlerësim, shënoni burimin ose lejen. |
| 4 | **Galeria.** Fotot janë të klientit ose me licencë që lejon këtë përdorim. Fotot stock nuk paraqiten si punë e klientit. Çdo foto ka tekst alternativ. | Listoni burimin e çdo fotoje. |
| 5 | **Zonat.** Qytetet ose lagjet ku klienti shërben realisht. Adresa dhe orari janë të njëjta me profilin në Google. | Krahasoni me profilin në Google. |
| 6 | **Kontakti.** Telefoni, WhatsApp, email, adresa dhe orari janë të sakta. Formulari dërgohet dhe kërkesa arrin te klienti. | Dërgoni një kërkesë provë dhe merrni konfirmimin nga klienti. |
| 7 | **Asnjë tekst provë.** Asnjë “Lorem ipsum”, [kllapa], numër ose email shembull. | Kërkoni në faqe për “[”, “lorem”, “example”, “test”. |

## Telefoni, shpejtësia dhe qasshmëria

| # | Pika | Si kontrollohet |
|---|---|---|
| 8 | **Telefoni në radhë të parë.** Në gjerësi 360 px nuk ka lëvizje anash, teksti lexohet pa zmadhim, butonat janë të paktën 44 × 44 px. | Kontrolloni në telefon dhe në mjetet e shfletuesit në 360 px. |
| 9 | **Shpejtësia.** Lighthouse për telefon: Largest Contentful Paint nën 2,5 s, Cumulative Layout Shift nën 0,1, Total Blocking Time nën 200 ms. Fotot janë të kompresuara dhe në madhësinë që shfaqen. | Lighthouse ose PageSpeed Insights në versionin e dërguar. Shënoni numrat. |
| 10 | **Qasshmëria.** Lighthouse Accessibility 95 ose më shumë. Kontrasti i tekstit të paktën 4,5:1. Gjithçka hapet dhe përdoret vetëm me tastierë. Gjuha e faqes (`lang`) është e saktë. | Lighthouse dhe një kalim me tastierë (Tab, Enter, Esc). |
| 11 | **Kërkimi bazë.** Çdo faqe ka titull dhe përshkrim të vetin, ka sitemap dhe faqja e gabimit 404 funksionon. | Kontrolloni burimin e faqes dhe `/sitemap.xml`. |
| 12 | **Privatësia.** Faqja e privatësisë përmend formularët, chatin dhe mjetet e matjes që përdoren. Banerin e cookies e ka vetëm nëse përdoren cookies jo të domosdoshme. | Krahasoni listën e mjeteve me faqen e privatësisë. |

## Shënimi në admin

[Referenca], [versioni], [data], [pikat 1–12: Po / Jo / S’vlen me shënim], [numrat e Lighthouse], [kush e kontrolloi].
