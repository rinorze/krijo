import Post from "@/dc/Post";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site-data";
import { jsonLd } from "@/lib/jsonld";

export function generateMetadata() {
  return pageMeta("post", { openGraph: { type: "article", publishedTime: "2026-11-19", url: "/blog/sa-kushton-nje-uebsajt" } });
}

const article = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Sa kushton një uebsajt në Kosovë në 2026?",
  datePublished: "2026-11-19",
  dateModified: "2026-11-19",
  inLanguage: "sq",
  mainEntityOfPage: `${SITE_URL}/blog/sa-kushton-nje-uebsajt`,
  image: `${SITE_URL}/opengraph-image`,
  author: { "@type": "Organization", name: "Krijo Studio", url: SITE_URL },
  publisher: { "@id": `${SITE_URL}/#studio` },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
      <Post />
    </>
  );
}
