"""The AI assistant on the site.

Two modes:
- "krijo": answers visitors' questions about Krijo Studio (services, prices, timelines).
- demo scenarios ("clinic", "restaurant", "shop", "apartments"): plays a fictional business on the AI page,
  so visitors can try what their own assistant would feel like.

Tries each AI provider that has a key (Anthropic, then Gemini, Groq, Cerebras, Mistral) until one answers.
If none has a key, or all of them fail, it answers from a small scripted fallback in Albanian.
"""

import logging
import re
import unicodedata

import httpx

from .config import Settings, get_settings

log = logging.getLogger("krijo.ai")

KRIJO_FACTS = """
Krijo Studio është një studio e vogël në Vushtrri që ndërton uebfaqe, dyqane online, logo, identitet vizual (edhe rebrandim), chatbotë dhe agjentë AI
për biznese të vogla në Kosovë, Shqipëri dhe Maqedoninë e Veriut. Flet si "ne". Nuk ka kontratë vjetore; kodi,
domain-i dhe llogaritë janë të klientit.

Paketat e uebfaqeve (pa TVSH, pagesë një herë):
- Start €290: deri në 5 faqe, 1 gjuhë, formular, WhatsApp, hartë, SEO bazë, gati për rreth 7 ditë, 30 ditë mbështetje.
- Biznes €490: deri në 10 faqe, 2 gjuhë, dizajn unik, panel për ndryshime, analytics, rreth 14 ditë, 60 ditë mbështetje.
  Mirëmbajtje opsionale nga €100/muaj.
- Dyqan €790: deri në 50 produkte, pagesa me kartë dhe para në dorë, porosi dhe dërgesa, rreth 21 ditë, 90 ditë mbështetje.
- Me porosi nga €1.200: portale, rezervime, integrime; ofertë fikse me shkrim pas disa pyetjeve me mesazh.
Shtesa: faqe shtesë €30, gjuhë shtesë €60, rezervime online €90, blog €80, shkrim teksti €15/faqe,
fotografi €120, logo €120, afat i shpejtë +30%.
Mirëmbajtje mujore (hosting dhe SSL të përfshira): Bazë €100 (përditësime, kopje javore, monitorim, 30 min ndryshime), Standard €150 (kopje ditore, 2 orë ndryshime, 2 postime Google Business, raport mujor), Plus €250 (5 orë ndryshime, SEO dhe shpejtësi çdo muaj, 4 postime Google Business, përditësim i chatbot-it, raport me shkrim çdo 3 muaj).
Chatbot AI: Start €190 + €100/muaj (500 biseda), Rezervime €390 + €150/muaj (1.500 biseda), Pro €690 + €250/muaj (5.000 biseda);
gati për rreth 14 ditë, me 7 ditë testim para lansimit. Start vetëm përgjigjet. Rezervime dhe Pro janë agjentë AI: edhe rezervojnë termine;
Pro lidhet edhe me CRM, dyqan ose POS dhe kryen veprime me porosi. Rebrandimi bëhet me paketat Logo ose Identitet.
Logo €120, identitet i plotë €290, menaxhim i rrjeteve sociale €150/muaj, profili Google Business €80, SEO mujor €120/muaj.
Migrim nga uebsajti i vjetër €60, email profesional €20, ndryshime jashtë mbështetjes €20/orë.
Pagesa: 50% në fillim, 50% para lansimit pasi klienti ta miratojë versionin final; nuk ka këste. Mënyra e pagesës caktohet me çdo klient, me shkrim, para fillimit.
Nëse aplikohet TVSH, ajo shkruhet në ofertë. Oferta e themelimit: 20% zbritje për 10 klientët e parë, në këmbim të lejes për ta treguar projektin si rast studimi (jo për vlerësim). Mos premto afat përgjigjeje.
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
Kur vizitori kërkon një person, thirrje, takim ose diçka që nuk është në fakte, thuaj që mund të zgjedhë 'Dua të flas me një person' këtu në bisedë.
Shkruaj tekst të thjeshtë, pa markdown: pa yje, pa tituj dhe pa lista me viza. Lidhjet shkruaji si tekst, p.sh. krijo.studio/kontakt. Çmimet shkruaji si në fakte, me € përpara: €290.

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
        "asistent të tillë biznesit të tyre. Përgjigju shkurt (1–3 fjali) në gjuhën e vizitorit, me tekst të thjeshtë pa markdown. "
        "Përdor vetëm këto fakte: "
        f"{s['facts']}"
    )


def _plain(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(ch for ch in text if not unicodedata.combining(ch))


FALLBACK_RULES: list[tuple[str, str]] = [
    (r"cmim|kushto|sa kushton|price|cost|euro|€|pagese|paket", "Uebfaqet fillojnë nga €290 (Start, 5 faqe), €490 (Biznes, 10 faqe, 2 gjuhë) dhe €790 (Dyqan). Chatbot-i AI nga €190 + €100/muaj. Çmimet janë pa TVSH. 10 klientët e parë marrin 20% zbritje, në këmbim të lejes për ta treguar projektin si rast studimi."),
    (r"sa zgjat|afat|dite|kur gati|timeline|how long", "Zakonisht: Start rreth 7 ditë, Biznes rreth 14 ditë, Dyqan rreth 21 ditë. Afati fillon pasi të kemi tekstet dhe fotot."),
    (r"chatbot|asistent|agjent\b|agjentë|agjente|\bai\b|bot", "Chatboti u përgjigjet klientëve 24/7. Agjenti AI edhe rezervon termine (paketat Rezervime dhe Pro). Kanalet dhe gjuhët varen nga paketa: Start €190 + €100/muaj, Rezervime €390 + €150/muaj, Pro €690 + €250/muaj."),
    (r"takim|telefon|rezerv|book|meeting|call|flas", "Punojmë vetëm me shkrim, pa thirrje: na shkruani në WhatsApp, Viber, email ose te krijo.studio/kontakt. Kështu çdo çmim dhe afat mbetet i shkruar."),
    (r"audit", "Auditimi është falas: na dërgoni linkun e faqes ose profilit tuaj te krijo.studio/kontakt dhe ju dërgojmë me shkrim 5 gjëra konkrete për t'i përmirësuar."),
    (r"logo|brend|brand|identitet", "Logo kushton €120 dhe identiteti i plotë (logo, ngjyra, fonte, udhëzues) €290."),
    (r"seo|google", "Përfshijmë SEO bazë në çdo uebfaqe. Profili Google Business dhe optimizimi lokal kushtojnë €80."),
    (r"ku jeni|adres|where|prishtin|vushtrri|zyr", "Jemi në Vushtrri dhe punojmë me biznese në Kosovë, Shqipëri dhe Maqedoninë e Veriut, kryesisht online."),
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
    names = providers(settings)
    if not names or not allow_model:
        return _fallback(scenario, last)
    system = KRIJO_SYSTEM if scenario == "krijo" else _scenario_system(scenario)
    messages = [{"role": m["role"], "content": m["content"]} for m in history[-12:]]
    for name in names:
        try:
            text = _tidy(_ask_anthropic(settings, system, messages) if name == "anthropic" else _ask_openai_compatible(settings, name, system, messages))
            if text:
                return text
            log.warning("AI provider %s returned an empty reply", name)
        except Exception as exc:  # network, auth or quota problems: try the next provider, never break the chat
            log.error("AI provider %s failed: %s", name, type(exc).__name__)
    return _fallback(scenario, last)


def _tidy(text: str) -> str:
    """The chat window shows plain text, so drop markdown the model may still add (bold, link syntax, <url>)."""
    text = re.sub(r"\*\*(.+?)\*\*|__(.+?)__", lambda m: m.group(1) or m.group(2), text)
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", lambda m: m.group(1) if m.group(2).rstrip("/").endswith(m.group(1).rstrip("/")) else f"{m.group(1)} ({m.group(2)})", text)
    text = re.sub(r"<(https?://[^>\s]+)>", r"\1", text)
    text = re.sub(r"(?m)^\s*[-*•]\s+", "• ", text)
    return text.strip()


# Chat endpoints that speak the OpenAI format, in the order they are tried after Anthropic.
OPENAI_COMPATIBLE: dict[str, str] = {
    "gemini": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    "groq": "https://api.groq.com/openai/v1/chat/completions",
    "cerebras": "https://api.cerebras.ai/v1/chat/completions",
    "mistral": "https://api.mistral.ai/v1/chat/completions",
}
# Models that think before answering: keep that short so replies stay quick and inside the token budget.
_LOW_REASONING = {"gemini", "groq", "cerebras"}
# Seconds per provider, so a slow one hands over to the next instead of leaving the visitor waiting.
_TIMEOUT = 12


def providers(settings: Settings) -> list[str]:
    """The providers that have a key, in the order the chat tries them."""
    names = ["anthropic"] if settings.anthropic_api_key else []
    return names + [n for n in OPENAI_COMPATIBLE if getattr(settings, f"{n}_api_key")]


def _ask_anthropic(settings: Settings, system: str, messages: list[dict]) -> str:
    import anthropic

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key, timeout=_TIMEOUT)
    resp = client.messages.create(model=settings.anthropic_model, max_tokens=400, system=system, messages=messages)
    return "".join(getattr(block, "text", "") for block in resp.content)


def _ask_openai_compatible(settings: Settings, name: str, system: str, messages: list[dict]) -> str:
    body: dict = {
        "model": getattr(settings, f"{name}_model"),
        "messages": [{"role": "system", "content": system}, *messages],
        "max_tokens": 1024,
    }
    if name in _LOW_REASONING:
        body["reasoning_effort"] = "low"
    r = httpx.post(
        OPENAI_COMPATIBLE[name],
        headers={"Authorization": f"Bearer {getattr(settings, f'{name}_api_key')}"},
        json=body,
        timeout=_TIMEOUT,
    )
    r.raise_for_status()
    return r.json()["choices"][0]["message"].get("content") or ""
