// An act and a norm as a call names them: what of them it may name, and in which spelling they are held.
import { parsePortionPath } from "@civicsmith/found-passages";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { gate } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, portionOf, withdrawnPapers } from "@civicsmith/substrate-norms";
import { eventKnownAs, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./counts.ts";
import { type Pair, pairKey, pairNamed, pairNow, spellingsOf } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const about = (thing: string): OffendingItems => ({ items: [idOf(thing)] });
/** `own` is the spelling under which the call keeps what it does: by the id that it knows the event by, so that once two
 *  events that were joined are parted each has what was done for it. */
export type Named = { readonly eyes: Eyes; readonly pair: Pair; readonly own: Pair };
function ownOf({ given }: State, ctx: CallContext, event: string, pair: Pair): Pair {
  const own = { ...pair, event: eventKnownAs(given.time, ctx, event as Id<string>) };
  return { ...own, pair: pairKey(own) };
}
/** What a call names, or why it can't. A project whose thinking it may not read answers as an event that isn't held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function named(state: State, ctx: CallContext, of: C.ActAndNorm): Outcome<Named, C.PairRefused, OffendingItems> {
  const { stances, time, entities, norms } = state.given;
  const let_in = gate(stances, ctx, of.project);
  if (!let_in.ok) return refuse("event_unknown", about(of.event));
  if (!eventOf(time, ctx, of.event).ok) return refuse("event_unknown", about(of.event));
  const office = entityOf(entities, ctx, of.office);
  if (!office.ok) return refuse("entity_unknown", about(of.office));
  if (office.value.kind !== "office") return refuse("not_an_office", about(of.office));
  if (!normOf(norms, ctx, of.norm as NormId).ok) return refuse("norm_unknown", about(of.norm));
  const path = of.portion === null ? null : parsePortionPath(of.portion);
  if (path !== null && !(path.ok && portionOf(norms, ctx, of.norm as NormId, path.path).ok))
    return refuse("portion_unknown", about(of.norm));
  const pair = pairNow(state, { ...of, portion: path?.ok ? path.path : null });
  return accept({ eyes: { ctx, gate: let_in.value }, pair, own: ownOf(state, ctx, of.event, pair) });
}
/** A portion in its one spelling, `null` for the whole norm; one that isn't well formed is as it was given. */
export const pairFrom = (state: State, of: C.ActAndNorm): Pair => {
  const path = of.portion === null ? null : parsePortionPath(of.portion);
  return pairNow(state, { ...of, portion: path?.ok ? path.path : of.portion });
};
/** What a call names; or a portion that was held here and that nobody finds in its norm any more, as where the text went: it
 *  is read as one whose words can't be, for it is withheld from nobody. Of one that was withdrawn that is told to whoever
 *  may see all that it names; to anybody else it is as it was. */
// canon:tnxf4b — The removal of cited material is never silent
export function namedOrHeld(state: State, ctx: CallContext, of: C.ActAndNorm): ReturnType<typeof named> {
  const read = named(state, ctx, of);
  if (read.ok || read.code !== "portion_unknown") return read;
  const whole = named(state, ctx, { ...of, portion: null });
  const pair = pairFrom(state, of);
  const { norms, whole: all } = state.given;
  const isGone = ({ norm, portion }: Pair): boolean => {
    if (portion === null || portionOf(norms, all(), norm, portion).ok) return false;
    return withdrawnPapers(norms, all(), norm, portion) === null || withdrawnPapers(norms, ctx, norm, portion) !== null;
  };
  const isHeld = spellingsOf(state, pair).some((one) => pairNamed(state, one) !== null);
  return whole.ok && isHeld && isGone(pair)
    ? accept({ eyes: whole.value.eyes, pair, own: ownOf(state, ctx, of.event, pair) })
    : read;
}
