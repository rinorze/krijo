# Pagesat: SEPA, bankat, Stripe/PayPal, gateway-t dhe platformat

Hulumtim për Krijo Studio, kontrolluar më **25 nëntor 2026**. Çdo shifër ka burimin e vet, të numëruar në fund të faqes. Gjërat që nuk i kemi konfirmuar në burim zyrtar janë shënuar **[e paverifikuar]**. Tarifat e bankave ndryshojnë shpesh, prandaj para se t'ia dërgoni një klienti një shifër, hapni çmimoren e bankës.

Ky dokument nuk është këshillë ligjore apo tatimore. Për TVSH-në, faturimin jashtë vendit dhe fiskalizimin, pyetni kontabilistin.

---

## 1. A është Kosova në SEPA?

**Jo, ende jo.** Kosova ka aplikuar, por aplikimi është në shqyrtim.

- **Tetor 2024:** Banka Qendrore e Kosovës (BQK) dorëzoi paraaplikimin. [1]
- **6 nëntor 2026:** BQK dorëzoi aplikimin zyrtar për përfshirje në hapësirën gjeografike të SEPA-s. [1][2]
- BQK vetë shkruan se aplikimi "nuk nënkupton përfshirjen automatike të Kosovës në SEPA". Pas vlerësimit, nëse vendimi del pozitiv, nisin procedurat që bankat kosovare të hyjnë në skemat e pagesave. [1]
- Asnjë burim zyrtar nuk jep datë kur do të përfundojë procesi. **Mos u premtoni klientëve datë.**
- BQK vlerëson që anëtarësimi do t'u kursente qytetarëve dhe bizneseve rreth 55 milionë euro në vit. [2]
- Sipas REL-it, Shqipëria u pranua në SEPA një vit më parë. Pas pranimit, tarifat për transfere 100 deri 500 euro atje ranë në 1 deri 3 euro. [2]

> Kujdes me burimet e vjetra: shumë artikuj nga gushti 2026 shkruajnë se "aplikimi final ende nuk është dorëzuar" [5]. Kjo nuk vlen më që nga 6 nëntori 2026.

**Lajm tjetër, por që nuk ka lidhje me SEPA-n:** më 23 nëntor 2026 BQK nisi Sistemin e Pagesave të Shpejta të Kosovës (TIPS-K). Shërbimi hapet gradualisht dhe jo të gjitha bankat lidhen në të njëjtën ditë. [3][4] Ky sistem është për pagesa brenda Kosovës, jo për transfere nga BE-ja. **[e paverifikuar: detajet e TIPS-K nuk i kemi lexuar në tërësi]**

### Çfarë do të thotë kjo për Krijo-n tani

| Pyetja | Përgjigja sot |
|---|---|
| A mund të na paguajë një klient nga Gjermania në IBAN-in tonë XK? | Po. Pagesa vjen si transfer ndërkombëtar (SWIFT, përmes bankave korrespondente), jo si SEPA. |
| A e ndien klienti dallimin? | Shpesh po: banka e tij mund ta kërkojë si "pagesë jashtë SEPA" dhe t'i marrë tarifë më të lartë. Disa sisteme automatike nuk e pranojnë IBAN-in XK. [5] |
| A paguajmë ne tarifë kur marrim paratë? | Po, në shumicën e bankave, zakonisht 5 deri 15 euro ose përqindje me minimum 15 euro (shih tabelën në pikën 2). |
| A mund të vonohet? | Po. Llogaritni 1 deri 5 ditë pune. Klientit i kërkoni dëshmi pagese (PDF nga banka e tij). |
| Si e mbrojmë marzhin? | Me çmimet BE (shih `outreach.md`), me opsionin **SHA** te klienti (secili paguan bankën e vet) dhe me një rresht në kontratë: pagesa quhet e kryer kur arrin shuma e plotë e faturës. |

**Këshillë praktike për klientët nga BE-ja:** u dërgoni IBAN-in, BIC/SWIFT-in e bankës, emrin dhe adresën e përfituesit dhe numrin e faturës si referencë. Klienti që përdor Wise ose një shërbim të ngjashëm zakonisht paguan më pak se me transfer klasik nga banka e vet. Wise mund të dërgojë para **drejt** llogarive në Kosovë. [5] **[e paverifikuar te Wise drejtpërdrejt]**

---

## 2. Tarifat e bankave për biznese (transfere ndërkombëtare)

Tabela tregon tarifën për **pagesë hyrëse nga jashtë** (kur klienti nga BE-ja na paguan) dhe për **pagesë dalëse** (kur ne paguajmë dikë jashtë, p.sh. një shërbim softueri). Shifrat janë për llogari biznesi dhe janë marrë nga çmimoret zyrtare.

| Banka | Hyrëse ndërkombëtare | Dalëse ndërkombëtare (e-banking) | Mirëmbajtja mujore (biznes i vogël) | Data e çmimores | Burimi |
|---|---|---|---|---|---|
| **Raiffeisen** | **15 €** për shumicën e paketave të biznesit. Pako Premium: 8 €. Pako Startup: 0,20%, min. 15 €, maks. 750 € | 0,15%, min. 10 €, maks. 500 € (në degë: 0,30%, min. 20 €) | 1,99 € (Business Start) deri 19,99 €. Pako Startup: pa pagesë | Çmimorja digjitale aktuale (pa datë në faqe) | [6] |
| **ProCredit** | Deri 50 €: falas. Mbi 50 €: **0,15%, min. 15 €, maks. 750 €** | 20 € (SHA/BEN) ose 30 € (OUR) për shuma deri 25.000 € | Nuk e gjetëm në këtë dokument | PDF pa datë **[data e paverifikuar]** | [7] |
| **TEB** | EUR: **0,25%, min. 15 €, maks. 1.000 €** | 0,15%, min. 15 €, maks. 1.000 € (në degë: 0,30%) | 2,99 € | 29.12.2025 | [8] |
| **NLB** | 10 deri 200 €: **5 €**. 200 deri 10.000 €: **10 €**. Mbi 10.000 €: 0,15%, maks. 750 €. Nga banka të Grupit NLB: 5 € | 0,15%, min. 7,50 €, maks. 500 €. Për OUR, shtohen 7 € e lart | 3,99 € (Paketa Bazë, mikrobiznese) | 04.05.2026 | [9] |
| **BKT** | **0,15%, min. 15 €, maks. 750 €** | 0,20%, min. 15 €, maks. 500 € | Nuk e kontrolluam | 04.10.2021: çmimorja më e re që gjetëm në faqe **[mund të jetë e vjetëruar]** | [10] |

Shënime:

- Te transferet hyrëse, edhe **banka korrespondente/ndërmjetëse** mund të mbajë diçka, sidomos kur klienti zgjedh SHA. BKT e shkruan këtë haptazi në çmimore. [10] Prandaj ndonjëherë arrin pak më pak se fatura.
- Transferet **brenda Kosovës** janë të lira: hyrëse falas te të gjitha bankat që kontrolluam, dalëse 0 deri 1 € përmes e-banking. [6][7][9]

**Shembull me çmimet tona:** paradhënia 50% për paketën Biznes BE (1.290 €) është 645 €.

- Raiffeisen: mban 15 € (2,3%).
- NLB: mban 10 € (1,6%).
- TEB: mban 0,25%, por minimumi 15 € vlen, pra 15 €.
- ProCredit dhe BKT: 0,15% × 645 € = 0,97 €, por minimumi 15 € vlen, pra 15 €.

Për paradhënien 50% të paketës Start në Kosovë (145 €), transferi vendor është falas.

**Cilën bankë?** Për të marrë pagesa nga BE-ja me shuma 300 deri 2.000 €, NLB del më e lira në letër (10 € fikse), pastaj Raiffeisen (15 € fikse, ose 8 € me Pako Premium, që kushton 19,99 € në muaj). Te TEB, ProCredit dhe BKT, për këto shuma vlen minimumi 15 €. Pyesni bankën për paketë startup/freelancer para se të hapni llogari: ofertat ndryshojnë.

---

## 3. Pse Stripe dhe PayPal nuk funksionojnë për biznes në Kosovë

**Stripe:** Kosova nuk është në listën zyrtare të vendeve ku Stripe hap llogari tregtari. Në listë mungojnë edhe Shqipëria, Maqedonia e Veriut, Serbia dhe Mali i Zi. [11] Një biznes i regjistruar në Kosovë nuk mund të hapë llogari Stripe.

**PayPal:** Kosova nuk figuron në listën e vendeve të PayPal-it, ndërsa Shqipëria, Maqedonia e Veriut, Mali i Zi dhe Serbia figurojnë. Kështu e raportonte Hostinkos më 29 tetor 2026. [12] Biznesi kosovar nuk ka llogari PayPal Business të mbështetur. [5][12] **[lista e PayPal-it nuk u hap drejtpërdrejt sot]**

### Zgjidhjet që përdorin njerëzit, dhe rreziqet

| Zgjidhja | Si funksionon | Rreziku | Vlerësimi për Krijo-n |
|---|---|---|---|
| **Transfer bankar në IBAN XK** | Klienti paguan faturën me transfer ndërkombëtar. | Tarifë hyrëse 5 deri 15 €, 1 deri 5 ditë. | **Zgjidhja kryesore.** Ligjore, e thjeshtë, përputhet me kontratën 50/50. |
| **Payoneer** | Llogari për të marrë EUR/USD/GBP nga klientë dhe platforma, pastaj tërheqje në bankën në Kosovë. | Tarifa për pranim, konvertim dhe tërheqje; llogaria mund të ngrihet për verifikim. Sipas një juristi kosovar, Payoneer e mbështet Kosovën, por opsionet e tërheqjes duhen konfirmuar gjatë regjistrimit. [5] | E dobishme kryesisht për platforma (Upwork, Fiverr). **[tarifat aktuale të paverifikuara]** |
| **Llogari në emër të dikujt tjetër ose me adresë të një vendi tjetër** | Dikush hap PayPal/Stripe me adresë në Gjermani dhe e "huazon". | Shkel kushtet e shërbimit. Llogaria mund të bllokohet me paratë brenda. [12] Problem tatimor dhe ligjor. | **Mos e bëni.** |
| **Kompani jashtë vendit** (p.sh. në BE, ose LLC në SHBA) | Kompania e huaj hap Stripe/PayPal ligjërisht. | Kosto themelimi dhe kontabiliteti në dy vende, rrezik tatimor (ku është selia reale e punës?), KYC i rëndë. | Ka kuptim vetëm me shumë klientë BE. Diskutojeni me kontabilist. **[e paverifikuar për rastin tonë]** |
| **Merchant of Record** (p.sh. Paddle) | Platforma shet në emrin e saj dhe ju paguan. | Vetëm për produkte digjitale/softuer, jo për mallra fizike. [5] Disa (p.sh. Lemon Squeezy) nuk paguajnë në Kosovë. [5] | Nuk vlen për shërbime web me porosi. |
| **IBAN virtual BE/UK nga fintech** | Një fintech i licencuar jep IBAN që arrihet me SEPA. | KYC i plotë, tarifa mujore, rrezik mbylljeje. Duhet ofrues i rregulluar. [5] | Opsion për më vonë, nëse klientët BE shtohen. Nuk kemi verifikuar asnjë ofrues konkret. **[e paverifikuar]** |
| **Wise Business** | Llogari shumëvalutore. | Sipas [5], Wise nuk hap llogari për biznese të regjistruara në Kosovë. Wise mund vetëm të dërgojë para **në** Kosovë. | Jo për ne, por klientët mund ta përdorin për të na paguar. **[e paverifikuar te Wise]** |

---

## 4. Pagesat me kartelë në dyqanet online të klientëve (paketa Dyqan)

Kur ndërtojmë një e-shop për klient në Kosovë, kartela pranohet përmes **gateway-t të një banke kosovare** ose përmes **Paysera**. Stripe, PayPal dhe Shopify Payments nuk janë opsion për biznes të regjistruar në Kosovë. [11][12] Shumë blerës në Kosovë ende paguajnë **në dorëzim (cash on delivery)**. Hostinkos rekomandon ta mbani këtë opsion krahas kartelës. [12]

### Ofruesit që gjetëm

| Ofruesi | Platformat | Tarifat e publikuara | Burimi |
|---|---|---|---|
| **Raiffeisen e-commerce** | Plugin zyrtar "Raiffeisen Payment Gateway" për WooCommerce, integrim me Shopify. Visa, Mastercard, Apple Pay, Google Pay. | Nuk janë publike: varen nga lloji i biznesit dhe vëllimi, dhe banka i jep para aktivizimit. Proces: aplikimi, **kontrolli i uebfaqes** (siguria, përputhshmëria, funksionaliteti), pastaj kontrata. | [13] |
| **NLB e-commerce** | Nuk e kontrolluam. | Setup 150 € (i negociueshëm), pa mirëmbajtje mujore. 3%, min. 0,30 € me kartelë NLB. **5%, min. 0,30 €** me kartelë të bankave të tjera. Card-on-file/recurring 0,10 € për kartelë. Këste me Comfort Card. | [9] |
| **TEB e-commerce** | Nuk e kontrolluam. | Tarifa e integrimit 200 €. Çmimorja ka edhe një rresht "pagesat përmes internetit te tregtarët e certifikuar me 3D Secure: 1,85 €", por nuk është e qartë nëse kjo vlen për tregtarin. **[e paqartë]** | [8] |
| **ProCredit** | Nuk e kontrolluam. | Çmimorja e biznesit ka "komision për pagesat hyrëse me kartelë në internet (online): 1,00%" dhe "mirëmbajtja mujore e shërbimit E-Commerce: 5,00 €". **[e paverifikuar me bankën, sepse PDF-ja nuk ka datë]** | [7] |
| **BKT** | Nuk gjetëm informacion për e-commerce. | **[e paverifikuar]** | |
| **Paysera Checkout** (Paysera Kosovë) | Shtesa për WooCommerce, Shopify, OpenCart, PrestaShop sipas [12]. | Kartelë e lëshuar në BE: 1,45%, min. 0,15 €. Kartelë jashtë BE-së (këtu hyjnë kartelat kosovare): **2,90%**, min. 0,15 €. "Mastercard dhe Maestro për klientët e Kosovës": 2,9%. Aktivizimi: 20 deri 50 €. **20 €/muaj** nëse qarkullimi është nën 2.500 €. Chargeback: 20 €. Kthim parash: 0 € të njëjtën ditë, 0,50 € të nesërmen. Përmes Shopify-t shtohet 0,50%. Pa kartelë, Paysera ka edhe "udhëzime transferi" falas për bankat kosovare dhe "Bank Link" me 1%, maks. 0,50 €. | [14][15] |

**Krahasim i thjeshtë** për një dyqan të vogël me 1.500 € shitje në muaj me kartela kosovare:

- Paysera: 2,9% × 1.500 € = 43,50 €, plus 20 € mirëmbajtje (sepse qarkullimi është nën 2.500 €), gjithsej **63,50 €**.
- NLB: 5% × 1.500 € = **75 €** me kartela të bankave të tjera, ose 45 € nëse të gjitha kartelat janë të NLB-së.

Raiffeisen dhe TEB nuk i publikojnë përqindjet, prandaj klienti duhet të kërkojë ofertë.

### Çfarë i duhet një e-shop-i në Kosovë për të pranuar kartela

Lista më poshtë bashkon atë që thonë bankat [13] me kërkesat e zakonshme të skemave të kartelave. **Kontrolloni listën e saktë me bankën e klientit.**

1. **Biznes i regjistruar** në ARBK dhe llogari biznesi në bankën që jep gateway-n (te Raiffeisen, kontrata e e-commerce bëhet me bankën).
2. **Aplikim te banka ose Paysera**, me kontrollin e uebfaqes para se të nënshkruhet kontrata. [13]
3. **HTTPS** në gjithë faqen (e kemi në çdo paketë).
4. **Faqe ligjore të dukshme:** kushtet e shitjes, politika e privatësisë, **politika e kthimit dhe rimbursimit**, kushtet e dërgesës (afati, kostoja, zonat). **[kërkesë e zakonshme, e paverifikuar për secilën bankë]**
5. **Të dhënat e biznesit në faqe:** emri ligjor, NRB/numri fiskal, adresa, telefoni dhe email-i. **[e paverifikuar për secilën bankë]**
6. **Çmime në euro me TVSH të përfshirë** (për blerës privatë) dhe totali i qartë para pagesës.
7. **3-D Secure** (verifikimi në aplikacionin e bankës), që e kërkojnë gateway-t.
8. **Logot e kartelave** (Visa/Mastercard) në checkout dhe në fund të faqes.
9. **Testim** në mjedisin test të gateway-t para lansimit, dhe një blerje reale me shumë të vogël pas lansimit.
10. **Fiskalizimi dhe kuponi fiskal** për shitjet online: pyetni kontabilistin e klientit. **[e paverifikuar: nuk e kemi kontrolluar ligjin për shitjet online]**

**Për ofertat tona:** paketa Dyqan (790 €) përfshin dyqanin dhe lidhjen teknike me një gateway, por **tarifat e bankës ose të Paysera-s i paguan klienti** direkt te ofruesi. Kjo duhet të shkruhet në ofertë (shih `proposal-sq.md`). Afati i bankës për aprovim nuk varet nga ne, prandaj dyqani mund të lansohet me pagesë në dorëzim dhe transfer bankar, e kartela shtohet kur banka aprovon.

---

## 5. Platformat: Upwork, Fiverr, Contra

| | Upwork | Fiverr | Contra |
|---|---|---|---|
| **Komisioni yt** | 0 deri 15% për kontratë, i ndryshueshëm që nga maji 2025. E sheh para se të aplikosh dhe nuk ndryshon gjatë kontratës. [16][17] | **20%** e çdo porosie, përfshirë bakshishin. [18] | 0% komision mbi vlerën e projektit. [20] |
| **Kosto të tjera** | Connects për aplikim, 0,15 $ secili. Freelancer Plus 19,99 $/muaj (opsional). [16] | Pastrimi i parave zgjat 14 ditë para tërheqjes. [18] | Burimet nuk pajtohen: klienti paguan tarifë platforme 2 deri 29 $ [20], ose plani falas mban 15 $ (29 $ mbi 500 $) për pagesë [21]. **[e paqartë, kontrolloni te Contra]** |
| **Tërheqja** | Direct to Local Bank 0,99 $ (disponueshmëria për Kosovë **[e paverifikuar]**). Payoneer: "tarifë e vogël", pastaj Payoneer mban 1,2 deri 4% kur kalon në bankë. ACH në SHBA: 2,99 $ për adresë tatimore jashtë SHBA-së që nga 1 shtatori 2026. [19] | PayPal (jo për Kosovë). Transfer bankar përmes Payoneer: 1 $ sipas Fiverr [18] ose 3 $ në valutë lokale sipas [22]. Llogari Payoneer: 3 $. Maks. 5.000 $ për tërheqje. | Bankë lokale (Airwallex/Stripe), PayPal, Payoneer (3 $ + 1 deri 2%), kripto (2%), SWIFT 15 deri 25 $+. [23] Pagesa me bankë lokale për Kosovë **[e paverifikuar]**. |
| **Valuta** | USD, prandaj ka konvertim në EUR me humbje kursi. | USD, njësoj. | USD/kripto. Tarifa e konvertimit 0,40% për EUR. [23] |

### Rreziqet për Krijo-n

- **Marzhi bie shumë.** Te Fiverr, nga 100 $ mbeten 80 $. Pas tërheqjes dhe konvertimit nga USD në EUR, humbja realisht kalon 23%. [22]
- **Gara me çmimin më të ulët.** Klientët krahasojnë me freelancerë nga e gjithë bota, dhe çmimet tona BE (690 € e lart) vështirë fitojnë atje pa vlerësime.
- **Rregulli i komunikimit jashtë platformës.** Upwork nuk lejon marrjen e klientit jashtë platformës për një periudhë të caktuar pa tarifë "conversion". **[e paverifikuar: kontrolloni kushtet aktuale]** Shumë klientë presin edhe video-thirrje, ndërsa ne punojmë vetëm me chat.
- **Llogaria mund të pezullohet ose paratë të mbahen** për verifikim. Contra e përmend këtë haptazi. [23]
- **Vlerësimet nuk transferohen.** Reputacioni mbetet brenda platformës.

**Rekomandim:** platformat janë kanal dytësor. Nëse provoni njërën, Contra (portofol, pa komision) ose Upwork (kontrata të gjata) i përshtaten më mirë studios se Fiverr. Gjithmonë tërhiqni paratë në bankën në Kosovë dhe mbani faturat. Kanali kryesor mbetet faqja + chat + kontratë me transfer bankar.

---

## Burimet (të gjitha të hapura më 25.11.2026, përveç nëse shënohet ndryshe)

1. BQK, "CBK submits Kosovo's application for inclusion in SEPA", 06.11.2026: https://bqk-kos.org/news/bqk-dorezoi-aplikimin-e-kosoves-per-perfshirje-ne-sepa-hap-i-rendesishem-drejt-integrimit-ne-sistemin-evropian-te-pagesave/?lang=en
2. Radio Evropa e Lirë, "Çfarë është SEPA, ku Kosova ka aplikuar për anëtarësim?", 07.11.2026: https://www.evropaelire.org/a/kosova-perfitime-aplikim-sepa/33892846.html
3. BQK, lansimi i TIPS-K (vetëm titulli dhe përmbledhja): https://bqk-kos.org/news/bqk-lansoi-zyrtarisht-sistemin-e-pagesave-te-shpejta-te-kosoves-tips-k-ofrimi-gradual-i-sherbimit-per-qytetaret-dhe-bizneset-nis-me-23-nentor-2026/
4. "Pagesat e menjëhershme në Kosovë nisin më 23 nëntor 2026" (vetëm përmbledhja): https://arbk.org/lajme/pagesat-e-menjehershme-ne-kosove-nisin-me-23-nentor-2026/
5. AM Legal Services, "How to Get Paid With a Kosovo Company (Stripe, Wise, SEPA)", përditësuar 02.08.2026 (para aplikimit të 6 nëntorit): https://ruleandlaw.com/news-blogs/get-paid-kosovo-company/
6. Raiffeisen Bank Kosovë, çmimorja digjitale për biznese: https://digitaltariff.raiffeisen-kosovo.com/Home/Business
7. ProCredit Bank Kosovë, "Price list for Business Clients" (PDF pa datë): https://www.procreditbank-kos.com/Uploads/Data/Files/31/ENG1.01_PAcCtBEtWK.pdf
8. TEB Kosovë, çmimorja 29.12.2025: https://teb-kos.com/wp-content/uploads/2026/01/Cmimorja-29.12.2025.pdf
9. NLB Banka Kosovë, Business Price List, në fuqi nga 04.05.2026: https://www.nlb-kos.com/en/business/business-pricelist
10. BKT Kosova, çmimorja për biznese, 04.10.2021: https://bkt-ks.com/content/2022/03/ALB-Cmimorja-Biznese.pdf
11. Stripe, Global availability: https://stripe.com/global
12. Hostinkos, "PayPal në Kosovë 2026", përditësuar 29.10.2026: https://hostinkos.com/blog/paypal-ne-kosove-2026-a-funksionon-per-dyqanin-online-dhe-si-ta/
13. Raiffeisen Kosovë, E-Commerce: https://www.raiffeisen-kosovo.com/sq/biznese/pranimi-i-pagesave/raiffeisen-e-commerce.html
14. Paysera Kosovë, tarifat për pagesa me kartelë: https://www.paysera-ks.com/v2/en-XK/fees/payment-gateway-with-payment-cards-fees
15. Paysera, metodat e pagesës për Kosovë: https://www.paysera.com/v2/en/checkout/kosovo
16. Damongo, "Upwork Fees 2026", 23.10.2026 (citon Form 10-K të Upwork-ut, shkurt 2026): https://damongo.com/upwork-fees-2026-how-much-upwork-takes-freelancers
17. UpHunt, "Upwork vs Fiverr vs Freelancer.com in 2026", 23.11.2026: https://uphunt.io/blog/upwork-vs-fiverr-vs-freelancer-2026
18. Fiverr Help, "Withdrawing your earnings & managing payout methods": https://help.fiverr.com/hc/en-us/articles/360010530058
19. UpHunt, "Upwork Withdrawal Fees 2026": https://uphunt.io/blog/upwork-withdrawal-fees-2026-payoneer-bank-wallet dhe Upwork Help, Direct to Local Bank: https://support.upwork.com/hc/en-us/articles/211063888
20. Contra Client Help, "Introduction to Contra": https://client-help.contra.com/en/articles/9714074-introduction-to-contra
21. Fastlancer, "Contra Freelance Review 2026", 27.10.2026: https://www.fastlancer.org/en/fastlancer-blog/contra-review
22. TransferFees.io, Fiverr Fee Calculator 2026: https://transferfees.io/fiverr-fee-calculator
23. Contra Help, "Payouts", dhe Contra blog "Introducing Contra Payments": https://help.contra.com/en/articles/10008642-payouts, https://contra.com/blog/payments
