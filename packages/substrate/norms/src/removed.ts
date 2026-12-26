// What norms tells of what it read in a letter whose file gave way since: that something read there went from a norm, from
// a bound of its period or from what says whether it is in force, and the day. `kernel/passages` judges who is told, and
// says it. Every row stays with its documents and its time once the words are taken out (`expunged.ts`), so the rows
// themselves are handed over and no mark of what went is kept.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type NotedField, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type FactKind, TABLE_OF } from "./facts.ts";
import { namesOf } from "./named.ts";
import { heldText, inText, textKnown, textReadable, withdrawalOf } from "./norms.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";
import { KNOWN, OVERRIDE, RELATION } from "./tables.ts";

/** What the call is told went from a field of a norm, which is no person and no organisation. */
const told = (
  state: NormsState,
  ctx: CallContext,
  of: string,
  field: string,
  what: Omit<NotedField, "about">,
): readonly RemovedNote[] => {
  // In most norms nothing was read in a file that gave way.
  if (!what.rests.some(({ readIn, at }) => readIn.some((document) => state.wentBefore(document, at)))) return [];
  const { store, record } = state.given;
  const sees = (asked: CallContext, id: Id<string>) => state.sees(asked, id) || state.seesEvent(asked, id);
  return removedNotes(
    { store, record, tables: state.expunged, sees },
    ctx,
    { of: of as Id<string>, field },
    {
      ...what,
      about: "other",
    },
  );
};

/** What rests on passages all needed, seen only by who sees each of these ids too: norms, events, documents. */
const readIn = (row: Row, passages: readonly CitedPassage[], ...seenBy: readonly string[]): ReadThen => ({
  readIn: [...new Set(passages.map((one) => one.document as Id<string>))],
  seenBy: seenBy as readonly Id<string>[],
  at: madeAt(row),
});

const eventOf = (value: unknown): readonly string[] => {
  const { event } = value === null ? {} : json<{ readonly event?: string }>(value);
  return event === undefined ? [] : [event];
};

// ---- what a norm's own declaration says ----

const boundRead = (norm: Row, bound: C.PeriodBound): readonly ReadThen[] =>
  bound.stated && "cites" in bound ? [readIn(norm, [bound.cites])] : [];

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
    rests: boundRead(norm, json<C.Period>(norm.period)[name]),
  });

function basisRead(norm: Row): readonly ReadThen[] {
  const basis = norm.basis === null ? null : json<C.VersionBasis>(norm.basis);
  if (basis === null) return [];
  if ("captures" in basis) return [readIn(norm, basis.captures)];
  return "event" in basis.enactment ? [] : [readIn(norm, [basis.enactment])];
}

function throughRead(norm: Row): readonly ReadThen[] {
  const { currentThrough } = json<C.Copy>(norm.copy);
  return currentThrough === null ? [] : [readIn(norm, [currentThrough.cites])];
}

/** What the norm's held state, its copy, its basis and its detail rest on, but for a text that the caller may not read,
 *  of which it is told nothing. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function declarationRead(state: NormsState, ctx: CallContext, norm: Row): readonly ReadThen[] {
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
    ...each.map((one) => readIn(norm, [one])),
    ...throughRead(norm),
    ...basisRead(norm),
    ...partsRead(state, norm, norm).filter(({ readIn: from }) => !from.some((one) => own.has(one as never))),
  ];
}

/** What each part of a norm's or a fact's detail rests on, a fact's being seen with the fact alone. */
const partsRead = (state: NormsState, subject: Row, made: Row, ...seenBy: readonly string[]): readonly ReadThen[] =>
  namesOf(state, text(subject.id)).map(({ rests, events = [] }) => readIn(made, rests, ...events, ...seenBy));

// ---- what stands beside a norm ----

/** The relations and the overrides at the norm, at either end, each seen by who sees both ends. */
const linkRead = (row: Row, by: readonly unknown[], event: unknown): ReadThen =>
  readIn(row, [json(row.cites)], ...by.map(text), ...eventOf(event));
const relationRead = (row: Row) => linkRead(row, [row.from_norm, row.to_norm], row.effective);
const overrideRead = (row: Row) => linkRead(row, [row.by_norm, row.target_norm], row.until);

/** What each fact beside the norm rests on, withdrawn or not, as `portionsOf`, `forcesOf`, `knownThroughOf` and the
 *  reads of relations and overrides list them. */
function besideRead(state: NormsState, ctx: CallContext, norm: Row): readonly ReadThen[] {
  const id = text(norm.id);
  const isTold = textKnown(state, ctx, norm);
  const of = (kind: FactKind) => state.rows(sql`SELECT * FROM ${TABLE_OF[kind]} WHERE norm = ${id}`);
  const detailed = (row: Row, itself: ReadThen) => [
    itself,
    ...partsRead(state, row, row, ...itself.readIn, ...itself.seenBy),
  ];
  return [
    ...(isTold ? of("portion") : []).map((row) =>
      readIn(row, [json<CitedPassage>(row.passage), ...json<CitedPassage[]>(row.requires)]),
    ),
    ...(isTold ? of("force") : []).flatMap((row) => detailed(row, readIn(row, [json(row.cites)]))),
    ...of("known_through")
      .filter((row) => isTold || !inText(state, norm, row))
      .map((row) => readIn(row, [json(row.source)])),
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

/** What says when a version is in force, or a portion of it: its bounds, its basis, the date its copy is current through,
 *  the standing records of a day it was known in force, and the standing temporal relations and overrides on it. */
function bearing(state: NormsState, ctx: CallContext, norm: Row, path: string | null): readonly ReadThen[] {
  const id = text(norm.id);
  const { start, end } = json<C.Period>(norm.period);
  const standing = (rows: readonly Row[]) => rows.filter((row) => withdrawalOf(state, text(row.id)) === null);
  return [
    ...[start, end].flatMap((bound) => boundRead(norm, bound)),
    ...basisRead(norm),
    ...throughRead(norm),
    ...standing(state.rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${id}`))
      .filter((row) => textKnown(state, ctx, norm) || !inText(state, norm, row))
      .map((row) => readIn(row, [json(row.source)])),
    ...standing(state.rows(sql`SELECT * FROM ${RELATION} WHERE to_norm = ${id} AND set_name = 'temporal'`))
      .filter((row) => textOrNull(row.to_path) === null || row.to_path === path)
      .map(relationRead),
    ...(path === null
      ? []
      : standing(state.rows(sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${id} AND target_path = ${path}`)).map(
          overrideRead,
        )),
  ];
}

/** The answer on whether the versions read, or the portion of them, are in force, with what the call is told went of
 *  what bears on that; as it is where nothing did. The answer itself stands on what is left. */
// canon:tnxf4b — The removal of cited material is never silent
export function withRemoved(
  state: NormsState,
  ctx: CallContext,
  versions: readonly Row[],
  path: string | null,
  answer: C.InForceAnswer,
): C.InForceAnswer {
  const [first] = versions;
  if (first === undefined) return answer;
  const removed = told(state, ctx, text(first.id), "in_force", {
    holds: "several",
    rests: versions.flatMap((one) => bearing(state, ctx, one, path)),
  });
  return removed.length === 0 ? answer : { ...answer, removed };
}
