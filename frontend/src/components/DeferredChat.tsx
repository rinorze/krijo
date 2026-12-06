"use client";
// The chat bubble is not needed to read a page, so its code loads once the page is idle or on the visitor's first
// tap, key press or scroll (PERF-001). Links to #chat and ?chat=<token> still open it: SiteChat reads the URL on mount.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

const CHATS: Record<Lang, React.ComponentType> = {
  sq: dynamic(() => import("@/components/SiteChat"), { ssr: false }),
  en: dynamic(() => import("@/i18n/gen/en/components/SiteChat"), { ssr: false }),
  de: dynamic(() => import("@/i18n/gen/de/components/SiteChat"), { ssr: false }),
};

const WAKE = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

export default function DeferredChat({ lang }: { lang: Lang }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const go = () => setReady(true);
    WAKE.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const idle = "requestIdleCallback" in window;
    const id = idle ? window.requestIdleCallback(go, { timeout: 4000 }) : window.setTimeout(go, 2500);
    return () => {
      WAKE.forEach((e) => window.removeEventListener(e, go));
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [ready]);

  if (!ready) return null;
  const Chat = CHATS[lang];
  return <Chat />;
}
