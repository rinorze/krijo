"use client";
// Scroll position on page changes.
// - A new page opens at the top. (Next.js measures the new page's first element to decide whether to scroll; our page
//   wrappers use `display: contents`, which has no box, so it would otherwise leave you where you were.)
// - A link to a section (/cmimet#llogaritesi) opens at that section.
// - Back/Forward returns to where you were. Positions are kept per browser history entry (Navigation API); browsers
//   without it open at the top.
// Next.js writes the new history entry just after it renders the page, so everything here waits until the browser's
// current entry matches the page on screen.
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

type Entry = { key: string; url: string | null };
function entry(): Entry | null {
  return (window as unknown as { navigation?: { currentEntry?: Entry | null } }).navigation?.currentEntry ?? null;
}
const pathOf = (url: string | null) => (url ? new URL(url).pathname : "");

export default function ScrollTop() {
  const path = usePathname();
  const shown = useRef(path);
  const first = useRef(true);
  const saved = useRef(new Map<string, number>());

  useEffect(() => {
    // Remember where you are on this page: while scrolling, and right before leaving it (a link click runs before the
    // router swaps the page; Back/Forward fires the Navigation API "navigate" event first).
    const save = () => {
      const e = entry();
      if (e && pathOf(e.url) === shown.current) saved.current.set(e.key, window.scrollY);
    };
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("click", save, true);
    nav?.addEventListener("navigate", save);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("click", save, true);
      nav?.removeEventListener("navigate", save);
    };
  }, []);

  // Mark the new page as shown as soon as it is in the DOM, before the browser fires the scroll event caused by the
  // page getting shorter; otherwise that event would overwrite the old page's saved position.
  useLayoutEffect(() => {
    shown.current = path;
  }, [path]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const hasNavApi = !!entry();
    let stop = false;
    const cancel = () => (stop = true);
    const opts = { passive: true, once: true } as const;
    window.addEventListener("wheel", cancel, opts);
    window.addEventListener("touchstart", cancel, opts);
    window.addEventListener("keydown", cancel, { once: true });

    const started = performance.now();
    let plan: { y: number; id: string } | null = null;
    let timer = 0;
    const tick = () => {
      if (stop) return;
      const t = performance.now() - started;
      if (!plan) {
        const e = entry();
        if (hasNavApi && (!e || pathOf(e.url) !== path) && t < 1000) {
          timer = window.setTimeout(tick, 16); // history not updated yet
          return;
        }
        const back = !!e && saved.current.has(e.key);
        plan = back ? { y: saved.current.get(e!.key)!, id: "" } : { y: 0, id: decodeURIComponent(window.location.hash.slice(1)) };
      }
      let done: boolean;
      if (plan.id) {
        const el = document.getElementById(plan.id);
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
        done = !!el && Math.abs(el.getBoundingClientRect().top) < 2;
      } else {
        window.scrollTo({ top: plan.y, left: 0, behavior: "instant" });
        done = Math.abs(window.scrollY - plan.y) < 2;
      }
      // the page may still be streaming in: keep trying, and hold the position briefly once reached
      if ((!done || t < 400) && t < 3000) timer = window.setTimeout(tick, 50);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [path]);

  return null;
}
