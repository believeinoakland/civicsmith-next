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
  timeline_out: 6,
  account: 7,
  says: 8,
  why_this_subject: 9,
  scope: 10,
  acknowledgment: 11,
  what_changed: 12,
  disclosures: 13,
  people: 14,
  person_facts: 15,
  related_work: 16,
  comments: 17,
  offices: 18,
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
