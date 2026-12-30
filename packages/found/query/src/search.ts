// How records held in tables answer a search and its count, whatever they are of: each condition of the ask judged
// against a record as holding, not holding or undetermined; the look bounded over what the caller may see; and the
// pages. Which records there are, in what order, and what the caller may see of them is the source's.
import { bounds, type DateTime, localDay, type Validity, validAt, type When } from "@civicsmith/found-civil-time";
import type {
  Comparison,
  FieldCondition,
  Holding,
  Look,
  Marked,
  PageAsk,
  PagePlace,
  QueryField,
  SearchAsk,
  SearchCount,
  Searched,
  SearchPage,
  SearchSource,
  Stands,
} from "../contract.ts";
import { wordsMatch } from "./match.ts";

/** Milliseconds, the end excluded. */
type Span = { readonly from: number; readonly to: number };

const DAY = 86_400_000;

// ---- what a record holds ----

/** The instants a day or an instant covers: a day's in its zone; an instant's second, or its millisecond where it is
 *  written with one; `null` where civil time cannot read it. */
function instants(when: When): { readonly from: number | null; readonly to: number | null } | null {
  if (typeof when === "string" && when.includes(".")) {
    const at = Date.parse(when);
    return Number.isNaN(at) ? null : { from: at, to: at + 1 };
  }
  const span = bounds(when);
  if ("refused" in span) return null;
  const at = (instant: string | null) => (instant === null ? null : Date.parse(instant));
  return { from: at(span.earliest), to: at(span.latest) };
}

export function dateHeld(when: When | null): Holding {
  const span = when === null ? null : instants(when);
  if (span === null) return { holds: "undetermined" };
  return { holds: "date", ...span, order: span.from ?? Number.NEGATIVE_INFINITY };
}

export const instantHeld = (instant: string): Holding => {
  const at = Date.parse(instant);
  return { holds: "date", from: at, to: at + 1 };
};

export function keysHeld(...values: readonly (string | null | undefined)[]): Holding | null {
  const keys = values.filter((one): one is string => typeof one === "string");
  return keys.length === 0 ? null : { holds: "keys", keys };
}

export const numberHeld = (held: number): Holding => ({
  holds: "number",
  order: held,
  stands: (asked) => (held < asked ? "lower" : held > asked ? "higher" : "equal"),
});

// ---- judging one condition ----

/** The instants a typed date covers: a day's in the zone, or an instant's second; `null` where no zone is held to read
 *  a day in. */
function spanOf(typed: string, zone: string | null): Span | null {
  const day = !typed.includes("T");
  if (day && zone === null) return null;
  const span = instants(day ? { value: typed, precision: "day", zone: zone as string } : typed);
  return span === null || span.from === null || span.to === null ? null : { from: span.from, to: span.to };
}

/** Both hold, one fails, or neither can be told. */
const both = (a: Stands, b: Stands): Stands =>
  a === false || b === false ? false : a === true && b === true ? true : "undetermined";

/** Whether what is certain when `holds` and ruled out when `fails` stands. */
const told = (holds: boolean, fails: boolean): Stands => (holds ? true : fails ? false : "undetermined");

type Compared = "=" | Comparison;

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function dateStands(
  held: { readonly from: number | null; readonly to: number | null },
  is: Compared,
  asked: Span,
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

/** Whether a stretch of whole days compares as asked. A day asked is compared as a day, in no zone; an instant by its
 *  day in the zone, and one within a day the stretch may fall on settles nothing. */
function daysStand(
  held: Extract<Holding, { holds: "days" }>,
  is: Compared,
  asked: string,
  zone: string | null,
): Stands {
  const from = held.first === null ? null : Date.parse(held.first);
  const to = held.last === null ? null : Date.parse(held.last) + DAY;
  const typed = !asked.includes("T") ? asked : zone === null ? null : localDay(asked, zone);
  if (typeof typed !== "string") return "undetermined";
  const day = { from: Date.parse(typed), to: Date.parse(typed) + DAY };
  if (typed !== asked && (from ?? day.from) <= day.from && (to ?? day.to) >= day.to) return "undetermined";
  return dateStands({ from, to }, is, day);
}

function numberStands(stands: "lower" | "equal" | "higher" | "undetermined", is: Compared): Stands {
  if (stands === "undetermined") return "undetermined";
  if (is === "=") return stands === "equal";
  if (stands === "equal") return is === ">=" || is === "<=";
  return stands === "higher" ? is === ">" || is === ">=" : is === "<" || is === "<=";
}

const LETTERS = ["A", "B", "C", "D"];

/** A grade is compared by its strength, A the strongest, and one undetermined is matched only when asked by name. */
// canon:0ych53 — A search for a grade and above returns that grade and stronger ones
function gradeStands(letter: string | null, is: Compared, asked: string): Stands {
  if (asked === "undetermined") return letter === null;
  if (letter === null) return "undetermined";
  const [held, other] = [LETTERS.indexOf(letter), LETTERS.indexOf(asked)];
  return numberStands(held === other ? "equal" : held < other ? "higher" : "lower", is);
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
    case "days":
      return daysStand(held, is, String(asked), zone);
    case "date": {
      const span = spanOf(String(asked), zone);
      return span === null ? "undetermined" : dateStands(held, is, span);
    }
  }
}

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function conditionStands(held: Holding | null, condition: FieldCondition, zone: string | null): Stands {
  if (held === null) return false;
  switch (condition.is) {
    case "present":
      if (held.holds === "undetermined") return held.present ?? "undetermined";
      return held.holds === "grade" && held.letter === null ? "undetermined" : true;
    case "matching":
      if (held.holds === "undetermined") return "undetermined";
      return held.holds === "text" && wordsMatch(condition.match, held.texts);
    case "between":
      return both(compares(held, ">=", condition.from, zone), compares(held, "<=", condition.to, zone));
    case "=":
      if (held.holds === "keys" && condition.or?.some((one) => held.keys.includes(one))) return true;
      return compares(held, "=", condition.value, zone);
    default:
      return compares(held, condition.is, condition.value, zone);
  }
}

// ---- the days asked ----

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

/** How a validity stands changes only where one of its bounds begins or ends, so the days asked are judged at their own
 *  ends and at the days either side of each such moment. */
// canon:zxbwkb — Validity is read only through the engine's one "valid at" read
export function validDuring(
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

// ---- judging one record ----

export function bearsOn<Item>(record: Searched<Item>, ask: SearchAsk): boolean {
  if (ask.types !== null && !ask.types.includes(record.type)) return false;
  if (ask.entities !== null && !record.concerns().some((one) => ask.entities?.includes(one))) return false;
  return ask.documents === null || record.cites().some((one) => ask.documents?.includes(one.document));
}

/** What is undetermined of a record asked for; `null` where it is not one asked for. */
function judge<Item>(record: Searched<Item>, ask: SearchAsk, zone: string | null): Marked | null {
  const undetermined = new Set<string>();
  for (const condition of ask.fields) {
    const stands = conditionStands(record.field(condition.field), condition, zone);
    if (stands === false) return null;
    if (stands === "undetermined") undetermined.add(condition.field);
  }
  if (ask.terms !== null && !wordsMatch(ask.terms, record.texts())) return null;
  if (!bearsOn(record, ask)) return null;
  const during = ask.on === null ? true : record.during(ask.on, zone);
  return during === false ? null : { undeterminedAt: during === "undetermined", undetermined: [...undetermined] };
}

// ---- positions ----

/** Where a page ended: the key and the tiebreak of the last record it looked at, which the caller sees. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
type Position = { readonly key: string | number | null; readonly id: string };

type Order = PageAsk<string>["order"];

/** What an open start is written as, JSON having no number for it. */
const OPEN = "open";

/** A position as it is given out: in a field's order it names that order too, which its key means nothing without. */
const cursorOf = (at: Position, order: Order): string =>
  JSON.stringify([
    at.key === Number.NEGATIVE_INFINITY ? OPEN : at.key,
    at.id,
    ...(order === null ? [] : [order.field, order.descending]),
  ]);

/** A position this read made in the order asked, its key one `keyed` takes, or `null`. */
function positionOf(
  cursor: string,
  order: Order,
  numbered: boolean,
  keyed: (key: unknown) => boolean,
): Position | null {
  try {
    const read: unknown = JSON.parse(cursor);
    if (!Array.isArray(read) || typeof read[1] !== "string") return null;
    const key: unknown = numbered && read[0] === OPEN ? Number.NEGATIVE_INFINITY : read[0];
    if (!keyed(key)) return null;
    const made = { key: key as Position["key"], id: read[1] };
    return cursorOf(made, order) === cursor ? made : null;
  } catch {
    return null;
  }
}

/** Whether a field's order goes by numbers, a date's being its instants. */
const byNumber = (field: QueryField | undefined): boolean => field?.holds === "number" || field?.holds === "date";

/** What a record is ordered by in a field, `null` where it holds nothing there or it is undetermined. */
function keyOf(held: Holding | null): Position["key"] {
  switch (held?.holds) {
    case "text":
      return held.order ?? held.texts[0] ?? null;
    case "keys":
      return held.keys[0] ?? null;
    case "grade":
      return held.letter;
    case "number":
      return held.order;
    case "date":
      return held.order ?? held.from;
    case "days": {
      const day = held.first ?? held.last;
      return day === null ? null : Date.parse(day);
    }
    default:
      return null;
  }
}

/** The order of two positions, those with no key last whichever way is asked, and equal keys by their tiebreak. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
function inOrder(a: Position, b: Position, descending: boolean): number {
  if (a.key !== b.key) {
    if (a.key === null) return 1;
    if (b.key === null) return -1;
    return a.key < b.key === descending ? 1 : -1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

// ---- the page and the count ----

type Answer<Item, Cursor extends string> =
  | { readonly ok: true; readonly value: SearchPage<Item, Cursor> }
  | { readonly ok: false; readonly code: "position_malformed" };

const page = <Item, Cursor extends string>(
  items: readonly (Item & Marked)[],
  next: string | null,
  bounded: boolean,
): Answer<Item, Cursor> => ({
  ok: true,
  value: { items, next: next as Cursor | null, scanned: bounded ? "bounded" : "whole" },
});

// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchPage<Item, Cursor extends string>(
  source: SearchSource<Item>,
  ask: PageAsk<Cursor>,
  look: Look,
): Answer<Item, Cursor> {
  const { order } = ask;
  const numbered = order !== null && byNumber(look.fields.find((one) => one.name === order.field));
  const keyed = (key: unknown): boolean =>
    order === null
      ? typeof key === "string" && look.places.test(key)
      : key === null || typeof key === (numbered ? "number" : "string");
  const after = ask.after === null ? null : positionOf(ask.after, order, numbered, keyed);
  if (ask.after !== null && after === null) return { ok: false, code: "position_malformed" };
  if (order !== null) return ordered(source, ask, order, after, look);
  const items: (Item & Marked)[] = [];
  let place: PagePlace | null = after === null ? null : { at: after.key as string, id: after.id };
  const here = () => (place === null ? null : cursorOf({ key: place.at, id: place.id }, null));
  let looked = 0;
  for (const record of source(place)) {
    if (looked === look.most) return page(items, here(), true);
    looked++;
    const marked = judge(record, ask, look.zone);
    if (marked !== null) {
      if (items.length === ask.limit) return page(items, here(), false);
      items.push({ ...record.item(), ...marked });
    }
    place = record.place;
  }
  return page(items, null, false);
}

function ordered<Item, Cursor extends string>(
  source: SearchSource<Item>,
  ask: PageAsk<Cursor>,
  order: NonNullable<Order>,
  after: Position | null,
  look: Look,
): Answer<Item, Cursor> {
  const found: { readonly at: Position; readonly item: () => Item & Marked }[] = [];
  let looked = 0;
  let bounded = false;
  for (const record of source(null)) {
    if (looked === look.most) {
      bounded = true;
      break;
    }
    looked++;
    const marked = judge(record, ask, look.zone);
    if (marked === null) continue;
    const at = { key: keyOf(record.field(order.field)), id: record.place.id };
    if (after === null || inOrder(at, after, order.descending) > 0)
      found.push({ at, item: () => ({ ...record.item(), ...marked }) });
  }
  found.sort((a, b) => inOrder(a.at, b.at, order.descending));
  const kept = found.slice(0, ask.limit);
  const last = kept.at(-1);
  const next = found.length > kept.length && last !== undefined ? cursorOf(last.at, order) : null;
  return page(
    kept.map((one) => one.item()),
    next,
    bounded,
  );
}

// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function searchCount<Item>(
  source: SearchSource<Item>,
  ask: SearchAsk,
  look: Pick<Look, "zone" | "most">,
): SearchCount {
  let [n, undetermined, looked] = [0, 0, 0];
  for (const record of source(null)) {
    if (looked === look.most) return { n, undetermined, bounded: true };
    looked++;
    const marked = judge(record, ask, look.zone);
    if (marked === null) continue;
    if (marked.undeterminedAt || marked.undetermined.length > 0) undetermined++;
    else n++;
  }
  return { n, undetermined, bounded: false };
}
