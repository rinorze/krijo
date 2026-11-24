"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { copy, edited, type Content, type Field, type PageId } from "@/content/defaults";
import type { SiteInfo } from "@/lib/site-data";

type Ctx = { content: Content; site: SiteInfo };
const SiteCtx = createContext<Ctx | null>(null);

export function SiteProvider({ content, site, children }: Ctx & { children: ReactNode }) {
  return <SiteCtx.Provider value={{ content, site }}>{children}</SiteCtx.Provider>;
}

export function useSite(): Ctx | null {
  return useContext(SiteCtx);
}

/** Page copy for generated components: t("h") is the published value or the built-in one; ed("h") says the owner changed it. */
export function useCopy(page: PageId) {
  const ctx = useContext(SiteCtx);
  return {
    t: (f: Field) => copy(ctx?.content, page, f),
    ed: (f: Field) => edited(ctx?.content, page, f),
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
