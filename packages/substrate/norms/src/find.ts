// What the norms answer to a search: the fields that may be asked, one page of the norms that match, their count, and
// which norms already cite a passage. Each is read from the core's own rows at the moment asked and judged through the
// call's sight: a norm resting on anything the call may not see is passed over whole, before it is counted, matched or
// reckoned against the bound of one look.
import { compare, type DateTime, isCalendarDate, localDay, type Validity } from "@civicsmith/found-civil-time";
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import { type FieldCondition, wordsMatch } from "@civicsmith/found-query";
import type {
  CountAsk,
  FindAsk,
  FindCount,
  FindCursor,
  FindDeclaration,
  FindItem,
  FindPage,
  Grounds,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type AsJson, type CitedPassage, entityOf } from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { standingFactsSeen } from "./binding.ts";
import { COPY_KINDS, NORM_TYPE } from "./declare.ts";
import { eventsNamed, passagesNamed } from "./declare-norm.ts";
import { factSeen } from "./facts.ts";
import { type HeldOver, heldOver } from "./inforce.ts";
import { namedEvents, namedPassages, namesOf } from "./named.ts";
import { textReadable, withdrawalOf } from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { dayBand, json, text, textOrNull } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { ADOPTION, DETAIL_NAMES, FACT, FORCE, IMPOSITION, KNOWN, NORM, OVERRIDE, PORTION, RELATION } from "./tables.ts";

export const FIND_SCAN_MAX = 1000 as const;

/** The refusal of a position this read did not make. */
const POSITION_MALFORMED = "position_malformed" as ForeignCode;

/** The declaration the core registers for every layer's norms at once, over the kinds they registered; `null` where no
 *  kind is, when there is no norm to search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function findDeclared(state: NormsState): FindDeclaration | null {
  if (state.kinds.size === 0) return null;
  const field = (name: string, holds: "text" | "id" | "date") => ({ name, holds, sortable: true }) as const;
  const closed = (name: string, values: readonly string[]) =>
    ({ name, holds: "closed", values, sortable: true }) as const;
  return {
    fields: [
      closed("kind", [...state.kinds.keys()]),
      closed("held", ["text", "cited", "not_found"] satisfies readonly C.HeldState[]),
      closed("copy", COPY_KINDS),
      field("citation", "text"),
      field("issuer", "text"),
      field("instrument", "id"),
      field("starts", "date"),
      field("ends", "date"),
      field("declared", "date"),
    ],
    find: (ctx, ask) => findNorms(state.serve(), ctx, ask),
    count: (ctx, ask) => accept(countNorms(state.serve(), ctx, ask)),
    recordedAt: (ctx, ask) => accept(recordedAt(state.serve(), ctx, ask)),
  };
}

// ---- the norms a call may be answered ----

/** Every passage a norm rests on: its declaration's and its detail's. */
function restsOn(state: NormsState, row: Row): readonly CitedPassage[] {
  const basis = row.basis === null ? null : json<C.VersionBasis>(row.basis);
  return [
    ...passagesNamed(json(row.held), json(row.copy), json(row.period), basis),
    ...namedPassages(namesOf(state, text(row.id))),
  ];
}

/** Whether the call may see the norm and everything it rests on: each passage's document, each event, and its text
 *  where that is kept inside the team. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
function wholeSeen(state: NormsState, ctx: CallContext, row: Row): boolean {
  if (state.normRow(ctx, row.id) === null) return false;
  if (row.held_state === "text" && !textReadable(state, ctx, text(row.kind), json(row.detail))) return false;
  if (!restsOn(state, row).every((one) => state.sees(ctx, one.document))) return false;
  const basis = row.basis === null ? null : json<C.VersionBasis>(row.basis);
  const events = [...eventsNamed(json(row.period), basis), ...namedEvents(namesOf(state, text(row.id)))];
  return events.every((one) => state.seesEvent(ctx, one));
}

/** The norms after an id the call may see whole, in id order, one at a time, read in batches. */
function* norms(state: NormsState, ctx: CallContext, after: string): Generator<Row> {
  for (let last = after; ; ) {
    const batch = state.rows(sql`SELECT * FROM ${NORM} WHERE id > ${last} ORDER BY id LIMIT 200`);
    for (const row of batch) if (wholeSeen(state, ctx, row)) yield row;
    const end = batch.at(-1);
    if (end === undefined) return;
    last = text(end.id);
  }
}

// ---- a field's value, and a condition against it ----

/** A stretch a value lies in, both ends included, each `null` where it is not known: days as text, instants as
 *  milliseconds. */
type Span = { readonly lo: string | number | null; readonly hi: string | number | null };

/** A field's value on one norm: words; one word or key, `null` where undetermined; or a time, `null` where the norm
 *  states none. */
type Value =
  | { readonly words: string }
  | { readonly is: string | null }
  | { readonly when: Span | null; readonly instant: boolean };

/** The span of days a period's bound covers, unknown at both ends where it rests on an event with no date, and `null`
 *  where it is not stated. */
function boundSpan(state: NormsState, ctx: CallContext, bound: C.PeriodBound): Span | null {
  if (!bound.stated) return null;
  const when = whenOf(state, ctx, bound);
  if (when === null) return { lo: null, hi: null };
  const band = dayBand(when);
  return { lo: band.earliest, hi: band.latest };
}

/** The date a stated bound gives: its own, or its event's as the call reads it. */
function whenOf(
  state: NormsState,
  ctx: CallContext,
  bound: Extract<C.PeriodBound, { stated: true }>,
): AsJson<DateTime> | null {
  if ("date" in bound) return bound.date;
  const event = eventOf(state.given.time, ctx, bound.event);
  return event.ok ? event.value.when : null;
}

/** The issuer as the norm shows it: the entity's label now, or the name as written. */
function issuerWords(state: NormsState, ctx: CallContext, row: Row): string {
  const issuer = json<C.Issuer>(row.issuer);
  if ("name" in issuer) return issuer.name;
  const entity = entityOf(state.given.entities, ctx, issuer.entity);
  if (!entity.ok) throw new TypeError(`norms: a norm's issuer is not answered (${entity.code})`);
  return entity.value.label;
}

function valueOf(state: NormsState, ctx: CallContext, row: Row, field: string): Value {
  const period = json<C.Period>(row.period);
  switch (field) {
    case "kind":
      return { is: text(row.kind) };
    case "held":
      return { is: text(row.held_state) };
    case "copy":
      return { is: copyWord(row) };
    case "citation":
      return { words: text(row.citation) };
    case "issuer":
      return { words: issuerWords(state, ctx, row) };
    case "instrument":
      return { is: textOrNull(row.instrument) };
    case "starts":
      return { when: boundSpan(state, ctx, period.start), instant: false };
    case "ends":
      return { when: boundSpan(state, ctx, period.end), instant: false };
    case "declared": {
      const at = Date.parse(text(row.declared_at));
      return { when: { lo: at, hi: at }, instant: true };
    }
    default:
      throw new TypeError("norms: a search asked a field the core did not declare");
  }
}

/** What the copy is declared to be, `null` where it is declared undetermined. */
function copyWord(row: Row): string | null {
  const { declared } = json<C.Copy>(row.copy);
  return declared === "undetermined" ? null : declared;
}

/** Whether a norm's value meets a condition, `null` where that is undetermined. A value the norm does not hold is
 *  present in none, and undetermined against any other condition but one that asks for "undetermined" by name. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function meets(state: NormsState, value: Value, condition: FieldCondition): boolean | null {
  if ("words" in value)
    return condition.is === "present" || (condition.is === "matching" && wordsMatch(condition.match, [value.words]));
  if ("is" in value) {
    if (condition.is === "present") return value.is !== null;
    if (condition.is !== "=") return false;
    if (value.is === null) return condition.value === "undetermined" ? true : null;
    return value.is === condition.value;
  }
  if (condition.is === "present") return value.when !== null;
  if (value.when === null || condition.is === "matching") return null;
  if (condition.is === "between") {
    const from = compared(state, value, ">=", condition.from);
    const to = compared(state, value, "<=", condition.to);
    if (from === false || to === false) return false;
    return from === null || to === null ? null : true;
  }
  return compared(state, value, condition.is, condition.value);
}

/** Whether a time compares as asked to a day or an instant: `true` or `false` where every reading of the value's span
 *  agrees, else `null`. A period's bound is compared by days, so an instant within a day it may fall on settles
 *  nothing; an instant against a day, by the day's own instants in the team's zone, and by none where no zone is
 *  stated. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function compared(
  state: NormsState,
  value: Extract<Value, { readonly when: unknown }>,
  is: "=" | ">" | ">=" | "<" | "<=",
  asked: string | number,
): boolean | null {
  const span = value.when;
  if (span === null) return null;
  const typed = String(asked);
  const zone = state.zone();
  let own = span;
  let lo: string | number;
  let hi: string | number;
  if (isCalendarDate(typed)) {
    if (value.instant) {
      if (zone === null || span.lo === null) return null;
      const day = localDay(new Date(Number(span.lo)).toISOString().replace(/\.\d+Z$/, "Z"), zone);
      if (typeof day !== "string") return null;
      own = { lo: day, hi: day };
    }
    lo = typed;
    hi = typed;
  } else if (value.instant) {
    lo = Date.parse(typed);
    // An instant is typed to the second, and stands for the whole of it.
    hi = lo + 999;
  } else {
    const day = zone === null ? null : localDay(typed, zone);
    if (typeof day !== "string") return null;
    if ((own.lo === null || own.lo <= day) && (own.hi === null || own.hi >= day)) return null;
    lo = day;
    hi = day;
  }
  const { lo: first, hi: last } = own;
  switch (is) {
    case "=":
      if (first !== null && last !== null && first >= lo && last <= hi) return true;
      return (first !== null && first > hi) || (last !== null && last < lo) ? false : null;
    case "<":
      return last !== null && last < lo ? true : first !== null && first >= lo ? false : null;
    case "<=":
      return last !== null && last <= hi ? true : first !== null && first > hi ? false : null;
    case ">":
      return first !== null && first > hi ? true : last !== null && last <= hi ? false : null;
    case ">=":
      return first !== null && first >= lo ? true : last !== null && last < lo ? false : null;
  }
}

// ---- one norm against an ask ----

type Matched = { readonly undeterminedAt: boolean; readonly undetermined: readonly string[] };

/** The entities a norm concerns: its issuer, and each body a standing adoption, imposition or benchmark declaration
 *  the call may see names. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
function concerns(state: NormsState, ctx: CallContext, row: Row): readonly Id<string>[] {
  const { adoptions, impositions, benchmarks } = standingFactsSeen(state, ctx, text(row.id));
  const bodies = [...adoptions, ...impositions, ...benchmarks].map((one) => text(one.body));
  const issuer = textOrNull(row.issuer_entity);
  return [...new Set(issuer === null ? bodies : [issuer, ...bodies])] as Id<string>[];
}

/** How each norm stands over the days asked, `in` where none are; an instrument's versions are read together once. */
type Holding = (row: Row) => HeldOver;

function holdingOver(state: NormsState, ctx: CallContext, on: CountAsk["on"]): Holding {
  if (on === null) return () => "in";
  const read = new Map<string, HeldOver>();
  return (row) => {
    const id = text(row.id);
    if (!read.has(id)) for (const [one, held] of heldOver(state, ctx, row, on.from, on.to)) read.set(one, held);
    const held = read.get(id);
    if (held === undefined) throw new TypeError("norms: a norm is not among its own instrument's versions");
    return held;
  };
}

/** Whether the norm matches the ask, and what of the ask is undetermined for it; `null` where it does not. */
// canon:8ghvb1 — Undetermined is a first-class answer
function matched(state: NormsState, ctx: CallContext, row: Row, ask: CountAsk, holding: Holding): Matched | null {
  if (ask.terms !== null && !wordsMatch(ask.terms, wordsShown(state, ctx, row))) return null;
  const { documents, entities } = ask;
  if (documents !== null && !restsOn(state, row).some((one) => documents.includes(one.document as Id<string>)))
    return null;
  if (entities !== null && !concerns(state, ctx, row).some((one) => entities.includes(one))) return null;
  const undetermined = new Set<string>();
  for (const condition of ask.fields) {
    const met = meets(state, valueOf(state, ctx, row, condition.field), condition);
    if (met === false) return null;
    if (met === null) undetermined.add(condition.field);
  }
  const holds = holding(row);
  if (holds === "out") return null;
  return { undeterminedAt: holds === "undetermined", undetermined: [...undetermined] };
}

const wordsShown = (state: NormsState, ctx: CallContext, row: Row): readonly string[] => [
  text(row.citation),
  issuerWords(state, ctx, row),
  text(row.reason),
];

// ---- a norm as answered ----

/** The norm's period as a validity, or `null` where its bounds, read through their events, end before they start. */
// canon:wa4gnv — Period, of a version
function validity(state: NormsState, ctx: CallContext, period: C.Period): Validity | null {
  const bound = (one: C.PeriodBound): Validity["valid"]["from"] => {
    if (!one.stated) return null;
    return "event" in one ? { event: one.event, at: whenOf(state, ctx, one) } : { ...one.date };
  };
  const [from, to] = [period.start, period.end].map((one) => (one.stated ? whenOf(state, ctx, one) : null));
  if (from != null && to != null && compare(from, to) === "after") return null;
  return { valid: { from: bound(period.start), to: bound(period.end) } };
}

/** What a norm's grounds are: read from the documents it cites, how each was captured being their own grade and not
 *  told here; or, citing none, the declaring member's account of where they looked. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
function groundsOf(row: Row, cites: readonly CitedPassage[]): Grounds {
  const basis = { cites: [...new Set(cites.map((one) => one.document))] as Id<string>[] };
  if (cites.length > 0) return { basis, grade: { scale: "capture", letter: null } };
  return { basis, grade: { scale: "testimony", letter: "D", author: text(row.declared_by) as C.Norm["declaredBy"] } };
}

function itemOf(state: NormsState, ctx: CallContext, row: Row, found: Matched): FindItem {
  const period = json<C.Period>(row.period);
  const cites = restsOn(state, row);
  const dated = (one: C.PeriodBound) => (one.stated ? (whenOf(state, ctx, one)?.value ?? null) : null);
  return {
    record: text(row.id) as Id<string>,
    type: NORM_TYPE,
    shown: [
      { part: "kind", value: text(row.kind) },
      { part: "citation", value: text(row.citation) },
      { part: "issuer", value: issuerWords(state, ctx, row) },
      { part: "held", value: text(row.held_state) },
      { part: "copy", value: copyWord(row) },
      { part: "instrument", value: textOrNull(row.instrument) },
      { part: "starts", value: dated(period.start) },
      { part: "ends", value: dated(period.end) },
      { part: "declared", value: text(row.declared_at) },
      { part: "reason", value: text(row.reason) },
    ],
    concerns: concerns(state, ctx, row),
    cites: cites.map((one) => ({ document: one.document as Id<string>, extent: one.extent as never })),
    grounds: groundsOf(row, cites),
    valid: validity(state, ctx, period),
    ...found,
  };
}

// ---- the page and the count ----

/** A norm's place in an order: the value it is ordered by, `null` for one with none, and its id. */
type Place = readonly [key: string | number | null, id: string];

function placeOf(state: NormsState, ctx: CallContext, row: Row, order: FindAsk["order"]): Place {
  const id = text(row.id);
  if (order === null) return [null, id];
  const value = valueOf(state, ctx, row, order.field);
  if ("words" in value) return [value.words.toLowerCase(), id];
  if ("is" in value) return [value.is, id];
  return [value.when === null ? null : (value.when.lo ?? value.when.hi), id];
}

/** Which of two places comes first: by value, one with none last whichever way the order runs, then by id. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
function first(a: Place, b: Place, descending: boolean): number {
  const [x, y] = [a[0], b[0]];
  if (x !== y) {
    if (x === null) return 1;
    if (y === null) return -1;
    return x < y === descending ? 1 : -1;
  }
  return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0;
}

/** The one field whose values order by number, an instant's; every other's order by text. */
const NUMBERED = "declared";

/** A place as a position to read after, with the order it was made under, in which alone it is one. */
const positionOf = ([key, id]: Place, order: FindAsk["order"]): FindCursor =>
  JSON.stringify([key, id, order?.field ?? null, order?.descending ?? false]) as FindCursor;

/** A position read back, or `null` where it is not one made under the order asked: the place of a norm the call was
 *  shown or could be. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
function placeRead(cursor: FindCursor, order: FindAsk["order"]): Place | null {
  let read: unknown;
  try {
    read = JSON.parse(cursor);
  } catch {
    return null;
  }
  if (!Array.isArray(read) || read.length !== 4) return null;
  const [key, id, field, descending] = read as unknown[];
  if (typeof id !== "string" || field !== (order?.field ?? null) || descending !== (order?.descending ?? false))
    return null;
  if (key === null) return [null, id];
  if (order === null || typeof key !== (order.field === NUMBERED ? "number" : "string")) return null;
  return [key as string | number, id];
}

/** One page: in id order, looked at from the position until the page is full or the look is cut; in another order,
 *  the first `FIND_SCAN_MAX` norms the call may see looked at, ordered, and read on from the position. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:13fwm1 — The tally is bounded and publishes its bound
function findNorms(state: NormsState, ctx: CallContext, ask: FindAsk): Outcome<FindPage, ForeignCode> {
  const after = ask.after === null ? null : placeRead(ask.after, ask.order);
  if (ask.after !== null && after === null) return refuse(POSITION_MALFORMED);
  const { order, limit } = ask;
  const descending = order?.descending ?? false;
  const holding = holdingOver(state, ctx, ask.on);
  const kept: { readonly place: Place; readonly row: Row; readonly found: Matched }[] = [];
  let looked = 0;
  let last: Place | null = null;
  let cut = false;
  for (const row of norms(state, ctx, order === null ? (after?.[1] ?? "") : "")) {
    if (looked === FIND_SCAN_MAX) {
      cut = true;
      break;
    }
    looked += 1;
    const place = placeOf(state, ctx, row, order);
    last = place;
    if (order !== null && after !== null && first(after, place, descending) >= 0) continue;
    const found = matched(state, ctx, row, ask, holding);
    if (found === null) continue;
    kept.push({ place, row, found });
    if (order === null && kept.length > limit) break;
  }
  if (order !== null) kept.sort((a, b) => first(a.place, b.place, descending));
  const page = kept.slice(0, limit);
  // In id order a look that was cut goes on from the last norm looked at; in another it covers no more than it did.
  const from = kept.length > limit ? (page.at(-1)?.place ?? null) : cut && order === null ? last : null;
  return accept({
    items: page.map((one) => itemOf(state, ctx, one.row, one.found)),
    next: from === null ? null : positionOf(from, order),
    scanned: cut ? "bounded" : "whole",
  });
}

// canon:m3nb22 — A count is a disclosure
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function countNorms(state: NormsState, ctx: CallContext, ask: CountAsk): FindCount {
  let [n, undetermined, looked] = [0, 0, 0];
  const holding = holdingOver(state, ctx, ask.on);
  for (const row of norms(state, ctx, "")) {
    if (looked === FIND_SCAN_MAX) return { n, undetermined, bounded: true };
    looked += 1;
    const found = matched(state, ctx, row, ask, holding);
    if (found === null) continue;
    if (found.undeterminedAt || found.undetermined.length > 0) undetermined += 1;
    else n += 1;
  }
  return { n, undetermined, bounded: false };
}

// ---- what is recorded at a passage ----

type Recorded = { readonly norm: string; readonly by: string; readonly passages: readonly CitedPassage[] };

/** Whether the call may see a fact and every passage and event its detail names; a read of the fact itself withholds
 *  those parts instead. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
function factWholeSeen(state: NormsState, ctx: CallContext, id: string): boolean {
  if (factSeen(state, ctx, id) === null) return false;
  const names = namesOf(state, id);
  return (
    namedPassages(names).every((one) => state.sees(ctx, one.document)) &&
    namedEvents(names).every((one) => state.seesEvent(ctx, one))
  );
}

/** The standing facts beside norms that name the document and that the call may see whole, in the order they were
 *  recorded, each with the norm it is about, who recorded it and its passages, its detail's included. A portion held
 *  before who held it was kept is left out, as no one can be named for it. */
function factsAt(state: NormsState, ctx: CallContext, document: string): readonly Recorded[] {
  const inDetail = sql`SELECT subject FROM ${DETAIL_NAMES} WHERE instr(names, ${document}) > 0`;
  const named = JSON.stringify(state.rows(inDetail).map((row) => text(row.subject)));
  const rows = [
    sql`SELECT id, norm, by, passage AS cites, requires FROM ${PORTION} WHERE instr(passage, ${document}) > 0 OR instr(requires, ${document}) > 0`,
    sql`SELECT id, norm, by, cites FROM ${FORCE} WHERE instr(cites, ${document}) > 0 OR id IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT id, from_norm AS norm, by, cites FROM ${RELATION} WHERE instr(cites, ${document}) > 0 OR id IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT id, by_norm AS norm, author AS by, cites FROM ${OVERRIDE} WHERE instr(cites, ${document}) > 0`,
    sql`SELECT id, norm, by, cites FROM ${ADOPTION} WHERE instr(cites, ${document}) > 0`,
    sql`SELECT id, norm, author AS by, cites FROM ${IMPOSITION} WHERE instr(cites, ${document}) > 0`,
    sql`SELECT id, norm, by, source AS cites FROM ${KNOWN} WHERE instr(source, ${document}) > 0`,
  ].flatMap((statement) => state.rows(statement));
  const byId = new Map(rows.map((row) => [text(row.id), row]));
  const ids = JSON.stringify([...byId.keys()]);
  return state
    .rows(sql`SELECT id FROM ${FACT} WHERE id IN (SELECT value FROM json_each(${ids})) ORDER BY write_order`)
    .map((fact) => byId.get(text(fact.id)) as Row)
    .filter((row) => row.by !== null && withdrawalOf(state, text(row.id)) === null)
    .filter((row) => factWholeSeen(state, ctx, text(row.id)))
    .map((row) => ({
      norm: text(row.norm),
      by: text(row.by),
      passages: [
        json<CitedPassage>(row.cites),
        ...(row.requires === undefined ? [] : json<CitedPassage[]>(row.requires)),
        ...namedPassages(namesOf(state, text(row.id))),
      ],
    }));
}

/** The norms that cite one of the passages asked or a part of one, in id order, each once at one passage with who
 *  recorded it there first: the norm itself, or a portion or a standing fact beside it. */
function recordedAt(state: NormsState, ctx: CallContext, ask: RecordedAtAsk): RecordedAtAnswer {
  const { document, extents, limit } = ask;
  if (!state.sees(ctx, document)) return { items: [], bounded: false };
  const seen = new Map<string, Row | null>();
  const normSeen = (id: string): Row | null => {
    let row = seen.get(id);
    if (row === undefined) {
      const [held] = state.rows(sql`SELECT * FROM ${NORM} WHERE id = ${id}`);
      row = held !== undefined && wholeSeen(state, ctx, held) ? held : null;
      seen.set(id, row);
    }
    return row;
  };
  const citing = sql`SELECT id FROM ${NORM} WHERE instr(held, ${document}) > 0 OR instr(copy, ${document}) > 0 OR instr(period, ${document}) > 0 OR instr(basis, ${document}) > 0 OR id IN (SELECT subject FROM ${DETAIL_NAMES} WHERE instr(names, ${document}) > 0)`;
  const own = state.rows(citing).flatMap((row): readonly Recorded[] => {
    const norm = normSeen(text(row.id));
    return norm === null ? [] : [{ norm: text(norm.id), by: text(norm.declared_by), passages: restsOn(state, norm) }];
  });
  const beside = factsAt(state, ctx, document).filter((one) => normSeen(one.norm) !== null);
  const found = new Map<string, RecordedAt>();
  // A norm is declared before any fact beside it is recorded, so in this order the first at a passage is the earliest.
  for (const { norm, by, passages } of [...own, ...beside])
    for (const one of passages) {
      const read = one.document === document ? readExtent(one.extent) : null;
      if (read === null || !read.ok || !extents.some((extent: Extent) => extentCovers(extent, read.extent))) continue;
      const at = `${norm}\u0000${canonicalExtent(read.extent)}`;
      if (found.has(at)) continue;
      found.set(at, {
        record: norm as Id<string>,
        type: NORM_TYPE,
        extent: one.extent as never,
        recordedBy: by as RecordedAt["recordedBy"],
      });
    }
  const items = [...found.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, one]) => one);
  return { items: items.slice(0, limit), bounded: items.length > limit };
}
