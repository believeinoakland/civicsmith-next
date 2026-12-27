// What the cases do again and again: a question asked, a leg cited to it, and what the question then holds.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import { openQuestion } from "@civicsmith/slice-inquiry";
import type { HeldLeg, HeldQuestion } from "@civicsmith/slice-question-keeping";
import { testify } from "@civicsmith/substrate-entities";
import {
  citeLeg,
  type concludeQuestion,
  type suggestVersion,
  type VersionProposal,
  type writeVersion,
} from "../../contract.ts";
import type { Who, world } from "./world.ts";

export type World = Awaited<ReturnType<typeof world>>;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

export const REASON = "It is how the letter reads.";
export const NO_LETTERS = { capture: null, connection: null } as const;
/** A paragraph of a text, the first 0, as a place. */
export const paragraph = (para: number): JsonValue => ({ kind: "doc-para", ref: `¶${para + 1}`, para });

export const asked = async (
  w: World,
  question: string,
  given: Partial<ArgsOf<typeof openQuestion>> = {},
  who: Who = "ann",
): Promise<string> => {
  const none = { project: null, about: [], requirement: null, acknowledged: [], drafted: null };
  return (await w.done(who, openQuestion, { question, ...none, ...given })).question;
};

/** What citing a thing takes, plain but for what is given. */
export const citing = (
  question: string,
  rests: ArgsOf<typeof citeLeg>["rests"],
  given: Partial<ArgsOf<typeof citeLeg>> = {},
): ArgsOf<typeof citeLeg> => ({
  question,
  rests,
  role: "supports",
  stated: NO_LETTERS,
  hunch: false,
  note: null,
  drafted: null,
  limited: false,
  ...given,
});
/** Cites a thing, and answers the leg's key. */
export const cited = async (
  w: World,
  question: string,
  rests: ArgsOf<typeof citeLeg>["rests"],
  given: Partial<ArgsOf<typeof citeLeg>> = {},
  who: Who = "ann",
): Promise<string> => (await w.done(who, citeLeg, citing(question, rests, given))).leg.leg;

/** The live leg of a key. */
export const legOf = (question: HeldQuestion, key: string): HeldLeg => {
  const leg = question.live.legs.find((one) => one.leg === key);
  if (leg === undefined) throw new Error("the question has no such leg");
  return leg;
};

/** Has ann say that a name in a paragraph means an entity, by which that paragraph earns a connection to a question
 *  about it. */
export const means = (w: World, document: Id<string>, para: number, text: string, entity: string) => {
  const reference = { passage: { document, extent: paragraph(para) }, text, key: null, name: text };
  return w.done("ann", testify, { document, reference, entity, basis: "I know the firm." });
};

/** What writing a version of the live basis takes, plain but for what is given. */
export const writing = async (
  w: World,
  question: string,
  name: string,
  legs: readonly string[],
  given: Partial<ArgsOf<typeof writeVersion>> = {},
  by: "ann" | "bo" = "ann",
): Promise<ArgsOf<typeof writeVersion>> => ({
  question,
  seen: (await w.read(question, by)).seen,
  derivedFrom: null,
  name,
  description: "What the letter says by itself.",
  claim: "The port was billed once.",
  legs,
  grounds: [],
  regroupedWhy: null,
  drafted: null,
  ...given,
});

/** What concluding a question on a version takes, plain but for what is given. */
export const concluding = async (
  w: World,
  question: string,
  version: string,
  given: Partial<ArgsOf<typeof concludeQuestion>> = {},
): Promise<ArgsOf<typeof concludeQuestion>> => ({
  question,
  seen: (await w.read(question)).seen,
  version,
  falsifier: { none: true },
  againstOffice: { against: false },
  drafted: null,
  ...given,
});

/** What the assistant proposes, plain but for what is given. */
export const proposed = (
  question: string,
  legs: VersionProposal["legs"],
  given: Partial<VersionProposal> = {},
): ArgsOf<typeof suggestVersion> => ({
  request: null,
  proposal: {
    question,
    derivedFrom: null,
    name: "One invoice",
    description: "What the invoice shows.",
    claim: "The port was billed once.",
    legs,
    ...given,
  },
});
