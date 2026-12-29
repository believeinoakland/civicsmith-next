// Who tells of a date (the contract's rule): one function, for what a date's page says, for the item of one that
// passed, and for a step's own day.
import type { ObligationId, OccurrenceKey } from "@civicsmith/substrate-obligations";
import { dutiesOn } from "./ended.ts";
import type { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import { daysDue, dueOf } from "./stands.ts";

/** The adopted duty that tells of a date to this call in this package's place, or `null` where none does and this one
 *  tells it (`dutiesOn`). One whose own source ended before the day tells nobody, so that a date is told by somebody. */
// canon:xenz0n — One date gives one reminder
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export function teller(
  eyes: Eyes,
  date: HeldClock,
): { readonly obligation: ObligationId; readonly occurrence: OccurrenceKey } | null {
  if (date.basis.basis !== "rule" || eyes.hides(date, date.event)) return null;
  const due = daysDue(dueOf(eyes.state, eyes.ctx, date.basis));
  if (due === null) return null;
  const tells = dutiesOn(eyes, date, due).find(({ occurrence }) => occurrence.derivation.sourceEnded === undefined);
  return tells === undefined ? null : { obligation: tells.obligation, occurrence: tells.occurrence.key };
}
