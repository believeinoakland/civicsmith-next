// Where what is sent for an action goes: the one place that asks it, by whom the action speaks to and what it follows, and
// never by its kind alone, since the venue that a profile names of a kind may be another body's.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ActionHeld,
  type ActionId,
  actionOf,
  kindForOffice,
  kindNow,
  type VenueForOffice,
} from "@civicsmith/slice-action";
import { actionWhole } from "./rests.ts";
import type { State } from "./state.ts";

type Spoken = Pick<ActionHeld, "kind" | "to" | "follows">;
/** The venue of an action, as far as a call sees what it follows: `null` where it has none, and `undefined` where no
 *  profile gives its kind any more. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function venueOf(
  state: State,
  ctx: CallContext,
  { kind, to, follows }: Spoken,
): VenueForOffice | null | undefined {
  const spoken = { office: to.is === "office" ? to.office : null, follows: follows?.action ?? null };
  return kindForOffice(state.given.actions, ctx, kind, spoken)?.venue;
}
/** Whether what goes out for an action goes to a venue, as a filing does: also where the profile can't know which, or it
 *  can't be told whether it is the one. A kind that no profile gives any more may have one, and is taken to. */
// canon:extqfz — Filing
// canon:8ghvb1 — Undetermined is a first-class answer
export const goesToVenue = (state: State, action: string): boolean =>
  state.once(null, `venue ${action}`, () => venueOf(state, state.given.whole(), actionWhole(state, action)) !== null);
/** The actions by which the venue of one is told besides whom it speaks to itself: those it goes back to, up to the
 *  records request whose body it is judged by; none where it would be the same without them. */
export function venueToldBy(state: State, action: ActionHeld): readonly ActionId[] {
  const whole = state.given.whole();
  const told = (of: Spoken) => JSON.stringify(venueOf(state, whole, of));
  if (told(action) === told({ ...action, follows: null })) return [];
  const before: ActionId[] = [];
  for (let next = action.follows; next !== null; ) {
    before.push(next.action);
    const held = actionOf(state.given.actions, whole, next.action);
    const isRequest = held.ok && kindNow(state.given.actions, held.value.kind)?.own === "records_request";
    next = held.ok && !isRequest ? held.value.follows : null;
  }
  return before;
}
