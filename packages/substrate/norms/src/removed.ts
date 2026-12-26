// What norms tells of what it read in a letter whose file gave way since: that something read there went from a norm, from
// a bound of its period or from what says whether it is in force, and the day. `kernel/passages` judges who is told, and
// says it. Every row stays with its documents and its time once the words are taken out (`expunged.ts`), so the rows
// themselves are handed over and no mark of what went is kept.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type NotedField, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { eventAttestedOnce, eventOf as eventRead } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type FactKind, TABLE_OF } from "./facts.ts";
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
import { json, text, textOrNull } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";
import { KNOWN, OVERRIDE, PORTION, RELATION } from "./tables.ts";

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
 *  documents of any one attestation it had, so that whoever could see the event once is told that it went. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readThen(state: NormsState, ctx: CallContext, { on, events, seenBy, at }: Rest): readonly ReadThen[] {
  let each: readonly (readonly string[])[] = [on];
  for (const event of events)
    if (!state.seesEvent(ctx, event)) {
      const attested = eventAttestedOnce(state.given.time, event as Id<string>);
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

/** What the call is told went from a field of a norm, which is no person and no organisation. */
const told = (
  state: NormsState,
  ctx: CallContext,
  of: string,
  field: string,
  what: Pick<NotedField, "holds"> & { readonly rests: readonly Rest[] },
): readonly RemovedNote[] => {
  const rests = what.rests.flatMap((one) => readThen(state, ctx, one));
  // In most norms nothing was read in a file that gave way.
  if (!rests.some(({ readIn, at }) => readIn.some((document) => state.wentBefore(document, at)))) return [];
  const { store, record } = state.given;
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
    rests: boundRead(norm, json<PeriodHeld>(norm.period)[name]),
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

/** What each fact beside the norm rests on, withdrawn or not, as `portionsOf`, `forcesOf`, `knownThroughOf` and the
 *  reads of relations and overrides list them. */
function besideRead(state: NormsState, ctx: CallContext, norm: Row): readonly Rest[] {
  const id = text(norm.id);
  const isTold = textKnown(state, ctx, norm);
  const of = (kind: FactKind) => state.rows(sql`SELECT * FROM ${TABLE_OF[kind]} WHERE norm = ${id}`);
  const detailed = (row: Row, itself: Rest) => [itself, ...partsRead(state, row, itself)];
  return [
    ...(isTold ? of("portion") : []).map(portionRead),
    ...(isTold ? of("force") : []).flatMap((row) => detailed(row, restOf(row, [json(row.cites)]))),
    ...of("known_through")
      .filter((row) => isTold || !inText(state, norm, row))
      .map((row) => restOf(row, [json(row.source)])),
    ...state
      .rows(sql`SELECT * FROM ${RELATION} WHERE from_norm = ${id} OR to_norm = ${id}`)
      .flatMap((row) => detailed(row, relationRead(row))),
    ...state.rows(sql`SELECT * FROM ${OVERRIDE} WHERE by_norm = ${id} OR target_norm = ${id}`).map(overrideRead),
  ];
}

/** What the call is told went from a norm, but for a bound of its period, which says so itself: of its declaration, or a
 *  fact beside it, a relation or an override being told on both the norms it is between. */
// canon:tnxf4b — The removal of cited material is never silent
export const normRemoved = (state: NormsState, ctx: CallContext, norm: Row): readonly RemovedNote[] =>
  told(state, ctx, text(norm.id), "norm", {
    holds: "several",
    rests: [...declarationRead(state, ctx, norm), ...besideRead(state, ctx, norm)],
  });

// ---- what bears on whether a norm is in force ----

/** A norm that an in-force answer was read from, each seen by the call: for a portion of it or, by `null`, the whole;
 *  `own`, for what bounds it without what overrides it; or for its `dates` alone, by which it starts later than another. */
export type Bearing = { readonly norm: Row; readonly path: string | null; readonly only?: "own" | "dates" };

const boundsRead = (norm: Row): readonly Rest[] => {
  const { start, end } = json<PeriodHeld>(norm.period);
  return [...[start, end].flatMap((bound) => boundRead(norm, bound)), ...basisRead(norm)];
};

/** What says when a version is in force, or a portion of it: its bounds, its basis, the date its copy is current through,
 *  the standing records of a day it was known in force, the standing temporal relations on it, and the portion with the
 *  standing overrides of it. */
function bearing(state: NormsState, ctx: CallContext, { norm, path, only }: Bearing): readonly Rest[] {
  if (only === "dates") return boundsRead(norm);
  const id = text(norm.id);
  const isTold = textKnown(state, ctx, norm);
  const standing = (rows: readonly Row[]) => rows.filter((row) => withdrawalOf(state, text(row.id)) === null);
  return [
    ...boundsRead(norm),
    ...throughRead(norm),
    ...standing(state.rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${id}`))
      .filter((row) => isTold || !inText(state, norm, row))
      .map((row) => restOf(row, [json(row.source)])),
    ...standing(state.rows(sql`SELECT * FROM ${RELATION} WHERE to_norm = ${id} AND set_name = 'temporal'`))
      .filter((row) => textOrNull(row.to_path) === null || row.to_path === path)
      .map(relationRead),
    ...(path === null || only === "own" || !isTold
      ? []
      : state.rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${id} AND path = ${path}`).map(portionRead)),
    ...(path === null || only === "own"
      ? []
      : standing(state.rows(sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${id} AND target_path = ${path}`)).map(
          overrideRead,
        )),
  ];
}

/** What the call is told went of the events that these rest on, where it sees what rests on them: an event that is seen
 *  still may have lost its day. */
function eventsRemoved(state: NormsState, ctx: CallContext, rests: readonly Rest[]): readonly RemovedNote[] {
  const seen = rests.filter(
    ({ on, events, seenBy }) => events.length > 0 && [...on, ...seenBy].every((id) => state.sees(ctx, id)),
  );
  return [...new Set(seen.flatMap(({ events }) => events))].flatMap((event) => {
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
 *  went of what bears on that; as it is where nothing did. The answer itself stands on what is left. */
// canon:tnxf4b — The removal of cited material is never silent
export function withRemoved(
  state: NormsState,
  ctx: CallContext,
  bears: readonly Bearing[],
  answer: C.InForceAnswer,
): C.InForceAnswer {
  const [first] = bears;
  if (first === undefined) return answer;
  const rests = bears.flatMap((one) => bearing(state, ctx, one));
  const removed = oneEach([
    ...told(state, ctx, text(first.norm.id), "in_force", { holds: "several", rests }),
    ...eventsRemoved(state, ctx, rests),
  ]);
  return removed.length === 0 ? answer : { ...answer, removed };
}
