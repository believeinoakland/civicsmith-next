// What every act on a candidate does alike: who may make it, the candidate as they see it, and what follows of it.
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type { CandidateShown, CandidateUnknown, NotStanding } from "../contract.ts";
import { type Candidate, candidateSeen, type Standing, standingOf } from "./candidate.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { shownNow } from "./reading.ts";
import { Eyes } from "./sight.ts";
import { actRefused, type ContradictionState } from "./state.ts";
import { openToAll } from "./write.ts";

export type Barred = NotASession | CapabilityMissing | CandidateUnknown;
export type ActRefused = ArgumentsMalformed | Barred;

/** A candidate a member acts on, with where it stands as they see it. */
export type ActedOn = { readonly eyes: Eyes; readonly one: Candidate; readonly standing: Standing };

/** The candidate a member acts on, or why they may not: any member who sees both sides and may contribute may. */
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export function actedOn(state: ContradictionState, ctx: CallContext, id: unknown): Judged<ActedOn, Barred> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const one = candidateSeen(eyes, id);
  return one === null ? refuse("candidate_unknown") : accept({ eyes, one, standing: standingOf(eyes, one) });
}

/** Why nothing is decided where the sides stand: a member closed it, or its question decides it. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function isClosed({ taken, state }: Standing): Judged<true, NotStanding> {
  if (taken !== null) return refuseOf("candidate_taken_up", [taken.question]);
  return state === "dismissed" || state === "resolved" ? refuse("candidate_closed") : accept(true);
}
/** The sides that are no longer held as they were compared. */
export const notHeld = ({ eyes, one }: ActedOn): readonly string[] =>
  (["a", "b"] as const).filter((name) => !eyes.isHeld(one[name]));

/** Runs an act on a candidate as it stands in the act's own transaction, opening to everybody one that only a hidden
 *  project saw, and answers it as it stands after. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export async function act<C extends string>(
  state: ContradictionState,
  ctx: CallContext,
  id: unknown,
  work: (tx: Transaction, on: ActedOn) => Judged<unknown, C>,
): Answer<CandidateShown, C | Barred> {
  const done = state.transact(ctx, (tx): Judged<Id<string>, C | Barred> => {
    const on = actedOn(state, ctx, id);
    if (!on.ok) return on;
    const made = work(tx, on.value);
    if (!made.ok) return made;
    openToAll(tx, on.value.one);
    return accept(on.value.one.id);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(await shownNow(state, ctx, done.value));
}
