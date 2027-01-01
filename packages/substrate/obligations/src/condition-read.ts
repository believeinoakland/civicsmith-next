// How an event lies to the limits that a trigger's condition states, by the amounts held of it as one call sees them.
// What the amounts and the limits come to is judged by `substrate/obligation-forms`; here is what they are.
import type { Figure } from "@civicsmith/found-calc";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AsJson } from "@civicsmith/substrate-entities";
import {
  documentUnder,
  type FigureState,
  factOf,
  type MoneyFactId,
  standingFactsOn,
  statesOf,
} from "@civicsmith/substrate-money";
import { conditionStands } from "@civicsmith/substrate-obligation-forms";
import { type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { ConditionLimit, Derivation, ObligationFields, OccurrenceTrigger, TriggerCondition } from "../contract.ts";
import type { EventRests } from "./occurrences.ts";
import { canonical } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** How an event lies to a condition, or why that can't be told; the money facts held of it that this was judged by, those
 *  that adjust them among them (`facts`); and beside these every state of the limits (`by`). */
export type Lies = ReturnType<typeof conditionStands> & {
  readonly facts: readonly MoneyFactId[];
  readonly by: readonly MoneyFactId[];
};

/** The condition of an obligation's trigger, `null` where every event sets it running. */
export const conditionOf = ({ trigger }: Pick<ObligationFields, "trigger">): TriggerCondition | null =>
  (trigger.kind === "event" ? trigger.onlyWhere : undefined) ?? null;

/** The ids an event is, or was, known by: its own and those of the events merged into it, which facts may name still. */
export const idsOfEvent = ({ ref }: Pick<OccurrenceTrigger, "ref">, resting: EventRests | null): readonly string[] => [
  ...new Set([ref, ...(resting?.aliases ?? [])]),
];

/** What a derivation says of it. */
export const heldAgainst = ({ facts, lies }: Lies): NonNullable<Derivation["heldAgainst"]> => ({ facts, lies });

/** Every state of the figure that a limit's fact states, that fact first; `null` where it is held no more. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
function limitStates(
  state: ObligationsState,
  ctx: CallContext,
  limit: ConditionLimit | null,
): readonly Pick<FigureState, "fact" | "figure" | "inText" | "beneath">[] | null {
  if (limit === null) return null;
  const read = factOf(state.money, ctx, limit.limit);
  if (!read.ok || read.value.withdrawn !== null) return null;
  return statesOf(state.money, ctx, [limit.limit]).held[0]?.states ?? null;
}

/** How the event known by the ids lies to the condition, as the call sees the amounts held of it now: those of the kind,
 *  the phase and the stage asked for, by figure, each with its states; and whether what adjusts any of them concerns the
 *  event too, by whatever phase. One the call can't see is one that isn't held. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
export function liesTo(
  state: ObligationsState,
  ctx: CallContext,
  condition: TriggerCondition,
  ids: readonly string[],
): Lies {
  const { kind, phase, stage } = condition.of;
  const held = standingFactsOn(state.money, ctx, { concerning: ids as never, phase: null, stage: null }).facts;
  const asked = held.filter(
    (one) =>
      one.adjusts === null &&
      (kind === null || one.kind === kind) &&
      (phase === null || one.phase === phase) &&
      (stage === null || one.stage === stage),
  );
  const states = statesOf(
    state.money,
    ctx,
    asked.map(({ id }) => id),
  ).held;
  const figures: (readonly FigureState[])[] = [];
  const counted = new Set<string>();
  for (const one of states) {
    if (one === null || one.states.some(({ fact }) => counted.has(fact))) continue;
    for (const { fact } of one.states) counted.add(fact);
    figures.push(one.states);
  }
  const adjusting = held.filter(({ adjusts }) => adjusts !== null && counted.has(adjusts));
  const [from, upTo] = [limitStates(state, ctx, condition.from), limitStates(state, ctx, condition.upTo)];
  const figuresOf = (all: readonly Pick<FigureState, "figure">[] | null): readonly AsJson<Figure>[] | null =>
    all === null ? null : all.map(({ figure }) => figure);
  const stands = conditionStands(condition, {
    ...(condition.from === null ? {} : { from: figuresOf(from) }),
    ...(condition.upTo === null ? {} : { upTo: figuresOf(upTo) }),
    figures: figures.map((one) => one.map(({ figure }) => figure)),
    adjusted: adjusting.length > 0,
  });
  // An amount that its passage wasn't found to have, or that of the figure it was read from, settles nothing of what an
  // office owed.
  const isUnfound = [...figures.flat(), ...(from ?? []), ...(upTo ?? [])].some(
    ({ inText, beneath }) => (inText ?? beneath)?.amount === false,
  );
  const lies: typeof stands =
    stands.lies !== "undetermined" && isUnfound ? { lies: "undetermined", why: "amount_unsettled" } : stands;
  const facts = [...new Set([...counted, ...adjusting.map(({ id }) => id)])].sort() as MoneyFactId[];
  const limits = [...(from ?? []), ...(upTo ?? [])].map(({ fact }) => fact);
  return { ...lies, facts, by: [...new Set([...facts, ...limits])].sort() };
}

/** The same of what an obligation's trigger gave; `null` where it has no condition. */
export function liesOf(
  state: ObligationsState,
  ctx: CallContext,
  fields: Pick<ObligationFields, "trigger">,
  trigger: OccurrenceTrigger,
  resting: EventRests | null,
): Lies | null {
  const condition = conditionOf(fields);
  return condition === null || trigger.kind !== "event"
    ? null
    : liesTo(state, ctx, condition, idsOfEvent(trigger, resting));
}

/** The documents that money facts rest on in the end, a table's among them, as far as they are told the call. Whoever
 *  sees a table's document may still not see the fact, so a reading is asked by its own sight (`factIn` tells none of a
 *  table, for what says who may see). */
export const documentsOfFacts = (
  state: ObligationsState,
  ctx: CallContext,
  facts: readonly string[],
): readonly string[] =>
  [...new Set(facts.flatMap((id) => documentUnder(state.money, ctx, id as MoneyFactId) ?? []))].sort();

/** Whom each document of these facts is limited to, each limit once. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function limitsOfFacts(state: ObligationsState, whole: CallContext, facts: readonly string[]): LimitedTo {
  const limits = documentsOfFacts(state, whole, facts).flatMap((id) => limitedTo(state.time, id as never));
  return [...new Map(limits.map((one) => [canonical(one), one])).values()];
}
