// What content types share: entities with stable keys, their diff, the two kinds of connection, and the measured
// apparatus for telling a document's kind from a reference to that kind.

import type { Diff, Entity, Facts, Referential, SourceRef, Stretch, Temporal, TemporalWhy } from "../../contract.ts";

/** A text collapsed to one line of single-spaced words, for matching a phrase a producer may wrap anywhere. */
export function flatten(text: string): string {
  return String(text ?? "").replace(/\s+/g, " ");
}

/** How many lines, trimmed, match `re`. A masthead is page furniture and recurs once per page; a reference to a kind
 *  occurs once or twice, so a type asks for the count. A one-page document names itself once and is told from a
 *  reference by nothing here, so every type keeps a path to likely on other evidence. */
export function selfNaming(text: string, re: RegExp): number {
  let n = 0;
  for (const line of String(text ?? "").split(/\r?\n/)) if (re.test(line.trim())) n++;
  return n;
}

/** The smallest count `selfNaming` takes for furniture: three cannot be one wrapped title plus one prose mention. */
export const furnitureRecurs = 3;

/** An entity a content type found. `key` is one the source assigned (an id in an address, a file number), never a
 *  position in a list or a person's name. `source` is only what the locator answered. */
export function entity(
  key: string,
  kind: string,
  label: string | null,
  facts: Facts,
  source?: SourceRef | null,
  stretch?: Stretch,
): Entity {
  const e: { -readonly [K in keyof Entity]: Entity[K] } = { key: String(key), kind, label, facts };
  if (source) e.source = source;
  if (stretch) e.stretch = stretch;
  return e;
}

/** A reference read again is another occurrence of the one entity: `occurrences` holds every place it was read, the
 *  first included, once a second exists. */
export function readAgain(e: Entity, source: SourceRef | null, stretch?: Stretch): void {
  const w = e as unknown as { occurrences?: (SourceRef | null)[]; source?: SourceRef; stretchesAgain?: Stretch[] };
  if (!Array.isArray(w.occurrences)) w.occurrences = [w.source ?? null];
  w.occurrences.push(source ?? null);
  if (stretch) {
    w.stretchesAgain ??= [];
    w.stretchesAgain.push(stretch);
  }
}

const show = (v: unknown): string => (v !== null && typeof v === "object" ? JSON.stringify(v) : String(v));

/** Two entity sets diffed by key, naming which facts moved. */
export function diffEntities(before: readonly Entity[], after: readonly Entity[]): Diff {
  const b = new Map(before.map((e) => [e.key, e]));
  const a = new Map(after.map((e) => [e.key, e]));
  const gone: Entity[] = [];
  const appeared: Entity[] = [];
  const altered: Diff["altered"][number][] = [];
  for (const [k, was] of b) {
    const now = a.get(k);
    if (!now) {
      gone.push(was);
      continue;
    }
    const moved: { fact: string; was: Facts[string]; now: Facts[string] }[] = [];
    for (const f of new Set([...Object.keys(was.facts), ...Object.keys(now.facts)]))
      if (show(was.facts[f]) !== show(now.facts[f]))
        moved.push({ fact: f, was: was.facts[f] ?? null, now: now.facts[f] ?? null });
    if (moved.length) altered.push({ entity: now, was, moved });
  }
  for (const [k, now] of a) if (!b.has(k)) appeared.push(now);
  return { gone, appeared, altered, beforeCount: b.size, afterCount: a.size };
}

/** How many entities of `a` are in `b` with the same facts. */
export function intactCount(a: readonly Entity[], b: readonly Entity[]): number {
  // By key and facts in one map, so the work grows with the number of entities, not with its square.
  const held = new Set(b.map((x) => `${x.key}\u0000${JSON.stringify(x.facts)}`));
  return a.filter((e) => held.has(`${e.key}\u0000${JSON.stringify(e.facts)}`)).length;
}

export function referential(from: string, to: string, relation: string): Referential {
  return { connection: "referential", from, to, relation };
}

/** A sequence; `expectedBy` turns an absence into a fact with a date on it. */
export function temporal(
  from: string,
  to: string | null,
  relation: string,
  {
    at = null,
    expectedBy = null,
    why,
  }: { readonly at?: string | null; readonly expectedBy?: string | null; readonly why?: TemporalWhy } = {},
): Temporal {
  return { connection: "temporal", from, to, relation, at, expectedBy, ...(why ? { why } : {}) };
}
