// The conflicts found with a published finding that its edition doesn't disclose. Which these are is
// `slice/docket-signing`'s to say, of everybody alike; whether a call sees both sides, and else in which project of
// theirs it is told of one, `slice/contradiction`'s, in that call.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import {
  type CandidateId,
  MARKED_MAX,
  readCandidate,
  type Side,
  type SideRestedOn,
  tensionsOn,
} from "@civicsmith/slice-contradiction";
import { undisclosedOf } from "@civicsmith/slice-docket-signing";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { publishedEdition } from "@civicsmith/slice-publication";
import type { State } from "./state.ts";
import { isAfter, must } from "./values.ts";

/** A conflict that an edition doesn't disclose, and since when; `isSure` is `false` where an earlier edition couldn't be
 *  read, so that it may have begun before. `over` has the publishings since which it stood all the while: from one of
 *  these it was told where an edition before that couldn't be read then. */
export type Undisclosed = {
  readonly candidate: CandidateId;
  readonly since: Instant;
  readonly isSure: boolean;
  readonly over: readonly Instant[];
};

/** Every conflict that one edition doesn't disclose of a finding, or `null` where a part of them couldn't be read: one
 *  answered beside that part may be disclosed all the same. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
async function undisclosedBy(
  state: State,
  edition: EditionRef,
  finding: string,
): Promise<ReadonlyMap<CandidateId, Instant> | null> {
  const all = new Map<CandidateId, Instant>();
  let after: string | null = null;
  do {
    const page: Awaited<ReturnType<typeof undisclosedOf>> = await undisclosedOf(
      state.given.signing,
      edition,
      finding as Id<"INQ">,
      after,
    );
    if (!page.whole) return null;
    for (const { candidate, since } of page.conflicts) all.set(candidate, since);
    after = page.next;
  } while (after !== null);
  return all;
}

/** Every conflict that an edition doesn't disclose of a finding, each since it began, or `null` where a part of them
 *  couldn't be read. Of an edition it is said to stand since the publishing at the earliest; where the edition before,
 *  given the newest first, didn't disclose it then either, it began there, and nothing began with the later one. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export async function undisclosedIn(
  state: State,
  edition: EditionRef,
  before: readonly EditionRef[],
  finding: string,
): Promise<readonly Undisclosed[] | null> {
  const found = await undisclosedBy(state, edition, finding);
  if (found === null) return null;
  const all = new Map<CandidateId, Undisclosed>(
    [...found].map(([candidate, since]) => [candidate, { candidate, since, isSure: true, over: [] }]),
  );
  let carried = [...all.values()];
  let later = edition;
  for (const earlier of before) {
    const { publishedAt } = must(publishedEdition(state.given.publication, later), "a published edition");
    carried = carried.filter(({ since }) => !isAfter(since, publishedAt));
    if (carried.length === 0) break;
    const its = await undisclosedBy(state, earlier, finding);
    carried = carried.flatMap((one) => {
      const since = its?.get(one.candidate);
      if (its !== null && (since === undefined || isAfter(since, publishedAt))) return [];
      const known = since === undefined ? { ...one, isSure: false } : { ...one, since, over: [...one.over, one.since] };
      all.set(one.candidate, known);
      return known.isSure ? [known] : [];
    });
    later = earlier;
  }
  return [...all.values()];
}

/** What the thing of such a cause is: the conflict, with the case that doesn't disclose it, since two cases may have one
 *  finding, each with owners of its own to tell. A later edition of the case is not another thing. */
export const thingOfConflict = (candidate: string, { case: of }: EditionRef): string => `${candidate}/${of}`;
export const candidateIn = (thing: string): string => thing.slice(0, thing.indexOf("/"));

/** The id of what a side is, or is in. */
export const idOfSide = (side: Side): string => {
  if ("passage" in side) return side.passage.document;
  if ("rule" in side) return side.rule.norm;
  if ("amount" in side) return side.amount;
  return ("claim" in side ? side.claim : side.conclusion).question;
};
/** What a conflict is between, by the ids that something purged or expunged is found by. */
export type Between = { readonly ids: readonly string[]; readonly documents: readonly string[] };
/** What a conflict is between, or `null` where the call may not see both sides. */
export async function between(state: State, ctx: CallContext, candidate: string): Promise<Between | null> {
  const read = await call(state.given.ops, ctx, readCandidate, { candidate });
  if (!read.ok) return null;
  const sides = [read.value.a, read.value.b];
  return {
    ids: sides.map(({ side }) => idOfSide(side as Side)),
    documents: sides.flatMap(({ document }) => (document === null ? [] : [document.id])),
  };
}
/** Whether the call may see both sides of a conflict. */
export const seesBoth = async (state: State, ctx: CallContext, candidate: string): Promise<boolean> =>
  (await between(state, ctx, candidate)) !== null;

const pagesOf = <T>(all: readonly T[]): readonly (readonly T[])[] =>
  Array.from({ length: Math.ceil(all.length / MARKED_MAX) }, (_, i) => all.slice(i * MARKED_MAX, (i + 1) * MARKED_MAX));

/** The conflicts of a published finding of which the call may see one side alone, each with the project of theirs that is
 *  told of it, by the sides that the finding holds as its edition pins them; and whether its claim has more marks than
 *  are given. What a leg names is said to have more where the legs are read (`foundWrong`). */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export function unseenOn(state: State, ctx: CallContext, claim: SideRestedOn, legs: readonly SideRestedOn[]) {
  const own = tensionsOn(state.given.contradictions, ctx, [claim]);
  const all = [...own, ...pagesOf(legs).flatMap((sides) => tensionsOn(state.given.contradictions, ctx, sides))];
  const projects = new Map<string, Id<string>>();
  for (const { marks } of all)
    for (const one of marks) if (one.mark === "unseen") projects.set(one.candidate, one.project);
  return { projects, hasMore: own.some(({ more }) => more) };
}
