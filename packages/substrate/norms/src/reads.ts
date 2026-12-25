// The kind-blind reads of norms: one norm with its portions, forces and whom it binds; a norm, a portion and a page of
// norms for the layers; a page of norms by filters, in force on a date where asked; and an instrument's versions. Each
// answers only the norms the call may see, and counts no other.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, PositionMalformed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { whomOf } from "./binding.ts";
import { parseNormArgs, parseNormsIn, parseVersionsOf } from "./declare.ts";
import { forceFrom, knownFrom } from "./facts.ts";
import { inForceOf, versionRows } from "./inforce.ts";
import {
  forceSeen,
  heldText,
  normFrom,
  portionFrom,
  portionRow,
  portionSeen,
  textReadable,
  withNewer,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { calendarDate, json, text, within } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { FORCE, KNOWN, PORTION } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The norm's portions the call may see, by `portionSeen`. */
function portionsOf(state: NormsState, ctx: CallContext, norm: Row): C.HeldPortion[] {
  return state
    .rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${text(norm.id)} ORDER BY write_order`)
    .filter((one) => portionSeen(state, ctx, norm, one))
    .map((one) => portionFrom(state, ctx, one));
}

/** The norm's provisions' forces the call may see, by `forceSeen`, withdrawn ones marked. */
const forcesFrom = (state: NormsState, ctx: CallContext, norm: Row): C.ProvisionForce[] =>
  state
    .rows(sql`SELECT * FROM ${FORCE} WHERE norm = ${text(norm.id)} ORDER BY write_order`)
    .filter((one) => forceSeen(state, ctx, norm, one))
    .map((one) => forceFrom(state, ctx, one));

/** The days through which the norm was recorded as known in force, the latest first, withdrawn ones marked. One whose
 *  source the call may not see is left out, as `inForceAt` rests on none of them; so is one whose source lies in the
 *  norm's own text, where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
function knownOf(state: NormsState, ctx: CallContext, norm: Row): C.KnownThrough[] {
  const kept = textReadable(state, ctx, text(norm.kind), json(norm.detail)) ? null : heldText(norm);
  return state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${text(norm.id)} ORDER BY through DESC, write_order DESC`)
    .filter((one) => {
      const source = json<CitedPassage>(one.source);
      return state.sees(ctx, source.document) && (kept === null || !within(source, kept));
    })
    .map((one) => knownFrom(state, ctx, one));
}

/** A norm with its portions, its provisions' forces (withdrawn ones marked), whom it binds, and the days through which
 *  it was recorded as known in force. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:qczjb6 — What members read of a norm
export async function readNormRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.NormRead, C.ArgumentsMalformed | C.NormUnknown> {
  const args = parseNormArgs(given);
  if (!args.ok) return args;
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  const norm = await withNewer(state, ctx, row, normFrom(state, ctx, row));
  return accept({
    norm,
    portions: portionsOf(state, ctx, row),
    forces: forcesFrom(state, ctx, row),
    whom: whomOf(state, ctx, row),
    knownThrough: knownOf(state, ctx, row),
  });
}

export function normOf(norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Norm, C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  return row === null ? refuse("norm_unknown") : accept(normFrom(state, ctx, row));
}

export function forcesOf(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.ProvisionForce[], C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  return row === null ? refuse("norm_unknown") : accept(forcesFrom(state, ctx, row));
}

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
    cursor = Number(last.write_order);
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
