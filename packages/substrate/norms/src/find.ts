// What the norms answer to a search: the fields that may be asked, one page of the norms that match, their count, and
// which norms already cite a passage. Each is read from the core's own rows at the moment asked and judged through the
// call's sight: a norm resting on anything the call may not see is passed over whole, before it is counted, matched or
// reckoned against the bound of one look.
import { compare, type DateTime, type Validity } from "@civicsmith/found-civil-time";
import { canonicalExtent, readExtent } from "@civicsmith/found-passages";
import { type Holding, instantHeld, keysHeld } from "@civicsmith/found-query";
import {
  type CountAsk,
  type FindDeclaration,
  type FindRecord,
  type FindSource,
  findField,
  type Grounds,
  type RecordedAt,
  type RecordedAtAnswer,
  type RecordedAtAsk,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type AsJson, type CitedPassage, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { COPY_KINDS, NORM_TYPE } from "./declare.ts";
import { eventsNamed, passagesNamed } from "./declare-norm.ts";
import { factSeen } from "./facts.ts";
import { type HeldOver, heldOver } from "./inforce.ts";
import { namedEvents, namedPassages, namesOf } from "./named.ts";
import { periodSeen, textReadable, withdrawalOf } from "./norms.ts";
import { accept, POSITION_MALFORMED, refuse } from "./outcome.ts";
import { dayBand, json, text, textOrNull } from "./shapes.ts";
import { madeAt, type NormsState, placeOf } from "./state.ts";
import { DETAIL_NAMES, FACT, FORCE, KNOWN, LIMIT_READ, NORM, OVERRIDE, PORTION, RELATION } from "./tables.ts";

export const FIND_SCAN_MAX = 1000 as const;

/** The declaration the core registers for every layer's norms at once, over the kinds they registered; `null` where no
 *  kind is, when there is no norm to search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function findDeclared(state: NormsState): FindDeclaration | null {
  if (state.kinds.size === 0) return null;
  const closed = (name: string, values: readonly string[]) => findField(name, "closed", { values });
  const fields = [
    closed("kind", [...state.kinds.keys()]),
    closed("held", ["text", "cited", "not_found"] satisfies readonly C.HeldState[]),
    closed("copy", COPY_KINDS),
    findField("citation", "text"),
    findField("issuer", "text"),
    findField("instrument", "id"),
    findField("starts", "date"),
    findField("ends", "date"),
    findField("declared", "date"),
  ];
  const search = (onUnplaced: () => void) =>
    searchOver(
      fields,
      () => ({ zone: state.zone(), most: FIND_SCAN_MAX, places: /^$/ }),
      (ctx, ask) => normsAsked(state.serve(), ctx, ask, onUnplaced),
    );
  return {
    ...search(() => {}),
    find: (ctx, ask) => {
      let unplaced = false;
      const page = search(() => {
        unplaced = true;
      }).find(ctx, ask);
      return unplaced ? refuse(POSITION_MALFORMED) : page;
    },
    recordedAt: (ctx, ask) => accept(recordedAt(state.serve(), ctx, ask)),
  };
}

// ---- the norms a call may be answered ----

/** Every passage a norm was read from: its declaration's and its detail's, one read in a file that gave way among them. */
function restsOn(state: NormsState, row: Row): readonly CitedPassage[] {
  const basis = row.basis === null ? null : json<C.VersionBasis>(row.basis);
  return [
    ...passagesNamed(json(row.held), json(row.copy), json(row.period), basis),
    ...namedPassages(namesOf(state, text(row.id))),
  ];
}

/** Those of them the norm still rests on. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const restsStanding = (state: NormsState, row: Row): readonly CitedPassage[] =>
  restsOn(state, row).filter((one) => !state.wentBefore(one.document as Id<string>, madeAt(row)));

/** Every event a norm names: its declaration's and its detail's. */
export function eventsOf(state: NormsState, row: Row): readonly string[] {
  const basis = row.basis === null ? null : json<C.VersionBasis>(row.basis);
  return [...eventsNamed(json(row.period), basis), ...namedEvents(namesOf(state, text(row.id)))];
}

/** Whether the call may see the norm and everything it rests on: each passage's document, each event, and its text
 *  where that is kept inside the team. One that was read in a file of a document that has another now is found by what
 *  is left, by who sees that document alone, so that nobody else's answer moves. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
function wholeSeen(state: NormsState, ctx: CallContext, row: Row): boolean {
  if (state.normRow(ctx, row.id) === null) return false;
  if (row.held_state === "text" && !textReadable(state, ctx, text(row.kind), json(row.detail))) return false;
  if (!restsOn(state, row).every((one) => state.sees(ctx, one.document))) return false;
  return eventsOf(state, row).every((one) => state.tellsBy(ctx, one, madeAt(row)));
}

/** The norms after a place that the call may see whole, in the order they were declared, one at a time, read in
 *  batches. */
function* norms(state: NormsState, ctx: CallContext, after: number): Generator<Row> {
  for (let last = after; ; ) {
    const batch = state.declaredAfter(last, 200);
    for (const row of batch) if (wholeSeen(state, ctx, row)) yield row;
    const end = batch.at(-1);
    if (end === undefined) return;
    last = placeOf(end);
  }
}

// ---- a field's value ----

/** The days a period's bound covers, unknown at both ends where it rests on an event with no date; and where it is not
 *  stated, undetermined, though none is present. */
function boundHeld(state: NormsState, ctx: CallContext, bound: C.PeriodBound): Holding {
  if ("withdrawn" in bound) return { holds: "days", first: null, last: null };
  if (!bound.stated) return { holds: "undetermined", present: false };
  const when = whenOf(state, ctx, bound);
  if (when === null) return { holds: "days", first: null, last: null };
  const band = dayBand(when);
  return { holds: "days", first: band.earliest, last: band.latest };
}

/** The date a stated bound gives: its own, or its event's as the call reads it. */
function whenOf(
  state: NormsState,
  ctx: CallContext,
  bound: Extract<C.PeriodBound, { stated: true }>,
): AsJson<DateTime> | null {
  return "date" in bound ? bound.date : state.whenOf(ctx, bound.event);
}

/** The issuer as the norm shows it: the entity's label now, or the name as written. */
function issuerWords(state: NormsState, ctx: CallContext, row: Row): string {
  const issuer = json<C.Issuer>(row.issuer);
  if ("name" in issuer) return issuer.name;
  const entity = entityOf(state.given.entities, ctx, issuer.entity);
  if (!entity.ok) throw new TypeError(`norms: a norm's issuer is not answered (${entity.code})`);
  return entity.value.label;
}

/** What a norm holds in a field. A value it does not hold is present in none, and undetermined against any other
 *  condition but one that asks for "undetermined" by name. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function heldIn(state: NormsState, ctx: CallContext, row: Row, field: string): Holding {
  const period = () => periodSeen(state, ctx, row);
  const word = (one: string | null): Holding => keysHeld(one) ?? { holds: "undetermined", present: false };
  const words = (one: string): Holding => ({ holds: "text", texts: [one], order: one.toLowerCase() });
  switch (field) {
    case "kind":
      return word(text(row.kind));
    case "held":
      return word(text(row.held_state));
    case "copy":
      return word(copyWord(row));
    case "citation":
      return words(text(row.citation));
    case "issuer":
      return words(issuerWords(state, ctx, row));
    case "instrument":
      return word(textOrNull(row.instrument));
    case "starts":
      return boundHeld(state, ctx, period().start);
    case "ends":
      return boundHeld(state, ctx, period().end);
    case "declared":
      return instantHeld(text(row.declared_at));
    default:
      throw new TypeError("norms: a search asked a field the core did not declare");
  }
}

/** What the copy is declared to be, `null` where it is declared undetermined. */
function copyWord(row: Row): string | null {
  const { declared } = json<C.Copy>(row.copy);
  return declared === "undetermined" ? null : declared;
}

// ---- one norm against an ask ----

/** The entities a norm concerns: its issuer, and each body that what stands beside it names (`registerBesideNorms`),
 *  none where nothing is registered. */
function concerns(state: NormsState, ctx: CallContext, row: Row): readonly Id<string>[] {
  const bodies = state.beside?.bodiesOf(ctx, text(row.id) as C.NormId) ?? [];
  const issuer = textOrNull(row.issuer_entity);
  return [...new Set(issuer === null ? bodies : [issuer, ...bodies])] as Id<string>[];
}

/** How each norm stands over the days asked, `in` where none are; an instrument's versions are read together once. */
type OverDays = (row: Row) => HeldOver;

function holdingOver(state: NormsState, ctx: CallContext, on: CountAsk["on"]): OverDays {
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

function itemOf(state: NormsState, ctx: CallContext, row: Row): ReturnType<FindRecord["item"]> {
  const period = periodSeen(state, ctx, row);
  const cites = restsStanding(state, row);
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
    grounds: groundsOf(row, restsOn(state, row)),
    valid: validity(state, ctx, period),
  };
}

/** The norms the call may see whole, in the order they were declared, as a search looks at them. A position is the id
 *  of a norm; where the call sees no such norm, `onUnplaced` is called and nothing is answered. */
function normsAsked(state: NormsState, ctx: CallContext, ask: CountAsk, onUnplaced: () => void): FindSource {
  const holding = holdingOver(state, ctx, ask.on);
  return function* (after) {
    const from = after === null ? 0 : state.placeAfter(ctx, after.id);
    if (from === null) return onUnplaced();
    for (const row of norms(state, ctx, from))
      yield {
        place: { at: "", id: text(row.id) },
        type: NORM_TYPE,
        concerns: () => concerns(state, ctx, row),
        cites: () => restsStanding(state, row),
        texts: () => wordsShown(state, ctx, row),
        field: (name) => heldIn(state, ctx, row, name),
        during: () => {
          const holds = holding(row);
          return holds === "undetermined" ? holds : holds === "in";
        },
        item: () => itemOf(state, ctx, row),
      };
  };
}

// ---- what is recorded at a passage ----

/** What cites the document: the norm it is of, who recorded it, when (`null` for the norm's own declaration, before
 *  which nothing beside it is recorded) and its passages. */
type Recorded = {
  readonly norm: string;
  readonly by: string;
  readonly at: string | null;
  readonly passages: readonly CitedPassage[];
};

/** Whether the call may see a fact, and every passage's document and event its detail names; a read of the fact itself
 *  withholds those parts instead. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
function factWholeSeen(state: NormsState, ctx: CallContext, id: string): boolean {
  const fact = factSeen(state, ctx, id);
  if (fact === null) return false;
  const names = namesOf(state, id);
  return (
    namedPassages(names).every((one) => state.sees(ctx, one.document)) &&
    namedEvents(names).every((one) => state.seesEvent(ctx, one, madeAt(fact.row)))
  );
}

/** The standing facts beside norms that name the document and that the call may see whole, in the order they were
 *  recorded, each with the norm it is about, who recorded it, when, and its passages, its detail's included. A portion
 *  held before who held it was kept is left out, as no one can be named for it. */
function factsAt(state: NormsState, ctx: CallContext, document: string): readonly Recorded[] {
  const inDetail = sql`SELECT subject FROM ${DETAIL_NAMES} WHERE instr(names, ${document}) > 0`;
  const named = JSON.stringify(state.rows(inDetail).map((row) => text(row.subject)));
  const rows = [
    sql`SELECT id, norm, by, at, passage AS cites, requires FROM ${PORTION} WHERE instr(passage, ${document}) > 0 OR instr(requires, ${document}) > 0`,
    sql`SELECT id, norm, by, at, cites FROM ${FORCE} WHERE instr(cites, ${document}) > 0 OR id IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT id, from_norm AS norm, by, at, cites FROM ${RELATION} WHERE instr(cites, ${document}) > 0 OR id IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT id, by_norm AS norm, author AS by, at, cites FROM ${OVERRIDE} WHERE instr(cites, ${document}) > 0`,
    sql`SELECT id, norm, by, at, source AS cites FROM ${KNOWN} WHERE instr(source, ${document}) > 0`,
    sql`SELECT id, norm, by, at, cites FROM ${LIMIT_READ} WHERE instr(cites, ${document}) > 0`,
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
      at: text(row.at),
      passages: [
        json<CitedPassage>(row.cites),
        ...(row.requires === undefined ? [] : json<CitedPassage[]>(row.requires)),
        ...namedPassages(namesOf(state, text(row.id))).filter(
          (one) => !state.wentBefore(one.document as Id<string>, madeAt(row)),
        ),
      ],
    }));
}

/** The norms that cite one of the passages asked or a part of one, in the order the norms were declared and within a
 *  norm by passage, each once at one passage with who recorded it there first: the norm itself, or a portion or a
 *  standing fact beside it, what is registered as standing beside norms (`registerBesideNorms`) included. */
function recordedAt(state: NormsState, ctx: CallContext, ask: RecordedAtAsk): RecordedAtAnswer {
  const { document } = ask;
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
    if (norm === null) return [];
    return [{ norm: text(norm.id), by: text(norm.declared_by), at: null, passages: restsStanding(state, norm) }];
  });
  const beside = [...factsAt(state, ctx, document), ...(state.beside?.recordedOf(ctx, document) ?? [])].filter(
    (one) => normSeen(one.norm) !== null,
  );
  const cited = [...own, ...beside].flatMap(({ norm, by, at, passages }) =>
    passages.flatMap((one) => {
      const held = normSeen(norm);
      const read = held !== null && one.document === document ? readExtent(one.extent) : null;
      if (held === null || read === null || !read.ok) return [];
      const recorded: RecordedAt = {
        record: norm as Id<string>,
        type: NORM_TYPE,
        extent: one.extent as never,
        recordedBy: by as RecordedAt["recordedBy"],
      };
      return [{ place: placeOf(held), extent: canonicalExtent(read.extent), at: at ?? "", recorded }];
    }),
  );
  // The sort keeps the order given within one instant: the core's own, then what stands beside norms.
  const inOrder = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  cited.sort((a, b) => a.place - b.place || inOrder(a.extent, b.extent) || inOrder(a.at, b.at));
  return recordedWithin(
    cited.map((one) => one.recorded),
    ask,
    Number.POSITIVE_INFINITY,
  );
}
