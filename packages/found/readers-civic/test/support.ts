// The test kit: fixtures read from disk, and jurisdictions built from a view's sections or from held profiles.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { combine, type ProfileId } from "@civicsmith/found-jurisdictions";
import type { Jurisdiction } from "../contract.ts";

export const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

/** A fixture's text. */
export const fixtureText = (path: string): string => readFileSync(join(FIXTURES, path), "utf8");

/** A fixture's JSON. */
export const fixture = (path: string): any => JSON.parse(fixtureText(path));

/** A jurisdiction whose view holds only the sections given: the words a test needs, and nothing of any place. */
export const jurisdictionOf = (sections: Record<string, unknown>): Jurisdiction =>
  ({
    view: { id: "test", name: "test", covers: [], test: true, profiles: [], ...sections },
    conflicts: [],
  }) as unknown as Jurisdiction;

/** The jurisdiction of held profiles combined. */
export function heldJurisdiction(...ids: string[]): Jurisdiction {
  const c = combine(ids as ProfileId[]);
  if (!c.ok) throw new Error("the held profiles do not combine");
  return { view: c.view, conflicts: c.conflicts };
}

/** Runs `f` with the network and the clock made to throw, so a pure reader shows it touches neither. */
export function untouched<T>(f: () => T): T {
  const g = globalThis as { fetch?: unknown };
  const saved = { fetch: g.fetch, now: Date.now };
  const boom = () => {
    throw new Error("touched");
  };
  g.fetch = boom;
  Date.now = boom;
  try {
    return f();
  } finally {
    g.fetch = saved.fetch;
    Date.now = saved.now;
  }
}

/** A captured document's text as a text reader hands it on: its document string, and, where its pages joined are that
 *  string, a locator placing each offset on its page; otherwise no position at all. */
export interface Captured {
  readonly text:
    | string
    | { readonly document: string; readonly pages?: readonly { readonly page: number; readonly text: string }[] };
}
export function flatten(doc: Captured): {
  text: string;
  locate: (offset: number) => { kind: string; ref: string; page: number } | null;
} {
  if (typeof doc.text === "string") return { text: doc.text, locate: () => null };
  const text = doc.text.document;
  const segments: { start: number; end: number; page: number }[] = [];
  let joined = "";
  for (const p of doc.text.pages ?? []) {
    if (!p.text) continue;
    if (joined.length) joined += "\n";
    segments.push({ start: joined.length, end: joined.length + p.text.length, page: p.page });
    joined += p.text;
  }
  const ok = joined === text;
  return {
    text,
    locate: (offset) => {
      if (!ok) return null;
      const s = segments.find((x) => offset >= x.start && offset < x.end);
      return s ? { kind: "pdf-page", ref: `p.${s.page + 1}`, page: s.page } : null;
    },
  };
}

/** Deep-freezes a value, so a test can show a reader writes nothing into what it was given. */
export function freeze<T>(o: T): T {
  if (o && typeof o === "object" && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) freeze(v);
  }
  return o;
}
