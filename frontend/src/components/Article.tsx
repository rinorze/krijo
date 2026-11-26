import Link from "next/link";
import SiteNav from "@/dc/SiteNav";
import SiteFooter from "@/dc/SiteFooter";
import Arrow from "@/components/Arrow";
import { POSTS, sqDate, type PostData } from "@/content/posts";
import "@/dc/Post.css";
import "./Article.css";

const CAT: Record<PostData["k"], string> = { web: "Uebsajte", seo: "Google dhe SEO", ai: "AI", soc: "Rrjete sociale", price: "Çmime" };

/** A blog article from src/content/posts.ts, in the same look as the long pricing guide. */
export default function Article({ post }: { post: PostData }) {
  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <div className="pg-post" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="journal" />
        <main id="main" className="wrap">
          <header className="ar-head">
            <nav className="crumb" aria-label="Ku jeni">
              <Link href="/">Ballina</Link>
              {" / "}
              <Link href="/blog">Blogu</Link>
              {" / "}
              <span style={{ color: "#111318" }}>{CAT[post.k]}</span>
            </nav>
            <span className="tag">{CAT[post.k]}</span>
            <h1 className="h1 ar-h1">{post.t}</h1>
            <p className="lead ar-lead">{post.x}</p>
            <p className="xs">
              <time dateTime={post.date}>{sqDate(post.date)}</time> · {post.min} min lexim · Krijo Studio
            </p>
          </header>
          <div className="ar-body">
            <article className="art">
              {post.body.map((b, i) => (
                <section key={i}>
                  {b.h && <h2>{b.h}</h2>}
                  {b.p?.map((t, j) => <p key={j}>{t}</p>)}
                  {b.ul && (
                    <ul className="ar-list">
                      {b.ul.map((t, j) => (
                        <li key={j}>{t}</li>
                      ))}
                    </ul>
                  )}
                  {b.tip && (
                    <aside className="ar-tip">
                      <b>Këshillë</b>
                      <span>{b.tip}</span>
                    </aside>
                  )}
                </section>
              ))}
              <div className="ar-cta">
                <b>Doni ta bëjmë ne për ju?</b>
                <span>Na shkruani dhe ju kthejmë një ofertë fikse me shkrim, në ditë pune.</span>
                <Link className="btn" href="/kontakt">
                  Na shkruani <Arrow size="14px" />
                </Link>
              </div>
            </article>
          </div>
          <section className="ar-more" aria-labelledby="ar-more-h">
            <h2 className="h3" id="ar-more-h">
              Lexoni më tej
            </h2>
            <div className="ar-more-grid">
              {more.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="ar-card">
                  <span className="xs">{CAT[p.k]}</span>
                  <b>{p.t}</b>
                  <span className="sm">{p.x}</span>
                </Link>
              ))}
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
