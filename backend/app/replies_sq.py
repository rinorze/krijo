"""Built from docs/business/emails-sq.md by `python -m app.replies`. Do not edit by hand."""

LIBRARY = {'groups': [{'key': 'A',
             'title': 'Prezantime përmes njerëzve që njeh Rinori',
             'items': [{'id': 'A1',
                        'title': 'Pronar që e njihni',
                        'when': 'Kur keni një përvojë të përbashkët që pronari do ta njohë.',
                        'subject': 'Një prezantim për Krijo Studio',
                        'after': 'Nëse kërkon faqe për biznesin e vet, vazhdoni me B. Nëse ofron prezantim, prisni '
                                 'pëlqimin e kolegut.',
                        'text': 'Përshëndetje [emri], jam Rinori. Kur folëm për [tema që diskutuam], më treguat si e '
                                'drejtoni [biznesi]. Kam hapur një studio të vogël në Vushtrri, Krijo Studio, ku bëjmë '
                                'faqe për biznese. Nëse ju vjen ndër mend ndonjë koleg që po kërkon faqe, a mund ta '
                                'pyesni nëse dëshiron të na prezantoni me mesazh?'},
                       {'id': 'A2',
                        'title': 'Kujtesë për pronarin',
                        'when': 'Në datën që la pronari për prezantimin.',
                        'subject': 'Për kolegun që përmendët',
                        'after': 'Nëse ju prezanton, përgjigjuni për temën e prezantimit. Në heshtje, mbylleni.',
                        'text': 'Përshëndetje [emri], më thatë t’ju kujtoja për [tema]. Nëse kolegu juaj dëshiron të '
                                'flasim me shkrim, mund t’i jepni adresën krijo.studio. Faleminderit, Rinori.'},
                       {'id': 'A3',
                        'title': 'I njohur që njeh pronarë',
                        'when': 'Kur një i njohur ka lidhje të natyrshme me bizneset e zonës.',
                        'subject': 'A ju vjen ndër mend ndonjë biznes?',
                        'after': 'Nëse jep vetëm emrin e biznesit, lërini adresën e studios që t’ia përcjellë vetë.',
                        'text': 'Përshëndetje [emri], jam Rinori nga [ku njihemi]. Te Krijo Studio në Vushtrri bëjmë '
                                'faqe për biznese. A njihni ndonjë pronar që ju ka thënë se i duhet një faqe? Nëse po, '
                                'do ta vlerësoja po ta pyesnit nëse dëshiron një prezantim me mesazh.'},
                       {'id': 'A4',
                        'title': 'Kujtesë për të njohurin',
                        'when': 'Kur i njohuri ju ka kërkuar t’ia kujtoni.',
                        'subject': 'Adresa e studios për prezantimin',
                        'after': 'Kur pronari shkruan, kaloni te B. Pa përgjigje, përfundon këtu.',
                        'text': 'Përshëndetje [emri], për prezantimin që përmendëm, pronari mund të më shkruajë përmes '
                                'formularit në krijo.studio kur t’i përshtatet. Faleminderit që e morët parasysh. '
                                'Rinori.'},
                       {'id': 'A5',
                        'title': 'Familjar në diasporë',
                        'when': 'Kur një familjar njeh biznese në vendin ku jeton.',
                        'subject': 'Një pyetje nga Rinori',
                        'after': 'Prisni që pronari ta mirëpresë prezantimin. Për çmim, përdorni B2.',
                        'text': 'Përshëndetje [emri], jam Rinori. Këtu në Vushtrri po bëj faqe për biznese me emrin '
                                'Krijo Studio. A keni ndonjë të njohur në [qyteti] që po kërkon dikë për faqen e vet? '
                                'Nëse dëshiron, mund të na prezantoni me një mesazh të përbashkët.'},
                       {'id': 'A6',
                        'title': 'Kujtesë për familjarin',
                        'when': 'Në ditën që kërkoi familjari.',
                        'subject': 'Për prezantimin në [qyteti]',
                        'after': 'Nëse s’ka dikë në mendje ose nuk përgjigjet, mbylleni këtu.',
                        'text': 'Përshëndetje [emri], po ju shkruaj sot siç më kërkuat. Nëse del biseda për faqen, '
                                'mund t’ia përcillni të njohurit tuaj krijo.studio që të më shkruajë vetë. Të fala nga '
                                'Vushtrria, Rinori.'}]},
            {'key': 'B',
             'title': 'Për bizneset që shkruajnë të parat',
             'items': [{'id': 'B1',
                        'title': 'Përgjigjja e parë',
                        'when': 'Kur biznesi shkruan në formular, chat, WhatsApp, Instagram ose Facebook. Në DM '
                                'përgjigjuni aty. Pas formularit përdorni kanalin që zgjodhi personi.',
                        'subject': 'Kërkesa juaj për [tema]',
                        'after': 'Përdorni përgjigjen për të zgjedhur shembullin ose paketën. Nëse kërkon vetëm '
                                 'informacion, jepjani dhe ndaluni aty.',
                        'text': 'Përshëndetje [emri], faleminderit që na shkruat për [tema]. [Përgjigjja konkrete për '
                                'atë që pyetët.] Çfarë dëshironi të mund të bëjë një klient kur hap faqen tuaj?'},
                       {'id': 'B2',
                        'title': 'Sa kushton?',
                        'when': 'Kur pyet për çmimin.',
                        'subject': 'Çmimet e faqeve',
                        'after': 'Kur zgjedh paketën, sqaroni përmbajtjen para ofertës. Për hezitim rreth çmimit, '
                                 'përdorni B4.',
                        'text': 'Start kushton 290 € për deri në 5 faqe në një gjuhë. Biznes kushton 490 € për deri në '
                                '10 faqe në dy gjuhë. Dyqan kushton 790 € dhe përfshin deri në 50 produkte. Paguani '
                                '50% në fillim dhe 50% pas miratimit tuaj, para publikimit. Mënyrën e pagesës e '
                                'caktojmë bashkë me shkrim. Cila paketë i afrohet asaj që ju duhet?'},
                       {'id': 'B3',
                        'title': 'Ma dërgoni një shembull',
                        'when': 'Kur kërkon të shohë një faqe.',
                        'subject': 'Shembulli që kërkuat',
                        'after': 'Nëse përmend një pjesë, diskutoni vetëm atë. Nëse kërkon punë për një klient real, '
                                 'sqaroni prejardhjen e shembullit.',
                        'text': 'Te krijo.studio/punet gjeni Vita Dental, një Koncept që e kemi krijuar për një '
                                'klinikë të trilluar. Hapeni në telefon dhe shihni si do ta kërkonte një pacient një '
                                'termin. Cila pjesë do t’ju hynte në punë për biznesin tuaj?'},
                       {'id': 'B4',
                        'title': 'Është shtrenjtë',
                        'when': 'Kur buxheti është pengesa.',
                        'subject': 'Çfarë ju duhet në versionin e parë',
                        'after': 'Nëse një paketë e mbulon kërkesën, tregoni çfarë përfshin dhe çmimin. Nëse buxheti '
                                 'nuk mjafton, mbylleni me mirësjellje.',
                        'text': 'E kuptoj. Cila pjesë e faqes ju duhet patjetër që në fillim? Mund ta shohim bashkë '
                                'nëse një paketë më e vogël e mbulon.'},
                       {'id': 'B5',
                        'title': 'Do ta mendoj',
                        'when': 'Kur kërkon kohë për vendimin.',
                        'subject': 'Oferta për [projekti]',
                        'after': 'Vendosni kujtesë vetëm për datën e kërkuar. Pa datë, prisni që t’ju shkruajë vetë.',
                        'text': 'Sigurisht, [emri]. Oferta është këtu [lidhja]. Dëshironi t’ju shkruajmë në një datë '
                                'që ju përshtatet, apo preferoni të na shkruani vetë?'},
                       {'id': 'B6',
                        'title': 'Kemi faqe',
                        'when': 'Kur e përmend faqen ekzistuese gjatë kërkesës.',
                        'subject': 'Faqja që përdorni sot',
                        'after': 'Nëse dërgon lidhjen, përgjigjuni për problemin që përshkruan. Nëse faqja i mjafton, '
                                 'mbylleni.',
                        'text': 'Çfarë dëshironi të ndryshoni në faqen që keni? Nëse na dërgoni lidhjen dhe na tregoni '
                                'ku hasni vështirësi, mund të flasim këtu për atë pjesë.'},
                       {'id': 'B7',
                        'title': 'Ma bën nipi',
                        'when': 'Kur thotë se ka dikë që merret me faqen.',
                        'subject': 'Për faqen tuaj',
                        'after': 'Nëse pyet, ndihmojeni për atë pjesë. Përndryshe mbylleni pa kujtesë.',
                        'text': 'Në rregull, [emri]. Faleminderit që na treguat. Nëse gjatë punës ju del ndonjë pyetje '
                                'për [pjesa që diskutuam], mund të na shkruani këtu.'},
                       {'id': 'B8',
                        'title': 'Mund të flasim në telefon?',
                        'when': 'Kur kërkon thirrje, takim ose video.',
                        'subject': 'Pyetja juaj',
                        'after': 'Përgjigjuni pyetjes me shkrim. Nëse këmbëngul për thirrje, mbylleni me mirësjellje.',
                        'text': 'Punojmë vetëm me shkrim, që çdo marrëveshje të mbetet e shkruar dhe ta keni gjithmonë '
                                'para syve. Na shkruani pyetjen këtu dhe ju përgjigjemi në ditë pune.'},
                       {'id': 'B9',
                        'title': 'Më mjafton Instagrami',
                        'when': 'Kur thotë se profili në rrjete i mjafton.',
                        'subject': 'Instagrami dhe faqja',
                        'after': 'Nëse po, pyetni cilat janë ato pyetje. Nëse jo, mbylleni pa kujtesë.',
                        'text': 'Instagrami është i mirë që t’ju shohin. Faqja ndihmon kur dikush ju kërkon në Google '
                                'ose kërkon orarin, çmimet ose një rezervim pa pritur përgjigje. A ju ndodh që '
                                'klientët t’ju pyesin shpesh për të njëjtat gjëra?'},
                       {'id': 'B10',
                        'title': 'Po sikur chatboti të gabojë?',
                        'when': 'Kur pyet për chatbotin me AI.',
                        'subject': 'Si përgjigjet chatboti',
                        'after': 'Nëse pyet më shumë, dërgoni fletën e shërbimit për chatbotin. Mos premtoni përgjigje '
                                 'pa gabime.',
                        'text': 'Chatboti përgjigjet vetëm nga burimet që i miratoni ju dhe tregon se është AI. Kur '
                                'nuk e di përgjigjen ose kur duhet një person, ia kalon bisedën personit që caktoni '
                                'ju. Para se ta aktivizojmë, e provoni vetë dhe e miratoni me shkrim.'},
                       {'id': 'B11',
                        'title': 'E kujt është faqja?',
                        'when': 'Kur pyet për pronësinë e faqes, domenit ose kodit.',
                        'subject': 'Pronësia e faqes',
                        'after': 'Për hollësi, dërgoni pikën 12 të marrëveshjes.',
                        'text': 'Domeni, llogaritë dhe materialet që na jepni mbeten gjithmonë tuajat. Pas pagesës së '
                                'plotë, edhe dizajni final, kodi i shkruar për faqen tuaj dhe tekstet e grafikat e '
                                'krijuara për të bëhen tuajat. Në dorëzim ju japim të gjitha qasjet.'},
                       {'id': 'B12',
                        'title': 'A mund të paguaj me këste?',
                        'when': 'Kur pyet për pagesë në disa pjesë.',
                        'subject': 'Pagesa',
                        'after': 'Nëse pranon paketën më të vogël, sqaroni çfarë përfshin para ofertës. Mënyrën e '
                                 'pagesës e caktoni me shkrim.',
                        'text': 'Pagesa bëhet 50% në fillim dhe 50% pasi ta miratoni versionin final, para lansimit. '
                                'Këste të tjera nuk kemi, por mund të fillojmë me një paketë më të vogël dhe ta '
                                'zgjerojmë më vonë.'}]},
            {'key': 'C',
             'title': 'Kujtesat për një kërkesë të hapur',
             'items': [{'id': 'C1',
                        'title': 'Dita 3',
                        'when': 'Tri ditë nga mesazhi i fundit për kërkesën, nëse personi ka pranuar kujtesat. Kur ka '
                                'zgjedhur një datë tjetër, shkruani vetëm në atë datë.',
                        'subject': 'Për [pika e mbetur hapur]',
                        'after': 'Me «po», dërgoni materialin. Në heshtje, C2 vetëm nëse marrëveshja mbulon edhe '
                                 'kujtesën tjetër.',
                        'text': 'Përshëndetje [emri], për [kërkesa] na mbeti hapur [pika]. A ju duhet ende [materiali '
                                'që kërkuat]?'},
                       {'id': 'C2',
                        'title': 'Dita 10',
                        'when': 'Dhjetë ditë nga i njëjti mesazh fillestar, nëse C1 mbeti pa përgjigje dhe kujtesa '
                                'lejohet.',
                        'subject': 'Sqarim për [tema]',
                        'after': 'Për pyetje konkrete ktheni përgjigje. Një «jo» anulon menjëherë C3.',
                        'text': 'Përshëndetje [emri], te [oferta ose shembulli] e gjeni [hollësia për të cilën pyeti]. '
                                'Nëse ju duhet ndonjë sqarim para vendimit, mund të ma shkruani këtu.'},
                       {'id': 'C3',
                        'title': 'Mesazhi i fundit',
                        'when': 'Në ditën 17, vetëm nëse janë pranuar kujtesat deri në mbyllje.',
                        'subject': 'Po e mbyllim kërkesën për [projekti]',
                        'after': 'Mbyllni detyrën në Leads. Rihapeni vetëm kur personi shkruan vetë.',
                        'text': 'Përshëndetje [emri], po e mbyllim kërkesën për [projekti]. Nëse ju duhet sërish '
                                '[materiali], mund ta vazhdoni bisedën këtu. Faleminderit për kohën tuaj.'}]},
            {'key': 'D',
             'title': 'Nga pranimi te dorëzimi',
             'items': [{'id': 'D1',
                        'title': 'Hapi pas pranimit',
                        'when': 'Kur klienti thotë se dëshiron të vazhdojë.',
                        'subject': 'Hapat për [projekti]',
                        'after': 'Shënoni kanalin që zgjedh. Nëse e ka pranuar tashmë ofertën, konfirmoni mënyrën e '
                                 'pagesës me të.',
                        'text': 'Faleminderit, [emri]. Do t’ju dërgojmë disa pyetje me shkrim dhe pastaj ofertën për '
                                'miratim. Pagesa e parë është 50% pas pranimit të ofertës. Gjysma tjetër paguhet pasi '
                                'të miratoni versionin final, para publikimit. Ku ju përshtatet të punojmë me shkrim: '
                                'këtu, në WhatsApp, Viber apo email?'},
                       {'id': 'D2',
                        'title': 'Pyetjet për projektin',
                        'when': 'Para hartimit të ofertës. Hiqni pyetjet që kanë marrë përgjigje.',
                        'subject': 'Çfarë ju duhet për [projekti]',
                        'after': 'Përmblidhni çfarë u ra dakord. Sqaroni vetëm çështjet që ndikojnë te puna, çmimi ose '
                                 'afati.',
                        'text': 'Çfarë duhet të bëjë vizitori në faqen tuaj? Cilat faqe dhe gjuhë ju duhen? Na tregoni '
                                'çfarë keni gati nga tekstet, fotot dhe logoja, si dhe nëse keni domen. Në cilën datë '
                                'ju duhet faqja dhe kush do ta miratojë? Mund të përgjigjeni këtu, edhe me «ende nuk e '
                                'di».'},
                       {'id': 'D3',
                        'title': 'Oferta gati',
                        'when': 'Kur oferta me shkrim është gati dhe lidhja hapet.',
                        'subject': 'Oferta [referenca] për [projekti]',
                        'after': 'Me pranim, ruani versionin dhe caktoni me klientin mënyrën e pagesës. Për ndryshime, '
                                 'dërgoni versionin e ri për pranim.',
                        'text': 'Përshëndetje [emri], oferta juaj është këtu [lidhja]. Aty gjeni punën që përfshihet, '
                                'çmimin dhe datat. Nëse dëshironi ndonjë ndryshim, na shkruani cilën pikë. Nëse jeni '
                                'dakord, na konfirmoni këtu që e pranoni ofertën [referenca].'},
                       {'id': 'D4',
                        'title': 'U pranua pagesa e parë',
                        'when': 'Vetëm pasi të verifikohet se është marrë pagesa.',
                        'subject': 'Pagesa e parë për [referenca]',
                        'after': 'Nëse klienti vëren mospërputhje, kontrolloni pagesën dhe ofertën para se të '
                                 'vazhdoni.',
                        'text': 'E morëm pagesën e parë prej 50% për [projekti]. Faleminderit, [emri]. Po e nisim me '
                                '[puna e parë]. Sipas ofertës, do të mund ta shihni [faza] më [data e dakorduar].'},
                       {'id': 'D5',
                        'title': 'Miratimi',
                        'when': 'Kur versioni për kontroll është gati.',
                        'subject': 'Për miratim: [faza]',
                        'after': 'Regjistroni miratimin e personit përgjegjës. Pas korrigjimeve kërkojeni sërish. Pa '
                                 'përgjigje, faza mbetet e hapur.',
                        'text': 'Përshëndetje [emri], hapeni [lidhja] dhe provoni [veprimi që duhet kontrolluar]. Nëse '
                                'duhet ndrequr diçka, na shkruani ku e vutë re. Nëse gjithçka është në rregull, ju '
                                'lutemi konfirmoni me shkrim se e miratoni [faza dhe versioni].'},
                       {'id': 'D6',
                        'title': 'Publikimi',
                        'when': 'Pasi klienti ka miratuar versionin final, është verifikuar pagesa e dytë prej 50% dhe '
                                'faqja është publikuar e kontrolluar.',
                        'subject': 'Faqja e [biznesi] u publikua',
                        'after': 'Nëse raporton problem, shënoni faqen dhe ndiqni çështjen deri në zgjidhje.',
                        'text': 'Faqja e [biznesi] tani hapet te [lidhja publike]. Kemi kontrolluar [veprimi i provuar '
                                'pas publikimit]. Nëse vini re ndonjë problem, na dërgoni këtu lidhjen e faqes ku e '
                                'patë.'},
                       {'id': 'D7',
                        'title': 'Dorëzimi',
                        'when': 'Kur llogaritë, materialet dhe udhëzimi janë gati për klientin.',
                        'subject': 'Materialet dhe qasja për [projekti]',
                        'after': 'Shënoni konfirmimin. Për qasje të munguar, rregulloni ftesën dhe kërkoni që ta '
                                 'provojë përsëri.',
                        'text': 'Përshëndetje [emri], këtu janë [lista dhe lidhjet]. Udhëzimin për [veprimi që do të '
                                'bëjë klienti] e gjeni te [lidhja]. A mund të na konfirmoni se i hapni materialet dhe '
                                'hyni me llogarinë tuaj? Nëse diku ngecni, na tregoni hapin ku u ndalët. Mbajini '
                                'fjalëkalimet për vete.'},
                       {'id': 'D8',
                        'title': 'Përfundimi i mbështetjes',
                        'when': 'Para datës së përfundimit të shënuar në ofertë.',
                        'subject': 'Mbështetja për [projekti] përfundon më [data]',
                        'after': 'Regjistroni problemet e raportuara dhe ktheni përgjigje për secilin. Nëse nuk ka '
                                 'çështje të hapura, mbylleni mbështetjen në datën e caktuar.',
                        'text': 'Mbështetja e përfshirë për [projekti] përfundon më [data]. Nëse keni vënë re ndonjë '
                                'problem që hyn në këtë periudhë, na dërgoni lidhjen dhe një përshkrim këtu.'},
                       {'id': 'D9',
                        'title': 'Oferta për mirëmbajtje',
                        'when': 'Kur klienti pyet për mirëmbajtje ose ka kërkuar ofertë.',
                        'subject': 'Mirëmbajtja e [faqja]',
                        'after': 'Me «po», dërgoni ofertën. Aktivizojeni vetëm pasi klienti t’i pranojë kushtet me '
                                 'shkrim.',
                        'text': 'Mirëmbajtja mujore fillon nga 100 €. Për faqen tuaj mund të përfshijmë [puna që i '
                                'duhet klientit]. A dëshironi t’ju dërgojmë me shkrim çfarë mbulon plani dhe sa '
                                'kushton në muaj?'}]},
            {'key': 'E',
             'title': 'Përshtypje, citime dhe prezantime',
             'items': [{'id': 'E1',
                        'title': 'Përshtypja private',
                        'when': 'Në dorëzim, veçmas nga konfirmimi i qasjes.',
                        'subject': 'Si ju shkoi dorëzimi?',
                        'after': 'Falënderojeni dhe merruni me vështirësinë që përmend. Ruajeni përgjigjen si private.',
                        'text': 'Kur provuat ta përdorni vetë faqen, cili hap kërkoi më shumë sqarim? Përgjigjja juaj '
                                'mbetet private. Na ndihmon të përmirësojmë udhëzimin që ju dhamë.'},
                       {'id': 'E2',
                        'title': 'Leja për citim',
                        'when': 'Veçmas, pasi klienti ka dhënë përshtypjen.',
                        'subject': 'Leje për këtë citim në [vendi]',
                        'after': 'Ruani tekstin, emërtimin, vendin dhe miratimin e shprehur. Për ndryshime, rikërkoni '
                                 'miratim. Pa «po», mbetet privat. Nëse tërheq lejen, hiqeni nga vendet që '
                                 'kontrolloni.',
                        'text': 'A na lejoni ta publikojmë në [faqja ose kanali] këtë fjali tuajën: «[citimi i '
                                'saktë]»? Poshtë saj do të shkruanim [emri ose përshkrimi i dakorduar]. Mund të '
                                'kërkoni ndryshim ose të thoni jo. Nëse më vonë dëshironi ta heqim, na shkruani këtu.'},
                       {'id': 'E3',
                        'title': 'Kërkesa për prezantim',
                        'when': 'Pas dorëzimit të pranuar, kur janë zgjidhur problemet e hapura. Rinori plotëson '
                                'shpërblimin dhe kushtin para përdorimit.',
                        'subject': 'A njihni dikë që po kërkon një faqe?',
                        'after': 'Me «po», prisni prezantimin e pranuar nga të dy. Shënoni kushtin e shpërblimit dhe '
                                 'përmbusheni kur të plotësohet. Pa përgjigje, ndaluni.',
                        'text': 'Nëse njihni një pronar që po kërkon faqe, a mund ta pyesni nëse dëshiron të na '
                                'prezantoni me mesazh? Për këtë prezantim ju merrni [shpërblimi që vendos Rinori] kur '
                                '[kushti i dakorduar]. Mund t’i përcillni edhe adresën krijo.studio që të na shkruajë '
                                'vetë.'}]}],
 'locked': {'key': 'F',
            'title': 'Biznese të gjetura në Google Maps',
            'note': 'Locked: cold messages to businesses found on Google Maps wait until a lawyer in Kosovo confirms '
                    'they are allowed (Law 04/L-109, art. 92).'}}
