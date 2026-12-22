// The one catalog of change kinds, each graded once.

import type { Change, ChangeDetail, ChangeKind, Significance } from "../contract.ts";

const SIG_RANK: Readonly<Record<Significance, number>> = { routine: 0, notice: 1, significant: 2 };

// canon:j44fan — Change kinds come from one shared catalog
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
export const changeCatalogue: Readonly<Record<ChangeKind, Significance>> = Object.freeze({
  delisted: "significant",
  possibly_delisted: "significant",
  cancelled: "significant",
  rescheduled: "significant",
  status_changed: "significant",
  moved: "significant",
  agenda_withdrawn: "significant",
  minutes_withdrawn: "significant",
  agenda_replaced: "significant",
  minutes_replaced: "significant",
  renamed: "notice",
  scheduled: "routine",
  agenda_published: "routine",
  minutes_published: "routine",
  item_pulled: "significant",
  item_changed: "notice",
  item_added: "routine",
  outcome_changed: "significant",
  recommendation_changed: "significant",
  instrument_changed: "significant",
  substance_changed: "significant",
});

/** Where a significance sits; anything outside the catalog ranks below routine. */
export function significanceRank(s: unknown): number {
  return typeof s === "string" && Object.hasOwn(SIG_RANK, s) ? (SIG_RANK[s as Significance] ?? -1) : -1;
}

/** A change of a catalog type, its significance drawn from the catalog whatever the detail carries. */
export function change(type: ChangeKind, detail: ChangeDetail = {}): Change {
  const significance = changeCatalogue[type];
  return { ...detail, type, significance };
}

export function worstSignificance(changes: readonly Change[]): Significance | null {
  let worst: Significance | null = null;
  for (const e of changes) {
    const s = e.significance;
    if (significanceRank(s) >= 0 && (worst === null || significanceRank(s) > significanceRank(worst))) worst = s;
  }
  return worst;
}

export function isMeaningful(changes: readonly Change[]): boolean {
  return worstSignificance(changes) === "significant";
}

/** The changes worst first, as a new list; changes of one grade keep their order. */
export function bySeverity(changes: readonly Change[]): Change[] {
  return changes.slice().sort((a, b) => significanceRank(b.significance) - significanceRank(a.significance));
}
