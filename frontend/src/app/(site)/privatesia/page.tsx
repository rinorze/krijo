import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getSite } from "@/lib/site-data";
import { isPlaceholder } from "@/lib/sq";

export const metadata: Metadata = {
  title: "Privatësia · Krijo Studio",
  description: "Çfarë të dhënash mbledh Krijo Studio, pse, sa kohë i mban, me kë i ndan dhe si kërkoni fshirjen e tyre.",
  alternates: { canonical: "/privatesia" },
};

export default async function Page() {
  const { business: b } = await getSite();
  const email = isPlaceholder(b.email) ? "info@krijo.studio" : b.email;
  const nrb = isPlaceholder(b.nrb) ? "" : b.nrb;
  return (
    <LegalPage
      crumb="Privatësia"
      title="Privatësia"
      lead="Mbledhim vetëm atë që na duhet për t’ju përgjigjur dhe për të punuar bashkë. Këtu shkruhet çfarë, pse, sa kohë dhe si e kërkoni fshirjen."
    >
      <section>
        <h2>Kush i përpunon të dhënat</h2>
        <p>
          <b>{b.name || "Krijo Studio"}</b>
          {nrb ? `, NRB ${nrb}` : ""}, Vushtrri, Kosovë. Për çdo pyetje rreth të dhënave tuaja shkruani te <a href={`mailto:${email}`}>{email}</a>.
        </p>
        <p>
          Të dhënat i përpunojmë sipas Ligjit Nr. 06/L-082 për Mbrojtjen e të Dhënave Personale të Republikës së Kosovës.
        </p>
      </section>

      <section>
        <h2>Çfarë mbledhim dhe pse</h2>
        <div className="tbl">
          <table className="t-data">
            <thead>
              <tr>
                <th>Ku</th>
                <th>Çfarë</th>
                <th>Pse</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Formularët e kontaktit, auditimit dhe vlerësimit</td>
                <td>Emri, biznesi, emaili ose numri juaj në WhatsApp/Viber, faqja juaj, qyteti dhe çfarë na shkruani</td>
                <td>Për t’ju kthyer përgjigje, për auditimin dhe për ofertën që kërkuat</td>
              </tr>
              <tr>
                <td>Biseda në faqe</td>
                <td>
                  Mesazhet që shkruani, faqja ku e nisët bisedën dhe, nëse na i lini, emri, emaili ose numri i WhatsApp-it. Adresa IP
                  ruhet vetëm si kod i shifruar (hash), jo si numër. Në shfletuesin tuaj ruhet vetëm një kod i bisedës (localStorage), pa
                  cookies
                </td>
                <td>Për t’ju përgjigjur, në bisedë ose me email, dhe për të kufizuar abuzimin</td>
              </tr>
              <tr>
                <td>Lajmet me email</td>
                <td>Emaili</td>
                <td>Për t’ju dërguar artikujt e rinj. Çabonoheni me një klik në çdo email</td>
              </tr>
              <tr>
                <td>Portali i klientit</td>
                <td>Emri, emaili, mesazhet, skedarët që ngarkoni, miratimet dhe faturat</td>
                <td>Për të punuar në projektin tuaj sipas marrëveshjes</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Baza ligjore është pëlqimi juaj kur na shkruani, hapat para një marrëveshjeje që na kërkuat, dhe zbatimi i marrëveshjes kur jeni klient.
          Nuk i shesim të dhënat dhe nuk i përdorim për reklama.
        </p>
      </section>

      <section id="kontakti">
        <h2>Kur ju shkruajmë ne të parët</h2>
        <p>
          Ndonjëherë u shkruajmë bizneseve që nuk kanë uebsajt ose që kanë një faqe të vjetër, me një ofertë vetëm për to. Kjo vlen vetëm për
          biznese, jo për persona privatë.
        </p>
        <ul>
          <li>
            Përdorim vetëm emrin e biznesit dhe kontaktin që biznesi vetë e ka publikuar në Google Maps, Instagram, Facebook ose në faqen e vet.
          </li>
          <li>
            Shkruajmë një mesazh personal me email ose në faqen e biznesit në Instagram ose Facebook. Në WhatsApp ose Viber shkruajmë vetëm kur
            biznesi e jep atë numër për klientët. Nuk dërgojmë mesazhe masive.
          </li>
          <li>Nëse nuk përgjigjeni, ju shkruajmë më së shumti edhe dy herë, pastaj ndalemi.</li>
          <li>
            Nëse na thoni “jo” ose “mos na shkruani”, ndalemi menjëherë dhe e fshijmë kontaktin brenda 8 ditësh. Mbajmë vetëm emrin e biznesit
            në listën “mos kontakto”, që të mos ju shkruajmë përsëri.
          </li>
          <li>Kontaktet e bizneseve që nuk përgjigjen i fshijmë 3 muaj pas mesazhit të fundit.</li>
          <li>Konceptin që mund ta bëjmë për biznesin tuaj ua tregojmë vetëm juve. Nuk e publikojmë pa lejen tuaj me shkrim.</li>
        </ul>
        <p>
          E bëjmë këtë sepse kemi interes të ligjshëm t’u ofrojmë shërbimet bizneseve që mund të kenë nevojë për to. Mund ta kundërshtoni në çdo
          kohë duke iu përgjigjur mesazhit ose te <a href={`mailto:${email}`}>{email}</a>. Ankesë mund të bëni edhe te Agjencia për Informim dhe
          Privatësi (AIP).
        </p>
      </section>

      <section>
        <h2>Sa kohë i mbajmë</h2>
        <ul>
          <li>Bisedat në faqe fshihen automatikisht 90 ditë pas mesazhit të fundit.</li>
          <li>Kërkesat që nuk bëhen projekt fshihen automatikisht 12 muaj pas ndryshimit të fundit.</li>
          <li>Të dhënat e klientëve i mbajmë gjatë bashkëpunimit. Faturat i mbajmë aq sa kërkon ligji për dokumentet kontabël.</li>
          <li>Emaili për lajme mbetet derisa të çabonoheni.</li>
          <li>Kodet e hyrjes në portal skadojnë pas 10 minutash dhe fshihen brenda një dite.</li>
        </ul>
      </section>

      <section>
        <h2>Me kë i ndajmë</h2>
        <p>Vetëm me shërbimet që e mbajnë faqen në punë. Secili i përpunon të dhënat vetëm për ne.</p>
        <div className="tbl">
          <table className="t-proc">
            <thead>
              <tr>
                <th>Shërbimi</th>
                <th>Për çfarë</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Vercel</td>
                <td>Hostimi i faqes dhe ruajtja e skedarëve të portalit; statistika vizitash pa cookies</td>
              </tr>
              <tr>
                <td>Neon</td>
                <td>Baza e të dhënave</td>
              </tr>
              <tr>
                <td>Resend</td>
                <td>Dërgimi i emaileve: konfirmime, kujtues, kode hyrjeje, fatura dhe përgjigjet nga biseda</td>
              </tr>
              <tr>
                <td>Google (Gemini)</td>
                <td>Përgjigjet e asistentit AI në faqe. Mesazhet e bisedës i dërgohen për të krijuar përgjigjen</td>
              </tr>
              <tr>
                <td>Groq</td>
                <td>Rezervë për asistentin AI: përdoret vetëm kur Gemini nuk përgjigjet, me të njëjtat mesazhe</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Disa nga këto shërbime i përpunojnë të dhënat jashtë Kosovës, në Bashkimin Evropian ose në SHBA. Mos shkruani në asistentin AI të dhëna
          që nuk doni t’i ndani, si fjalëkalime, numra kartash ose të dhëna shëndetësore.
        </p>
      </section>

      <section id="cookies">
        <h2>Cookies</h2>
        <p>
          Faqja nuk përdor cookies për reklama ose për t’ju ndjekur. Statistikat e vizitave maten pa cookies dhe pa ju identifikuar. Prandaj nuk ju
          shfaqim banner për cookies.
        </p>
        <p>
          Përdorim vetëm cookies të domosdoshme: <b>krijo_chat</b> kur na shkruani në chat-in e faqes, që biseda të hapet vetëm në
          shfletuesin tuaj (ruhet 30 ditë); <b>krijo_portal</b> kur hyni në portalin e klientit dhe <b>krijo_admin</b> për pronarin e studios.
          Dy të fundit fshihen kur dilni ose kur skadon seanca.
        </p>
      </section>

      <section>
        <h2>Të drejtat tuaja</h2>
        <p>Mund të kërkoni në çdo kohë:</p>
        <ul>
          <li>një kopje të të dhënave që kemi për ju;</li>
          <li>korrigjimin e tyre;</li>
          <li>fshirjen e tyre;</li>
          <li>ndalimin e përdorimit të tyre për një qëllim të caktuar.</li>
        </ul>
        <p>
          Shkruani te <a href={`mailto:${email}`}>{email}</a>. Ju përgjigjemi brenda 30 ditësh. Nëse mendoni se nuk i kemi trajtuar mirë të dhënat
          tuaja, mund të ankoheni te Agjencia për Informim dhe Privatësi (AIP) e Kosovës.
        </p>
      </section>

      <section>
        <h2>Ndryshimet</h2>
        <p>Kur ndryshojmë këtë faqe, ndryshojmë edhe datën më lart. Për ndryshime të mëdha i njoftojmë klientët me email.</p>
      </section>
    </LegalPage>
  );
}
