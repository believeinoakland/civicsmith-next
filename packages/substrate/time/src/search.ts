// One look over a package's own records for a search: which of them match what is asked, each condition answered yes,
// no or undetermined; a page of those that match, in the package's own order or one asked for; and their count. The
// records are given already under the call's sight, so the bound on a look counts none the call may not see.
import { bounds, type When } from "@civicsmith/found-civil-time";
import { type FieldCondition, wordsMatch } from "@civicsmith/found-query";
import type { CountAsk, FindAsk, FindCount, FindCursor, FindItem, FindPage } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { accept, refuse } from "./outcome.ts";

/** The most records one look reads. */
export const LOOK_MAX = 2000;

/** Whether a record matches what is asked of it. */
export type Fit = "yes" | "no" | "undetermined";

/** What a record holds in a field: a date (`null` where it has none the call may see), a grade's letter (`null` where
 *  undetermined), or the words or ids it holds there. */
export type Held =
  { readonly date: When | null } | { readonly letter: string | null } | { readonly words: readonly string[] };

/** A record the call may see, as a search judges it: its place in the package's own order, what it answers, the texts
 *  words are matched against, its fields, and whether it holds, or happened, in inclusive local days. */
export type Searched = {
  readonly position: string;
  readonly item: Omit<FindItem, "undeterminedAt" | "undetermined">;
  readonly texts: readonly string[];
  readonly fields: Readonly<Record<string, Held>>;
  readonly on: (from: string, to: string) => Fit;
};

/** The records the call may see that may match what is asked, in the package's own order after a position. */
export type Records = (ask: CountAsk, after: string | null) => Iterable<Searched>;

// ---- dates ----

/** The span a date covers in milliseconds, its end excluded, open at an end it does not state. */
type Span = { readonly from: number; readonly until: number };

function spanOf(when: When): Span {
  if (typeof when === "string") {
    const at = Date.parse(when);
    return { from: at, until: at + (when.includes(".") ? 1 : 1000) };
  }
  const read = bounds(when);
  if ("refused" in read) return { from: -Infinity, until: Infinity };
  return {
    from: read.earliest === null ? -Infinity : Date.parse(read.earliest),
    until: read.latest === null ? Infinity : Date.parse(read.latest),
  };
}

const settled = (yes: boolean, no: boolean): Fit => (yes ? "yes" : no ? "no" : "undetermined");
const opposite = (fit: Fit): Fit => (fit === "yes" ? "no" : fit === "no" ? "yes" : fit);
const both = (a: Fit, b: Fit): Fit =>
  a === "no" || b === "no" ? "no" : a === "yes" && b === "yes" ? "yes" : "undetermined";

/** Whether a date is not before the start of another, and not after its end. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
const notBefore = (held: Span, asked: Span): Fit => settled(held.from >= asked.from, held.until <= asked.from);
const notAfter = (held: Span, asked: Span): Fit => settled(held.until <= asked.until, held.from >= asked.until);

/** Whether a date lies in inclusive local days of a zone. */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export function inDays(date: When | null, from: string, to: string, zone: string): Fit {
  if (date === null) return "undetermined";
  const held = spanOf(date);
  const day = (value: string): Span => spanOf({ value, precision: "day", zone });
  return both(notBefore(held, day(from)), notAfter(held, day(to)));
}

function dateFits(date: When | null, condition: FieldCondition, zone: string): Fit {
  if (date === null) return "undetermined";
  const held = spanOf(date);
  const asked = (value: string | number): Span => {
    const text = String(value);
    return spanOf(text.length === 10 ? { value: text, precision: "day", zone } : text);
  };
  switch (condition.is) {
    case "present":
      return "yes";
    case "=":
      return both(notBefore(held, asked(condition.value)), notAfter(held, asked(condition.value)));
    case ">=":
      return notBefore(held, asked(condition.value));
    case "<":
      return opposite(notBefore(held, asked(condition.value)));
    case "<=":
      return notAfter(held, asked(condition.value));
    case ">":
      return opposite(notAfter(held, asked(condition.value)));
    case "between":
      return both(notBefore(held, asked(condition.from)), notAfter(held, asked(condition.to)));
    default:
      return "no";
  }
}

// ---- the other fields ----

/** A grade is compared by its letter, A first; undetermined is matched only by its name. */
function letterFits(letter: string | null, condition: FieldCondition): Fit {
  if (condition.is === "=" && condition.value === "undetermined") return letter === null ? "yes" : "no";
  if (letter === null) return "undetermined";
  switch (condition.is) {
    case "present":
      return "yes";
    case "=":
      return settled(letter === condition.value, true);
    case "<":
      return settled(letter < String(condition.value), true);
    case "<=":
      return settled(letter <= String(condition.value), true);
    case ">":
      return settled(letter > String(condition.value), true);
    case ">=":
      return settled(letter >= String(condition.value), true);
    default:
      return "no";
  }
}

/** Whether what a record holds in a field meets a condition; a record with no such field meets none. */
function fits(held: Held | undefined, condition: FieldCondition, zone: string): Fit {
  if (held === undefined) return "no";
  if ("date" in held) return dateFits(held.date, condition, zone);
  if ("letter" in held) return letterFits(held.letter, condition);
  if (condition.is === "present") return settled(held.words.length > 0, true);
  return settled(condition.is === "=" && held.words.includes(String(condition.value)), true);
}

// ---- a record against what is asked ----

/** Whether a record is of a type asked, concerns an entity asked and rests on a document asked, as the call may see it.
 *  One that is not is no part of the look: counted in its bound, it would tell of a link the call may not see. */
// canon:m3nb22 — A count is a disclosure
function bears({ item }: Searched, ask: CountAsk): boolean {
  if (ask.types !== null && !ask.types.includes(item.type)) return false;
  if (ask.entities !== null && !ask.entities.some((entity) => item.concerns.includes(entity))) return false;
  return ask.documents === null || item.cites.some((cite) => ask.documents?.includes(cite.document));
}

/** The record as answered where it matches or cannot be told not to, marked with what of the ask is undetermined for
 *  it; else `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function answered(record: Searched, ask: CountAsk, zone: string): FindItem | null {
  const { item, texts, fields } = record;
  if (ask.terms !== null && !wordsMatch(ask.terms, texts)) return null;
  const undetermined = new Set<string>();
  for (const condition of ask.fields) {
    const fit = fits(Object.hasOwn(fields, condition.field) ? fields[condition.field] : undefined, condition, zone);
    if (fit === "no") return null;
    if (fit === "undetermined") undetermined.add(condition.field);
  }
  const on = ask.on === null ? "yes" : record.on(ask.on.from, ask.on.to);
  if (on === "no") return null;
  return { ...item, undeterminedAt: on === "undetermined", undetermined: [...undetermined] };
}

const settledIn = (item: FindItem): boolean => !item.undeterminedAt && item.undetermined.length === 0;

// ---- a page ----

/** What an answer is ordered by in a field: a date's first instant, a letter, or a word; `null` where undetermined or
 *  absent, which comes last whichever way the order runs. */
function orderKey(held: Held | undefined): string | number | null {
  if (held === undefined) return null;
  if ("date" in held) return held.date === null ? null : spanOf(held.date).from;
  return "letter" in held ? held.letter : (held.words[0] ?? null);
}

type Ordered = { readonly key: string | number | null; readonly position: string; readonly item: FindItem };

const compared = (a: string | number, b: string | number): number => (a < b ? -1 : a > b ? 1 : 0);

function byKey(descending: boolean) {
  return (a: Omit<Ordered, "item">, b: Omit<Ordered, "item">): number => {
    if (a.key !== b.key) {
      if (a.key === null) return 1;
      if (b.key === null) return -1;
      return descending ? compared(b.key, a.key) : compared(a.key, b.key);
    }
    return compared(a.position, b.position);
  };
}

/** Where an ordered page stopped: the last record's key, `null` written apart from any it could hold, and place. An
 *  open start is written as the text JSON has no number for. */
const orderedCursor = ({ key, position }: Ordered): FindCursor =>
  JSON.stringify([key === -Infinity ? "open" : key, position]) as FindCursor;

function readOrdered(cursor: string): Omit<Ordered, "item"> | null {
  try {
    const read: unknown = JSON.parse(cursor);
    if (!Array.isArray(read) || read.length !== 2 || typeof read[1] !== "string") return null;
    const key: unknown = read[0] === "open" ? -Infinity : read[0];
    return key === null || typeof key === "string" || typeof key === "number" ? { key, position: read[1] } : null;
  } catch {
    return null;
  }
}

/** A page of the records that match. In the package's own order a look takes up after the position given and reads
 *  until the page is full or its bound is met, the next page then taking up where it stopped; in an order asked for,
 *  it reads from the start up to its bound and orders what it read. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
// canon:m3nb22 — A count is a disclosure
export function pageOf(
  records: Records,
  positioned: RegExp,
  zone: string,
  ask: FindAsk,
): Outcome<FindPage, ForeignCode> {
  const malformed = refuse("position_malformed" as ForeignCode);
  if (ask.order !== null) return orderedPage(records, zone, ask, ask.order);
  if (ask.after !== null && !positioned.test(ask.after)) return malformed;
  const items: FindItem[] = [];
  let looked = 0;
  let stoppedAt: string | null = null;
  let keptAt: string | null = null;
  for (const record of records(ask, ask.after)) {
    if (!bears(record, ask)) continue;
    if (looked === LOOK_MAX) return accept({ items, next: stoppedAt as FindCursor | null, scanned: "bounded" });
    looked += 1;
    stoppedAt = record.position;
    const item = answered(record, ask, zone);
    if (item === null) continue;
    if (items.length === ask.limit) return accept({ items, next: keptAt as FindCursor | null, scanned: "whole" });
    items.push(item);
    keptAt = record.position;
  }
  return accept({ items, next: null, scanned: "whole" });
}

function orderedPage(
  records: Records,
  zone: string,
  ask: FindAsk,
  order: NonNullable<FindAsk["order"]>,
): Outcome<FindPage, ForeignCode> {
  const after = ask.after === null ? null : readOrdered(ask.after);
  if (ask.after !== null && after === null) return refuse("position_malformed" as ForeignCode);
  const found: Ordered[] = [];
  let looked = 0;
  let bounded = false;
  for (const record of records(ask, null)) {
    if (!bears(record, ask)) continue;
    if (looked === LOOK_MAX) {
      bounded = true;
      break;
    }
    looked += 1;
    const item = answered(record, ask, zone);
    if (item !== null) found.push({ key: orderKey(record.fields[order.field]), position: record.position, item });
  }
  const compare = byKey(order.descending);
  const rest = found.sort(compare).filter((one) => after === null || compare(one, after) > 0);
  const page = rest.slice(0, ask.limit);
  const last = page[page.length - 1];
  return accept({
    items: page.map((one) => one.item),
    next: rest.length > page.length && last !== undefined ? orderedCursor(last) : null,
    scanned: bounded ? "bounded" : "whole",
  });
}

/** How many records match, and apart from them how many are undetermined in what is asked, of those one look reads. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
export function countOf(records: Records, zone: string, ask: CountAsk): Outcome<FindCount, never> {
  let looked = 0;
  let n = 0;
  let undetermined = 0;
  for (const record of records(ask, null)) {
    if (!bears(record, ask)) continue;
    if (looked === LOOK_MAX) return accept({ n, undetermined, bounded: true });
    looked += 1;
    const item = answered(record, ask, zone);
    if (item === null) continue;
    if (settledIn(item)) n += 1;
    else undetermined += 1;
  }
  return accept({ n, undetermined, bounded: false });
}
