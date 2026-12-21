// The kind-blind reads of norms: one norm with its portions, forces and whom it binds; a norm, a portion and a page of
// norms for the layers; a page of norms by filters, in force on a date where asked; and an instrument's versions. Each
// answers only the norms the call may see, and counts no other.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { whomOf } from "./binding.ts";
import { parseNormArgs, parseNormsIn, parseVersionsOf } from "./declare.ts";
import { forceFrom } from "./facts.ts";
import { inForceOf, versionRows } from "./inforce.ts";
import { normFrom, portionFrom, portionRow, withNewer } from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { calendarDate, json, text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { FORCE, NORM, PORTION } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The norm's portions the call may see every passage of. */
function portionsOf(state: NormsState, ctx: CallContext, norm: string): C.HeldPortion[] {
  return state
    .rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${norm} ORDER BY write_order`)
    .map(portionFrom)
    .filter((one) => [one.passage, ...one.requires].every((p) => state.sees(ctx, p.document)));
}

/** A norm with its portions, its provisions' forces (withdrawn ones marked) and whom it binds. */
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
  const id = text(row.id);
  const norm = await withNewer(state, ctx, row, normFrom(state, ctx, row));
  const forces = state
    .rows(sql`SELECT * FROM ${FORCE} WHERE norm = ${id} ORDER BY write_order`)
    .filter((one) => state.sees(ctx, json<{ document: string }>(one.cites).document))
    .map((one) => forceFrom(state, one));
  return accept({ norm, portions: portionsOf(state, ctx, id), forces, whom: whomOf(state, ctx, row) });
}

export function normOf(norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Norm, C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  return row === null ? refuse("norm_unknown") : accept(normFrom(state, ctx, row));
}

export function portionOf(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
  path: PortionPath,
): Outcome<C.HeldPortion, C.NormUnknown | C.PortionUnknown> {
  const state = NormsState.of(norms).serve();
  if (state.normRow(ctx, norm) === null) return refuse("norm_unknown");
  const row = portionRow(state, norm, path);
  if (row === null) return refuse("portion_unknown");
  const portion = portionFrom(row);
  if (![portion.passage, ...portion.requires].every((p) => state.sees(ctx, p.document)))
    return refuse("portion_unknown");
  return accept(portion);
}

/** The most norms one page of a layer's listing holds. */
const KINDS_PAGE_MAX = 500;

/** Reads norms in id order after a position, keeping those the call may see and the filter admits, until the page and
 *  one past it are found. */
function pageOf(
  state: NormsState,
  ctx: CallContext,
  read: (after: string) => readonly Row[],
  after: string | null,
  limit: number,
  keep: (row: Row) => boolean,
): { readonly items: readonly C.Norm[]; readonly next: string | null } {
  const kept: Row[] = [];
  let cursor = after ?? "";
  for (;;) {
    const batch = read(cursor);
    for (const row of batch) {
      if (state.normRow(ctx, row.id) === null || !keep(row)) continue;
      kept.push(row);
      if (kept.length > limit) break;
    }
    const last = batch.at(-1);
    if (kept.length > limit || last === undefined) break;
    cursor = text(last.id);
  }
  const page = kept.slice(0, limit);
  const items = page.map((row) => normFrom(state, ctx, row));
  return { items, next: kept.length > limit ? (items.at(-1)?.id ?? null) : null };
}

/** The norms of the layer's kinds the call may see, in id order. */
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
  if (ask.after !== null && state.rows(sql`SELECT id FROM ${NORM} WHERE id = ${ask.after}`).length === 0)
    return refuse("position_malformed");
  const limit = Math.min(Math.max(1, Math.trunc(ask.limit)), KINDS_PAGE_MAX);
  const kinds = new Set<string>(ask.kinds);
  return accept(
    pageOf(
      state,
      ctx,
      (after) => state.rows(sql`SELECT * FROM ${NORM} WHERE id > ${after} ORDER BY id LIMIT ${limit + 1}`),
      ask.after,
      limit,
      (row) => kinds.has(text(row.kind)),
    ),
  );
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
  const { kind, instrument, citation, at, after, limit } = args.value;
  if (limit < 1 || limit > NORMS_PAGE_MAX) return refuse("arguments_malformed");
  let path: PortionPath | null = null;
  if (args.value.path !== null) {
    const parsed = parsePortionPath(args.value.path);
    if (!parsed.ok) return refuse("arguments_malformed");
    path = parsed.path;
  }
  if (kind !== null && !state.kinds.has(kind as C.NormKind)) return refuse("kind_unregistered");
  if (at !== null && !calendarDate(at)) return refuse("date_malformed");
  if (after !== null && state.rows(sql`SELECT id FROM ${NORM} WHERE id = ${after}`).length === 0)
    return refuse("position_malformed");
  const needle = citation?.toLowerCase() ?? null;
  const keep = (row: Row) => {
    if (kind !== null && row.kind !== kind) return false;
    if (instrument !== null && row.instrument !== instrument) return false;
    if (needle !== null && !text(row.citation).toLowerCase().includes(needle)) return false;
    if (path !== null && portionRow(state, text(row.id), path) === null) return false;
    if (at === null) return true;
    const answer = inForceOf(state, ctx, { norm: text(row.id) as C.NormId, path: null, date: at });
    return answer.ok && answer.value.answer === "in_force" && answer.value.version === row.id;
  };
  return accept(
    pageOf(
      state,
      ctx,
      (from) => state.rows(sql`SELECT * FROM ${NORM} WHERE id > ${from} ORDER BY id LIMIT ${limit + 1}`),
      after,
      limit,
      keep,
    ),
  );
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
