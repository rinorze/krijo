import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getSite } from "@/lib/site-data";
import { isPlaceholder } from "@/lib/sq";

export const metadata: Metadata = {
  title: "Kushtet e përdorimit · Krijo Studio",
  description: "Kushtet për përdorimin e faqes krijo.studio, çmimet, ofertat, auditimin falas, asistentin AI dhe shembujt koncept.",
  alternates: { canonical: "/kushtet" },
};

export default async function Page() {
  const { business: b } = await getSite();
  const email = isPlaceholder(b.email) ? "info@krijo.studio" : b.email;
  return (
    <LegalPage
      crumb="Kushtet"
      title="Kushtet e përdorimit"
      lead="Rregullat për përdorimin e kësaj faqeje. Për çdo projekt, kushtet e plota shkruhen në marrëveshjen që nënshkruajmë bashkë."
    >
      <section>
        <h2>Kush jemi</h2>
        <p>
          Faqja krijo.studio mbahet nga {b.name || "Krijo Studio"}, Vushtrri, Kosovë. Na shkruani te <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </section>

      <section>
        <h2>Çmimet dhe ofertat</h2>
        <ul>
          <li>Çmimet në faqe janë çmime fillestare në euro, pa TVSH, dhe tregojnë çfarë përfshin secila paketë.</li>
          <li>Llogaritësi i çmimit jep një vlerësim orientues. Ai nuk është ofertë.</li>
          <li>
            Çmimi që vlen është ai në ofertën fikse me shkrim që ju dërgojmë pas pyetjeve me mesazh. Ofertën e pranoni vetëm nëse ju bind, dhe ajo bëhet e
            detyrueshme vetëm kur e nënshkruajmë të dy.
          </li>
          <li>Ofertat speciale, si zbritja e themelimit, vlejnë për aq vende sa shkruhen në faqe dhe mund të mbarojnë pa njoftim.</li>
        </ul>
      </section>

      <section>
        <h2>Pagesat</h2>
        <p>
          Afatet e pagesës shkruhen në marrëveshje. 50% paguhet në fillim dhe 50% para lansimit, pasi klienti ta ketë miratuar versionin final, me transfertë bankare. Puna fillon pasi të
          arrijë pagesa e parë.
        </p>
      </section>

      <section>
        <h2>Auditimi dhe oferta falas</h2>
        <p>
          Auditimi i faqes dhe oferta me shkrim janë falas dhe pa detyrim. Auditimi bazohet në atë që shihet publikisht në atë moment dhe është
          këshillë, jo garanci rezultati.
        </p>
      </section>

      <section>
        <h2>Asistenti AI dhe demot</h2>
        <ul>
          <li>Asistenti në faqe është program kompjuterik, jo njeri. Përgjigjet e tij mund të kenë gabime.</li>
          <li>Çmimet dhe kushtet që vlejnë janë ato në ofertën me shkrim, jo ato që thotë asistenti.</li>
          <li>Bizneset në demo janë të shpikura. Mos shkruani të dhëna të ndjeshme në bisedë.</li>
        </ul>
      </section>

      <section>
        <h2>Shembujt koncept</h2>
        <p>
          Punët e shënuara “Koncept” janë shembuj që i kemi krijuar vetë për të treguar si punojmë. Nuk janë projekte për klientë realë, dhe shifrat në
          to janë synime, jo rezultate të matura.
        </p>
      </section>

      <section>
        <h2>Pronësia</h2>
        <p>
          Tekstet, dizajni dhe kodi i kësaj faqeje janë të Krijo Studio. Për projektet e klientëve, pronësia kalon te klienti sipas marrëveshjes,
          zakonisht pas pagesës së plotë.
        </p>
      </section>

      <section>
        <h2>Përgjegjësia</h2>
        <p>
          Përpiqemi që informacioni në faqe të jetë i saktë dhe i përditësuar, por nuk garantojmë që faqja do të jetë gjithmonë pa gabime ose pa
          ndërprerje. Për projektet, përgjegjësitë e të dyja palëve shkruhen në marrëveshje.
        </p>
      </section>

      <section>
        <h2>Ligji</h2>
        <p>Për këto kushte vlen ligji i Republikës së Kosovës. Mosmarrëveshjet i zgjidhim fillimisht me bisedë.</p>
        <p>
          Si i trajtojmë të dhënat tuaja e gjeni te <a href="/privatesia">Privatësia</a>.
        </p>
      </section>
    </LegalPage>
  );
}
