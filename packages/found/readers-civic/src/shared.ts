// What every reader shares: the jurisdiction's words read as patterns, the refusal for size, and the diff of two
// readings' rows by key.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import type { Change, ChangeCode, Locate, OverLimit, Position } from "../contract.ts";

export type Obj = { readonly [key: string]: unknown };
export const isObj = (v: unknown): v is Obj => v !== null && typeof v === "object" && !Array.isArray(v);
export const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** A size over a limit, as the refusal states it. */
export function overLimit(key: BoundKey, limit: number, size: number): OverLimit {
  return { ok: false, code: "over_limit", key, limit, size };
}

/** One vocabulary key's entries in the jurisdiction's view, or none. A view without the key means no local
 *  recognition, never a default. */
export function vocabulary(jurisdiction: Jurisdiction, key: string): readonly Obj[] {
  const v = jurisdiction?.view?.vocabulary;
  const list = isObj(v) ? v[key] : null;
  return Array.isArray(list) ? list.filter(isObj) : [];
}

/** Compiles one profile pattern `{re, flags}`, `wrap` turning its source into the expression the reader needs and
 *  `extra` adding the reader's flags; only the profile's own `i` and `u` are kept. A pattern that does not compile is
 *  skipped: the validator refuses such a profile upstream, and a reader must not fail on one that slipped through.
 *  Compiled per call: no compiled pattern outlives the request. */
export function compile(p: unknown, wrap?: ((src: string) => string) | null, extra = ""): RegExp | null {
  if (!isObj(p) || typeof p.re !== "string" || !p.re.length) return null;
  const own = String(p.flags ?? "").replace(/[^iu]/g, "");
  const flags = [...new Set((own + extra).split(""))].join("");
  try {
    return new RegExp(wrap ? wrap(p.re) : p.re, flags);
  } catch {
    return null;
  }
}

/** The compiled patterns of one vocabulary key, each wrapped the same way. */
export function patterns(
  jurisdiction: Jurisdiction,
  key: string,
  wrap?: (src: string) => string,
  extra = "",
): RegExp[] {
  const out: RegExp[] = [];
  for (const e of vocabulary(jurisdiction, key)) {
    const re = compile(e.pattern, wrap, extra);
    if (re) out.push(re);
  }
  return out;
}

/** A pattern placed inside prose: bounded by anything but a letter or digit. */
export const IN_PROSE = (re: string): string => `(?<![A-Za-z0-9])(${re})(?![A-Za-z0-9])`;

/** Whether a pattern matches, from the start of the string whatever its last use. */
export function hits(re: RegExp, s: string): boolean {
  re.lastIndex = 0;
  const r = re.test(s);
  re.lastIndex = 0;
  return r;
}

/** The position the caller's locator gives an offset; `null` where it cannot say, throws, or none was given. */
export function at(locate: Locate | undefined, offset: number | null): Position | null {
  if (typeof locate !== "function" || offset === null || !Number.isInteger(offset)) return null;
  try {
    return locate(offset) ?? null;
  } catch {
    return null;
  }
}

/** A row as a diff reads it: its key and its facts. */
export interface Keyed {
  readonly key: string;
  readonly facts: Readonly<Record<string, JsonValue>>;
}

/** Two rows' facts that read otherwise, each with what it read before and now. */
export interface Moved {
  readonly fact: string;
  readonly was: JsonValue;
  readonly now: JsonValue;
}

/** Two sets of rows diffed by key: the rows gone, the rows added, and the rows whose facts moved. Facts compare by
 *  their JSON form, so key order and an absent fact against `null` read the same. */
export function diff<T extends Keyed>(
  before: readonly T[],
  after: readonly T[],
): { gone: T[]; appeared: T[]; altered: { was: T; now: T; moved: Moved[] }[] } {
  const b = new Map<string, T>();
  for (const r of before) if (!b.has(r.key)) b.set(r.key, r);
  const a = new Map<string, T>();
  for (const r of after) if (!a.has(r.key)) a.set(r.key, r);
  const gone: T[] = [];
  const appeared: T[] = [];
  const altered: { was: T; now: T; moved: Moved[] }[] = [];
  for (const [k, was] of b) {
    const now = a.get(k);
    if (!now) {
      gone.push(was);
      continue;
    }
    const moved: Moved[] = [];
    for (const f of new Set([...Object.keys(was.facts), ...Object.keys(now.facts)])) {
      const w = was.facts[f] ?? null;
      const n = now.facts[f] ?? null;
      if (canonical(w) !== canonical(n)) moved.push({ fact: f, was: w, now: n });
    }
    if (moved.length) altered.push({ was, now, moved });
  }
  for (const [k, now] of a) if (!b.has(k)) appeared.push(now);
  return { gone, appeared, altered };
}

/** A value's JSON with its objects' keys sorted, so two readings that differ only in key order compare equal. */
export function canonical(v: JsonValue | undefined): string {
  if (v === undefined) return "null";
  if (Array.isArray(v)) return `[${v.map((x) => canonical(x)).join(",")}]`;
  if (v !== null && typeof v === "object") {
    const o = v as { readonly [key: string]: JsonValue };
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

// The order a comparison lists its changes in: what a member watching the list most needs to see first. The grades
// are the event catalogue's; this is only a stable order.
const ORDER: readonly ChangeCode[] = [
  "delisted",
  "possibly_delisted",
  "cancelled",
  "rescheduled",
  "status_changed",
  "outcome_changed",
  "renamed",
  "item_changed",
  "item_added",
  "scheduled",
  "agenda_published",
  "minutes_published",
];

/** Changes in the comparison's order, each kind's changes kept in the order found. */
export function ordered(changes: Change[]): Change[] {
  return changes
    .map((c, i) => ({ c, i }))
    .sort((x, y) => ORDER.indexOf(x.c.change) - ORDER.indexOf(y.c.change) || x.i - y.i)
    .map((x) => x.c);
}

/** One change. */
export function change(
  code: ChangeCode,
  key: string | null,
  field: string | null,
  was: JsonValue,
  now: JsonValue,
  counterpart?: string,
): Change {
  return counterpart === undefined
    ? { change: code, key, field, was, now }
    : { change: code, key, field, was, now, counterpart };
}
