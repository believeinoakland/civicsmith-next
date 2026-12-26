// The two sides of a pair, as this package names them to `slice/contradiction`, which alone says what each is and whether
// it is held.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { Side, SideAsked, SideName } from "@civicsmith/slice-contradiction";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { plain } from "./values.ts";

export const NAMES = ["a", "b"] as const;
export const otherName = (name: SideName): SideName => (name === "a" ? "b" : "a");
export type SideKind = "claim" | "conclusion" | "passage" | "rule" | "amount";
export const kindOf = (side: Side): SideKind => Object.keys(side)[0] as SideKind;

/** A side as an op is given it. */
export const askedOf = (side: Side): SideAsked =>
  "conclusion" in side
    ? { conclusion: { question: side.conclusion.question, project: side.conclusion.project } }
    : (side as SideAsked);
const nameOf = (side: Side): string => canonicalJson(plain(askedOf(side)));
export const isSame = (one: Side, other: Side): boolean => nameOf(one) === nameOf(other);
/** The name of two sides together, whichever is given first. */
export const pairName = (one: Side, other: Side): string => [nameOf(one), nameOf(other)].sort().join("\n");

/** What the team itself asserts: a claim of its own, or a project's conclusion. */
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
export const isTeams = (side: Side): boolean => "claim" in side || "conclusion" in side;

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
