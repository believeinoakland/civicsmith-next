// The findings that one comes to rest on, each read whole at the account it stands on: the one walk by which strength,
// the hunches a basis leans on, and what a question a leg cites is worth are all answered.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ChainFacts,
  DEPTH_BOUND,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
  type LegFacts,
} from "@civicsmith/slice-basis";
import { type HeldBasis, type HeldQuestion, type HeldVersion, heldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { Look } from "./earns.ts";
import { type For, type LegRead, readLeg } from "./legs.ts";
import { independentWithin } from "./origins.ts";
import type { State } from "./state.ts";
import { must, orNull } from "./values.ts";

/** A finding read: its question as it is held, the version read, `null` for its live basis or an account not written,
 *  and its basis, leg by leg. */
export type FindingRead = {
  readonly question: HeldQuestion;
  readonly version: string | null;
  readonly basis: HeldBasis;
  readonly legs: readonly LegRead[];
};
/** What a walk found: the finding asked for, and each it comes to rest on, by the question's id; whether a finding lies
 *  beyond the depth a reading reaches, and whether one could not be read. */
export type Walked<Read = FindingRead> = {
  readonly root: Read;
  readonly findings: ReadonlyMap<string, Read>;
  readonly deeper: boolean;
  readonly unread: boolean;
};

/** Which basis of a question a name asks for: its live one for `null`, a version it holds, or an account suggested and
 *  not taken up, as the call may read it; `null` where it names none. */
export function basisNamed(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  version: string | null,
): HeldBasis | HeldVersion | C.SuggestedAccount | null {
  if (version === null) return question.live;
  const held = question.versions.find((one) => one.name === version);
  return held ?? state.suggested?.(ctx, question.id, version) ?? null;
}

/** The basis a question is read at by a leg on it: the version the asker chose for it, else the one its own conclusion
 *  stands on, else its live basis. */
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
export function standingBasis(
  question: HeldQuestion,
  stands: ReadonlyMap<Id<string>, string>,
): { readonly version: string | null; readonly basis: HeldBasis } | null {
  const version = stands.get(question.id) ?? question.conclusion?.version ?? null;
  if (version === null) return { version, basis: question.live };
  const basis = question.versions.find((one) => one.name === version);
  // Another version is never read in the place of one that can't be.
  return basis === undefined ? null : { version, basis };
}

/** What a walk is asked: the basis of a question to begin from, and the version chosen for each question beneath. */
type WalkAsked = {
  readonly question: HeldQuestion;
  readonly version: string | null;
  readonly basis: HeldBasis;
  readonly stands: ReadonlyMap<Id<string>, string>;
  /** How many findings deep, the one asked for counted. */
  readonly depth?: number;
};
/** The steps of a walk, whichever way its legs are read: each asks for one finding to be read, and is given it. */
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
export function* steps<Read extends { readonly legs: readonly { readonly facts: Pick<LegFacts, "inherits"> }[] }>(
  state: State,
  asked: WalkAsked,
): Generator<Omit<FindingRead, "legs">, Walked<Read>, Read> {
  const root = yield { question: asked.question, version: asked.version, basis: asked.basis };
  const findings = new Map<string, Read>([[asked.question.id, root]]);
  let unread = false;
  let level: readonly Read[] = [root];
  for (let depth = 1; level.length > 0; depth += 1) {
    const beneath = new Set(level.flatMap((one) => one.legs.flatMap(({ facts }) => findingOf(facts))));
    const next: Read[] = [];
    for (const id of beneath) {
      if (findings.has(id)) continue;
      if (depth === (asked.depth ?? DEPTH_BOUND)) return { root, findings, deeper: true, unread };
      const question = orNull(heldQuestion(state.given.held, state.whole, id));
      const stands = question && standingBasis(question, asked.stands);
      if (question === null || stands === null) {
        unread = true;
        continue;
      }
      const one = yield { question, ...stands };
      findings.set(id, one);
      next.push(one);
    }
    level = next;
  }
  unread ||= [...findings.values()].some((one) => one.legs.some(({ facts }) => facts.inherits?.from === "unread"));
  return { root, findings, deeper: false, unread };
}
const findingOf = (facts: Pick<LegFacts, "inherits">): readonly string[] =>
  facts.inherits?.from === "finding" ? [facts.inherits.finding] : [];

/** Walks from one basis of a question. Every hunch and every leg that cuts against is followed like any other: what it
 *  counts for is the method's to say. */
export async function walk(look: Look, asked: For & WalkAsked): Promise<Walked> {
  const read = async ({ question, version, basis }: Omit<FindingRead, "legs">): Promise<FindingRead> => {
    const on = { about: question.about.map((one) => one.subject), limitedTo: question.limitedTo };
    const legs: LegRead[] = [];
    for (const leg of basis.legs) legs.push(await readLeg(look, leg, on, asked));
    if (legs.length < 2 || !legs.some(({ facts }) => facts.credit === "team" || facts.credit === "project"))
      return { question, version, basis, legs };
    const independent = independentWithin(look.state, legs);
    const borne = legs.map((leg, place) => ({
      ...leg,
      facts: { ...leg.facts, independentOf: independent[place] ?? [] },
    }));
    return { question, version, basis, legs: borne };
  };
  const walking = steps<FindingRead>(look.state, asked);
  let at = walking.next();
  while (!at.done) at = walking.next(await read(at.value));
  return at.value;
}

/** The strength of one finding of a walk, as it is taken by a leg on it. It is worked out here each time, and kept only
 *  beside a leg, for a later reading to be compared with. */
// canon:xndp3h — Strength is derived, never stated
export function strengthIn(walked: Walked, finding: string): FrozenStrength {
  return freezeStrength(must(gradeFinding(GRADING_VERSION, factsOf(walked), finding), "a finding just read"));
}
/** The facts of every finding of a walk, by the question's id. */
export const factsOf = (walked: Walked): ChainFacts =>
  new Map([...walked.findings].map(([key, one]) => [key, one.legs.map((leg) => leg.facts)]));

const NOBODY: ReadonlyMap<Id<string>, string> = new Map();
/** How a question reads now to a leg on it: the version it stands on and its strength, read as deep as a leg on it is. */
export async function readsAs(look: Look, question: HeldQuestion, asked: For): Promise<C.LegShown["cited"]> {
  const stands = standingBasis(question, NOBODY);
  if (stands === null) return null;
  const walked = await walk(look, { ...asked, question, ...stands, stands: NOBODY, depth: DEPTH_BOUND - 1 });
  return { version: stands.version, versionExpunged: false, strength: strengthIn(walked, question.id) };
}
