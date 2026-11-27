# Email-i i biznesit: krijo.studio me Gmail, Cloudflare dhe Brevo

Kontrolluar më **27 nëntor 2026**: DNS-ja publike, cilësimet e Gmail-it (krijostudiohq@gmail.com), paneli i Brevo-s dhe një test me mail-tester.com. Lark Mail **nuk përdoret më**. Ndryshimet në Cloudflare, Brevo dhe Gmail **i bëni vetë**.

---

## 1. Si funksionon

| Drejtimi | Shërbimi | Çka bën |
|---|---|---|
| **Email-et hyrëse** | Cloudflare Email Routing | Çdo adresë @krijo.studio përcillet te **krijostudiohq@gmail.com** |
| **Email-et që i shkruani vetë** | Gmail ("Send mail as") përmes **Brevo SMTP** (`smtp-relay.brevo.com`, porti 587, TLS) | Shkruani në Gmail, zgjidhni adresën te "From", Brevo e dërgon |
| **Email-et e faqes** | Resend (`api.resend.com`) | Formularët, kodet e portalit, faturat. Dërguesi: `Krijo Studio <hello@krijo.studio>` (variabla `EMAIL_FROM`) |

Adresat (të gjitha arrijnë në Gmail, secila me etiketën e vet nën **Krijo/**):

| Adresa | Etiketa në Gmail | Për çfarë |
|---|---|---|
| **hello@** | Krijo/Hello | Kontakti publik, faqja, rrjetet sociale, ofertat. Edhe njoftimet e lead-eve vijnë këtu. |
| **info@** | Krijo/Info | Adresë rezervë. Raportet DMARC vijnë këtu (`rua`). |
| **contact@** | Krijo/Contact | Adresë rezervë |
| **projekte@** | Krijo/Projekte | Projektet aktive: materialet, miratimet |
| **fatura@** | Krijo/Fatura | Faturat dhe pagesat |
| **billing@** | Krijo/Billing | Faturat, për klientët jashtë vendit |
| **support@** | Krijo/Support | Ndihma pas dorëzimit |

Mos krijoni adresa me emra personash. Faqja flet me "ne", pa emra.

---

## 2. Rekordet DNS (Cloudflare)

| Rekordi | Vlera | Statusi |
|---|---|---|
| MX | `route1/2/3.mx.cloudflare.net` | ✅ Cloudflare Email Routing |
| SPF (TXT në `@`) | `v=spf1 include:_spf.mx.cloudflare.net include:spf.brevo.com ~all` | ✅ Cloudflare + Brevo |
| Verifikimi i Brevo (TXT në `@`) | `brevo-code:…` | ✅ |
| DKIM i Brevo | `brevo1._domainkey`, `brevo2._domainkey` (CNAME te Brevo) | ✅ |
| DKIM i Resend | `resend._domainkey` | ✅ |
| Kthimet e Resend | `send.krijo.studio`: MX te Amazon SES, SPF `include:amazonses.com` | ✅ |
| DMARC (TXT në `_dmarc`) | `v=DMARC1; p=none; rua=mailto:info@krijo.studio` | ⚠️ Vetëm monitorim. Shih pikën 4. |

Domeni lejon **vetëm një** SPF në `@`. Nëse shtoni shërbim tjetër që dërgon nga domeni kryesor, shtojeni brenda të njëjtit rekord. Resend nuk ka nevojë, sepse përdor `send.krijo.studio`.

Rekordet e vjetra të Lark-ut (`lark2611241530._domainkey`, `verification-code-site-App_lark=…`) nuk shihen më në DNS. Nëse ndonjëherë i gjeni në Cloudflare, fshijini.

---

## 3. Testi me mail-tester (27 nëntor 2026)

Rezultati: **5.7/10**, por me një email testues pa subjekt dhe pa tekst. Autentikimi ishte në rregull: SPF, DKIM dhe DMARC kalojnë, IP-ja e Brevo-s ka reputacion "Very Good" dhe domeni nuk është në asnjë listë të zezë.

| Rregulli | Pikë | Shkaku | Zgjidhja |
|---|---|---|---|
| `MISSING_SUBJECT` | −1.77 | Email pa subjekt | Shkruani gjithmonë subjekt |
| `HTML_IMAGE_ONLY_08` | −1.78 | Pothuajse pa tekst | Shkruani email të vërtetë, 4 deri 6 fjali |
| 2 imazhe pa `alt` | −0.5 | **Pikselët e gjurmimit të Brevo-s** (`sendibt2.com/tr/op`), jo nënshkrimi | Nuk hiqen: Brevo nuk ka opsion për t'i fikur te SMTP. Opsioni i vetëm është "Anonymous email tracking", që i lë pikselët. |
| `HEADER_FROM_DIFFERENT_DOMAINS` | −0.25 | Brevo përdor domenin e vet për kthimet | Normale, lëreni |
| `MIME_HTML_MOSTLY` | −0.1 | Pak tekst | Zhduket me tekst të vërtetë |

Nënshkrimi në Gmail është vetëm tekst, pa imazhe, prandaj nuk ndikon. Me subjekt dhe tekst të vërtetë pritet rreth **9.3 ose më shumë**.

---

## 4. DMARC: hapi i radhës

Me `p=none`, serverët vetëm raportojnë dhe nuk mbrojnë nga dikush që dërgon email-e të rreme në emrin tuaj.

1. **Tani:** lëreni `p=none`. Raportet vijnë te info@ (Krijo/Info në Gmail).
2. **Pas 2 deri 3 javësh**, nëse raportet tregojnë që Brevo dhe Resend kalojnë SPF/DKIM:
   - DMARC: `v=DMARC1; p=quarantine; pct=100; rua=mailto:info@krijo.studio`
   - SPF: ndryshoni `~all` në `-all`
3. **Më vonë, opsionale:** `p=reject`, kur jeni të sigurt që asnjë shërbim tjetër nuk dërgon në emër të krijo.studio.

Raportet DMARC vijnë si skedarë XML. Për t'i lexuar më lehtë mund të përdorni një shërbim falas për analizën e raporteve (opsionale, kërkon regjistrim).

---

## 5. Kufijtë e dërgimit

- **Brevo, plani falas:** rreth 300 email-e në ditë për të gjithë llogarinë. **[e paverifikuar në llogarinë tuaj: kontrollojeni te Brevo > Usage and plan]**
- Për outreach, filloni me 10 deri 20 email-e në ditë dhe rriteni ngadalë. Domeni është i ri. Shih `outreach.md`.
- Mos përdorni Resend-in e faqes për outreach.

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
Resolve-DnsName brevo1._domainkey.krijo.studio -Type CNAME
```

Pastaj:
1. Hapni mail-tester.com dhe dërgoni nga hello@ një email të vërtetë (subjekt, tekst, nënshkrim) te adresa që ju jep. Synimi: 9 ose më shumë.
2. Në Gmail, hapni një email të dërguar te një adresë tjetër Gmail > **⋮ > Show original**. Duhet të shihni **SPF: PASS**, **DKIM: PASS** dhe **DMARC: PASS**.
3. Dërgoni një lead test nga /kontakt dhe kontrolloni që vijnë dy email-e: "Lead i ri: …" (te hello@) dhe "E morëm kërkesën tuaj" (te klienti). Fshijeni lead-in test në Admin pas kontrollit. (U testua me sukses më 27 nëntor 2026.)
4. Dërgoni një email nga jashtë te një adresë e re dhe kontrolloni që arrin në Gmail me etiketën e duhur.

---

## 7. Lista e punëve për ju

- [ ] Fshini lead-in test "TEST Claude" në Admin (27 nëntor).
- [ ] Bëni testin e ri me mail-tester, me subjekt dhe tekst të vërtetë.
- [ ] Vendosni nënshkrimin e ri në Gmail: **Settings > General > Signature**.
- [ ] Pas 2 deri 3 javësh me raporte të pastra: DMARC në `p=quarantine` dhe SPF në `-all`.
- [ ] Kontrolloni kufirin ditor të Brevo-s te **Usage and plan**.
