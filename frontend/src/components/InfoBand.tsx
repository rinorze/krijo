// A plain section of short points: a tag, a two-tone heading and 3–4 columns that stack on phones.
// Used for "Pse pa thirrje?" (home, pricing) and "Çfarë ndodh nëse…" (pricing).
import { Fragment } from "react";

type Item = { k: string; h: string; p: string };

export function InfoBand({ tag, title, grey, items, bg }: { tag: string; title: string; grey: string; items: Item[]; bg?: string }) {
  return (
    <section className="sec" style={bg ? { background: bg } : undefined}>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "40px" }}>
        <span className="tag" style={{ alignSelf: "flex-start" }}>
          {tag}
        </span>
        <h2 className="h2">
          {title + " "}
          <span className="g">{grey}</span>
        </h2>
      </div>
      <div className="rule two" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`, background: "#FFFFFF" }}>
        {items.map((t) => (
          <Fragment key={t.k}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "26px 24px" }}>
              <span className="xs" style={{ fontWeight: "600", color: "#2458B3", textTransform: "uppercase", letterSpacing: ".05em" }}>
                {t.k}
              </span>
              <span style={{ fontSize: "17px", fontWeight: "600", letterSpacing: "-0.01em" }}>{t.h}</span>
              <span className="sm">{t.p}</span>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

/** Why the studio works only in writing. */
export function NoCalls({ bg }: { bg?: string }) {
  return (
    <InfoBand
      tag="Pse pa thirrje?"
      title="Punojmë vetëm me shkrim."
      grey="Për të mirën tuaj."
      bg={bg}
      items={[
        {
          k: "Me shkrim",
          h: "Asgjë nuk harrohet",
          p: "Çmimi, afati dhe çdo ndryshim mbeten në bisedë. E dini gjithmonë çfarë u ra dakord, dhe ne po ashtu.",
        },
        {
          k: "Kur ju përshtatet",
          h: "Pa orar dhe pa pritje",
          p: "Na shkruani në WhatsApp, Viber ose email kur keni kohë. Edhe me mesazh zanor, nëse ju lehtëson.",
        },
        {
          k: "E shihni vetë",
          h: "Faqja në një link",
          p: "Dizajnin e hapni në telefon kur të doni dhe e komentoni me shkrim. Asnjë takim për ta parë.",
        },
      ]}
    />
  );
}

/** What happens if something goes wrong: the risks a buyer weighs before the price. */
export function RiskTerms({ bg }: { bg?: string }) {
  return (
    <InfoBand
      tag="Para çmimit"
      title="Çfarë ndodh nëse…"
      grey="E dini që tani."
      bg={bg}
      items={[
        {
          k: "Vonojmë ne",
          h: "Ju shkruajmë para afatit",
          p: "Afati shkruhet në ofertë me data. Nëse vonojmë, ju themi me shkrim pse dhe kur mbarojmë. Çmimi nuk ndryshon.",
        },
        {
          k: "Vonojnë materialet",
          h: "Afati zhvendoset po aq",
          p: "Afati fillon kur kemi tekstet dhe fotot. Nëse mungon diçka, afati shtyhet po aq ditë, dhe jua shkruajmë.",
        },
        {
          k: "Pronësia",
          h: "Gjithçka është e juaja",
          p: "Domain-i, kodi, përmbajtja dhe llogaritë janë në emrin tuaj që në ditën e parë.",
        },
        {
          k: "Largimi",
          h: "Pa kontratë vjetore",
          p: "Mirëmbajtjen e ndalni me një mesazh. Faqja dhe skedarët mbeten tuajat.",
        },
      ]}
    />
  );
}
