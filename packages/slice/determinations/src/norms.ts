import { type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { daysOfAct } from "@civicsmith/slice-norm-answers";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { type BindingTurnsOn, bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import { type NormId, normDocuments, normOf, type Relation, relationsAt, roleKinds } from "@civicsmith/substrate-norms";
import { type ActOf, readWhole } from "./answers.ts";
import { type Own, ownOf } from "./forces.ts";
import type { ActDay, ActDayOf, NormThen } from "./forms.ts";
import type { NormKept } from "./kept.ts";
import { isOffice } from "./spelling.ts";
import { idOf, type State } from "./state.ts";

// ---- what a norm said then ----

/** The first and the last day on which an act may have been, as `slice/norm-answers` gives them for the whole record. */
export const actDay: ActDayOf = (state, event) => daysOfAct(state.given.answers, idOf(event)) ?? "undated";
/** What a norm said on the day of an act to the whole record; `null` where its owners give nobody an answer, as of a
 *  portion held no more. */
export function normThenWhole(
  state: State,
  within: CallContext | null,
  act: ActOf,
  norm: Pick<NormKept, "norm" | "portion">,
): NormThen | null {
  const [read] = readWhole(state, within, act, [norm]);
  return read === null || read === undefined || read.inForce === null || read.binds === null
    ? null
    : { inForce: read.inForce, binds: read.binds };
}

// ---- what is kept from the assistant ----

/** The kind of norm whose text may be kept inside the team. */
const MAY_BE_KEPT = "standard";
const isSeen = (state: State, ctx: CallContext, thing: string): boolean =>
  thingsSeen(state.given.stances, ctx, [thing as Id<string>])[0] === "seen";
/** Whether a norm is of that kind. */
export function mayBeKept({ given: { norms, whole } }: State, norm: NormId): boolean {
  const read = normOf(norms, whole(), norm);
  return read.ok && read.value.kind === MAY_BE_KEPT;
}
/** The documents of a norm's text that are kept from a call for its class, though it may see each: those that a member
 *  of the same sight is told of. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textKept(state: State, ctx: CallContext, norm: string): readonly string[] {
  const { norms, whole } = state.given;
  const held = normDocuments(norms, whole(), norm as NormId);
  if (!held.ok || !mayBeKept(state, norm as NormId)) return [];
  const told = normDocuments(norms, ctx, norm as NormId);
  return told.ok ? held.value.filter((one) => !told.value.includes(one) && isSeen(state, ctx, one)) : [];
}
// ---- what the answers turn on ----

/** Every id of a kind that stands anywhere in an answer. */
function idsIn(answer: unknown, prefix: string, found: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof answer === "string") {
    if (answer.startsWith(`${prefix}-`)) found.add(answer);
  } else if (typeof answer === "object" && answer !== null)
    for (const one of Object.values(answer)) idsIn(one, prefix, found);
  return found;
}
/** What it turns on whether a norm binds an office, whatever was found, though the answer names nothing of it, as where
 *  nothing binds: `by` each norm that leads to that, the facts, the laws and the events by which it is put in force for
 *  the office; and `owns`, what bounds each of these norms and laws, each once. */
export type Bound = { readonly by: readonly BindingTurnsOn[]; readonly owns: readonly Own[] };
export function boundBy(
  state: State,
  { norm }: { readonly norm: NormId },
  { office }: { readonly office: string },
  day: ActDay,
): Bound {
  const { bindings, whole } = state.given;
  const turns = bindingTurnsOn(bindings, whole(), norm, isOffice(state, office));
  const by = turns.ok ? turns.value : [{ norm, facts: [], laws: [], events: [] }];
  const each = new Set(by.flatMap((lead) => [lead.norm, ...lead.laws]));
  return { by, owns: [...each].map((one) => ownOf(state, one, null, day)) };
}
/** The standing relations by which others incorporate a norm. */
export function incorporationsOf(
  state: State,
  norm: NormId,
  ctx: CallContext = state.given.whole(),
): readonly Relation[] {
  const { norms } = state.given;
  const { incorporates } = roleKinds(norms);
  const relations = relationsAt(norms, ctx, norm, "referential");
  return relations.ok ? relations.value.filter(({ kind, to }) => kind === incorporates && to.norm === norm) : [];
}
/** The norms that a norm's answers name: the versions of its instrument between which it can't be told, and each by
 *  whose binding it binds. By id alone, so that it may be kept: a day that an answer gives may be one that a document
 *  states, which is not to outlast it. */
// canon:2fvj3r — Expunging
export type Naming = { readonly versions: readonly NormId[]; readonly binding: readonly string[] };
export const namingOf = ({ inForce: { reason }, binds: said }: NormThen): Naming => ({
  versions:
    "versionsCover" in reason ? reason.versionsCover : "noVersionDecides" in reason ? reason.noVersionDecides : [],
  binding: [...idsIn(said, "STD")].sort(),
});
/** The other versions of a norm's instrument by which its answers can't be told, and whether one of the answers leaves
 *  the norm itself out: then what the others are decides whether another was in force in its place. */
export function versionsIn(
  { norm }: { readonly norm: NormId },
  answers: readonly Naming[],
): { readonly others: readonly NormId[]; readonly isAnother: boolean } {
  const named = answers.map(({ versions }) => versions);
  const others = new Set(named.flat());
  others.delete(norm);
  return { others: [...others], isAnother: named.some((each) => each.length > 0 && !each.some((one) => one === norm)) };
}
