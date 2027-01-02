// The kind-blind reads of norms: a norm, its portions, its provisions' forces, the days it was recorded as known in
// force and who read its target's limit, whether it is a measure, and a page of norms, for the layers and the packages above; a page of norms by
// filters, in force on a date where asked; an instrument's versions; and what a norm's short name is made of. Each
// answers only the norms the call may see, and counts no other, but `normHeld`, which no call asks.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, PositionMalformed } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { NAMES_MAX, parseNamesOfNorms, parseNormsIn, parseVersionsOf } from "./declare.ts";
import { eventsNamed } from "./declare-norm.ts";
import { forceFrom, knownFrom, limitReadFrom, namedBy, TABLE_OF } from "./facts.ts";
import { endedBy, inForceOf, supersededBy, versionRows } from "./inforce.ts";
import {
  forceSeen,
  heldText,
  kindOf,
  knownSeen,
  limitFound,
  normFrom,
  portionFrom,
  portionPassages,
  portionRow,
  portionSeen,
  successorOf,
  textKnown,
  textReadable,
  withdrawnRow,
  withNewer,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { WHOLE } from "./portions.ts";
import { calendarDate, canonical, json, text } from "./shapes.ts";
import { type Asker, madeAt, NO_SIGHT, NormsState, placeOf } from "./state.ts";
import { FORCE, KNOWN, LIMIT_READ, NORM, PORTION } from "./tables.ts";
import { othersOf } from "./taken-back.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** Answers from the norm's row where the call may see the norm, and refuses where it may not. */
function ofNorm<T>(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
  answer: (state: NormsState, row: Row) => T,
): Outcome<T, C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  return row === null ? refuse("norm_unknown") : accept(answer(state, row));
}

export const normOf = (norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Norm, C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row) => normFrom(state, ctx, row));

/** The documents of a norm's passages that the call may see, each once and in the order of the passages. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
const documentsOf = (
  state: NormsState,
  ctx: Asker,
  norm: Row,
  passages: readonly CitedPassage[],
): readonly DocumentId[] => [
  ...new Set(passages.filter((one) => state.seesPassage(ctx, one, madeAt(norm))).map((one) => one.document)),
];

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const normDocuments = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly DocumentId[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row) => {
    const held = json<C.Held>(row.held);
    if (held.state === "not_found") return [];
    if (held.state === "cited") return documentsOf(state, ctx, row, held.citedBy === null ? [] : [held.citedBy]);
    return textKnown(state, ctx, row) ? [...documentsOf(state, ctx, row, held.text)].sort() : [];
  });

/** The events that norms, and the relations and overrides of norms, name as kept, each with when that was recorded. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const normEvents: typeof C.normEvents = (norms, of) => {
  const state = NormsState.of(norms).serve();
  const asked = canonical(of as never);
  const told = (row: Row, events: readonly string[]) =>
    events.map((event) => ({ event: event as EventId, at: madeAt(row) }));
  const ofNorms = state
    .rows(sql`SELECT * FROM ${NORM} WHERE id IN (SELECT value FROM json_each(${asked})) ORDER BY id`)
    .flatMap((row) => told(row, eventsNamed(json(row.period), row.basis === null ? null : json(row.basis))));
  const ofFacts = (["relation", "override"] as const).flatMap((kind) =>
    state
      .rows(sql`SELECT * FROM ${TABLE_OF[kind]} WHERE id IN (SELECT value FROM json_each(${asked})) ORDER BY id`)
      .flatMap((row) => told(row, namedBy(kind, row).events)),
  );
  return [...ofNorms, ...ofFacts];
};

export function normHeld(norms: C.Norms, norm: unknown, date: string): C.NormHeld | null {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(date)) throw new TypeError("norms: how a norm stands was asked on what is no calendar date");
  const row = state.normRow(NO_SIGHT, norm);
  if (row === null) return null;
  return {
    kind: kindOf(row),
    declaredBy: text(row.declared_by) as C.Norm["declaredBy"],
    documents: documentsOf(state, NO_SIGHT, row, heldText(row) ?? []),
    supersededBy: successorOf(state, NO_SIGHT, text(row.id)),
    ended: endedBy(state, row, date),
  };
}

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export async function withNewerCaptures(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Promise<Outcome<C.Norm, C.NormUnknown>> {
  const held = ofNorm(norms, ctx, norm, (state, row) => withNewer(state, ctx, row, normFrom(state, ctx, row)));
  return held.ok ? accept(await held.value) : held;
}

/** The norm's portions the call may see, by `portionSeen`, withdrawn ones marked. */
export const portionsOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.HeldPortion[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${norm} ORDER BY write_order`)
      .filter((one) => portionSeen(state, ctx, held, one))
      .map((one) => portionFrom(state, ctx, one)),
  );

// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const withdrawnPapers: typeof C.withdrawnPapers = (norms, ctx, norm, path) => {
  const state = NormsState.of(norms).serve();
  const held = state.normRow(ctx, norm);
  const row = held === null ? null : withdrawnRow(state, ctx, held, path);
  return row === null ? null : [...new Set(portionPassages(row).map(({ document }) => document))];
};

/** The norm's provisions' forces the call may see, by `forceSeen`, withdrawn ones marked. */
export const forcesOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.ProvisionForce[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${FORCE} WHERE norm = ${norm} ORDER BY coalesce(place, write_order)`)
      .filter((one) => forceSeen(state, ctx, held, one))
      .map((one) => forceFrom(state, ctx, one)),
  );

/** The days through which the norm was recorded as known in force that the call may see, by `knownSeen`, the latest
 *  first, withdrawn ones marked. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const knownThroughOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.KnownThrough[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${norm} ORDER BY through DESC, write_order DESC`)
      .filter((one) => knownSeen(state, ctx, held, one))
      .map((one) => knownFrom(state, ctx, one)),
  );

/** The readings of the limit of the norm's target, the latest first, withdrawn ones marked, for a call that is told
 *  whether the limit was found. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const limitReadsOf: typeof C.limitReadsOf = (norms, ctx, norm) =>
  ofNorm(norms, ctx, norm, (state, held) =>
    limitFound(state, ctx, held) === undefined
      ? []
      : state
          .rows(sql`SELECT * FROM ${LIMIT_READ} WHERE norm = ${norm} ORDER BY write_order DESC`)
          .map((one) => limitReadFrom(state, one)),
  );

export function portionOf(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
  path: PortionPath,
): Outcome<C.HeldPortion, C.NormUnknown | C.PortionUnknown> {
  const state = NormsState.of(norms).serve();
  const held = state.normRow(ctx, norm);
  if (held === null) return refuse("norm_unknown");
  const row = portionRow(state, norm, path);
  if (row === null || !portionSeen(state, ctx, held, row)) return refuse("portion_unknown");
  return accept(portionFrom(state, ctx, row));
}

/** The most norms one page of a layer's listing holds. */
const KINDS_PAGE_MAX = 500;

/** Reads norms in the order they were declared after a place, keeping those the call may see and the filter admits,
 *  until the page and one past it are found. */
function pageOf(
  state: NormsState,
  ctx: CallContext,
  after: number,
  limit: number,
  keep: (row: Row) => boolean,
): { readonly items: readonly C.Norm[]; readonly next: string | null } {
  const kept: Row[] = [];
  let cursor = after;
  for (;;) {
    const batch = state.declaredAfter(cursor, limit + 1);
    for (const row of batch) {
      if (state.normRow(ctx, row.id) === null || !keep(row)) continue;
      kept.push(row);
      if (kept.length > limit) break;
    }
    const last = batch.at(-1);
    if (kept.length > limit || last === undefined) break;
    cursor = placeOf(last);
  }
  const page = kept.slice(0, limit);
  const items = page.map((row) => normFrom(state, ctx, row));
  return { items, next: kept.length > limit ? (items.at(-1)?.id ?? null) : null };
}

/** The norms of the layer's kinds the call may see, in the order they were declared. */
export function normsOfKinds(
  norms: C.Norms,
  ctx: CallContext,
  ask: { readonly kinds: readonly C.NormKind[]; readonly after: C.NormId | null; readonly limit: number },
): Outcome<
  { readonly items: readonly C.Norm[]; readonly next: string | null },
  C.KindUnregistered | PositionMalformed
> {
  const state = NormsState.of(norms).serve();
  if (!ask.kinds.every((kind) => state.kinds.has(kind))) return refuse("kind_unregistered");
  const after = ask.after === null ? 0 : state.placeAfter(ctx, ask.after);
  if (after === null) return refuse("position_malformed");
  const limit = Math.min(Math.max(1, Math.trunc(ask.limit)), KINDS_PAGE_MAX);
  const kinds = new Set<string>(ask.kinds);
  return accept(pageOf(state, ctx, after, limit, (row) => kinds.has(text(row.kind))));
}

/** The most norms one page of `normsIn` holds. */
const NORMS_PAGE_MAX = 200;

/** A page of norms by kind, instrument, portion and citation, in force on a date where asked. */
export async function normsInRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly items: readonly C.Norm[]; readonly next: string | null },
  C.ArgumentsMalformed | C.KindUnregistered | C.DateMalformed | PositionMalformed
> {
  const args = parseNormsIn(given);
  if (!args.ok) return args;
  const { kind, instrument, citation, at, limit } = args.value;
  if (limit < 1 || limit > NORMS_PAGE_MAX) return refuse("arguments_malformed");
  let path: PortionPath | null = null;
  if (args.value.path !== null) {
    const parsed = parsePortionPath(args.value.path);
    if (!parsed.ok) return refuse("arguments_malformed");
    path = parsed.path;
  }
  if (kind !== null && !state.kinds.has(kind as C.NormKind)) return refuse("kind_unregistered");
  if (at !== null && !calendarDate(at)) return refuse("date_malformed");
  const after = args.value.after === null ? 0 : state.placeAfter(ctx, args.value.after);
  if (after === null) return refuse("position_malformed");
  const needle = citation?.toLowerCase() ?? null;
  const keep = (row: Row) => {
    if (kind !== null && row.kind !== kind) return false;
    if (instrument !== null && row.instrument !== instrument) return false;
    if (needle !== null && !text(row.citation).toLowerCase().includes(needle)) return false;
    if (path !== null && !portionSeen(state, ctx, row, portionRow(state, text(row.id), path))) return false;
    if (at === null) return true;
    const answer = inForceOf(state, ctx, { norm: text(row.id) as C.NormId, path: null, date: at });
    return answer.ok && answer.value.answer === "in_force" && answer.value.version === row.id;
  };
  return accept(pageOf(state, ctx, after, limit, keep));
}

/** An instrument's versions the call may see, oldest declared first. */
// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
export async function versionsOfRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly C.Norm[], C.ArgumentsMalformed> {
  const args = parseVersionsOf(given);
  if (!args.ok) return args;
  return accept(versionRows(state, ctx, args.value.instrument).map((row) => normFrom(state, ctx, row)));
}

// canon:3nfd2b — Norms that share an instrument key are its versions
export const versionsBeside = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.NormId[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row) => {
    const all = [...othersOf(state, ctx, row), ...supersededBy(state, ctx, row, WHOLE)];
    return [...new Set(all.sort((a, b) => placeOf(a) - placeOf(b)).map(({ id }) => text(id) as C.NormId))];
  });

/** What each id's short name is made of, or `null` where it names no norm the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function namesOfNormsRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly { readonly id: string; readonly name: C.NormName | null }[], C.ArgumentsMalformed> {
  const args = parseNamesOfNorms(given);
  if (!args.ok) return args;
  if (args.value.ids.length > NAMES_MAX) return refuse("arguments_malformed");
  return accept(
    args.value.ids.map((id) => {
      const row = state.normRow(ctx, id);
      const superseded = successorOf(state, ctx, id) !== null;
      return { id, name: row === null ? null : { kind: kindOf(row), citation: text(row.citation), superseded } };
    }),
  );
}

/** Whether the norm is a measure for the caller: its text held, and every passage of it one the caller may read. One that
 *  sees every document of the text is told that it isn't held once part of it was read in a file that gave way. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export const isMeasure = (norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Measure, C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row): C.Measure => {
    const held = heldText(row);
    if (held === null) return { measure: false, why: "text_not_held" };
    const readable =
      textReadable(state, ctx, text(row.kind), json(row.detail)) && held.every((one) => state.sees(ctx, one.document));
    if (!readable) return { measure: false, why: "text_unread" };
    const isWhole = held.every((one) => state.stands(one, madeAt(row)));
    return isWhole ? { measure: true } : { measure: false, why: "text_not_held" };
  });
