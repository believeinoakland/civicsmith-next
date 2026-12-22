// Judgments the call may see, read from the core's listing of its two kinds in the order they were declared, so a
// judgment the call may not see is neither answered nor counted. The core holds the detail, so a filter on it reads
// every judgment: linear in the judgments held, against an index judgments would keep beside the core's own copy.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PositionMalformed } from "@civicsmith/substrate-entities";
import { type Norm, type NormId, normsOfKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { JUDGMENT_KINDS } from "./declare.ts";
import { detailOf } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import type { JudgmentsState } from "./state.ts";

/** The most norms the core answers to one listing call. */
const KINDS_PAGE_MAX = 500;

/** Reads the judgments the call may see, of the kinds given, in the order they were declared after a position, keeping
 *  those `keep` admits, until `limit` and one past it are found or none is left; `next` is the position to go on from,
 *  or `null` at the end. */
export function judgmentsPage(
  state: JudgmentsState,
  ctx: CallContext,
  kinds: readonly ("court" | "agency")[],
  after: NormId | null,
  limit: number,
  keep: (norm: Norm, detail: C.JudgmentDetail) => boolean,
): Outcome<{ readonly items: readonly Norm[]; readonly next: NormId | null }, PositionMalformed> {
  const items: Norm[] = [];
  let position = after;
  for (;;) {
    const page = normsOfKinds(state.given.norms, ctx, { kinds, after: position, limit: KINDS_PAGE_MAX });
    if (!page.ok) {
      // Both kinds are judgments' own and registered before any call, so only the position can be refused.
      if (page.code === "position_malformed") return refuse("position_malformed");
      throw new TypeError(`judgments: the core refused a listing (${page.code})`);
    }
    for (const norm of page.value.items) {
      if (keep(norm, detailOf(norm.detail))) {
        if (items.length === limit) return accept({ items, next: position });
        items.push(norm);
      }
      position = norm.id;
    }
    if (page.value.next === null) return accept({ items, next: null });
  }
}

/** Every judgment the call may see that `keep` admits, in the order they were declared. */
export function judgmentsWhere(
  state: JudgmentsState,
  ctx: CallContext,
  keep: (norm: Norm, detail: C.JudgmentDetail) => boolean,
): readonly Norm[] {
  const all = judgmentsPage(state, ctx, JUDGMENT_KINDS as never, null, Number.MAX_SAFE_INTEGER, keep);
  if (!all.ok) throw new TypeError("judgments: a listing from the start was refused");
  return all.value.items;
}
