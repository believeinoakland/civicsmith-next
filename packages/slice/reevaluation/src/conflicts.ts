// The conflicts found with a published finding that its edition doesn't disclose. Which these are is
// `slice/docket-signing`'s to say, of everybody alike; whether a call sees both sides, and else in which project of
// theirs it is told of one, `slice/contradiction`'s, in that call.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import {
  type CandidateId,
  MARKED_MAX,
  marksOn,
  readCandidate,
  type SideMarks,
  type SideRestedOn,
  tensionsOn,
} from "@civicsmith/slice-contradiction";
import { undisclosedOf } from "@civicsmith/slice-docket-signing";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { State } from "./state.ts";

export type Undisclosed = { readonly candidate: CandidateId; readonly since: Instant };

/** Every conflict that an edition doesn't disclose of a finding, or `null` where a part of them couldn't be read: one
 *  answered beside that part may be disclosed all the same. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function undisclosedIn(
  state: State,
  edition: EditionRef,
  finding: string,
): Promise<readonly Undisclosed[] | null> {
  const all: Undisclosed[] = [];
  let after: string | null = null;
  do {
    const page: Awaited<ReturnType<typeof undisclosedOf>> = await undisclosedOf(
      state.given.signing,
      edition,
      finding as Id<"INQ">,
      after,
    );
    if (!page.whole) return null;
    all.push(...page.conflicts);
    after = page.next;
  } while (after !== null);
  return all;
}

/** What the thing of such a cause is: the conflict, with the case that doesn't disclose it, since two cases may have one
 *  finding, each with owners of its own to tell. A later edition of the case is not another thing. */
export const thingOfConflict = (candidate: string, { case: of }: EditionRef): string => `${candidate}/${of}`;
export const candidateIn = (thing: string): string => thing.slice(0, thing.indexOf("/"));

/** Whether the call may see both sides of a conflict. */
export const seesBoth = async (state: State, ctx: CallContext, candidate: string): Promise<boolean> =>
  (await call(state.given.ops, ctx, readCandidate, { candidate })).ok;

/** What a published finding holds that a conflict may be with: the sides it names, by the versions its edition pins, and
 *  the questions among them, on each of which its project may have a conclusion. */
export type Holds = {
  readonly claim: SideRestedOn;
  readonly legs: readonly SideRestedOn[];
  readonly questions: readonly string[];
  readonly project: string;
};
const pagesOf = <T>(all: readonly T[]): readonly (readonly T[])[] =>
  Array.from({ length: Math.ceil(all.length / MARKED_MAX) }, (_, i) => all.slice(i * MARKED_MAX, (i + 1) * MARKED_MAX));

/** The conflicts of a published finding of which the call may see one side alone, each with the project of theirs that is
 *  told of it; and whether a side has more marks than are given. What a leg names is said to have more where the legs
 *  are read (`foundWrong`). */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export async function unseenOn(state: State, ctx: CallContext, { claim, legs, questions, project }: Holds) {
  const conclusions = questions.map((question) => ({ conclusion: { question, project } }));
  const own: SideMarks[] = [...tensionsOn(state.given.contradictions, ctx, [claim])];
  for (const sides of pagesOf(conclusions)) {
    const marked = await call(state.given.ops, ctx, marksOn, { sides });
    if (!marked.ok) throw new TypeError(`reevaluation: the marks of a conclusion were refused (${marked.code})`);
    own.push(...marked.value);
  }
  const all = [...own, ...pagesOf(legs).flatMap((sides) => tensionsOn(state.given.contradictions, ctx, sides))];
  const projects = new Map<string, Id<string>>();
  for (const { marks } of all)
    for (const one of marks) if (one.mark === "unseen") projects.set(one.candidate, one.project);
  return { projects, hasMore: own.some(({ more }) => more) };
}
