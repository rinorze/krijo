# Paketa e biznesit: Krijo Studio

Dokumente pune për kontratat, pagesat, email-in, rrjetet sociale dhe gjetjen e klientëve. Të shkruara më 25 nëntor 2026. Asnjë nga këto nuk publikohet në faqe.

## Çfarë ka këtu

| Skedari | Çfarë është | Për kë |
|---|---|---|
| [contract-sq.md](contract-sq.md) | Marrëveshja për shërbime (uebfaqe, brend, AI): 50% paradhënie me transfer bankar, 50% para lansimit, rishikimet, afatet, pronësia pas pagesës së plotë, plani i mirëmbajtjes, vonesat, rimbursimi, përgjegjësia | Klientët në Kosovë dhe Shqipëri |
| [contract-en.md](contract-en.md) | E njëjta marrëveshje në anglisht, me shënim për SWIFT/SEPA dhe GDPR | Klientët jashtë vendit |
| [proposal-sq.md](proposal-sq.md) | Modeli i ofertës me çmimet e Kosovës, shtesat, afatin, kushtet e pagesës dhe vlefshmërinë | Klientët në Kosovë |
| [proposal-en.md](proposal-en.md) | Modeli i ofertës me **çmimet BE/diasporë** dhe shtesat BE | Klientët jashtë vendit |
| [payments.md](payments.md) | Hulumtim me burime: SEPA, tarifat e 5 bankave, pse Stripe/PayPal nuk funksionojnë, gateway-t për e-shop, Upwork/Fiverr/Contra | Ju |
| [email-setup.md](email-setup.md) | Email-i me Gmail, Cloudflare dhe Brevo: adresat, DNS-ja, testi me mail-tester, DMARC | Ju |
| [social-kit.md](social-kit.md) | Instagram, Facebook, TikTok, Google Business Profile, LinkedIn: emrat e llogarive, bio, kategoritë, 12 postimet e para | Ju |
| [outreach.md](outreach.md) | Dy rrugë për klientë (Kosovë dhe diasporë/BE), çmimet BE, mesazhet, follow-up-et, rutina javore, mesazhi për konceptin | Ju |

Çmimet e Kosovës janë ato të faqes (`frontend/src/content/prices.json`). Çmimet BE janë propozim, rreth 2,3 deri 2,6 herë më të larta, dhe janë të njëjta në `proposal-en.md` dhe `outreach.md`. Plani i mirëmbajtjes nuk ka çmim në asnjë dokument, sepse po ndryshon.

## Çfarë duhet të bëni vetë

### Vendime
- [ ] **Aprovoni listën e çmimeve BE** (te `outreach.md` dhe `proposal-en.md`) ose ndryshojeni në të dy skedarët.
- [ ] **Vendosni çmimet e planit të mirëmbajtjes**, pastaj plotësojini në ofertë.
- [ ] **Këstet:** faqja /cmimet thotë se projektet mbi 490 € mund të paguhen në 3 këste, ndërsa kontrata dhe oferta përdorin 50/50. Zgjidhni njërën dhe rregulloni faqen ose dokumentet. Oferta SQ ka një rresht opsional për këstet.
- [ ] Vendosni sa ditë mbështetje ka paketa Ridizajn (në ofertë është `[X]`).

### Ligjore dhe financiare
- [ ] **Regjistroni biznesin** në ARBK (nëse nuk e keni bërë). Kontrata dhe faturat kërkojnë emrin ligjor, NRB-në dhe numrin fiskal.
- [ ] **Hapni llogari bankare biznesi.** Për pagesat nga BE-ja, NLB dhe Raiffeisen kanë tarifat më të ulëta për pagesat hyrëse (shih `payments.md`, pika 2). Pyesni për paketa startup.
- [ ] Plotësoni në kontratë dhe ofertë: emrin ligjor, NRB-në, numrin fiskal, TVSH-në, adresën, bankën, IBAN-in dhe BIC-un.
- [ ] **Jepjani kontratën një juristi në Kosovë** për një lexim, veçanërisht nenet për kamatën e vonesës, nënshkrimin elektronik dhe GDPR-në për klientët BE.
- [ ] **Pyesni kontabilistin** për TVSH-në te klientët BE (reverse charge) dhe për fiskalizimin e shitjeve online te e-shop-et e klientëve.

### Email (detajet te `email-setup.md`, pika 7)
- [ ] Bëni testin me mail-tester me subjekt dhe tekst të vërtetë (synimi: 9 ose më shumë).
- [ ] Vendosni nënshkrimin e ri në Gmail.
- [ ] Pas 2 deri 3 javësh, kaloni DMARC-un në `p=quarantine` dhe SPF-në në `-all`.

### Rrjetet sociale dhe Google
- [ ] Kontrolloni nëse emrat e llogarive janë të lirë, pastaj hapni llogaritë me hello@krijo.studio.
- [ ] **Vendosni për Google Business Profile.** Rregulli i Google kërkon që biznesi ose të presë klientë në një vend, ose të shkojë te klientët. Një studio vetëm me chat mund të mos kualifikohet, dhe profili mund të refuzohet ose të pezullohet (shih `social-kit.md`). Nëse e hapni, regjistrojeni si **biznes me zonë shërbimi**, me adresë të vërtetë që Google e sheh por nuk e shfaq. Mos shkruani asgjë të pavërtetë për të kaluar verifikimin. Google mund të kërkojë video.
- [ ] Përgatitni grafikat për 12 postimet e para. Postimet me koncepte duhet të kenë etiketën "Koncept".

### Pagesat
- [ ] Mos hapni PayPal/Stripe me adresë të një vendi tjetër (shih `payments.md`, pika 3).
- [ ] Nëse provoni Upwork/Fiverr/Contra, hapni Payoneer vetë dhe konfirmoni tërheqjen në bankën në Kosovë.

## Çfarë nuk është verifikuar

Çdo skedar e shënon me **[e paverifikuar]** atë që nuk e kemi konfirmuar në burim zyrtar. Kryesoret:
- data e çmimores së ProCredit-it dhe çmimorja e BKT-së, e cila është nga viti 2021;
- tarifat e e-commerce të Raiffeisen-it dhe TEB-it, që nuk janë publike;
- disponueshmëria e Upwork Direct to Local Bank dhe e pagesave të Contra-s për Kosovë;
- kufiri ditor i dërgimit në planin falas të Brevo-s;
- kur do të përfundojë procesi i SEPA-s, për të cilin nuk ka datë zyrtare.
