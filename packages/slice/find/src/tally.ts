// How the text of the documents in scope stands, beside an answer about passages.
import type { TextRepair } from "@civicsmith/intake-acquisition";
import type { NothingReads } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Cut, TextTally } from "../contract.ts";
import type { Call } from "./call.ts";
import { fragment } from "./gate.ts";
import { documentParts, meets, meetsAny } from "./judging.ts";
import { cutsOf, distinct } from "./looking.ts";
import { type At, keyset, merged } from "./ordering.ts";
import type { Way } from "./plan.ts";
import { type DocumentHeld, documentFrom } from "./reading.ts";
import type { Scope } from "./scope.ts";
import type { TextStands } from "./standing.ts";
import { DOCUMENT } from "./tables.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { inGroups, LOOK_THINGS, NARROWED_MAX, TALLY_MAX, written } from "./values.ts";

const ROWS = 200;

/** The documents carried over from where the call looks or from the owners a query asks, with what cut them; `null` for
 *  every document. */
function carried(
  call: Call,
  ways: readonly Way[],
  scope: Scope,
): { readonly among: readonly Id<string>[] | null; readonly cuts: readonly Cut[] } {
  const named = scope.documents;
  if (named !== null)
    return { among: named.slice(0, NARROWED_MAX), cuts: named.length > NARROWED_MAX ? [{ by: "within" }] : [] };
  const cuts: Cut[] = [];
  const among = new Set<Id<string>>();
  for (const way of ways) {
    const part = documentParts([way]).find(({ owner }) => owner !== null);
    if (part === undefined || part.owner === null) return { among: null, cuts: [] };
    const { documents, next } = call.facts.narrowed(part, null);
    const lacking = documents.filter((document) => !among.has(document));
    const room = NARROWED_MAX - among.size;
    for (const document of lacking.slice(0, room)) among.add(document);
    if (next !== null || lacking.length > room) cuts.push({ by: "narrowing", lane: part.owner });
  }
  return { among: [...among], cuts };
}

/** The documents the call sees, the last to enter first. */
function* byEntry(call: Call, among: readonly Id<string>[] | null): Generator<DocumentHeld> {
  const by = fragment`d.entered`;
  const id = fragment`d.document`;
  const only =
    among === null ? fragment`1 = 1` : fragment`d.document IN (SELECT value FROM json_each(${written(among)}))`;
  yield* merged(
    (after, limit) => {
      const { past, order } = keyset(by, id, true, after);
      return call
        .documentRows(
          (gate) =>
            fragment`SELECT d.* FROM ${DOCUMENT} AS d WHERE d.told = 1 AND ${gate.documents("d")} AND ${only} AND ${past} ORDER BY ${order} LIMIT ${limit}`,
        )
        .map(documentFrom);
    },
    [...call.fresh.documents.values()].filter(({ document }) => among === null || among.includes(document)),
    ({ entered, document }): At => [entered, document],
    true,
    null,
    ROWS,
  );
}

const countAll = (call: Call): number =>
  Number(
    call.documentRows(
      (gate) => fragment`SELECT COUNT(*) AS n FROM ${DOCUMENT} AS d WHERE d.told = 1 AND ${gate.documents("d")}`,
    )[0]?.n ?? 0,
  ) + call.fresh.documents.size;

/** The documents of which a query could hold whatever their text says, the last to enter first and at most as many as
 *  a tally counts, with how many there are and what kept some from being looked at. */
// canon:gvmfpz — The tally is taken over what the other arms put in scope, never over what the text search matched
function inScope(
  call: Call,
  ways: readonly Way[],
  scope: Scope,
): { readonly first: readonly Id<string>[]; readonly n: number; readonly cuts: readonly Cut[] } {
  const parts = documentParts(ways);
  const isEvery = scope.documents === null && scope.since === null && !scope.awaiting;
  const { among, cuts } = parts.length === 0 && isEvery ? { among: null, cuts: [] } : carried(call, ways, scope);
  const isCounted = parts.length === 0 && isEvery;
  const first: Id<string>[] = [];
  let [n, through] = [0, 0];
  for (const group of grouped(byEntry(call, among))) {
    const ids = group.map(({ document }) => document);
    call.facts.ready(parts, ids);
    for (const row of group) {
      if (!scope.admitsDocument(row)) continue;
      through += 1;
      if (through > LOOK_THINGS) return { first, n, cuts: distinct([...cuts, { by: "own_bound" }]) };
      if (meetsAny(ways, (way) => meets(call, way, () => [], [row.document])) === false) continue;
      n += 1;
      if (first.length < TALLY_MAX) first.push(row.document);
      else if (isCounted) return { first, n: countAll(call), cuts: [] };
    }
  }
  return { first, n, cuts: distinct([...cuts, ...cutsOf(call, ways)]) };
}

function* grouped<T>(all: Iterable<T>): Generator<readonly T[]> {
  let group: T[] = [];
  for (const one of all) {
    group.push(one);
    if (group.length < ROWS) continue;
    yield group;
    group = [];
  }
  if (group.length > 0) yield group;
}

/** How often each word was counted, most first. */
const byWhy = <W extends string>(counted: ReadonlyMap<W, number>) =>
  [...counted].map(([why, documents]) => ({ why, documents })).sort((a, b) => b.documents - a.documents);

/** What is in scope, where an owner that cannot say how its part stands leaves it undetermined of every document, which
 *  are then all among them. */
// canon:8ghvb1 — Undetermined is a first-class answer
function inScopeAsTold(call: Call, ways: readonly Way[], scope: Scope): ReturnType<typeof inScope> {
  try {
    return inScope(call, ways, scope);
  } catch (error) {
    if (!(error instanceof LaneUnreadable)) throw error;
    const told = ways.map((way) =>
      way.filter((part) => part.by === "words" || part.of === "own" || part.owner !== error.lane),
    );
    return inScopeAsTold(call, told, scope);
  }
}

// canon:9b7n7z — Tally
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
export function tallyOf(call: Call, ways: readonly Way[], scope: Scope): TextTally {
  const { first, n, cuts } = inScopeAsTold(call, ways, scope);
  const alone = { whole: 0, underway: 0, not_yet: 0, uncaptured: 0 };
  const whys = { part: new Map(), none: new Map(), held: new Map() } as {
    readonly [K in "part" | "none" | "held"]: Map<Extract<TextStands, { stands: K }>["why"], number>;
  };
  const better = new Map<TextRepair, number>();
  let [undetermined, membersOnly] = [0, 0];
  let nothingReads: NothingReads | null = null;
  for (const group of inGroups(first, ROWS)) {
    call.facts.texts.ready(group);
    for (const document of group) {
      if (call.keptIn(document) !== null) membersOnly += 1;
      const [told, text] = [call.facts.texts.of(document), call.facts.textOf(document)];
      if (told === null || text === null) {
        undetermined += 1;
        continue;
      }
      if ("why" in text) {
        const counted: Map<string, number> = whys[text.stands];
        counted.set(text.why, (counted.get(text.why) ?? 0) + 1);
      } else alone[text.stands] += 1;
      for (const why of told.better) better.set(why, (better.get(why) ?? 0) + 1);
      const { state } = told;
      const stalled = state.text === "waiting" || state.text === "reading" ? state.stalled : null;
      if (stalled !== null && stalled.next === null) nothingReads = stalled.code as NothingReads;
    }
  }
  const isAll =
    cuts.length === 0 &&
    first.length === n &&
    alone.underway + alone.not_yet + undetermined + whys.part.size + whys.held.size === 0 &&
    [...whys.none.keys()].every((why) => why === "no_text");
  return {
    inScope: n,
    cuts,
    counted: first.length,
    whole: alone.whole,
    part: byWhy(whys.part),
    underway: alone.underway,
    none: byWhy(whys.none),
    notYet: alone.not_yet,
    held: byWhy(whys.held),
    uncaptured: alone.uncaptured,
    undetermined,
    readBetter: byWhy(better),
    nothingReads,
    ...(membersOnly === 0 ? {} : { membersOnly }),
    // A caller told of no text kept inside the team is told that some was left out, so not all was searched for them.
    allSearched: isAll && membersOnly === 0,
  };
}
