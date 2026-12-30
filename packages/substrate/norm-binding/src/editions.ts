// Which of the norms that one body adopted are editions of the same: by which a later adoption may have put an earlier one
// out of force, and by which the feed names, with an adoption, the norms of the others.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Norm, NormId } from "@civicsmith/substrate-norms";
import { text } from "./shapes.ts";
import type { BindingState } from "./state.ts";
import { ADOPTION, WITHDRAWAL } from "./tables.ts";

/** Whether one norm supersedes another, at any number of steps, as the call sees them. */
function supersedes(state: BindingState, ctx: CallContext, one: Norm, other: NormId): boolean {
  for (let before = one.supersedes; before !== null; before = state.norm(ctx, before)?.supersedes ?? null)
    if (before === other) return true;
  return false;
}

/** Whether two norms are editions of the same: versions of one instrument, one that supersedes the other, or as the layer
 *  that holds them says. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export const areEditions = (state: BindingState, ctx: CallContext, one: Norm, other: Norm): boolean =>
  one.id !== other.id &&
  (isSameKey(one.instrument, other.instrument) ||
    supersedes(state, ctx, one, other.id) ||
    supersedes(state, ctx, other, one.id) ||
    state.editions?.areEditions(one, other) === true);
const isSameKey = (one: Norm["instrument"], other: Norm["instrument"]): boolean =>
  "key" in one && "key" in other && other.key === one.key;

/** The standing adoptions of other norms by the bodies meant, whoever may see them, oldest first. */
const othersOf = (state: BindingState, norm: string, isMeant: (body: string) => boolean): readonly Row[] =>
  state
    .rows(
      sql`SELECT t.* FROM ${ADOPTION} t WHERE t.norm <> ${norm} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
    )
    .filter((row) => isMeant(text(row.body)));
/** The same by one body (rule: one body). */
export const othersAdopted = (state: BindingState, norm: string, body: string): readonly Row[] =>
  othersOf(state, norm, state.isBody(body));

/** Those of another edition of the norm, as the call reads both, one among them whose passage went. */
export const editionsAdopted = (
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  isMeant: (body: string) => boolean,
): readonly Row[] =>
  othersOf(state, norm.id, isMeant).filter((row) => {
    const other = state.norm(ctx, row.norm);
    return other !== null && areEditions(state, ctx, norm, other);
  });

/** The other norms that a body adopted of which an adoption of this one may be a later edition, or the other way: each
 *  another edition of it, or one that the call can't see, of which that can't be told here. Whoever keeps an answer on one of
 *  them hears so that it may have ended. The feed alone names them, whom nobody is shown. */
export function editionsBeside(state: BindingState, ctx: CallContext, norm: string, body: string): readonly string[] {
  const others = [...new Set(othersAdopted(state, norm, body).map((row) => text(row.norm)))];
  const its = others.length === 0 ? null : state.norm(ctx, norm);
  return others.filter((id) => {
    const other = state.norm(ctx, id);
    return its === null || other === null || areEditions(state, ctx, its, other);
  });
}
