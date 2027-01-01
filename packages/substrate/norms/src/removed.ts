// What norms tells of what it read in a letter whose file gave way since, or in a document that is gone: that something read there went from a norm, from
// a bound of its period or from what says whether it is in force, and the day. `kernel/passages` judges who is told, and
// says it. Every row stays with its documents and its time once the words are taken out (`expunged.ts`), so the rows
// themselves are handed over and no mark of what went is kept.
import type { RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type NotedField, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, expungedSeen } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { eventAttestedOnce, eventOf as eventRead, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { namesOf } from "./named.ts";
import {
  type BoundHeld,
  heldText,
  inText,
  type PeriodHeld,
  portionPassages,
  textKnown,
  textReadable,
  withdrawalOf,
} from "./norms.ts";
import { type Asked, reaching } from "./portions.ts";
import { json, text } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";
import { DETAIL_NAMES, FORCE, KNOWN, OVERRIDE, PORTION, RELATION } from "./tables.ts";

/** Something that a row keeps, as it was read: the documents and the events it takes, all needed, what else it takes to
 *  see it, norms and documents, and when the row was made. */
type Rest = {
  readonly on: readonly string[];
  readonly events: readonly string[];
  readonly seenBy: readonly string[];
  readonly at: Instant;
};

const restOf = (
  row: Row,
  passages: readonly CitedPassage[],
  events: readonly string[] = [],
  seenBy: readonly string[] = [],
): Rest => ({ on: passages.map(({ document }) => document), events, seenBy, at: madeAt(row) });

/** A rest as the kernel judges it. An event that the call sees takes nothing more; one that it doesn't was read in the
 *  documents of any one attestation by which it did, so that whoever could see the event once is told that it went, and
 *  nobody else that there was one. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readThen(state: NormsState, ctx: CallContext, { on, events, seenBy, at }: Rest): readonly ReadThen[] {
  let each: readonly (readonly string[])[] = [on];
  for (const event of events)
    if (!state.seesEvent(ctx, event, at)) {
      const attested = knownBy(state.given.time, ctx, event as Id<string>, at);
      each = each.flatMap((documents) => attested.map((more) => [...documents, ...more]));
    }
  return each
    .filter((documents) => documents.length > 0)
    .map((documents) => ({
      readIn: [...new Set(documents)] as unknown as readonly Id<string>[],
      seenBy: seenBy as readonly Id<string>[],
      at,
    }));
}

/** The letters of which a file ever gave way, and the documents that are gone. */
type GaveWay = ReadonlySet<Id<string>>;

/** Whether something was read in one of the letters, itself or by an event that it takes. */
const isOf = (state: NormsState, gaveWay: GaveWay, { on, events }: Rest): boolean =>
  on.some((document) => gaveWay.has(document as Id<string>)) ||
  events.some((event) =>
    eventAttestedOnce(state.given.time, event as Id<string>).some((documents) =>
      documents.some((document) => gaveWay.has(document as string as Id<string>)),
    ),
  );

/** What the call is told went from a field of a norm, which is no person and no organisation, given how what rests there
 *  is read, which is done only where a file ever gave way or a document went, by those. */
const told = (
  state: NormsState,
  ctx: CallContext,
  of: string,
  field: string,
  what: Pick<NotedField, "holds"> & { readonly rests: (gaveWay: GaveWay) => readonly Rest[] },
): readonly RemovedNote[] => {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const old = what.rests(gaveWay).filter((one) => isOf(state, gaveWay, one));
  const rests = old.flatMap((one) => readThen(state, ctx, one));
  const { store, record } = state.given;
  const went = (document: Id<string>, at: Instant) =>
    state.wentBefore(document, at) || expungedAt(record, document) !== null;
  if (!rests.some(({ readIn, at }) => readIn.some((document) => went(document, at)))) return [];
  return removedNotes(
    { store, record, tables: state.expunged, sees: (asked, id) => state.sees(asked, id) },
    ctx,
    { of: of as Id<string>, field },
    { holds: what.holds, rests, about: "other" },
  );
};

const eventOf = (value: unknown): readonly string[] => {
  const { event } = value === null ? {} : json<{ readonly event?: string }>(value);
  return event === undefined ? [] : [event];
};

// ---- what a norm's own declaration says ----

function boundRead(norm: Row, bound: BoundHeld): readonly Rest[] {
  if (!bound.stated) return [];
  return ["event" in bound ? restOf(norm, [], [bound.event]) : restOf(norm, [bound.cites])];
}

/** What the call is told went from a bound of the norm's period that it isn't given. */
// canon:tnxf4b — The removal of cited material is never silent
export const boundRemoved = (
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  name: keyof C.Period,
): readonly RemovedNote[] =>
  told(state, ctx, text(norm.id), name, {
    holds: "one",
    rests: () => boundRead(norm, json<PeriodHeld>(norm.period)[name]),
  });

function basisRead(norm: Row): readonly Rest[] {
  const basis = norm.basis === null ? null : json<C.VersionBasis>(norm.basis);
  if (basis === null) return [];
  if ("captures" in basis) return [restOf(norm, basis.captures)];
  const on = basis.enactment;
  return ["event" in on ? restOf(norm, [], [on.event]) : restOf(norm, [on])];
}

function throughRead(norm: Row): readonly Rest[] {
  const { currentThrough } = json<C.Copy>(norm.copy);
  return currentThrough === null ? [] : [restOf(norm, [currentThrough.cites])];
}

/** What the norm's held state, its copy, its basis and its detail rest on, but for a text that the caller may not read,
 *  of which it is told nothing. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function declarationRead(state: NormsState, ctx: CallContext, norm: Row): readonly Rest[] {
  const held = json<C.Held>(norm.held);
  const isRead = textReadable(state, ctx, text(norm.kind), json(norm.detail));
  const own = new Set(isRead ? [] : (heldText(norm) ?? []).map(({ document }) => document));
  const search = held.state === "not_found" ? held.search : null;
  const each = [
    ...(held.state === "text" && isRead ? held.text : []),
    ...(held.state === "cited" && held.citedBy !== null ? [held.citedBy] : []),
    ...(search?.places ?? []).filter((place) => typeof place !== "string"),
    ...(search === null || search.answer === null ? [] : [search.answer]),
    ...json<C.Copy>(norm.copy).saysOfItself,
  ];
  return [
    ...each.map((one) => restOf(norm, [one])),
    ...throughRead(norm),
    ...basisRead(norm),
    ...partsRead(state, norm).filter(({ on }) => !on.some((one) => own.has(one as never))),
  ];
}

/** What each part of a norm's or a fact's detail rests on, a fact's being seen with the fact alone. */
const partsRead = (state: NormsState, subject: Row, fact?: Rest): readonly Rest[] =>
  namesOf(state, text(subject.id)).map(({ rests, events = [] }) => {
    const part = restOf(subject, rests, events, fact?.seenBy);
    return fact === undefined
      ? part
      : { ...part, on: [...part.on, ...fact.on], events: [...part.events, ...fact.events] };
  });

// ---- what stands beside a norm ----

/** The relations and the overrides at the norm, at either end, each seen by who sees both ends. */
const linkRead = (row: Row, by: readonly unknown[], event: unknown): Rest =>
  restOf(row, [json(row.cites)], eventOf(event), by.map(text));
const relationRead = (row: Row) => linkRead(row, [row.from_norm, row.to_norm], row.effective);
const overrideRead = (row: Row) => linkRead(row, [row.by_norm, row.target_norm], row.until);

const portionRead = (row: Row): Rest => restOf(row, portionPassages(row));

/** What each fact beside the norm rests on that names one of the letters or an event, withdrawn or not, as `portionsOf`,
 *  `forcesOf`, `knownThroughOf` and the reads of relations and overrides list them: a norm may have thousands. */
function besideRead(state: NormsState, ctx: CallContext, norm: Row, gaveWay: GaveWay): readonly Rest[] {
  const id = text(norm.id);
  const letters = canonicalJson([...gaveWay]);
  const isTold = textKnown(state, ctx, norm);
  const detailed = (row: Row, itself: Rest) => [itself, ...partsRead(state, row, itself)];
  return [
    ...(isTold
      ? state.rows(
          sql`SELECT * FROM ${PORTION} WHERE norm = ${id} AND EXISTS (SELECT 1 FROM json_tree(json_array(json(passage), json(requires))) t WHERE t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${letters})))`,
        )
      : []
    ).map(portionRead),
    ...(isTold
      ? state.rows(
          sql`SELECT * FROM ${FORCE} f WHERE norm = ${id} AND (json_extract(cites, '$.document') IN (SELECT value FROM json_each(${letters})) OR EXISTS (SELECT 1 FROM ${DETAIL_NAMES} n JOIN json_tree(n.names) t WHERE n.subject = f.id AND t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${letters}))))`,
        )
      : []
    ).flatMap((row) => detailed(row, restOf(row, [json(row.cites)]))),
    ...state
      .rows(
        sql`SELECT * FROM ${KNOWN} WHERE norm = ${id} AND json_extract(source, '$.document') IN (SELECT value FROM json_each(${letters}))`,
      )
      .filter((row) => isTold || !inText(state, norm, row))
      .map((row) => restOf(row, [json(row.source)])),
    ...state
      .rows(
        sql`SELECT * FROM ${RELATION} r WHERE (from_norm = ${id} OR to_norm = ${id}) AND (json_extract(cites, '$.document') IN (SELECT value FROM json_each(${letters})) OR json_extract(effective, '$.event') IS NOT NULL OR EXISTS (SELECT 1 FROM ${DETAIL_NAMES} n JOIN json_tree(n.names) t WHERE n.subject = r.id AND (t.key = 'events' OR (t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${letters}))))))`,
      )
      .flatMap((row) => detailed(row, relationRead(row))),
    ...state
      .rows(
        sql`SELECT * FROM ${OVERRIDE} WHERE (by_norm = ${id} OR target_norm = ${id}) AND (json_extract(cites, '$.document') IN (SELECT value FROM json_each(${letters})) OR json_extract(until, '$.event') IS NOT NULL)`,
      )
      .map(overrideRead),
  ];
}

/** What the call is told went from a norm, but for a bound of its period, which says so itself: of its declaration, or a
 *  fact beside it, a relation or an override being told on both the norms it is between. */
// canon:tnxf4b — The removal of cited material is never silent
export const normRemoved = (state: NormsState, ctx: CallContext, norm: Row): readonly RemovedNote[] =>
  told(state, ctx, text(norm.id), "norm", {
    holds: "several",
    rests: (gaveWay) => [...declarationRead(state, ctx, norm), ...besideRead(state, ctx, norm, gaveWay)],
  });

/** What the call is told went of the standing relations of the kinds asked at a norm, or of the events by which they take effect. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationsRemoved(
  state: NormsState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0 || state.normRow(ctx, node) === null) return [];
  const rests = state
    .rows(sql`SELECT * FROM ${RELATION} WHERE from_norm = ${node} OR to_norm = ${node}`)
    .filter((row) => kinds === null || (kinds as readonly string[]).includes(text(row.kind)))
    .filter((row) => withdrawalOf(state, text(row.id)) === null)
    .map(relationRead);
  return [
    ...told(state, ctx, node, "relations", { holds: "several", rests: () => rests }),
    ...eventsRemoved(state, ctx, rests),
  ];
}

// ---- what bears on whether a norm is in force ----

/** A norm that an in-force answer was read from, each seen by the call, with what was asked of it; `own`, for what bounds
 *  it without what overrides it; or for its `dates` alone, by which it starts later than another. */
export type Bearing = { readonly norm: Row; readonly asked: Asked; readonly only?: "own" | "dates" };

const boundsRead = (norm: Row): readonly Rest[] => {
  const { start, end } = json<PeriodHeld>(norm.period);
  return [...[start, end].flatMap((bound) => boundRead(norm, bound)), ...basisRead(norm)];
};

/** What says when a version is in force, or what is asked of it: its bounds, its basis, the date its copy is current through,
 *  the standing records of a day it was known in force, the standing temporal relations and overrides that reach what is
 *  asked, or may, and the portion. */
function bearing(state: NormsState, ctx: CallContext, { norm, asked, only }: Bearing): readonly Rest[] {
  if (only === "dates") return boundsRead(norm);
  const id = text(norm.id);
  const { path } = asked;
  const isTold = textKnown(state, ctx, norm);
  const standing = (rows: readonly Row[]) => rows.filter((row) => withdrawalOf(state, text(row.id)) === null);
  return [
    ...boundsRead(norm),
    ...throughRead(norm),
    ...standing(state.rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${id}`))
      .filter((row) => isTold || !inText(state, norm, row))
      .map((row) => restOf(row, [json(row.source)])),
    ...reaching(
      norm,
      standing(state.rows(sql`SELECT * FROM ${RELATION} WHERE to_norm = ${id} AND set_name = 'temporal'`)),
      "to_path",
      asked,
    ).map(({ row }) => relationRead(row)),
    ...(path === null || only === "own" || !isTold
      ? []
      : state.rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${id} AND path = ${path}`).map(portionRead)),
    ...(only === "own"
      ? []
      : reaching(
          norm,
          standing(state.rows(sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${id}`)),
          "target_path",
          asked,
        ).map(({ row }) => overrideRead(row))),
  ];
}

/** What the call is told went of the events that these rest on, where it sees what rests on them, or could as that
 *  went: an event that is seen still may have lost its day. */
function eventsRemoved(state: NormsState, ctx: CallContext, rests: readonly Rest[]): readonly RemovedNote[] {
  const couldSee = (id: string) =>
    state.sees(ctx, id) || expungedSeen(state.given.record, ctx, id as Id<string>) !== null;
  const seen = rests.filter(({ on, events, seenBy }) => events.length > 0 && [...on, ...seenBy].every(couldSee));
  const told = seen.flatMap(({ events, at }) => events.filter((event) => state.seesEvent(ctx, event, at)));
  return [...new Set(told)].flatMap((event) => {
    const read = eventRead(state.given.time, ctx, event);
    return read.ok ? (read.value.removed ?? []) : [];
  });
}

/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) {
    const held = last.get(note.document);
    if (held === undefined || held.on < note.on) last.set(note.document, note);
  }
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** The answer on whether the version read first, its instrument or a portion is in force, with what the call is told
 *  went of what bears on that, which is found only where a file ever gave way or a document went; as it is where nothing did. The answer
 *  itself stands on what is left. */
// canon:tnxf4b — The removal of cited material is never silent
export function withRemoved(
  state: NormsState,
  ctx: CallContext,
  bearsOn: () => readonly Bearing[],
  answer: C.InForceAnswer,
): C.InForceAnswer {
  if (bundlesGaveWay(state.record, ctx).size === 0) return answer;
  const bears = bearsOn();
  const [first] = bears;
  if (first === undefined) return answer;
  const rests = bears.flatMap((one) => bearing(state, ctx, one));
  const removed = oneEach([
    ...told(state, ctx, text(first.norm.id), "in_force", { holds: "several", rests: () => rests }),
    ...eventsRemoved(state, ctx, rests),
  ]);
  return removed.length === 0 ? answer : { ...answer, removed };
}
