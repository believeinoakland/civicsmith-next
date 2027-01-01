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
import { isNone } from "./now.ts";
import { originsWithin } from "./origins.ts";
import { conditionsTold, goneIn, isWithheld, sightOf } from "./show.ts";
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
  const sight = sightOf(state, ctx, walked);
  const seen = new Map([...sight].map(([id, one]) => [id, one.legs]));
  let all = true;
  const findings = new Map<string, C.FindingResolved>();
  for (const [id, one] of walked.findings) {
    const { question, version, basis } = one;
    const known = sight.get(id)?.known ?? null;
    const legs: C.FindingResolved["legs"][number][] = [];
    for (const [place, read] of one.legs.entries())
      legs.push({
        leg: read.held.leg,
        target: read.held.target,
        by: read.held.by,
        seen: seen.get(id)?.[place] === true,
        dutyGone:
          (read.held.target.kind === "occurrence" && isNone(read.earns.occurrence)) ||
          (read.earns.now.kind === "derived_connection" && read.earns.now.derived === null),
        conditions: await conditionsTold(state, ctx, read),
      });
    all &&= known !== null && !isWithheld(state, ctx, known, one.legs, seen.get(id) ?? []);
    findings.set(id, {
      question: question.id,
      words: question.words,
      version,
      claim: "claim" in basis ? (basis as C.SuggestedAccount).claim : null,
      seen: known !== null,
      legs,
      grounds: basis.grounds,
      origins: originsWithin(state, ctx, walked, id, seen),
      dividedFrom: dividedFrom(state, ctx, question.id),
    });
  }
  const { hunches } = hunchesIn(walked, sight);
  const chain = { facts: factsOf(walked), findings, hunches, whole: !walked.deeper && !walked.unread, seen: all };
  return { walked, chain };
}
/** What a question was divided from, and into what else, whole, and whether the call may see all of them. */
// canon:7xjzw9 — A published child names its parent and its siblings
function dividedFrom(state: State, ctx: CallContext, question: QuestionId): C.FindingResolved["dividedFrom"] {
  const { held } = state.given;
  const origin = orNull(heldQuestion(held, state.whole, question))?.origin;
  if (origin?.from !== "division" || origin.parent === null) return null;
  const { parent, siblings } = origin;
  return { parent, siblings, seen: [parent, ...siblings].every((one) => heldQuestion(held, ctx, one).ok) };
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
  const read = await chainTold(reading, ctx, asked);
  return read.ok ? accept(read.value.chain) : read;
};
// canon:tnxf4b — The removal of cited material is never silent
export const chainTold: typeof C.chainTold = async (reading, ctx, asked) => {
  const state = State.of(reading);
  const named = basisAsked(state, ctx, asked);
  if (!named.ok) return named;
  const { walked, chain } = await chainRead(state, ctx, { ...asked, ...named.value });
  return accept({ chain, removed: (keeps) => goneIn(state, ctx, walked, { keeps }) });
};
