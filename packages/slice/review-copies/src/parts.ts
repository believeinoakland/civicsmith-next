// The parts of a draft, as `slice/case-drafts` names them, and their sentences.
import type { DraftCite, DraftPart, DraftParts, DraftSentence, Unseen } from "@civicsmith/slice-case-drafts";

/** Every part, by its place in the order a copy tells of them. */
const ORDER: Readonly<Record<DraftPart, number>> = {
  left_out: 0,
  title: 1,
  addressed: 2,
  area: 3,
  findings: 4,
  rules: 5,
  account: 6,
  says: 7,
  why_this_subject: 8,
  scope: 9,
  acknowledgment: 10,
  what_changed: 11,
  disclosures: 12,
  people: 13,
  person_facts: 14,
  related_work: 15,
  comments: 16,
  offices: 17,
};
export const PARTS: readonly DraftPart[] = Object.freeze(
  (Object.keys(ORDER) as DraftPart[]).sort((a, b) => ORDER[a] - ORDER[b]),
);

/** The parts that hold sentences, what was left out among them, in that order. */
export const SPOKEN = Object.freeze([
  "left_out",
  "account",
  "says",
  "why_this_subject",
  "scope",
  "acknowledgment",
  "what_changed",
] as const satisfies readonly DraftPart[]);
export type SpokenPart = (typeof SPOKEN)[number];

export const sentencesIn = (parts: DraftParts, part: SpokenPart): readonly DraftSentence[] =>
  part === "left_out" ? (parts.left_out.words?.sentences ?? []) : (parts[part].words ?? []);

export const isUnseen = (value: unknown): value is Unseen =>
  typeof value === "object" && value !== null && Object.hasOwn(value, "unseen");
/** A cite of a draft given whole, which hides nothing. */
export const cited = (cite: DraftCite | Unseen): DraftCite => {
  if (isUnseen(cite)) throw new TypeError("review-copies: a draft given whole has a cite unseen");
  return cite;
};
