// How records held in tables answer a search, a count and "find in this", whatever they are of: each condition of the ask
// judged against a record as holding, not holding or undetermined; the looking bounded over what the caller may see;
// and the pages. Which records there are, in what order, and what the caller may see of them is the source's. Pure:
// nothing here reads storage or the clock.
import { bounds, type DateTime, localDay, type Validity, validAt, type When } from "@civicsmith/found-civil-time";
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import { type FieldCondition, wordsMatch } from "@civicsmith/found-query";
import type {
  CountAsk,
  FindAsk,
  FindCount,
  FindCursor,
  FindField,
  FindItem,
  FindPage,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";

/** Whether something asked holds of a record. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Stands = boolean | "undetermined";

/** What a record holds in a field, for judging and for ordering. A number says how it stands to the one asked, so an
 *  exact figure is never compared as a rounded one, and gives a number for ordering alone. A date is the instants it
 *  covers, in milliseconds, its end excluded, an open end `null`. */
export type Holding =
  | { readonly holds: "text"; readonly texts: readonly string[] }
  | { readonly holds: "keys"; readonly keys: readonly string[] }
  | { readonly holds: "grade"; readonly letter: string | null }
  | {
      readonly holds: "number";
      readonly stands: (asked: number) => "lower" | "equal" | "higher" | "undetermined";
      readonly order: number;
    }
  | { readonly holds: "date"; readonly from: number | null; readonly to: number | null }
  | { readonly holds: "undetermined" };

/** A record's place in its source's own order: a key, and the record's id where keys are equal. */
export type Place = { readonly at: string; readonly id: string };

/** A record the caller may see, as a search looks at it: what is costly to read is read only when asked for. */
export type Candidate = {
  readonly place: Place;
  readonly type: ObjectTypeName;
  /** The entities it concerns, as far as the caller sees them. */
  readonly concerns: () => readonly Id<string>[];
  /** The passages it rests on. */
  readonly cites: () => FindItem["cites"];
  /** The texts it shows. */
  readonly texts: () => readonly string[];
  /** What it holds in a declared field, or `null` where it holds nothing there. */
  readonly field: (name: string) => Holding | null;
  readonly valid: () => Validity | null;
  readonly shown: () => FindItem["shown"];
  readonly grounds: () => FindItem["grounds"];
};

/** Records in their source's own order, after a place, each one the caller may see and none twice. */
export type Source = (after: Place | null) => Iterable<Candidate>;

// ---- judging one record ----

/** The instants a typed date covers, in milliseconds: a day's in the zone, or an instant's second; `null` where no zone
 *  is held to read a day in. */
function spanOf(typed: string, zone: string | null): { readonly from: number; readonly to: number } | null {
  const day = !typed.includes("T");
  if (day && zone === null) return null;
  const span = bounds(day ? { value: typed, precision: "day", zone: zone as string } : typed);
  if ("refused" in span || span.earliest === null || span.latest === null) return null;
  return { from: Date.parse(span.earliest), to: Date.parse(span.latest) };
}

/** Both hold, one fails, or neither can be told. */
const both = (a: Stands, b: Stands): Stands =>
  a === false || b === false ? false : a === true && b === true ? true : "undetermined";

/** Whether what is certain when `holds` and ruled out when `fails` stands. */
const told = (holds: boolean, fails: boolean): Stands => (holds ? true : fails ? false : "undetermined");

type Compared = "=" | ">" | ">=" | "<" | "<=";

function dateStands(
  held: Extract<Holding, { holds: "date" }>,
  is: Compared,
  asked: { readonly from: number; readonly to: number },
): Stands {
  const from = held.from ?? Number.NEGATIVE_INFINITY;
  const to = held.to ?? Number.POSITIVE_INFINITY;
  switch (is) {
    case "=":
      return told(from >= asked.from && to <= asked.to, to <= asked.from || from >= asked.to);
    case ">":
      return told(from >= asked.to, to <= asked.to);
    case ">=":
      return told(from >= asked.from, to <= asked.from);
    case "<":
      return told(to <= asked.from, from >= asked.from);
    case "<=":
      return told(to <= asked.to, from >= asked.to);
  }
}

function numberStands(stands: "lower" | "equal" | "higher" | "undetermined", is: Compared): Stands {
  if (stands === "undetermined") return "undetermined";
  if (is === "=") return stands === "equal";
  if (stands === "equal") return is === ">=" || is === "<=";
  return stands === "higher" ? is === ">" || is === ">=" : is === "<" || is === "<=";
}

const LETTERS = ["A", "B", "C", "D"];

/** A grade is compared by its letter, A first, and one undetermined is matched only when asked by name. */
function gradeStands(letter: string | null, is: Compared, asked: string): Stands {
  if (asked === "undetermined") return letter === null;
  if (letter === null) return "undetermined";
  const [held, other] = [LETTERS.indexOf(letter), LETTERS.indexOf(asked)];
  return numberStands(held === other ? "equal" : held < other ? "lower" : "higher", is);
}

/** Whether a holding compares to one value as asked. */
function compares(held: Holding, is: Compared, asked: string | number, zone: string | null): Stands {
  switch (held.holds) {
    case "undetermined":
      return asked === "undetermined" ? true : "undetermined";
    case "text":
      return false;
    case "keys":
      return held.keys.includes(String(asked));
    case "grade":
      return gradeStands(held.letter, is, String(asked));
    case "number":
      return numberStands(held.stands(Number(asked)), is);
    case "date": {
      const span = spanOf(String(asked), zone);
      return span === null ? "undetermined" : dateStands(held, is, span);
    }
  }
}

/** Whether a condition on a field holds of what the record holds there: a field holding nothing matches nothing, and
 *  one undetermined matches no value and is said to be so. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function fieldStands(held: Holding | null, condition: FieldCondition, zone: string | null): Stands {
  if (held === null) return false;
  switch (condition.is) {
    case "present":
      return held.holds === "undetermined" || (held.holds === "grade" && held.letter === null) ? "undetermined" : true;
    case "matching":
      if (held.holds === "undetermined") return "undetermined";
      return held.holds === "text" && wordsMatch(condition.match, held.texts);
    case "between":
      return both(compares(held, ">=", condition.from, zone), compares(held, "<=", condition.to, zone));
    default:
      return compares(held, condition.is, condition.value, zone);
  }
}

/** The instants at which a bound of a validity begins and ends, or none where it states no time. */
function instantsOf(bound: Validity["valid"]["from"], valid: Validity["valid"]): readonly string[] {
  if (bound === null) return [];
  const spelled = typeof bound === "string" ? { value: bound } : bound;
  let when: When | null = spelled.at ?? null;
  if (spelled.value !== undefined && spelled.value !== null) {
    const precision = spelled.precision ?? valid.precision ?? "day";
    const zone = spelled.zone ?? valid.zone;
    if (precision === "instant") when = spelled.value;
    else when = zone === undefined ? null : ({ value: spelled.value, precision, zone } as DateTime);
  }
  if (when === null) return [];
  const span = bounds(when);
  return "refused" in span ? [] : [span.earliest, span.latest].filter((one): one is string => one !== null);
}

/** Whether a record holds on some day of those asked, both included, each judged by the one "valid at" read. How a
 *  validity stands changes only where one of its bounds begins or ends, so the days asked are judged at their own ends
 *  and at the days either side of each such moment. */
// canon:zxbwkb — Validity is read only through the engine's one "valid at" read
export function holdsDuring(
  valid: Validity | null,
  on: { readonly from: string; readonly to: string },
  zone: string | null,
): Stands {
  if (valid === null) return false;
  if (zone === null) return "undetermined";
  const days = new Set([on.from, on.to]);
  for (const bound of [valid.valid.from, valid.valid.to])
    for (const instant of instantsOf(bound, valid.valid))
      for (const moment of [Date.parse(instant), Date.parse(instant) - 1000]) {
        const day = localDay(new Date(moment).toISOString().replace(".000Z", "Z"), zone);
        if (typeof day === "string" && day >= on.from && day <= on.to) days.add(day);
      }
  let stands: Stands = false;
  for (const value of days) {
    const at = validAt(valid, { value, precision: "day", zone });
    if (at === "in") return true;
    if (at !== "out") stands = "undetermined";
  }
  return stands;
}

/** Whether a record is one asked for, with what is undetermined of it; `null` where it is not. */
function judge(
  candidate: Candidate,
  ask: CountAsk,
  zone: string | null,
): { readonly undeterminedAt: boolean; readonly undetermined: readonly string[] } | null {
  if (ask.types !== null && !ask.types.includes(candidate.type)) return null;
  const undetermined = new Set<string>();
  for (const condition of ask.fields) {
    const stands = fieldStands(candidate.field(condition.field), condition, zone);
    if (stands === false) return null;
    if (stands === "undetermined") undetermined.add(condition.field);
  }
  if (ask.terms !== null && !wordsMatch(ask.terms, candidate.texts())) return null;
  if (ask.documents !== null && !candidate.cites().some((one) => ask.documents?.includes(one.document))) return null;
  if (ask.entities !== null && !candidate.concerns().some((one) => ask.entities?.includes(one))) return null;
  const during = ask.on === null ? true : holdsDuring(candidate.valid(), ask.on, zone);
  return during === false ? null : { undeterminedAt: during === "undetermined", undetermined: [...undetermined] };
}

const itemOf = (candidate: Candidate, judged: NonNullable<ReturnType<typeof judge>>): FindItem => ({
  record: candidate.place.id as Id<string>,
  type: candidate.type,
  shown: candidate.shown(),
  concerns: candidate.concerns(),
  cites: candidate.cites(),
  grounds: candidate.grounds(),
  valid: candidate.valid(),
  ...judged,
});

// ---- positions ----

/** Where a page ended: the key and the id of the last record it looked at. Both are of a record the caller sees. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
type Position = { readonly key: string | number | null; readonly id: string };

type Order = FindAsk["order"];

/** A position as it is given out: in a field's order it names that order too, which its key means nothing without. */
const cursorOf = (at: Position, order: Order): FindCursor =>
  JSON.stringify([at.key, at.id, ...(order === null ? [] : [order.field, order.descending])]) as FindCursor;

/** A position this read made in the order asked, its key one `keyed` takes, or `null`. */
function positionOf(cursor: FindCursor, order: Order, keyed: (key: unknown) => boolean): Position | null {
  try {
    const read: unknown = JSON.parse(cursor);
    if (!Array.isArray(read) || typeof read[1] !== "string" || !keyed(read[0])) return null;
    const made = { key: read[0] as Position["key"], id: read[1] };
    return cursorOf(made, order) === cursor ? made : null;
  } catch {
    return null;
  }
}

/** Whether a key is one a field's order gives: a number where the field holds numbers or dates, else a text; or none. */
const keyedBy =
  (field: FindField | undefined) =>
  (key: unknown): boolean =>
    key === null || typeof key === (field?.holds === "number" || field?.holds === "date" ? "number" : "string");

const MALFORMED = { ok: false, code: "position_malformed" as ForeignCode } as const;

/** What a record is ordered by in a field, `null` where it holds nothing there or it is undetermined. */
function keyOf(held: Holding | null): string | number | null {
  switch (held?.holds) {
    case "text":
      return held.texts[0] ?? null;
    case "keys":
      return held.keys[0] ?? null;
    case "grade":
      return held.letter;
    case "number":
      return held.order;
    case "date":
      return held.from;
    default:
      return null;
  }
}

/** The order of two positions, those with no key last whichever way is asked, and equal keys by id. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
function inOrder(a: Position, b: Position, descending: boolean): number {
  if (a.key !== b.key) {
    if (a.key === null) return 1;
    if (b.key === null) return -1;
    return a.key < b.key === descending ? 1 : -1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

// ---- the three reads ----

/** A page of the records asked for, in the source's own order or in a field's. In the source's own order a look takes up
 *  where the last one ended, so a bounded page is followed by the rest. In a field's, the records of one look are
 *  ordered, and what lies past its bound is not among them on any page, which each page says. A position made in another
 *  order, or whose key is not of the form `places` states or the field of `fields` ordered by holds, is none this read
 *  made. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function find(
  source: Source,
  ask: FindAsk,
  zone: string | null,
  most: number,
  places: RegExp,
  fields: readonly FindField[],
): Outcome<FindPage, ForeignCode> {
  const { order } = ask;
  const keyed =
    order === null
      ? (key: unknown) => typeof key === "string" && places.test(key)
      : keyedBy(fields.find((one) => one.name === order.field));
  const after = ask.after === null ? null : positionOf(ask.after, order, keyed);
  if (ask.after !== null && after === null) return MALFORMED;
  if (order !== null) return { ok: true, value: ordered(source, ask, order, after, zone, most) };
  const items: FindItem[] = [];
  let place = after as { readonly key: string; readonly id: string } | null;
  let looked = 0;
  for (const candidate of source(place === null ? null : { at: place.key, id: place.id })) {
    if (looked === most)
      return { ok: true, value: { items, next: cursorOf(place as Position, null), scanned: "bounded" } };
    looked++;
    const judged = judge(candidate, ask, zone);
    if (judged !== null) {
      if (items.length === ask.limit)
        return { ok: true, value: { items, next: cursorOf(place as Position, null), scanned: "whole" } };
      items.push(itemOf(candidate, judged));
    }
    place = { key: candidate.place.at, id: candidate.place.id };
  }
  return { ok: true, value: { items, next: null, scanned: "whole" } };
}

function ordered(
  source: Source,
  ask: FindAsk,
  order: NonNullable<Order>,
  after: Position | null,
  zone: string | null,
  most: number,
): FindPage {
  const found: { readonly at: Position; readonly item: () => FindItem }[] = [];
  let looked = 0;
  let bounded = false;
  for (const candidate of source(null)) {
    if (looked === most) {
      bounded = true;
      break;
    }
    looked++;
    const judged = judge(candidate, ask, zone);
    if (judged === null) continue;
    const at = { key: keyOf(candidate.field(order.field)), id: candidate.place.id };
    if (after === null || inOrder(at, after, order.descending) > 0)
      found.push({ at, item: () => itemOf(candidate, judged) });
  }
  found.sort((a, b) => inOrder(a.at, b.at, order.descending));
  const page = found.slice(0, ask.limit);
  const last = page.at(-1);
  return {
    items: page.map((one) => one.item()),
    next: found.length > page.length && last !== undefined ? cursorOf(last.at, order) : null,
    scanned: bounded ? "bounded" : "whole",
  };
}

/** How many records the ask matches, those undetermined in it counted apart, over at most `most` the caller sees. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function count(source: Source, ask: CountAsk, zone: string | null, most: number): FindCount {
  let [n, undetermined, looked] = [0, 0, 0];
  for (const candidate of source(null)) {
    if (looked === most) return { n, undetermined, bounded: true };
    looked++;
    const judged = judge(candidate, ask, zone);
    if (judged === null) continue;
    if (judged.undeterminedAt || judged.undetermined.length > 0) undetermined++;
    else n++;
  }
  return { n, undetermined, bounded: false };
}

/** The records given, in their order, that cite a passage asked or a part of one, each once at each passage: over at most
 *  `most` of those given. */
export function recordedAt(given: Iterable<RecordedAt>, ask: RecordedAtAsk, most: number): RecordedAtAnswer {
  const asked = ask.extents.flatMap((extent): Extent[] => {
    const read = readExtent(extent);
    return read.ok ? [read.extent] : [];
  });
  const items: RecordedAt[] = [];
  const seen = new Set<string>();
  let looked = 0;
  for (const one of given) {
    if (looked === most) return { items, bounded: true };
    looked++;
    const read = readExtent(one.extent);
    if (!read.ok || !asked.some((extent) => extentCovers(extent, read.extent))) continue;
    const key = `${one.record} ${canonicalExtent(read.extent)}`;
    if (seen.has(key)) continue;
    if (items.length === ask.limit) return { items, bounded: true };
    seen.add(key);
    items.push(one);
  }
  return { items, bounded: false };
}

/** A closed or an id field's holding: its values, or nothing where there is none. */
export const keys = (...values: readonly (string | null | undefined)[]): Holding | null => {
  const held = values.filter((one): one is string => typeof one === "string");
  return held.length === 0 ? null : { holds: "keys", keys: held };
};

/** When a row was recorded: the millisecond its instant names. */
export const madeAt = (instant: string): Holding => {
  const at = Date.parse(instant);
  return { holds: "date", from: at, to: at + 1 };
};

/** A field declared by its name and what it holds, ordered on unless it may hold several values. */
export const field = (
  name: string,
  holds: FindField["holds"],
  more: { readonly values?: readonly string[]; readonly sortable?: boolean } = {},
): FindField =>
  Object.freeze({
    name,
    holds,
    sortable: more.sortable ?? true,
    ...(more.values === undefined ? {} : { values: more.values }),
  });

/** The parts a record shows, those it holds nothing for left out. */
export const parts = (
  given: Readonly<Record<string, string | number | boolean | null | undefined>>,
): FindItem["shown"] =>
  Object.entries(given).flatMap(([part, value]) => (value === undefined ? [] : [{ part, value }]));
