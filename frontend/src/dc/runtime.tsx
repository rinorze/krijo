"use client";
// Tiny runtime for components generated from the design canvas (docs/design-canvas/*.dc.html).
// Each canvas board has a logic class with `state`, `setState` and `renderVals()`; useDC runs it inside React.
import Link from "next/link";
import { useReducer, useRef, type AnchorHTMLAttributes } from "react";
import { useSite } from "@/components/SiteProvider";
import { localHref } from "@/lib/i18n";

type State = Record<string, any>;
type Patch = State | ((prev: State) => State);

export class DCLogic<P = any> {
  props: P;
  state: State = {};
  /** set by useDC; before mount, setState only updates the instance */
  _commit: (() => void) | null = null;
  constructor(props: P) {
    this.props = props;
  }
  setState(patch: Patch, after?: () => void) {
    const next = typeof patch === "function" ? patch(this.state) : patch;
    this.state = { ...this.state, ...next };
    this._commit?.();
    after?.();
  }
  /** called once after the first render in the browser */
  mount?(): void | (() => void);
  renderVals(): any {
    return {};
  }
}

export function useDC<T extends DCLogic>(Cls: new (props: any) => T, props: any): any {
  const ref = useRef<T | null>(null);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  if (ref.current === null) ref.current = new Cls(props);
  const inst = ref.current;
  inst.props = props;
  inst._commit = bump;
  useMountOnce(inst);
  return inst.renderVals();
}

import { useEffect } from "react";
function useMountOnce(inst: DCLogic) {
  useEffect(() => {
    const cleanup = inst.mount?.();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, [inst]);
}

/** The template language treats "false" (string) like false, because aria values are passed as strings. */
export function on(v: unknown): boolean {
  return Boolean(v) && v !== "false";
}

/** <a> that uses client-side navigation for internal links, and keeps English and German visitors on their language. */
export function A({ href = "", ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const lang = useSite()?.lang;
  if (href.startsWith("/") && !href.startsWith("/api")) return <Link href={localHref(href, lang)} {...rest} />;
  return <a href={href} {...rest} />;
}
