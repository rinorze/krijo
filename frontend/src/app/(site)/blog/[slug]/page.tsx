import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Article from "@/components/Article";
import { POSTS, postBySlug } from "@/content/posts";
import { SITE_URL } from "@/lib/site-data";
import { jsonLd } from "@/lib/jsonld";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: `${post.seo ?? post.t} · Krijo Studio`,
    description: post.x,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "Krijo Studio", locale: "sq_AL", title: post.t, description: post.x, url, publishedTime: post.date, images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: post.t, description: post.x, images: ["/opengraph-image"] },
  };
}

export default async function Page({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.t,
    description: post.x,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "sq",
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    image: `${SITE_URL}/opengraph-image`,
    author: { "@type": "Organization", name: "Krijo Studio", url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#studio` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <Article post={post} />
    </>
  );
}
