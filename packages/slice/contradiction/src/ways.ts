// How a candidate comes to stand as it does, as data: for each act, from where it may be made, whether it decides, and
// which act before it gives way. The one table of it in words is the comment of `CandidateState` in the contract; this is
// that table in code, and nothing else says it.
import type { CandidateAct, CandidateState, Weight } from "../contract.ts";

export type Did = CandidateAct["did"];
export type Way = {
  /** The states and weights it may be made from. */
  readonly from: readonly CandidateState[];
  readonly weights: readonly Weight[];
  /** Whether it is made where the two sides stand, which no act is while a question decides; as the conclusion of such a
   *  question; or whatever decides. */
  readonly made: "where_they_stand" | "by_question" | "anywhere";
  /** Whether it says how the candidate stands, or makes a duty of what was none. */
  readonly decides: boolean;
  readonly makesDuty: boolean;
  /** The act that gives way to it: the one that decided before; the latest that stands; or none. */
  readonly undoes: "decision" | "latest" | null;
};

const ANY_STATE: readonly CandidateState[] = ["open", "explained", "taken_up", "resolved", "dismissed"];
const UNDECIDED: readonly CandidateState[] = ["open", "explained"];
const ANY_WEIGHT: readonly Weight[] = ["lead", "duty", "plurality"];
const NOT_A_LEAD: readonly Weight[] = ["duty", "plurality"];

const KEPT: Way = {
  from: ANY_STATE,
  weights: ANY_WEIGHT,
  made: "anywhere",
  decides: false,
  makesDuty: false,
  undoes: null,
};
const STANDING: Way = { ...KEPT, from: UNDECIDED, made: "where_they_stand" };

// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const WAYS: Readonly<Record<Did, Way>> = Object.freeze({
  raised: KEPT,
  expunged: KEPT,
  recommendation_set_aside: STANDING,
  taken_up: STANDING,
  said_to_differ: { ...STANDING, weights: NOT_A_LEAD, decides: true, undoes: "decision" },
  one_said_wrong: { ...STANDING, weights: NOT_A_LEAD, decides: true, undoes: "decision" },
  dismissed: { ...STANDING, weights: ["lead"], decides: true, undoes: "decision" },
  said_to_conflict: { ...STANDING, weights: ["lead"], makesDuty: true },
  no_difference_found: { ...STANDING, weights: ["plurality"], makesDuty: true },
  reopened: { ...KEPT, made: "where_they_stand", undoes: "latest" },
  // Its question was concluded in the same transaction, so what it concluded before may still seem to decide.
  resolved_by_question: { ...KEPT, from: ["taken_up", "explained", "resolved"], made: "by_question", decides: true },
});
