// What every act on a candidate does alike: who may make it, the candidate as they see it in the act's own transaction,
// and what follows once it is kept.
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import {
  type ActToKeep,
  type CandidateShown,
  type CandidateToActOn,
  type CandidateUnknown,
  candidateToActOn,
  keepAct,
  readCandidate,
  type SideName,
  type TextMalformed,
} from "@civicsmith/slice-contradiction";
import type { CandidateTakenUp, NotStanding, SideNotHeld } from "../contract.ts";
import { type Answer, accept, type Judged, passOn, refuse, refuseSides } from "./outcome.ts";
import { NAMES } from "./sides.ts";
import { type ActsState, actRefused } from "./state.ts";

export type Barred = NotASession | CapabilityMissing | CandidateUnknown;
export type ActRefused = ArgumentsMalformed | Barred;

/** The candidate a member acts on, or why they may not: any member who sees both sides and may contribute may. */
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export function actedOn(state: ActsState, ctx: CallContext, candidate: string): Judged<CandidateToActOn, Barred> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = candidateToActOn(state.given.acting, ctx, { candidate });
  return one === null ? refuse("candidate_unknown") : accept(one);
}

const takenUp = (question: Exclude<CandidateToActOn["takenUp"], null>["question"]): Judged<never, CandidateTakenUp> =>
  refuse("candidate_taken_up", { items: [question] });
/** Why nothing is decided where the sides stand: a member closed it, or its question decides it. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function isClosed(one: CandidateToActOn): Judged<true, NotStanding> {
  if (one.takenUp !== null) return takenUp(one.takenUp.question);
  return one.state === "dismissed" || one.state === "resolved" ? refuse("candidate_closed") : accept(true);
}
/** Whether both sides are held as they were compared, or a refusal that names those that are not. */
export function areHeld(one: CandidateToActOn): Judged<true, SideNotHeld> {
  const gone = NAMES.filter((name: SideName) => !one[name].held);
  return gone.length > 0 ? refuseSides("side_not_held", gone) : accept(true);
}

/** A candidate as it is shown to a call that just saw it. */
export async function shownNow(state: ActsState, ctx: CallContext, candidate: string): Promise<CandidateShown> {
  const read = await call(state.given.ops, ctx, readCandidate, { candidate });
  if (!read.ok) throw new TypeError(`contradiction-acts: a candidate just written was refused (${read.code})`);
  return read.value;
}

/** Runs an act on a candidate as it stands in the act's own transaction, keeps what it judged was done, and answers the
 *  candidate as it stands after. */
export async function act<C extends string>(
  state: ActsState,
  ctx: CallContext,
  candidate: string,
  judge: (one: CandidateToActOn) => Judged<ActToKeep, C>,
): Answer<CandidateShown, C | Barred | TextMalformed> {
  const done = state.transact(ctx, (tx): Judged<CandidateToActOn["candidate"], C | Barred | TextMalformed> => {
    const on = actedOn(state, ctx, candidate);
    if (!on.ok) return on;
    const judged = judge(on.value);
    if (!judged.ok) return judged;
    const kept = keepAct(state.given.acting, tx, ctx, on.value.candidate, judged.value);
    if (kept.ok) return accept(on.value.candidate);
    // Of the acts made here only one that says how two differ gives what shows it, and refuses by that code.
    return kept.code === "evidence_gone" ? refuse("shows_nothing" as C) : passOn(kept.code, kept);
  });
  if (!done.ok) return done;
  await state.armed();
  return accept(await shownNow(state, ctx, done.value));
}
