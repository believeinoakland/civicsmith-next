// An act and a norm as a call names them: what of them it may name, and in which spelling they are held.
import { parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { gate } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./counts.ts";
import { type Pair, pairNow } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const about = (thing: string): OffendingItems => ({ items: [idOf(thing)] });
export type Named = { readonly eyes: Eyes; readonly pair: Pair };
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
  return accept({ eyes: { ctx, gate: let_in.value }, pair });
}
