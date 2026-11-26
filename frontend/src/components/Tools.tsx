import { A } from "@/dc/runtime";
import { TOOL_GROUPS, TOOL_NAMES } from "@/content/tools";
import "./Tools.css";

/** The full grid of tools, grouped by purpose (About page). */
export function ToolGrid() {
  return (
    <section className="tl sec" id="mjetet" aria-labelledby="tl-h">
      <div className="tl-head">
        <span className="tag">Mjetet tona</span>
        <h2 className="h2" id="tl-h">
          Mjetet me të cilat punojmë
        </h2>
        <p className="tl-lead">
          {TOOL_NAMES.length} mjete, të zgjedhura sipas punës. Ju nuk keni nevojë t&apos;i njihni: ne i lidhim, i paguajmë kur duhet dhe jua shpjegojmë me fjalë të thjeshta.
        </p>
      </div>
      <div className="tl-grid">
        {TOOL_GROUPS.map((g) => (
          <div key={g.id} className="tl-card">
            <h3>{g.t}</h3>
            <p className="tl-d">{g.d}</p>
            <ul>
              {g.items.map((i) => (
                <li key={i.n}>
                  <b>{i.n}</b>
                  <span>{i.d}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** A slow, endless row of tool names (home page). Pauses on hover and for reduced motion. */
export function ToolMarquee() {
  const row = TOOL_NAMES.map((n) => <span key={n}>{n}</span>);
  return (
    <section className="tm" aria-label="Mjetet me të cilat ndërtojmë">
      <div className="tm-top">
        <span className="xs">Mjetet me të cilat ndërtojmë</span>
        <A className="tm-all" href="/rreth-nesh#mjetet">
          Të gjitha mjetet
        </A>
      </div>
      <div className="tm-track">
        <div className="tm-row">{row}</div>
        <div className="tm-row" aria-hidden="true">
          {row}
        </div>
      </div>
    </section>
  );
}
