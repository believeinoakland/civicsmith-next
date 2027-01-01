// The names by which an owner acknowledges that something not shown tells an event otherwise. Each has the event's own id as
// a part, by which a reader is told it by the id that they know, so no blank stands in one. Names kept before had a blank.

import type { RuleUnshown } from "@civicsmith/slice-case-check-forms";

/** One for an event of the timeline. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventKey = (event: string): RuleUnshown => `event|${event}` as RuleUnshown;
/** One for the event of a connection, by the duty that it met or the power that it used. */
export const connectionKey = (obligation: string, event: string): RuleUnshown =>
  `${obligation}|${event}` as RuleUnshown;

/** The same name as it was kept before, `null` for one that never had another: that of a duty, a rule, an act or a conflict. */
export const keyBefore = (key: string): string | null =>
  /^[^ |]+\|EVT-[^ |]+$/.test(key) ? key.replace("|", " ") : null;
/** A name that was kept, as it is written now. */
export const keyNow = (kept: string): string => kept.replace(/^([^ |]+) (EVT-[^ |]+)$/, "$1|$2");
