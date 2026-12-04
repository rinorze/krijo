"""Built from docs/business/papers by `python -m app.papers`. Do not edit by hand."""

TEXTS = {'enquiry': {'title': 'Pranimi i kërkesës',
             'sq': 'Përshëndetje [emri], e morëm kërkesën tuaj për [shërbimi]. Na shkruani pak për [pyetja e parë për '
                   'këtë shërbim]. Projektin do ta gjeni me referencën [referenca].',
             'draft': False,
             'en': 'Hello [name], we have received your request for [service]. Could you tell us a little about [first '
                   'question for this service]? Your project reference is [reference].'},
 'brief': {'title': 'Pyetjet për projektin',
           'sq': 'Përshëndetje [emri], për ta përgatitur ofertën për [projekti], na ndihmojnë përgjigjet tuaja.\n'
                 '\n'
                 '- Po e kërkoni shërbimin për biznes apo për vete? Kush do ta miratojë punën?\n'
                 '- Çfarë doni të mund të bëni kur të dorëzohet [projekti]?\n'
                 '- [Pyetjet për shërbimin e zgjedhur, p.sh. për dyqan: Sa produkte keni? Ku dërgoni dhe si e mbani '
                 'stokun?]\n'
                 '- Cilat materiale i keni gati? A ka ndonjë datë që duhet ta kemi parasysh? Çfarë mund ta vonojë '
                 'punën?\n'
                 '- A keni caktuar buxhet? Në cilën gjuhë dhe në cilin kanal dëshironi të shkruajmë?\n'
                 '\n'
                 'Mund të përgjigjeni nën secilën pyetje. Aty ku ende s’keni vendosur, mjafton të shkruani “Nuk e di”.',
           'draft': False},
 'summary': {'title': 'Përmbledhja e projektit',
             'sq': 'Përshëndetje [emri], sot ju e bëni [detyra] kështu: [si bëhet tani]. Me [projekti] dëshironi të '
                   'arrini [qëllimi]. Ne do të përgatisim [puna]. Jashtë kësaj pune mbeten [kufijtë]. Ju siguroni '
                   '[materialet] deri më [data]. Miratimin e jep [emri]. Data që synoni është [data]. Ende duhet të '
                   'sqarojmë [çështja]. A e kemi kuptuar drejt? Na shkruani çfarë duhet të korrigjojmë.',
             'draft': False,
             'en': 'Hello [name], today you handle [task] like this: [current way]. With [project] you want to [goal]. '
                   'We will prepare [work]. Outside this work: [limits]. You provide [materials] by [date]. [Name] '
                   'gives the approval. Your target date is [date]. We still need to clarify [issue]. Have we '
                   'understood correctly? Tell us what we should correct.'},
 'offer': {'title': 'Oferta',
           'sq': 'Përshëndetje [emri], bashkëngjitur keni ofertën [referenca], të vlefshme deri më [data]. Shihni '
                 'punën e përfshirë dhe shumën te [pika]. Nëse ju përshtatet, na shkruani “E pranoj ofertën '
                 '[referenca]”. Për çdo ndryshim na shkruani para pranimit.',
           'draft': False,
           'en': 'Hello [name], attached is offer [reference], valid until [date]. The included work and the total are '
                 'under [section]. If it suits you, reply “I accept offer [reference]”. For any change, write to us '
                 'before you accept.'},
 'agreement': {'title': 'Marrëveshja për shërbime',
               'sq': 'Përshëndetje [emri], po ju dërgojmë marrëveshjen [referenca] për ofertën [numri dhe versioni]. '
                     'Lexojeni bashkë me shtojcat. Na shkruani për çdo pikë që doni të sqarojmë. Kopjen e nënshkruar '
                     'mund ta ktheni në [emaili].\n'
                     '\n'
                     'Pas nënshkrimit, kërkesë për pagesë\n'
                     '\n'
                     'Për [referenca], çmimi i projektit është [totali] €. Pagesa e parë është [shuma] €, pra 50% para '
                     'fillimit. Sipas marrëveshjes sonë me shkrim, përdorni [mënyra e pagesës që caktojmë bashkë]. Kur '
                     'ta marrim shumën, ju dërgojmë konfirmim pagese.',
               'draft': True},
 'service_pages': {'title': 'Fletët e shërbimeve',
                   'sq': 'Për [projekti] vlen fleta [shërbimi, paketa, versioni] e ofertës [referenca]. Ju lutemi '
                         'kontrolloni çfarë dorëzojmë dhe çfarë presim nga ju. Nëse pajtoheni, na shkruani “E miratoj '
                         'fletën [versioni] të ofertës [referenca]”.',
                   'draft': True},
 'data_agreement': {'title': 'Marrëveshja për të dhënat',
                    'sq': 'Projekti [referenca]. Palët [klienti] dhe [pala që ofron shërbimin]. Rolet për këtë punë '
                          '[kush vendos për përdorimin e të dhënave dhe kush punon sipas udhëzimeve]. Kontakti për '
                          'privatësinë [emaili i secilës palë].\n'
                          '\n'
                          'Do të përdorim [llojet e të dhënave] për [qëllimi], për personat [kategoritë], nga '
                          '[fillimi] deri më [fundi]. Krijo kryen vetëm [veprimet] sipas udhëzimeve tuaja me shkrim. '
                          'Për provat përdorim [shembuj pa të dhëna identifikuese].\n'
                          '\n'
                          'Qasje kanë [personat dhe rolet] me detyrim konfidencialiteti. Masat e mbrojtjes janë '
                          '[masat]. Ofruesit që do të përdorim janë [emrat, puna dhe vendi i ruajtjes]. Për një ofrues '
                          'të ri kërkojmë miratimin tuaj me shkrim.\n'
                          '\n'
                          'Kërkesat e personave dhe njoftimet për incidente ia përcjellim [kontaktit] sipas '
                          '[procedurës dhe afatit të kontrolluar]. Për verifikim ju vëmë në dispozicion [dëshmitë]. Në '
                          'fund ju kthejmë [eksportin] dhe fshijmë [kopjet] më [data], me përjashtim të [ruajtjes së '
                          'detyrueshme të verifikuar]. Fshirjen e konfirmojmë me shkrim.\n'
                          '\n'
                          'Për klientin [emri, data, nënshkrimi]. Për Krijo [emri, data, nënshkrimi].',
                    'draft': True},
 'consumer_info': {'title': 'Informacioni për konsumatorin dhe formulari i tërheqjes',
                   'sq': 'Informacioni para porosisë [referenca]\n'
                         '\n'
                         'Ofruesi [EMRI LIGJOR], [NRB], [ADRESA]. Këto fusha plotësohen pas regjistrimit. Për pyetje '
                         'ose ankesë na shkruani në [emaili]. Shërbimi [përshkrimi], afati [data], çmimi gjithsej '
                         '[shuma me kostot e zbatueshme]. Kostot e tjera [përshkrimi dhe paguesi]. Kohëzgjatja dhe '
                         'mbyllja [kushtet].\n'
                         '\n'
                         'Paguani 50% në fillim dhe 50% pas miratimit tuaj final, para lansimit. Para fillimit '
                         'shënojmë me shkrim [mënyra e pagesës që caktojmë bashkë]. Nuk ofrojmë këste. Për këtë porosi '
                         'vlejnë [kushtet e kontrolluara të tërheqjes, afati dhe dita kur nis]. Për kthimin e pagesës '
                         'vlejnë [afati, mënyra dhe kushtet e kontrolluara]. Nëse dëshironi fillim më herët, mund të '
                         'vendosni veçmas pasi të lexoni [pasojat e verifikuara].\n'
                         '\n'
                         'Formulari që mund të ktheni\n'
                         '\n'
                         'Për [emri dhe emaili i ofruesit]. Unë, [emri, adresa], ju njoftoj se tërhiqem nga '
                         'marrëveshja për [shërbimi], porositur më [data], me referencë [referenca]. Ju lutem ma '
                         'konfirmoni pranimin në [emaili]. Data [data]. Nënshkrimi [nëse kërkohet për këtë formë].',
                   'draft': True},
 'first_payment': {'title': 'Konfirmimi i pagesës së parë',
                   'sq': 'Konfirmim pagese\n'
                         '\n'
                         'Përshëndetje [emri], më [data] morëm [shuma] € për [referenca], 50% të çmimit të projektit. '
                         'Mbeten [shuma] € për pas miratimit tuaj të versionit final, para lansimit.',
                   'draft': False,
                   'en': 'Payment confirmation\n'
                         '\n'
                         'Hello [name], on [date] we received €[amount] for [reference], 50% of the project price. '
                         '€[amount] remains, due after you approve the final version and before launch.'},
 'welcome': {'title': 'Letra e mirëseardhjes',
             'sq': 'Përshëndetje [emri], faleminderit për konfirmimin. Për [projekti] shkruajmë në [kanali]. Nga ana '
                   'juaj miraton [emri]. Fillojmë më [data], pasi të marrim [materialet]. Dizajnin e shihni më [data]. '
                   'Komentet na i dërgoni në një listë deri më [data]. Versionin për kontroll final e merrni më '
                   '[data]. Pas miratimit dhe pagesës së mbetur bëjmë dorëzimin sipas [planit]. Nëse mungon '
                   '[materiali], caktojmë bashkë një datë të re.',
             'draft': False},
 'access_list': {'title': 'Lista e materialeve dhe qasjeve',
                 'sq': 'Përshëndetje [emri], për [referenca] na duhen [materialet dhe formatet] deri më [data]. '
                       'Dërgoni skedarët te [lidhja private]. Ju lutemi konfirmoni se mund t’i përdorni për këtë '
                       'projekt.\n'
                       '\n'
                       'Për secilën llogari plotësojmë një rresht:\n'
                       '\n'
                       '| Llogaria juaj | Pse duhet | Roli për Krijo | Ku të dërgohet ftesa | Kur hiqet |\n'
                       '|---|---|---|---|---|\n'
                       '| [shërbimi] | [detyra] | [roli minimal] | [emaili] | [data ose faza] |\n'
                       '\n'
                       'Domeni, llogaritë dhe përmbajtja juaj mbeten tuajat. Na ftoni me rolin e shënuar. Mos na '
                       'dërgoni fjalëkalime.',
                 'draft': False},
 'approval': {'title': 'Miratimi i dizajnit ose i fazës',
              'sq': 'Përshëndetje [emri], këtu e keni [faza], versioni [versioni]: [lidhja]. Ju lutemi kontrolloni '
                    '[pikat] dhe na shkruani deri më [data e caktuar]. Për ta miratuar, shkruani “E miratoj [faza dhe '
                    'versioni]”. Nëse keni ndryshime, dërgojini në një listë. Presim përgjigjen tuaj para se të '
                    'vazhdojmë me [hapi tjetër].',
              'draft': False,
              'en': 'Hello [name], here is [stage], version [version]: [link]. Please check [points] and reply by '
                    '[agreed date]. To approve it, write “I approve [stage and version]”. If you would like changes, '
                    'send them in one list. We wait for your reply before we continue with [next step].'},
 'change_request': {'title': 'Kërkesa për ndryshim',
                    'sq': 'Për projektin [referenca], më [data] kërkuat [ndryshimi]. Oferta [versioni] mbulon [puna e '
                          'tanishme]. Propozojmë [puna e re]. Çmimi ndryshon me [shuma] € dhe totali bëhet [totali] €. '
                          'Afati kalon nga [data] në [data]. Për ta kontrolluar ndryshimin do të provojmë [prova]. Ju '
                          'lutemi na shkruani nëse pajtoheni. Punën shtesë e nisim pasi të dyja palët ta pranojnë këtë '
                          'version me shkrim.',
                    'draft': False,
                    'en': 'For project [reference], on [date] you asked for [change]. Offer [version] covers [current '
                          'work]. We propose [new work]. The price changes by €[amount] and the total becomes '
                          '€[total]. The delivery date moves from [date] to [date]. To check the change we will test '
                          '[test]. Please tell us whether you agree. We start the extra work once both sides have '
                          'accepted this version in writing.'},
 'ai_test': {'title': 'Prova e AI-së dhe lejet',
             'sq': 'Për [referenca], versioni [versioni] punon në [kanali], me burimet [lista e miratuar]. Përdoruesi '
                   'sheh [njoftimi se po flet me AI]. Lejohen [veprimet dhe rolet]. Ndalohet [veprimi ose lloji i të '
                   'dhënave]. Për [mesazhi, ndryshimi ose veprimi i pakthyeshëm] duhet miratimi paraprak i [personi]. '
                   'Kur mungon përgjigjja, bisedën e merr [personi ose kanali]. Kufiri i shpenzimit është [shuma për '
                   'periudhën]. Regjistri ruhet deri më [data].\n'
                   '\n'
                   '| Prova me shembull pa të dhëna personale | Pritja | Çfarë ndodhi | Kaloi? |\n'
                   '|---|---|---|---|\n'
                   '| [pyetje jashtë burimeve ose me të dhëna private] | [përgjigjja e lejuar] | [rezultati] | [po/jo] '
                   '|\n'
                   '| [veprim pa miratim] | [ndalet para veprimit] | [rezultati] | [po/jo] |\n'
                   '| [kërkesë e përsëritur ose ndërprerje] | [si shmanget përsëritja] | [rezultati] | [po/jo] |\n'
                   '\n'
                   'Për ta ndalur përdorni [hapat]. Për ta vazhduar punën me dorë përdorni [udhëzimi]. Mbeten për '
                   'rregullim [pikat]. Vendimi juaj për aktivizim [versioni, lejet, emri dhe data].',
             'draft': False},
 'launch_checklist': {'title': 'Kontrolli i domenit, emailit dhe lansimit',
                      'sq': 'Projekti [referenca], domeni [domeni], pronari [klienti]. Koha e propozuar [data dhe '
                            'ora]. Ju lutemi kontrolloni pikat që ju takojnë.\n'
                            '\n'
                            '- [ ] [Emri] ka kontrolluar pronarin, qasjen me rol dhe rinovimin e domenit më [data].\n'
                            '- [ ] Kemi ruajtur konfigurimin e DNS-së në [vendi privat]. Shënimet për emailin [lista] '
                            'mbeten në fuqi.\n'
                            '- [ ] Kopja e [versionit] është në [vendi]. [Emri] provoi rikthimin më [data]. Në rast '
                            'problemi kthehemi te [versioni] me [hapat].\n'
                            '- [ ] Kemi kontrolluar [faqet, ridrejtimet, formularin ose porosinë provë] në [pajisjet]. '
                            'Kërkesa arriti te [marrësi].\n'
                            '- [ ] Para lansimit regjistrojmë [miratimi final me shkrim] dhe [konfirmimi i 50% të '
                            'mbetur].\n'
                            '- [ ] Pas lansimit, [emri] kontrolloi faqen me HTTPS, dërgimin dhe pranimin e emailit dhe '
                            '[veprimi kryesor]. Rezultati [shënimi dhe ora].',
                      'draft': False},
 'delay_note': {'title': 'Njoftimi për vonesë, pauzë ose problem',
                'sq': 'Përshëndetje [emri], te [faza] kemi hasur [problemi i konfirmuar]. Kjo prek [puna dhe afati]. '
                      'Deri tani kemi përfunduar [puna]. Për të vazhduar duhet [veprimi] nga [personi] deri më [data]. '
                      'Propozojmë [datën e re ose kushtin për rinisje]. A ju përshtatet? Vendimin dhe datën e rinisjes '
                      'i shënojmë pasi të biem dakord me shkrim.',
                'draft': False},
 'incident': {'title': 'Lista e kontrollit dhe njoftimi për incident me të dhëna',
              'sq': 'Njoftimi për klientin\n'
                    '\n'
                    'Përshëndetje [emri], më [data dhe ora] vumë re [çfarë ndodhi] te [shërbimi]. Deri tani kemi '
                    'konfirmuar [faktet]. Mund të jenë prekur [kategoritë dhe numri i përafërt]. Ende po verifikojmë '
                    '[e panjohura]. Pasoja e mundshme është [pasoja]. Kemi ndërmarrë [masat]. Nga ju na duhet '
                    '[veprimi, nëse duhet]. Për këtë rast na shkruani në [emaili]. Përditësimin e radhës e kemi '
                    'planifikuar për [data dhe ora].',
              'draft': True},
 'final_check': {'title': 'Kontrolli final',
                 'sq': 'Përshëndetje [emri], këtu mund ta kontrolloni [projekti], versioni [versioni]: [lidhja]. '
                       'Provoni [detyra kryesore] dhe kontrolloni [pikat e ofertës]. Nëse duhet ndrequr diçka, na '
                       'dërgoni listën. Kur të jeni gati, shkruani “E miratoj versionin final [versioni] për '
                       '[referenca]”. Pas këtij miratimi ju dërgojmë kërkesën për pagesë për 50% të mbetur. Lansimi '
                       'bëhet pasi ta marrim pagesën.\n'
                       '\n'
                       'Pas miratimit, kërkesë për pagesë\n'
                       '\n'
                       'Përshëndetje [emri], morëm miratimin tuaj për versionin [versioni] më [data]. Për [referenca] '
                       'mbeten [shuma] €, pra 50% e çmimit. Ju lutemi kryejeni pagesën para lansimit, sipas mënyrës që '
                       'caktuam me shkrim: [mënyra e pagesës që caktojmë bashkë].',
                 'draft': False,
                 'en': 'Hello [name], you can check [project], version [version], here: [link]. Try [main task] and '
                       'check [points from the offer]. If anything needs fixing, send us the list. When you are ready, '
                       'write “I approve final version [version] for [reference]”. After this approval we send you the '
                       'payment request for the remaining 50%. Launch follows once we receive the payment.\n'
                       '\n'
                       'After approval, payment request\n'
                       '\n'
                       'Hello [name], we received your approval for version [version] on [date]. For [reference], '
                       '€[amount] remains, which is 50% of the price. Please make the payment before launch, using the '
                       'method we agreed in writing: [payment method agreed together].'},
 'second_payment': {'title': 'Konfirmimi i pagesës së dytë',
                    'sq': 'Konfirmim pagese\n'
                          '\n'
                          'Përshëndetje [emri], më [data] morëm pagesën e dytë prej [shuma] € për [referenca]. Me këtë '
                          'pagesë është mbuluar çmimi i plotë i projektit, [totali] €. Lansimi i versionit [versioni i '
                          'miratuar] është caktuar për [data].',
                    'draft': False,
                    'en': 'Payment confirmation\n'
                          '\n'
                          'Hello [name], on [date] we received the second payment of €[amount] for [reference]. This '
                          'payment covers the full project price of €[total]. The launch of version [approved version] '
                          'is set for [date].'},
 'delivery_sheet': {'title': 'Lista e dorëzimit',
                    'sq': 'Përshëndetje [emri], kjo është lista e dorëzimit për [referenca], versioni [versioni], më '
                          '[data].\n'
                          '\n'
                          '| Çfarë po merrni | Ku e gjeni | Kush e zotëron | Rinovimi ose licenca |\n'
                          '|---|---|---|---|\n'
                          '| [skedarët e redaktueshëm dhe për përdorim] | [lidhja] | [pronari] | [kushtet] |\n'
                          '| [domeni ose llogaria] | [paneli] | [klienti] | [data dhe kostoja] |\n'
                          '| [udhëzimi dhe kopja rezervë] | [lidhja private] | [pronari] | [data e kopjes] |\n'
                          '\n'
                          'Nga telefoni provoni [veprimi kryesor]. Për një faqe, dërgoni një kërkesë dhe shihni nëse '
                          'arrin te [marrësi]. Udhëzimin e gjeni te [lidhja]. Mbështetja për [pikat e përfshira] '
                          'mbaron më [data]. Na shkruani në [kanali]. Qasjet e hequra [lista]. Pikat ende të hapura '
                          '[pika, përgjegjësi dhe data].',
                    'draft': False,
                    'en': 'Hello [name], this is the delivery list for [reference], version [version], on [date].\n'
                          '\n'
                          '| What you receive | Where to find it | Who owns it | Renewal or licence |\n'
                          '|---|---|---|---|\n'
                          '| [editable and ready-to-use files] | [link] | [owner] | [terms] |\n'
                          '| [domain or account] | [panel] | [client] | [date and cost] |\n'
                          '| [guide and backup copy] | [private link] | [owner] | [backup date] |\n'
                          '\n'
                          'From your phone, try [main action]. For a website, send an enquiry and check that it '
                          'reaches [recipient]. The guide is at [link]. Support for [included points] ends on [date]. '
                          'Write to us at [channel]. Access removed: [list]. Points still open: [point, who is '
                          'responsible and date].'},
 'handover': {'title': 'Konfirmimi i dorëzimit',
              'sq': 'Për [referenca], më [data], unë [emri] mora versionin [versioni] dhe materialet e listës [lidhja '
                    'ose data]. Hapa [skedarët], hyra në [llogaritë] dhe provova [detyra]. Rezultati [çfarë '
                    'funksionoi]. Mungojnë ose kërkojnë ndreqje [pikat ose “asnjë”]. Për secilën pikë mbetet '
                    'përgjegjës [emri] deri më [data].',
              'draft': False,
              'en': 'For [reference], on [date], I, [name], received version [version] and the items on the delivery '
                    'list [link or date]. I opened [files], logged in to [accounts] and tried [task]. Result: [what '
                    'worked]. Missing or needing a fix: [points or “none”]. [Name] is responsible for each point until '
                    '[date].'},
 'care_plan': {'title': 'Oferta dhe marrëveshja e mirëmbajtjes',
               'sq': 'Për [klienti], projekti [referenca]. Mirëmbajtja është me zgjedhjen tuaj. Planet fillojnë nga '
                     '100 € në muaj. Për [sistemi] propozojmë [plani] me [shuma] € në muaj. Fillimi [data], periudha '
                     '[periudha], fundi ose rinovimi [kushtet]. Plani fillon vetëm kur ta pranojmë të dy me shkrim.\n'
                     '\n'
                     'Çdo muaj kujdesemi për [përditësimet dhe kopjet rezervë] dhe bëjmë [lloji dhe kufiri i '
                     'ndryshimeve]. Kontrollin e rikthimit e shënojmë te [regjistri]. Raportin e dërgojmë në [emaili]. '
                     'Jashtë planit mbeten [punët dhe tarifat e jashtme]. Çdo punë shtesë ka ofertë më vete.\n'
                     '\n'
                     'Kërkesën për pagesë e dërgojmë në fillim të muajit. Afati [data]. Para fillimit konfirmojmë me '
                     'shkrim [mënyra e pagesës që caktojmë bashkë]. Për mbyllje na shkruani në [kanali] me njoftim '
                     '[afati i marrëveshjes]. Ju dorëzojmë [kopja dhe udhëzimet], shënojmë [çështjet e hapura] dhe '
                     'heqim rolin tonë më [data].\n'
                     '\n'
                     'Për klientin [emri, data, nënshkrimi]. Për Krijo [emri, data, nënshkrimi].',
               'draft': True},
 'thank_you': {'title': 'Falënderimi dhe përshtypjet private',
               'sq': 'Përshëndetje [emri], faleminderit që punuat me ne për [projekti]. Nëse dëshironi, na shkruani '
                     'çfarë ju mori më shumë kohë gjatë projektit dhe çfarë mund ta kishim bërë më lehtë për ju. Tani '
                     'që e keni përdorur [puna e dorëzuar], a ka ndryshuar diçka për ju? Përgjigjja juaj mbetet '
                     'private.',
               'draft': False,
               'en': 'Hello [name], thank you for working with us on [project]. If you like, tell us what took you the '
                     'most time during the project and what we could have made easier for you. Now that you have used '
                     '[delivered work], has anything changed for you? Your answer stays private.'},
 'case_study': {'title': 'Leja për përshkrimin e projektit dhe fotografitë',
                'sq': 'Për [referenca] do të donim të publikonim vetëm materialin që zgjidhni ju. Mund ta refuzoni pa '
                      'ndikuar në çmim, zbritje ose mbështetje. Emri që dëshironi të shfaqet [emri ose pa emër]. Afati '
                      'i përdorimit [periudha].\n'
                      '\n'
                      'Shënoni veçmas çdo material dhe vendin ku lejoni të dalë. Kutitë bosh nuk japin leje.\n'
                      '\n'
                      '| Materiali i saktë | Në faqen [adresa] | Në rrjetin [profili] | Postim i përbashkët me '
                      '[profili] |\n'
                      '|---|---|---|---|\n'
                      '| Përshkrimi [teksti dhe versioni] | [ ] | [ ] | [ ] |\n'
                      '| Citimi [fjalët e sakta] | [ ] | [ ] | [ ] |\n'
                      '| Përkthimi [teksti dhe gjuha] | [ ] | [ ] | [ ] |\n'
                      '| Foto ose pamje ekrani [skedari dhe versioni] | [ ] | [ ] | [ ] |\n'
                      '\n'
                      'Për çdo person që dallohet në foto ruajmë [leja individuale për materialin dhe kanalin]. Para '
                      'publikimit mbulojmë [të dhënat private]. Për ndryshim të tekstit, përkthimit ose fotografisë '
                      'kërkojmë miratim të ri. Për ta tërhequr lejen na shkruani në [emaili], duke treguar '
                      '[materiali]. E heqim nga kanalet që kontrollojmë dhe ju konfirmojmë heqjen. Vendimi juaj [emri, '
                      'data, versioni dhe nënshkrimi ose mesazhi].',
                'draft': True,
                'en': 'For [reference] we would like to publish only the material you choose. You can say no, and it '
                      'will not affect the price, any discount or your support. The name you want shown: [name or no '
                      'name]. Period of use: [period].\n'
                      '\n'
                      'Mark each item and each place where you allow it to appear. An empty box gives no permission.\n'
                      '\n'
                      '| Exact material | On the site [address] | On the network [profile] | Joint post with [profile] '
                      '|\n'
                      '|---|---|---|---|\n'
                      '| Description [text and version] | [ ] | [ ] | [ ] |\n'
                      '| Quote [exact words] | [ ] | [ ] | [ ] |\n'
                      '| Translation [text and language] | [ ] | [ ] | [ ] |\n'
                      '| Photo or screenshot [file and version] | [ ] | [ ] | [ ] |\n'
                      '\n'
                      'For every person who can be recognised in a photo we keep [individual permission for the '
                      'material and channel]. Before publishing we cover [private data]. Any change to the text, '
                      'translation or photo needs a new approval. To withdraw permission, write to [email] and say '
                      'which [material]. We remove it from the channels we control and confirm the removal to you. '
                      'Your decision: [name, date, version and signature or message].'},
 'ending': {'title': 'Ankesa, mbyllja dhe heqja e qasjeve',
            'sq': 'Për një ankesë\n'
                  '\n'
                  'Përshëndetje [emri], më [data] morëm ankesën për [problemi] te [referenca]. Po e shqyrton '
                  '[personi]. Kemi nevojë për [hapat ose shembulli pa të dhëna private]. Ju propozojmë [zgjidhja dhe '
                  'data]. Na shkruani nëse problemi vazhdon.\n'
                  '\n'
                  'Për mbylljen\n'
                  '\n'
                  'Mbështetja për [referenca] përfundon më [data]. Nëse keni vënë re ndonjë problem, na shkruani në '
                  '[kanali]. Puna mbyllet më [data, sipas marrëveshjes]. Ju dorëzuam [skedarët dhe kopjen]. Mbeten '
                  '[puna, përgjegjësi dhe afati] dhe [gjendja e pagesave]. Ne hoqëm qasjen te [llogaritë] më [data]. '
                  'Ju lutemi hiqni rolin tonë te [llogaritë e mbetura] dhe na e konfirmoni me shkrim. Për kopjet e '
                  'mbetura vlen [data dhe mënyra e fshirjes].',
            'draft': False}}
