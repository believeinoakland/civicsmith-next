// The two sides of a pair: how each is named, so that the same side is the same words whenever it is read; what a side
// given from outside names; and which question, project, document or norm each is of.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { NormId } from "@civicsmith/substrate-norms";
import type { PairingKey, Side, SideAsked, SideName } from "../contract.ts";
import { plain } from "./values.ts";

export type SideKind = "claim" | "conclusion" | "passage" | "rule" | "amount";
export type Claim = Extract<Side, { readonly claim: unknown }>;
export type Conclusion = Extract<Side, { readonly conclusion: unknown }>;

export const claimSide = (question: string, version: string): Claim => ({
  claim: { question: question as QuestionId, version },
});
export const conclusionSide = (question: string, project: string, version: string, digest: string): Conclusion => ({
  conclusion: {
    question: question as QuestionId,
    project: project as Id<string>,
    version,
    digest: digest as Sha256Hex,
  },
});
export const passageSide = (document: string, address: string): Side => ({
  passage: { document, address } as PieceNamed,
});
export const ruleSide = (norm: string, portion: string): Side => ({
  rule: { norm: norm as NormId, portion: portion as PortionPath },
});
export const amountSide = (fact: string): Side => ({ amount: fact as MoneyFactId });

export const kindOf = (side: Side): SideKind => Object.keys(side)[0] as SideKind;

/** The one name of a side. */
export const sideKey = (side: Side): string => sha256(canonicalJson(plain(side)));

/** Two sides in the one order they are kept and shown in, which says nothing of either. */
export function inOrder(one: Side, other: Side): { readonly a: Side; readonly b: Side; readonly turned: boolean } {
  const turned = sideKey(one) > sideKey(other);
  return turned ? { a: other, b: one, turned } : { a: one, b: other, turned };
}
/** The name of two sides together, whichever is given first. */
export function pairKey(one: Side, other: Side): string {
  const { a, b } = inOrder(one, other);
  return sha256(`${sideKey(a)}\n${sideKey(b)}`);
}
export const otherName = (name: SideName): SideName => (name === "a" ? "b" : "a");

/** What the team itself asserts: a claim of its own, or a project's conclusion. */
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
export const isTeams = (side: Side): side is Claim | Conclusion => "claim" in side || "conclusion" in side;

/** The question whose claim, or a project's conclusion on which, a side is. */
export const questionIn = (side: Side): QuestionId | null =>
  "claim" in side ? side.claim.question : "conclusion" in side ? side.conclusion.question : null;

/** Whether the two are two projects' conclusions on one question. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const isPlural = (a: Side, b: Side): boolean =>
  "conclusion" in a &&
  "conclusion" in b &&
  a.conclusion.question === b.conclusion.question &&
  a.conclusion.project !== b.conclusion.project;

/** What a side is of, by the id the record knows it by: a question, a document, a norm or a money fact. */
export function thingOf(side: Side): Id<string> {
  if ("claim" in side) return side.claim.question;
  if ("conclusion" in side) return side.conclusion.question;
  if ("passage" in side) return side.passage.document;
  return "rule" in side ? (side.rule.norm as string as Id<string>) : (side.amount as string as Id<string>);
}

/** A side as an op is given it: a project's conclusion by its question and project alone. */
export function askedOf(side: Side): SideAsked {
  if ("conclusion" in side) {
    const { question, project } = side.conclusion;
    return { conclusion: { question, project } };
  }
  return side as Exclude<SideAsked, { readonly conclusion: unknown }>;
}
/** A portion's path as it is written, `null` for a text that is none. */
export function portionRead(value: string): PortionPath | null {
  const read = parsePortionPath(value);
  return read.ok ? read.path : null;
}

// canon:1b32rr — Pairing keys are added, never tuned
export const PAIRING_KEYS: readonly PairingKey[] = Object.freeze([
  "opposite_roles",
  "same_subject",
  "same_passage",
  "same_entity",
  "same_question",
  "same_payment",
] as const);
// canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
export const KEYS_AWAITING_TEST: readonly PairingKey[] = Object.freeze(["same_question", "same_payment"] as const);
