// The lane of passages: the units of documents' text, found by their words, their kind of part, whose text they are
// and whether the file hides them.
import { conditionStands, keysHeld, wordsMatch } from "@civicsmith/found-query";
import { type UnitNumber, type UnitShown, unitsNamed } from "@civicsmith/intake-text";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import type { Call } from "./call.ts";
import { verdictOf } from "./facts.ts";
import { type Fragment, fragment, joinedBy } from "./gate.ts";
import { countersIn, ranked, soughtByWays } from "./index-look.ts";
import { documentParts, meets, meetsAny, type Verdict } from "./judging.ts";
import type { Found, Look, LookIn } from "./looking.ts";
import type { Asked, Way } from "./plan.ts";
import { DOCUMENT, UNIT, UNIT_WORDS } from "./tables.ts";
import { type Counted, countsIn } from "./tokens.ts";
import { idOf, isSet, LOOK_CHARS, LOOK_THINGS, written } from "./values.ts";

/** A unit as the index holds it: its words as kept, and how many of them stand before its text and are another's. */
export type UnitHeld = {
  readonly number: number;
  readonly document: Id<string>;
  readonly unit: UnitNumber;
  readonly kind: UnitShown["kind"];
  readonly says: UnitShown["says"];
  readonly hidden: boolean;
  readonly machineRead: boolean;
  readonly kept: string;
  readonly lead: number;
};

const unitFrom = (row: Row): UnitHeld => ({
  number: Number(row.unit_no),
  document: idOf(row.document),
  unit: Number(row.unit) as UnitNumber,
  kind: String(row.kind) as UnitShown["kind"],
  says: isSet(row.envelope) ? "envelope" : "document",
  hidden: isSet(row.hidden),
  machineRead: isSet(row.machine),
  kept: String(row.words),
  lead: Number(row.lead),
});

const ROWS = 100;

const partHolds = (unit: UnitHeld, name: string) =>
  name === "part" ? keysHeld(unit.kind) : name === "says" ? keysHeld(unit.says) : keysHeld(unit.hidden ? "yes" : "no");

/** What a unit holds in a part of `passage:`. */
export const unitHolds = partHolds;

/** The start of a unit's words that are its own, in what is kept of it. */
function ownFrom({ kept, lead }: UnitHeld): number {
  let from = 0;
  for (let n = 0; n < lead; n++) {
    const space = kept.indexOf(" ", from);
    if (space < 0) return kept.length;
    from = space + 1;
  }
  return from;
}

/** Whether some word looked for stands in the unit itself, and not only in what stands before it. */
const touches = (unit: UnitHeld, counters: readonly string[]): boolean =>
  unit.lead === 0 ||
  counters.some((term) => {
    const own = ownFrom(unit);
    const text = ` ${unit.kept} `;
    // The last place a term stands is tried: one that ends within the unit is its own.
    const at = text.lastIndexOf(term);
    return at >= 0 && at + term.trim().length > own;
  });

function ownVerdict(call: Call, unit: UnitHeld, part: Asked, isExact: boolean, counters: readonly string[]): Verdict {
  if (part.by === "field") {
    if (part.on === null) return part.not ? false : [];
    return verdictOf(conditionStands(partHolds(unit, part.on.field), part.on, call.zone), part);
  }
  const holds = isExact || wordsMatch(part.words, [unit.kept]);
  return holds && (counters.length === 0 || touches(unit, counters)) ? [] : false;
}

/** The parts of `passage:` every unit found must meet, as conditions the engine judges. */
function columnsAsked(ways: readonly Way[]): readonly Fragment[] {
  const [way] = ways;
  if (way === undefined || ways.length > 1) return [];
  return way.flatMap((part): Fragment[] => {
    if (part.by === "words" || part.of === "document" || part.not || part.on?.is !== "=") return [];
    const { value } = part.on;
    if (part.on.field === "part") return [fragment`u.kind = ${value}`];
    if (part.on.field === "says") return [fragment`u.envelope = ${value === "envelope" ? 1 : 0}`];
    return [fragment`u.hidden = ${value === "yes" ? 1 : 0}`];
  });
}

/** The units of a few that aren't kept from the call, by their places, which only `intake/text` has. They are told apart
 *  before any is counted, so that where a page ends says nothing of the others. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:m3nb22 — A count is a disclosure
function notKept(call: Call, units: readonly UnitHeld[]): readonly UnitHeld[] {
  const asked = units.filter(({ document }) => call.keptIn(document) !== null);
  if (asked.length === 0) return units;
  const named = unitsNamed(
    call.state.given.text,
    call.ctx,
    asked.map(({ document, unit }) => ({ document, unit })),
  );
  const kept = new Set(asked.filter((_, n) => named[n] === null));
  return units.filter((unit) => !kept.has(unit));
}

type Read = (after: JsonValue, limit: number) => readonly UnitHeld[];

/** Reads units of the readings that are current, through the call's sight: those the words are in, the last indexed
 *  first; or, where no words are asked, by document and place. */
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:w68hrt — Document text is visible to members only, and the public checking surface never reads it
function reader(call: Call, { ask, ways, batch }: Look, sought: string | null): Read {
  const { scope } = ask;
  const conditions = [
    fragment`u.reading = d.reading`,
    ...columnsAsked(ways),
    ...(batch.documents === null
      ? []
      : [fragment`u.document IN (SELECT value FROM json_each(${written(batch.documents)}))`]),
    ...(scope.since === null
      ? []
      : [
          fragment`(julianday(d.changed) > julianday(${scope.since}) OR d.document IN (SELECT value FROM json_each(${call.fresh.ofDocuments.opened})))`,
        ]),
    ...(scope.awaiting
      ? [
          fragment`((d.state = 'collected' AND d.set_aside = 0) OR d.document IN (SELECT value FROM json_each(${call.fresh.ofDocuments.opened})))`,
        ]
      : []),
  ];
  const rows = (past: Fragment, words: readonly Fragment[], order: Fragment, limit: number): readonly UnitHeld[] =>
    call
      .textRows(
        (gate) =>
          fragment`SELECT u.*, w.words AS words FROM ${UNIT_WORDS} AS w JOIN ${UNIT} AS u ON u.unit_no = w.rowid JOIN ${DOCUMENT} AS d ON d.document = u.document WHERE ${joinedBy([...words, past, gate.documents("d"), ...conditions], " AND ")} ORDER BY ${order} LIMIT ${limit}`,
      )
      .map(unitFrom);
  if (sought !== null)
    return (after, limit) =>
      rows(
        after === null ? fragment`1 = 1` : fragment`w.rowid < ${Number(after)}`,
        [fragment`w.words MATCH ${sought}`],
        fragment`w.rowid DESC`,
        limit,
      );
  return (after, limit) => {
    const [document, unit] = (after ?? ["", 0]) as readonly [string, number];
    return rows(
      fragment`(u.document > ${document} OR (u.document = ${document} AND u.unit > ${unit}))`,
      [],
      fragment`u.document, u.unit`,
      limit,
    );
  };
}

/** Whether what is asked of the units is asked of the engine alone and whole. */
const isWhole = (ways: readonly Way[]): boolean => ways.length === 1 && soughtByWays(ways)?.exact === true;

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const lookInPassages: LookIn<UnitHeld> = (call, look) => {
  const { ways, earlier, ask } = look;
  const isRanked = ask.order.by === "relevance";
  const sought = soughtByWays(ways)?.match ?? null;
  const read = reader(call, look, sought);
  const isExact = isWhole(ways);
  const counters = countersIn(ways);
  const parts = documentParts([...ways, ...earlier]);
  const found: (Found<UnitHeld> & { readonly counted: Counted | null })[] = [];
  const placeOf = (unit: UnitHeld): JsonValue => (sought !== null ? unit.number : [unit.document, unit.unit]);
  let through = 0;
  let characters = 0;
  let last: JsonValue = look.from;
  for (;;) {
    const units = read(last, ROWS);
    call.facts.usable(units.map(({ document }) => document));
    const seen = units.filter(({ document }) => call.facts.isUsable(document));
    call.facts.ready(
      parts,
      seen.map(({ document }) => document),
    );
    const given = new Set(notKept(call, seen));
    for (const unit of units) {
      last = placeOf(unit);
      if (!given.has(unit)) continue;
      const row = call.facts.rows.of(unit.document);
      if (row === null || !ask.scope.admitsDocument(row)) continue;
      through += 1;
      characters += unit.kept.length;
      const own = (exact: boolean) => (part: Asked) => ownVerdict(call, unit, part, exact, counters);
      const verdict = meetsAny(ways, (way) => meets(call, way, own(isExact), [unit.document]));
      if (verdict === false) continue;
      if (earlier.some((way) => meets(call, way, own(false), [unit.document]) !== false)) continue;
      const counted = isRanked ? { counts: countsIn(unit.kept, counters), length: unit.kept.length / 6 } : null;
      const place = isRanked ? {} : { at: last };
      found.push({ id: `${unit.document} ${unit.unit}`, thing: unit, undetermined: verdict, counted, ...place });
      if (!isRanked && found.length > look.enough) return { found, cut: false, next: last };
    }
    if (units.length < ROWS) return { found: isRanked ? ranked(found) : found, cut: false, next: null };
    if (through >= LOOK_THINGS || characters >= LOOK_CHARS)
      return { found: isRanked ? ranked(found) : found, cut: true, next: last };
  }
};
