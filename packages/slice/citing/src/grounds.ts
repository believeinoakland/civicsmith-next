// Sets of reasons: which legs a member says are enough by themselves.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type HeldBasis,
  type HeldLeg,
  type HeldQuestion,
  type QuestionId,
  textJudged,
} from "@civicsmith/slice-question-keeping";
import { basisRead, type GroundAsked } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { labelRefused } from "./forms.ts";
import { course, named, type State, seenIn } from "./state.ts";
import { accept, refuse, refuseOver } from "./values.ts";

type Set = HeldBasis["grounds"][number];

/** Takes legs, the sets they stand in now and those a member asks for, and answers the legs in the sets asked for, and
 *  the sets, or why such a grouping can't stand. A set that is as it was, its legs and its words, keeps who asserted it
 *  and when. A leg the call may not see stays in its set where that is kept, and is else needed by every reading. */
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
export function grouped(
  state: State,
  ctx: CallContext,
  question: QuestionId,
  stood: HeldBasis,
  asked: readonly GroundAsked[],
) {
  const at = state.instant();
  const labels = asked.map((one) => one.label);
  const label = labelRefused(question, labels);
  if (label !== null) return refuseOver("ground_label_refused", "ground", label);
  const seen = seenIn(state, ctx, stood.legs);
  const setOf = new Map<string, string>();
  const sets: Set[] = [];
  for (const one of asked) {
    if (one.legs.length === 0) return refuseOver("ground_empty", "ground", one.label);
    for (const key of one.legs) {
      const leg = named(state, ctx, stood.legs, key);
      if (!leg.ok) return refuseOver("leg_unknown", "leg", key);
      if (setOf.has(key)) return refuseOver("leg_twice_grouped", "leg", key);
      if (leg.value.role !== "supports") return refuseOver("cutting_leg_in_ground", "leg", key);
      setOf.set(key, one.label);
    }
    const said = one.statement === null ? accept(null) : textJudged(one.statement, "statement");
    if (!said.ok) return said;
    const drafted = said.value === null ? null : one.drafted;
    const was = stood.grounds.find((held) => held.label === one.label);
    const legsWere = seen.filter((leg) => leg.ground === one.label).map(({ leg }) => leg as string);
    const isUnchanged =
      was !== undefined &&
      was.statement === said.value &&
      was.drafted?.draft === drafted?.draft &&
      was.drafted?.edited === drafted?.edited &&
      legsWere.length === one.legs.length &&
      legsWere.every((key) => one.legs.includes(key));
    sets.push(isUnchanged ? was : { label: one.label, assertedBy: ctx.caller, at, statement: said.value, drafted });
  }
  /** Whether a set is kept, for a leg of it that the member may not see: a leg they were shown in it is in it still, and
   *  none went to another set. Else it is another set of its name, or its parts are said to be enough apart, and nobody
   *  ever said that either is without the leg withheld. */
  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  const isKept = (ground: string): boolean => {
    const now = seen.filter((leg) => leg.ground === ground).map((leg) => setOf.get(leg.leg));
    return now.includes(ground) && now.every((label) => label === undefined || label === ground);
  };
  const groundOf = (leg: HeldLeg): string | null => {
    if (seen.includes(leg)) return setOf.get(leg.leg) ?? null;
    return leg.ground !== null && isKept(leg.ground) ? leg.ground : null;
  };
  const legs = stood.legs.map((leg) => {
    const ground = groundOf(leg);
    return ground === leg.ground ? leg : { ...leg, ground };
  });
  return accept({ legs, grounds: sets });
}

export async function groupRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.groupLegs>) {
  const { question, seen, grounds } = args;
  const strengthOf = async (held: HeldQuestion) => (await basisRead(state.given.reading, ctx, held, "live")).strength;
  const judged = (held: HeldQuestion) => {
    if (args.reason === null && held.structure !== null) return refuse("regrouping_unexplained");
    const reason = args.reason === null ? accept(null) : textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const live = grouped(state, ctx, held.id, held.live, grounds);
    return live.ok ? accept({ live: live.value, reason: reason.value }) : live;
  };
  const wrote = await course(
    state,
    ctx,
    { question, seen },
    {
      judge: async (before) => {
        const first = judged(before);
        return first.ok ? accept(await strengthOf(before)) : first;
      },
      write: (_tx, held, before) => {
        const now = judged(held);
        if (!now.ok) return now;
        const { live, reason } = now.value;
        return accept({
          next: { live, structure: { by: ctx.caller, at: state.instant() } },
          did: "legs_grouped",
          said: { reason },
          more: before,
        });
      },
      passes: { in_published_case: "in_published_case" },
    },
  );
  if (!wrote.ok) return wrote;
  const { after, more: before } = wrote.value;
  return accept({ question: after.id, seen: after.seen, before, after: await strengthOf(after) });
}
