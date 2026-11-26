# Email-i i biznesit: krijo.studio në Lark Mail

Kontrolluar më **25 nëntor 2026**. Udhëzimet për Lark janë marrë nga Qendra e Ndihmës së Lark-ut (lidhjet në fund). Gjendjen e DNS-së e kemi lexuar nga DNS-ja publike, pa hyrë në asnjë llogari. Regjistrimet, ndryshimet në Lark Admin dhe ndryshimet në DNS (Cloudflare) **i bëni vetë**.

---

## 1. Gjendja sot

Domeni krijo.studio është lidhur me Lark Mail (plani falas Starter) dhe rekordet kryesore janë në vend:

| Rekordi | Vlera që shihet publikisht | Statusi |
|---|---|---|
| MX | mx1.larksuite.com (1), mx2.larksuite.com (5), mx3.larksuite.com (10) | ✅ Si e kërkon Lark [1] |
| SPF (TXT në `@`) | `v=spf1 +include:spf.onlarksuite.com -all` | ✅ Si e kërkon Lark [1] |
| Verifikimi i Lark (TXT në `@`) | `verification-code-site-App_lark=…` | ✅ Lark thotë se mund të fshihet pas verifikimit. Mund ta lini. [1] |
| DKIM i Lark | `lark2611241530._domainkey` me çelës 2048-bit | ✅ Publikuar |
| DKIM i Resend (email-et e aplikacionit) | `resend._domainkey` | ✅ Publikuar |
| Kthimet e Resend | `send.krijo.studio`: MX te Amazon SES, SPF `include:amazonses.com` | ✅ Publikuar |
| DMARC (TXT në `_dmarc`) | `v=DMARC1; p=none; rua=mailto:info@krijo.studio` | ⚠️ Vetëm monitorim. Shih pikën 5. |

Adresat që ekzistojnë sipas shënimeve tona:
- **hello@krijo.studio**: kutia kryesore (anëtar i organizatës në Lark).
- **info@krijo.studio**: listë postare (mailing list), kushdo mund t'i shkruajë, dhe mesazhet shkojnë te hello@.
- **fatura@krijo.studio**: listë postare, kushdo mund t'i shkruajë, dhe mesazhet shkojnë te hello@.

Aplikacioni i faqes (formularët, kodet e portalit, faturat) dërgon email përmes **Resend** me dërguesin `Krijo Studio <hello@krijo.studio>` (variabla `EMAIL_FROM` në DEPLOY.md).

**Kufijtë e planit Starter** [2][3]:
- deri në 20 anëtarë, 100 GB hapësirë të përbashkët, deri në 20 kuti publike;
- deri në **200 marrës të jashtëm në ditë për anëtar** dhe **500 për të gjithë organizatën**.

Kjo ka rëndësi për outreach: mos dërgoni email-e masive nga Lark. Shih `outreach.md`.

---

## 2. Adresat që propozojmë

| Adresa | Lloji në Lark | Për çfarë | Kush e sheh |
|---|---|---|---|
| **hello@** | Kutia kryesore (anëtar) | Kontakti publik, faqja, rrjetet sociale, ofertat | Ju |
| **info@** | Listë postare → hello@ | Adresë rezervë, sepse njerëzit e shkruajnë me hamendje | Mbërrin te hello@ |
| **projekte@** (me alias **projects@**) | Alias i anëtarit hello@ | Bisedat për projekte aktive: materialet, miratimet. Ju lejon të dërgoni nga projekte@ dhe e mban kutinë të ndarë me filtër. | Ju |
| **fatura@** (me alias **billing@**) | Listë postare → hello@, ose alias i anëtarit (shih shënimin) | Faturat, dëshmitë e pagesës, pyetjet për pagesa. billing@ për klientët jashtë vendit. | Ju |
| **dmarc@** | Listë postare → hello@ (ose një kuti publike) | Raportet DMARC, që të mos e mbushin info@ | Ju, me filtër |
| **noreply@** | **Pa kuti në Lark**, vetëm dërgues në Resend | Email-e automatike: kodet e portalit, njoftimet. Gjithmonë me `Reply-To: hello@krijo.studio`. | Askush (përgjigjet shkojnë te hello@) |

Shënime:
- **Listë apo alias?** Lista postare vetëm shpërndan email-et hyrëse. Me **alias të anëtarit** mund edhe të **dërgoni** nga ajo adresë, pasi ta shtoni si dërgues në aplikacionin e Lark-ut. [4] Nëse doni t'u përgjigjeni klientëve nga fatura@ ose billing@, përdorni alias. Nëse vetëm merrni, mjafton lista.
- Për ta kthyer fatura@ nga listë në alias, lista duhet të fshihet dhe adresa të lirohet. **[e paverifikuar: si e liron Lark një adresë liste; për kutitë publike shih [5]]**
- **noreply@** nuk ka nevojë për kuti. Resend dërgon nga çdo adresë @krijo.studio, sepse domeni është verifikuar atje. Ndryshimi kërkon vetëm `EMAIL_FROM` në Vercel. **Rekomandim:** mbajeni `hello@` si dërgues tani, sepse klientët i përgjigjen faturës ose kodit dhe përgjigja duhet të arrijë diku. Kaloni në noreply@ vetëm kur kodi i faqes të vendosë `Reply-To` (punë për sesionin e kodit, jo për këtë dokument).
- Mos krijoni adresa me emra personash. Faqja flet me "ne", pa emra.
- Hapni llogaritë në rrjetet sociale dhe në Google Business me **hello@krijo.studio**, jo me Gmail personal, që llogaritë t'i takojnë domenit të studios.

---

## 3. Si shtohet një domen në Lark Mail (për referencë ose për një domen të ri)

Këto hapa janë bërë tashmë për krijo.studio. Mbajini për rastin kur shtoni një domen tjetër (p.sh. për një klient) ose kur duhet të verifikoni sërish.

1. Hyni në **Lark Admin Console** si administrator.
2. Shkoni te **Product Settings > Mail > Service Management > Domain Management** dhe klikoni **Set Up Now**. [6]
3. Shkruani domenin dhe zgjidhni **"Only enable email"** (ose migrimin, nëse keni email-e të vjetra për t'i sjellë). [1]
4. Lark tregon rekordet DNS: një **TXT** për verifikim, tre **MX** dhe një **TXT SPF**. Kopjojini direkt nga faqja e Lark-ut, sepse vlerat mund të ndryshojnë. [1][7]
5. Në **Cloudflare**: domeni > **DNS > Records > Add record**.
   - TXT, emri `@`, vlera e verifikimit nga Lark.
   - MX, emri `@`, `mx1.larksuite.com`, prioriteti `1`.
   - MX, emri `@`, `mx2.larksuite.com`, prioriteti `5`.
   - MX, emri `@`, `mx3.larksuite.com`, prioriteti `10`.
   - TXT, emri `@`, `v=spf1 +include:spf.onlarksuite.com -all`.
   - Fshini çdo MX tjetër dhe çdo SPF tjetër në `@`. Domeni lejon **vetëm një** SPF. [1][6]
6. Kthehuni në Lark dhe klikoni **Verify Now**. Zakonisht zgjat nga një minutë deri në disa orë. [6]
7. Caktojini anëtarit adresën e biznesit: **Organization > Member and Department > Member** > anëtari > adresa e biznesit. [8]

Nëse më vonë duhet të dërgoni nga një shërbim tjetër nga domeni kryesor (jo nga nëndomeni send.), ai shërbim shtohet **brenda të njëjtit SPF**, p.sh. `v=spf1 +include:spf.onlarksuite.com include:… -all`. Lark e ka këtë rast të shpjeguar te "Configure an SPF record containing multiple server addresses". [1] Resend nuk e kërkon këtë, sepse përdor nëndomenin `send.`.

---

## 4. Aliaset, listat dhe kutitë publike

### Alias për anëtarin (projekte@, projects@, billing@) [4]
1. Lark Admin Console > **Organization > Member and Department > Member**, klikoni anëtarin (hello@).
2. Në panelin djathtas, klikoni **Edit Basic Info**.
3. Te **Business email alias**, klikoni **Add**, shkruani adresën dhe klikoni **Save**.
4. Në aplikacionin **Lark**, te cilësimet e Mail-it, shtoni aliasin si **dërgues** (sender). Pa këtë hap, mund të merrni email në alias, por jo të dërgoni prej tij. [4]

### Listë postare (dmarc@, ose një listë e re) [9]
1. Lark Admin Console > **Product Settings > Mail > Address Management**, pastaj seksioni i listave postare (Mailing list) dhe **Create**. **[rruga e saktë e menysë e paverifikuar: Lark e dokumenton për kutitë publike [5]]**
2. Jepni emrin dhe adresën dhe shtoni hello@ si anëtar.
3. Te lejet e dërgimit, zgjidhni që **kushdo** (edhe jashtë organizatës) mund të shkruajë, siç janë info@ dhe fatura@.

### Kuti publike (nëse ndonjëherë punoni me ndihmës) [5]
- Lark Admin Console > **Product Settings > Mail > Address Management > Public Mailbox > Create**. Jepni emrin, adresën dhe anëtarët që e përdorin.
- Kutia publike ka adresë kryesore dhe mund të ketë aliase. [9]
- Plani Starter lejon deri në 20 kuti publike. [3]

### Alias për listat dhe kutitë publike
Lark lejon aliase edhe për kutitë publike dhe listat postare ("Admin | Create aliases for public mailboxes and mailing lists"). [10] Kështu billing@ mund të jetë alias i listës fatura@, pa krijuar listë të dytë. **[hapat e saktë të paverifikuar]**

---

## 5. DKIM dhe DMARC

### DKIM (i bërë)
Hapat, për rastin kur duhet të rigjenerohet çelësi [11]:
1. Lark Admin Console > **Product Settings > Mail > Security and Anti-spam > DKIM Authentication**.
2. Te domeni, klikoni **Turn on**. Lark gjeneron çelës 2048-bit, ose 1024-bit nëse ofruesi i DNS-së nuk pranon rekorde të gjata. Cloudflare i pranon.
3. Kopjoni **Host record** (p.sh. `lark2611241530._domainkey`) dhe **Record value**, dhe shtojini si **TXT** në Cloudflare. Kontrolloni që të mos ketë hapësira shtesë.
4. Kthehuni në Lark dhe klikoni **Verify**.

### DMARC (hapi i radhës)
Rekordi sot është `p=none`. Me `p=none`, serverët vetëm raportojnë dhe nuk mbrojnë nga dikush që dërgon email-e të rreme në emrin tuaj. Lark rekomandon të keni SPF në rregull para se ta forconi DMARC-un. [12]

**Plani:**
1. **Tani:** krijoni listën **dmarc@** dhe ndryshoni rekordin që raportet të mos shkojnë te info@:
   - Lloji: TXT · Emri: `_dmarc`
   - Vlera: `v=DMARC1; p=none; rua=mailto:dmarc@krijo.studio`
2. **Pas 2 deri 4 javësh**, nëse raportet tregojnë që email-et nga Lark dhe Resend kalojnë SPF/DKIM, kaloni në karantinë:
   - `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@krijo.studio`
   - Ky është formati që përdor Lark në shembullin e vet. [12]
3. **Më vonë, opsionale:** `p=reject`, kur jeni të sigurt që asnjë shërbim tjetër nuk dërgon në emër të krijo.studio.

Pse kalon edhe Resend: Resend nënshkruan me DKIM në domenin `krijo.studio` (`resend._domainkey`) dhe përdor `send.krijo.studio` për kthimet, prandaj DMARC-u e njeh si email të vetin. **[e paverifikuar në raporte reale: kontrollojeni te raportet e para]**

Raportet DMARC vijnë si skedarë XML. Për t'i lexuar më lehtë, mund të përdorni një shërbim falas për analizën e raporteve. Ky është opsional dhe kërkon regjistrim.

---

## 6. Kontrolli pas çdo ndryshimi

Në PowerShell:

```powershell
Resolve-DnsName krijo.studio -Type MX
```

```powershell
Resolve-DnsName krijo.studio -Type TXT
```

```powershell
Resolve-DnsName _dmarc.krijo.studio -Type TXT
```

```powershell
Resolve-DnsName lark2611241530._domainkey.krijo.studio -Type TXT
```

Pastaj:
1. Dërgoni një email nga hello@ te një adresë Gmail.
2. Në Gmail, hapni email-in > **⋮ > Show original**. Duhet të shihni **SPF: PASS**, **DKIM: PASS** dhe **DMARC: PASS**.
3. Bëni të njëjtën gjë me një email nga faqja (p.sh. një lead test nga /kontakt), që të kontrolloni Resend-in.
4. Dërgoni një email nga jashtë te info@, fatura@ dhe çdo adresë e re, dhe kontrolloni që arrin te hello@.

---

## 7. Lista e punëve për ju

- [ ] Krijoni listën **dmarc@** dhe ndryshoni `rua` në rekordin `_dmarc` (pika 5).
- [ ] Shtoni aliaset **projekte@** dhe **projects@** te hello@, dhe shtojini si dërgues në aplikacion (pika 4).
- [ ] Vendosni për **billing@**: alias i listës fatura@, ose fatura@ dhe billing@ si aliase të hello@ (pika 2).
- [ ] Pas 2 deri 4 javësh me raporte të pastra, kaloni DMARC-un në `p=quarantine`.
- [ ] Vendosni nënshkrimin e email-it nga faqja **Admin > Brand kit** në Lark Mail.
- [ ] Opsionale: fshini TXT-në `verification-code-site-App_lark=…`. Lark thotë se nuk nevojitet pas verifikimit. [1]

---

## Burimet (Lark Help Center, hapur më 25.11.2026)

1. Admin | Configure DNS settings: https://www.larksuite.com/hc/en-US/articles/360048488073-admin-configure-dns-settings
2. Admin | Sending limits in Lark Mail: https://www.larksuite.com/hc/en-US/articles/360048488497-admin-sending-limits-in-lark-mail
3. Introduction to Lark Pro and Enterprise features (krahasimi me Starter): https://www.larksuite.com/hc/en-US/articles/230210240259-introduction-to-lark-pro-and-enterprise-features
4. Admin | Add business email aliases for members: https://www.larksuite.com/hc/en-US/articles/360048488059-admin-add-business-email-aliases-for-members
5. Admin | Create a public mailbox: https://www.larksuite.com/hc/en-US/articles/360048487998-admin-create-a-public-mailbox
6. Admin | Migrate to Lark Mail service: https://www.larksuite.com/hc/en-US/articles/910401651785-admin-migrate-to-lark-mail-service
7. Admin | Activate Lark Mail service: https://www.larksuite.com/hc/en-US/articles/822275955409-admin-activate-lark-mail-service
8. Admin | Assign business email addresses to members: https://www.larksuite.com/hc/en-US/articles/360048487722-admin-assign-business-email-addresses-to-members
9. Admin | Create a mailing list: https://www.larksuite.com/hc/en-US/articles/360048487997-admin-create-a-mailing-list
10. Public mailbox management (lista e artikujve, përfshirë aliaset për kutitë publike dhe listat): https://www.larksuite.com/hc/en-US/category/7314346480016310278-public-mailbox-management
11. Admin | Configure DKIM email authentication: https://www.larksuite.com/hc/en-US/articles/997805788023-admin-configure-dkim-email-authentication
12. Admin | Configure DMARC for your organization domain: https://www.larksuite.com/hc/en-US/articles/653431325914-admin-configure-dmarc-for-your-organization-domain
