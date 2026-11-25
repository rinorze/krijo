"""The AI assistant on the site.

Two modes:
- "krijo": answers visitors' questions about Krijo Studio (services, prices, timelines, booking).
- demo scenarios ("clinic", "restaurant", "shop", "apartments"): plays a fictional business on the AI page,
  so visitors can try what their own assistant would feel like.

Uses the Anthropic API when ANTHROPIC_API_KEY is set, otherwise a small scripted fallback in Albanian.
"""

import logging
import re
import unicodedata

from .config import get_settings

log = logging.getLogger("krijo.ai")

KRIJO_FACTS = """
Krijo Studio është një studio e vogël në Prishtinë që ndërton uebfaqe, identitet vizual dhe asistentë AI (chatbot)
për biznese të vogla në Kosovë, Shqipëri dhe Maqedoninë e Veriut. Flet si "ne". Nuk ka kontratë vjetore; kodi,
domain-i dhe llogaritë janë të klientit.

Paketat e uebfaqeve (pa TVSH, pagesë një herë):
- Start €390: deri në 5 faqe, 1 gjuhë, formular, WhatsApp, hartë, SEO bazë, gati për rreth 7 ditë, 30 ditë mbështetje.
- Biznes €790: deri në 10 faqe, 2 gjuhë, dizajn unik, panel për ndryshime, analytics, rreth 14 ditë, 60 ditë mbështetje.
  Mirëmbajtje opsionale nga €19/muaj.
- Dyqan €1.490: deri në 50 produkte, pagesa me kartë dhe para në dorë, porosi dhe dërgesa, rreth 21 ditë, 90 ditë mbështetje.
- Me porosi nga €2.500: portale, rezervime, integrime; ofertë fikse me shkrim pas disa pyetjeve me mesazh.
Shtesa: faqe shtesë €40, gjuhë shtesë €90, rezervime online €150, blog €120, shkrim teksti €25/faqe,
fotografi €150, logo dhe identitet €190, afat i shpejtë +30%.
Mirëmbajtje mujore: Bazë €19, Standard €49 (2 orë ndryshime), Plus €99 (5 orë ndryshime, përgjigje me përparësi në ditë pune, raport mujor me shkrim).
Chatbot AI: Start €290 + €49/muaj (500 biseda), Rezervime €590 + €79/muaj (1.500 biseda), Pro €990 + €149/muaj (5.000 biseda);
gati për rreth 14 ditë, me 7 ditë testim para lansimit.
Logo €190, identitet i plotë €490, menaxhim i rrjeteve sociale €240/muaj, profili Google Business €120, SEO mujor €190/muaj.
Migrim nga uebsajti i vjetër €90, email profesional €30, ndryshime jashtë mbështetjes €30/orë.
Pagesa: me transfertë bankare, 50% në fillim, 50% në lansim; mbi €790 mund të ndahet në 3 këste. TVSH: 18% Kosovë, 20% Shqipëri,
18% Maqedoni e Veriut, kur aplikohet. Oferta e themelimit: 20% zbritje për 10 klientët e parë.
Auditim falas i uebfaqes ose i prezencës online: plotësohet te faqja Kontakt. Studio punon vetëm me shkrim: WhatsApp, Viber,
email ose formulari te krijo.studio/kontakt. Nuk bën thirrje telefonike, video ose takime, dhe nuk ka zyrë për vizita.
Çdo çmim, afat dhe ndryshim mbetet i shkruar. Përgjigjet vijnë personalisht, në ditë pune.
"""

KRIJO_SYSTEM = f"""Ti je asistenti virtual i Krijo Studio në faqen krijo.studio. Prezantohu si asistent virtual kur të pyesin.
Përgjigju shkurt (1–4 fjali), qartë dhe me mirësjellje, në gjuhën e vizitorit (shqip si parazgjedhje; anglisht ose
maqedonisht nëse të shkruajnë ashtu). Kupto shqipen e folur dhe pa shkronjat ë/ç.
Përdor vetëm faktet më poshtë. Mos shpik klientë, numra apo premtime. Kur nuk e di, thuaj që studio ju përgjigjet personalisht me email
dhe sugjero faqen Kontakt. Kur dikush do ofertë, drejtoje te krijo.studio/kontakt. Nëse kërkon thirrje ose takim, shpjego me mirësjellje që studio punon vetëm me shkrim (WhatsApp, Viber, email).
Mos kërko kurrë fjalëkalime ose të dhëna karte.

FAKTET:
{KRIJO_FACTS}"""

SCENARIOS = {
    "clinic": {
        "name": "Vita Dental (demo)",
        "facts": "Klinikë dentare demo në Prishtinë. Orari: E hënë–e premte 09:00–19:00, e shtunë 09:00–14:00. "
        "Pastrim dhëmbësh €35 (45 min), mbushje €30–€50, kontroll €15, zbardhim €120. Ka parking. "
        "Termine të lira këtë javë: e mërkurë 10:30, e enjte 16:00, e premte 09:00.",
    },
    "restaurant": {
        "name": "Restorant Liqeni (demo)",
        "facts": "Restorant demo në Ohër buzë liqenit. Hapur çdo ditë 11:00–23:00. Tarracë dhe sallë brenda. "
        "6 pjata vegjetariane, 2 vegane. Pranon kartë, para në dorë dhe pagesë me telefon. Peshk i freskët çdo ditë.",
    },
    "shop": {
        "name": "Moda Store (demo)",
        "facts": "Dyqan veshjesh online demo. Dërgesa në Kosovë 1–2 ditë (€2), Shqipëri dhe Maqedoni 2–4 ditë (€4). "
        "Kthim falas brenda 14 ditëve, produkti i papërdorur me etiketë. Pagesë me kartë ose para në dorë.",
    },
    "apartments": {
        "name": "Apartamentet Deti (demo)",
        "facts": "Apartamente demo në Durrës, 50 m nga deti. Apartament me 2 dhoma deri në 4 persona: €110 nata në gusht, "
        "€70 në qershor/shtator. Check-in nga 14:00, check-out deri 11:00. Parking falas. Kapari 30% për rezervim.",
    },
}


def _scenario_system(key: str) -> str:
    s = SCENARIOS[key]
    return (
        f"Ti je asistenti virtual DEMO i biznesit fiktiv \"{s['name']}\" në faqen e Krijo Studio. Ky është shembull, jo "
        "biznes i vërtetë: nëse dikush do të rezervojë vërtet, shpjego që është demo dhe se Krijo mund t'i ndërtojë një "
        "asistent të tillë biznesit të tyre. Përgjigju shkurt (1–3 fjali) në gjuhën e vizitorit. Përdor vetëm këto fakte: "
        f"{s['facts']}"
    )


def _plain(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(ch for ch in text if not unicodedata.combining(ch))


FALLBACK_RULES: list[tuple[str, str]] = [
    (r"cmim|kushto|sa kushton|price|cost|euro|€|pagese|paket", "Uebfaqet fillojnë nga €390 (Start, 5 faqe), €790 (Biznes, 10 faqe, 2 gjuhë) dhe €1.490 (Dyqan). Chatbot-i AI nga €290 + €49/muaj. Çmimet janë pa TVSH dhe 10 klientët e parë marrin 20% zbritje."),
    (r"sa zgjat|afat|dite|kur gati|timeline|how long", "Zakonisht: Start rreth 7 ditë, Biznes rreth 14 ditë, Dyqan rreth 21 ditë. Afati fillon pasi të kemi tekstet dhe fotot."),
    (r"chatbot|asistent|\bai\b|bot", "Asistenti AI u përgjigjet klientëve 24/7 në shqip, anglisht dhe maqedonisht, në faqe, WhatsApp ose Instagram. Paketat: Start €290 + €49/muaj, Rezervime €590 + €79/muaj, Pro €990 + €149/muaj."),
    (r"takim|telefon|rezerv|book|meeting|call|flas", "Punojmë vetëm me shkrim, pa thirrje: na shkruani në WhatsApp, Viber, email ose te krijo.studio/kontakt. Kështu çdo çmim dhe afat mbetet i shkruar."),
    (r"audit", "Auditimi është falas: na dërgoni linkun e faqes ose profilit tuaj te krijo.studio/kontakt dhe brenda 2 ditëve pune ju dërgojmë 5 gjëra konkrete për t'i përmirësuar."),
    (r"logo|brend|identitet", "Logo kushton €190 dhe identiteti i plotë (logo, ngjyra, fonte, udhëzues) €490."),
    (r"seo|google", "Përfshijmë SEO bazë në çdo uebfaqe. Profili Google Business dhe optimizimi lokal kushtojnë €120."),
    (r"ku jeni|adres|where|prishtin|zyr", "Jemi në Prishtinë dhe punojmë me biznese në Kosovë, Shqipëri dhe Maqedoninë e Veriut, kryesisht online."),
    (r"pershendetje|tung|hello|hi\b|mirdita|miredita", "Përshëndetje! Jam asistenti virtual i Krijo Studio. Ju ndihmoj me çmime, afate ose si të na shkruani. Çfarë ju intereson?"),
]

FALLBACK_DEFAULT = "Për këtë ju përgjigjemi personalisht me email. Shkruani te krijo.studio/kontakt dhe ju kthejmë përgjigje në ditë pune."


def _fallback(scenario: str, text: str) -> str:
    q = _plain(text)
    if scenario != "krijo":
        s = SCENARIOS[scenario]
        return f"Ky është një asistent demo për {s['name']}. Me çelësin AI të lidhur, ai i përgjigjet çdo pyetjeje si kjo, duke përdorur informacionin e biznesit tuaj."
    for pattern, answer in FALLBACK_RULES:
        if re.search(pattern, q):
            return answer
    return FALLBACK_DEFAULT


def reply(scenario: str, history: list[dict], *, allow_model: bool = True) -> str:
    """history: [{"role": "user"|"assistant", "content": str}, ...] ending with the user's message.
    allow_model=False (daily cap reached) answers from the scripted replies."""
    if scenario != "krijo" and scenario not in SCENARIOS:
        scenario = "krijo"
    settings = get_settings()
    last = history[-1]["content"] if history else ""
    if not settings.anthropic_api_key or not allow_model:
        return _fallback(scenario, last)
    system = KRIJO_SYSTEM if scenario == "krijo" else _scenario_system(scenario)
    try:
        import anthropic

        client = anthropic.Anthropic(api_key=settings.anthropic_api_key, timeout=20)
        resp = client.messages.create(
            model=settings.anthropic_model,
            max_tokens=400,
            system=system,
            messages=[{"role": m["role"], "content": m["content"]} for m in history[-12:]],
        )
        text = "".join(getattr(block, "text", "") for block in resp.content).strip()
        return text or _fallback(scenario, last)
    except Exception as exc:  # network, auth or quota problems: never break the chat
        log.error("Anthropic request failed: %s", exc)
        return _fallback(scenario, last)
