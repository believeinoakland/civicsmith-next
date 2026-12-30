// The day of an act, what a norm said on it, and what whom it binds turns on.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { daysOfAct } from "@civicsmith/slice-norm-answers";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { type BindingTurnsOn, bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import {
  type NormId,
  normDocuments,
  normOf,
  overridesAt,
  type Relation,
  relationsAt,
  roleKinds,
} from "@civicsmith/substrate-norms";
import { aboveOf } from "./above.ts";
import { type ActOf, readWhole } from "./answers.ts";
import { type Own, ownKey, ownOf } from "./forces.ts";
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

/** What it turns on whether a norm binds an office, whatever was found, though the answer names nothing of it, as where
 *  nothing binds: `by` each norm that leads to that, the facts, the lines, the laws, the provisions by which one is
 *  imposed, taken in or adopted, and the events by which it is put in force for the office, or isn't; and `owns`, what
 *  bounds each of these norms, laws and provisions, and each portion that displaces one of these, each once. A look pins
 *  it, so the days on which that may turn are left out, and the relations by which a vote was taken back: each is a
 *  document's, and goes with it. */
// canon:2fvj3r — Expunging
export type Bound = { readonly by: readonly Lead[]; readonly owns: readonly Own[] };
type Lead = Omit<BindingTurnsOn, "days" | "reversals">;
/** An override is listed by its owner whatever day is asked. */
const ANY_DAY = "2000-01-01";
export function boundBy(
  state: State,
  { norm }: { readonly norm: NormId },
  { office }: { readonly office: string },
  day: ActDay,
): Bound {
  const { bindings, whole } = state.given;
  const turns = bindingTurnsOn(bindings, whole(), norm, isOffice(state, office), aboveOf(state, whole(), office));
  const by: readonly Lead[] = turns.ok
    ? turns.value.map(({ days: _days, reversals: _reversals, ...lead }) => lead)
    : [{ norm, facts: [], lines: [], laws: [], provisions: [], events: [] }];
  const each = new Set(by.flatMap((lead) => [lead.norm, ...lead.laws]));
  const said = by.flatMap(({ provisions }) => provisions);
  const over = said.flatMap((one) => {
    const read = overridesAt(state.given.norms, whole(), { ...one, date: ANY_DAY });
    return read.ok ? read.value.map(({ override }) => override.by) : [];
  });
  const owns = [
    ...[...each].map((one) => ownOf(state, one, null, day)),
    ...[...said, ...over].map((one) => ownOf(state, one.norm, one.path, day, one.path === null)),
  ];
  return { by, owns: [...new Map(owns.map((one) => [ownKey(one), one])).values()] };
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
