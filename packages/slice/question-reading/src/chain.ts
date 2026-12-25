// A chain: the facts of a finding and of every one it comes to rest on, and what of it a call may see. It is the one
// place where a strength's facts are resolved; who answers a caller from it asks no owner again.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionUnknown } from "@civicsmith/slice-inquiry";
import {
  type HeldBasis,
  type HeldQuestion,
  heldQuestion,
  type QuestionId,
  type QuestionUnknown,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { Look } from "./earns.ts";
import { hunchesIn } from "./hunches.ts";
import { originsWithin } from "./origins.ts";
import { conditionsTold, legsSeen } from "./show.ts";
import { State } from "./state.ts";
import { accept, orNull, refuse } from "./values.ts";
import { basisNamed, factsOf, type Walked, walk } from "./walk.ts";

export type Reading = { readonly walked: Walked; readonly chain: C.Chain };

/** Walks from a basis of a question, and says of each part whether the call may see it. */
// canon:xndp3h — Strength is derived, never stated
export async function chainRead(
  state: State,
  ctx: CallContext,
  asked: Pick<C.ChainAsked, "version" | "stands" | "audience" | "credits"> & {
    readonly question: HeldQuestion;
    readonly basis: HeldBasis;
  },
): Promise<Reading> {
  const walked = await walk(new Look(state), asked);
  const known = new Map(
    [...walked.findings].map(([id, one]) => [
      id,
      one === walked.root ? one.question : orNull(heldQuestion(state.given.held, ctx, id)),
    ]),
  );
  const seen = new Map(
    [...walked.findings].map(([id, one]) => {
      const legs = legsSeen(state, ctx, one.basis.legs);
      return [id, known.get(id) === null ? legs.map(() => false) : legs];
    }),
  );
  const findings = new Map<string, C.FindingResolved>();
  for (const [id, one] of walked.findings) {
    const { question, version, basis } = one;
    findings.set(id, {
      question: question.id,
      words: question.words,
      version,
      claim: "claim" in basis ? (basis as C.SuggestedAccount).claim : null,
      seen: known.get(id) !== null,
      legs: one.legs.map(({ held, conditions }, place) => ({
        leg: held.leg,
        target: held.target,
        by: held.by,
        seen: seen.get(id)?.[place] === true,
        conditions: conditionsTold(state, ctx, conditions),
      })),
      grounds: basis.grounds,
      origins: originsWithin(state, ctx, walked, id, seen),
      dividedFrom: dividedFrom(known.get(id) ?? question),
    });
  }
  const { hunches, seen: all } = hunchesIn(state, ctx, walked);
  const chain = { facts: factsOf(walked), findings, hunches, whole: !walked.deeper && !walked.unread, seen: all };
  return { walked, chain };
}
/** What a question was divided from, as the call reads it where it may see the question: one that it may not see is
 *  left out of what it was divided from, and has no word beside it that says so. */
// canon:7xjzw9 — A published child names its parent and its siblings
function dividedFrom({ origin }: HeldQuestion): C.FindingResolved["dividedFrom"] {
  if (origin.from !== "division" || origin.parent === null) return null;
  return { parent: origin.parent satisfies QuestionId, siblings: origin.siblings };
}

/** A question as the call may see it, and the basis of it that a name asks for. */
export function basisAsked(
  state: State,
  ctx: CallContext,
  asked: { readonly question: string; readonly version: string | null },
): Outcome<
  { readonly question: HeldQuestion; readonly basis: NonNullable<ReturnType<typeof basisNamed>> },
  QuestionUnknown | VersionUnknown
> {
  const held = heldQuestion(state.given.held, ctx, asked.question);
  if (!held.ok) return held;
  const basis = basisNamed(state, ctx, held.value, asked.version);
  return basis === null ? refuse("version_unknown") : accept({ question: held.value, basis });
}

export const chainOf: typeof C.chainOf = async (reading, ctx, asked) => {
  const state = State.of(reading);
  const named = basisAsked(state, ctx, asked);
  if (!named.ok) return named;
  return accept((await chainRead(state, ctx, { ...asked, ...named.value })).chain);
};
