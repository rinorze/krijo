"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { copy, edited, DEFAULTS, type Content, type Field, type PageCopy, type PageId } from "@/content/defaults";
import type { Lang } from "@/lib/i18n";
import type { SiteInfo } from "@/lib/site-data";

// lang and defaults come from the English and German layouts; the Albanian site uses the built-in ones.
type Ctx = { content: Content; site: SiteInfo; lang?: Lang; defaults?: Record<PageId, PageCopy> };
const SiteCtx = createContext<Ctx | null>(null);

export function SiteProvider({ content, site, lang = "sq", defaults = DEFAULTS, children }: Ctx & { children: ReactNode }) {
  return <SiteCtx.Provider value={{ content, site, lang, defaults }}>{children}</SiteCtx.Provider>;
}

export function useSite(): Ctx | null {
  return useContext(SiteCtx);
}

/** Page copy for generated components: t("h") is the published value or the built-in one; ed("h") says the owner changed it. */
export function useCopy(page: PageId) {
  const ctx = useContext(SiteCtx);
  return {
    t: (f: Field) => copy(ctx?.content, page, f, ctx?.defaults),
    ed: (f: Field) => edited(ctx?.content, page, f, ctx?.defaults),
  };
}

/** Hero title with the K3 two-tone style: text after "|" is grey. */
export function HeroTitle({ text }: { text: string }) {
  const [a, ...rest] = text.split("|");
  const b = rest.join("|").trim();
  return (
    <>
      {a.trim()}
      {b && (
        <>
          <br />
          <span className="g">{b}</span>
        </>
      )}
    </>
  );
}

/** Current year, set after hydration so the prerendered page stays static. */
export function Year() {
  const y = useSyncExternalStore(noSubscribe, thisYear, () => 2026);
  return <>{y}</>;
}
const noSubscribe = () => () => {};
const thisYear = () => new Date().getFullYear();
