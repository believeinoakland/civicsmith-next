// The one catalog of change kinds, each graded once.

import type { ChangeEvent, EventDetail, EventType, Significance } from "../contract.ts";

const SIG_RANK: Readonly<Record<Significance, number>> = { routine: 0, notice: 1, event: 2 };

// canon:j44fan — Change kinds come from one shared catalog
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
export const eventCatalogue: Readonly<Record<EventType, Significance>> = Object.freeze({
  delisted: "event",
  possibly_delisted: "event",
  cancelled: "event",
  rescheduled: "event",
  status_changed: "event",
  moved: "event",
  agenda_withdrawn: "event",
  minutes_withdrawn: "event",
  agenda_replaced: "event",
  minutes_replaced: "event",
  renamed: "notice",
  scheduled: "routine",
  agenda_published: "routine",
  minutes_published: "routine",
  item_pulled: "event",
  item_changed: "notice",
  item_added: "routine",
  outcome_changed: "event",
  recommendation_changed: "event",
  instrument_changed: "event",
  substance_changed: "event",
});

/** Where a significance sits; anything outside the catalog ranks below routine. */
export function significanceRank(s: unknown): number {
  return typeof s === "string" && Object.hasOwn(SIG_RANK, s) ? (SIG_RANK[s as Significance] ?? -1) : -1;
}

/** An event of a catalog type, its significance drawn from the catalog whatever the detail carries. */
export function event(type: EventType, detail: EventDetail = {}): ChangeEvent {
  const significance = eventCatalogue[type];
  return { ...detail, type, significance };
}

export function worstSignificance(events: readonly ChangeEvent[]): Significance | null {
  let worst: Significance | null = null;
  for (const e of events) {
    const s = e.significance;
    if (significanceRank(s) >= 0 && (worst === null || significanceRank(s) > significanceRank(worst))) worst = s;
  }
  return worst;
}

export function isMeaningful(events: readonly ChangeEvent[]): boolean {
  return worstSignificance(events) === "event";
}

/** The events worst first, as a new list; events of one grade keep their order. */
export function bySeverity(events: readonly ChangeEvent[]): ChangeEvent[] {
  return events.slice().sort((a, b) => significanceRank(b.significance) - significanceRank(a.significance));
}
