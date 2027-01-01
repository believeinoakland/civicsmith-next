// What a member may still be told of a run of their own (rule: what its member may no longer see): whether it read
// anything they may not see now, and what then stands of what its AI said. It is asked at every showing, of words that
// are still held, and nothing of what it answers is kept.
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RunResult, resultWithout, wordsWithout } from "@civicsmith/slice-answer-check";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import { type Counted, readingsOf, restsOf, seeing } from "./read.ts";
import { answersOf, overSeen, type Run, runKept } from "./runs.ts";
import type { State } from "./state.ts";
import { allWordsOf, askedOf, typedIn, wordsOf } from "./words.ts";

/** What was asked, without the turns of the assistant's that `keeps` does not let stand, each by its run. */
export function withoutTurns(asked: AskedFor, keeps: (run: string) => boolean): AskedFor {
  if (!("before" in asked)) return asked;
  const before = asked.before.filter(({ by, run }) => by === "member" || keeps(run));
  return before.length === asked.before.length ? asked : { ...asked, before };
}
/** Whether the call may see all that a run read which a turn was said in. One this copy doesn't hold tells nothing. */
function turnsSeen(state: State, ctx: CallContext): (run: string) => boolean {
  const known = new Map<string, boolean>();
  const judge = (id: string): boolean => {
    const said = runKept(state, id);
    if (said === null) return true;
    const sees = seeing(state, ctx, said);
    return answersOf(state, said).every(({ answer }) =>
      [...restsOf(state, said, answer, "read").values()].every((of) => !of.old && sees(of)),
    );
  };
  return (id) => {
    const seen = known.get(id) ?? judge(id);
    known.set(id, seen);
    return seen;
  };
}
/** What was asked, as its member may read it now: a turn of the assistant's may quote what they no longer see. */
export function askedTold(state: State, ctx: CallContext, run: Run): AskedFor | null {
  const asked = askedOf(state, run, 1)?.asked ?? null;
  return asked === null ? null : withoutTurns(asked, turnsSeen(state, ctx));
}

/** What stands of an answer for its member. */
export type Told = {
  readonly result: (result: RunResult) => RunResult;
  readonly words: (words: string | null) => string | null;
};
const WHOLE: Told = { result: (result) => result, words: (words) => words };
/** Whether they may see all that an answer was asked with: the turns given back, and a package's request. */
function seesAsked(state: State, ctx: CallContext, run: Run, answer: number): boolean {
  const words = askedOf(state, run, answer);
  const asked = words?.asked ?? null;
  return (
    (asked === null || withoutTurns(asked, turnsSeen(state, ctx)) === asked) &&
    // A package's request may tell of what it concerns.
    ((words?.given ?? null) === null || overSeen(state, ctx, run.over) === "seen")
  );
}
/** Judges what a member may still read of an answer. Where they see all it read, everything stands. */
export function toldTo(state: State, ctx: CallContext, run: Run, answer: number, { unseen, old }: Counted): Told {
  const seesRest = unseen.size === 0 && seesAsked(state, ctx, run, answer);
  if (seesRest && old.size === 0) return WHOLE;
  // What of a letter's old file was held goes before the step is begun anew, so with none held an answer rests on none.
  const held = allWordsOf(state, run, answer, "used").map(({ id }) => id);
  const isAnew = seesRest && !held.some((id) => old.has(id));
  // So does an answer of the papers' own sentences on nothing else that went: that took all of it along, and it was made anew.
  const isOfHeld = !held.some((id) => unseen.has(id) || old.has(id)) && seesAsked(state, ctx, run, answer);
  const position = run.project === null ? null : state.given.position(ctx, run.project);
  const left = run.project !== null && position !== "joined" && position !== "owner";
  const readable = readingsOf(state, run, answer, (use) => !unseen.has(use) && !old.has(use));
  const typed = typedIn(askedOf(state, run, answer)?.asked ?? null);
  return {
    // One that proposes keeps, over its passes, what an earlier one suggested.
    result: (result) =>
      (result.is === "answer" && result.searched !== undefined ? isOfHeld : isAnew && result.is !== "proposed")
        ? result
        : resultWithout(result, readable, typed, left ? "left_project" : "no_longer_seen"),
    words: (said) => (said !== null && wordsWithout(said, readable, typed) ? said : null),
  };
}
/** The address at which a run waits for a sign-in, as its member may be told it. Its AI had it from what the run then
 *  held, so while anything held of that is of what they may not see now, it is told only where the rest shows it. What
 *  went before the AI asked went from what is held too, so it hides nothing. */
export function addressTold(state: State, ctx: CallContext, run: Run, answer: number, seen: Counted): string | null {
  const address = wordsOf(state, run, answer, "address");
  const isHidden = ({ id }: { readonly id: string }) => seen.unseen.has(id) || seen.old.has(id);
  const isWhole = !allWordsOf(state, run, answer, "used").some(isHidden) && seesAsked(state, ctx, run, answer);
  return isWhole ? address : toldTo(state, ctx, run, answer, seen).words(address);
}
