// The contract of `slice/use-counts`: how often an office followed a policy and how often it didn't, out of how many acts,
// and what those left out have in common, as Civicsmith counts and states it. It holds the form of such a count, the fixed
// steps to it and its words, and nothing of the record.
//
// Pure: no storage, no clock. The same code runs in a team's copy (`slice/policy-use`) and in a stranger's checker, so
// what a page shows, what a case states and what a reader works out again are one.
//
// The evidence decides of each act whether the policy was followed, by the policy's one published list of questions
// (`found/rule-questions`, `slice/norm-answers`). Here outcomes are only counted. No member gives, words or changes a
// number, and none is kept: it is counted again whenever it is read.
//
// Rule: how an act counts.
//
// | What the evidence shows of it | It counts as |
// |---|---|
// | `followed` | followed |
// | `not_followed` | not followed |
// | `asked_nothing`, as of a contract under the limit, or one an exception holds for | none of the uses, and told apart |
// | `undetermined`, `no_measure`, none stated, or nobody set it beside the policy | `not_told`: it can't be told, and that is said wherever the others are |
//
// So whoever sets beside the policy only the acts in which it wasn't followed gets a count that says of how many it
// can't be told. No share or percentage is given, since what isn't told would vanish in it.
//
// Rule: uneven. The use of a policy is uneven where it was followed in one act at least and not followed in another. It is
// nothing more: not a degree, and never why (`xq8p37`, `g666ab`). Where it was never followed, that is said, and each act
// stands by itself.
//
// Rule: what they have in common. For each column a member chose, of a table of the acts whose cells come from documents,
// every value that an act of the count has is told, those with nothing left out among them, each with all four numbers. A
// value that a document doesn't state is told as not stated. The values stand in the order of their text, so that no order
// says which matters. The member's choice is what to count by; the columns of the table by which nobody counted are named
// beside it. Nothing says that a value is a cause.
//
// Rule: groups of people. A column of race, ethnicity, sex, age or the like is told outside the team by numbers alone: no
// act of the case says which value it has. A value of fewer than ten acts is told as that and no more; and where one
// value alone is told so, so is the next smallest, since the total less the others would give its number.

import type { OutcomeKind } from "@civicsmith/found-rule-questions";
import type { RuleNamed } from "@civicsmith/slice-case-facts";

/** How one act counts (rule: how an act counts). */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export type ActCounts = "followed" | "not_followed" | "asked_nothing" | "not_told";
/** Takes what the evidence shows of an act, `null` where no outcome is stated or nobody set the act beside the policy, and
 *  returns how it counts. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export declare const countsAs: (outcome: OutcomeKind | null) => ActCounts;

/** How many acts count as what. Their sum is the number of acts. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Tally = {
  readonly followed: number;
  readonly notFollowed: number;
  readonly askedNothing: number;
  readonly notTold: number;
};

/** What a document states of an act in one column; or that none states it (`not_stated`), or that it can't be told
 *  (`not_told`). */
// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export type SharedValue = { readonly value: string } | { readonly none: "not_stated" | "not_told" };
/** A column that a member counts by: its key in the table, what it is called there, and whether it says of people their
 *  race, ethnicity, sex, age or the like (rule: groups of people). */
export type SharedColumn = { readonly column: string; readonly called: string; readonly ofPeople: boolean };
/** The acts counted by one column, one entry for each value (rule: what they have in common). */
export type SharedCounted = SharedColumn & {
  readonly groups: readonly { readonly is: SharedValue; readonly of: Tally | "fewer_than_ten" }[];
};

/** A count: over all its acts, whether the use was uneven, and by each column. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export type UseCounted = {
  readonly all: Tally;
  readonly uneven: boolean;
  readonly shared: readonly SharedCounted[];
};
/** The acts and the columns don't fit: an act has another number of values than there are columns, or a column is named
 *  twice. */
export type CountMalformed = "count_malformed";
/** Takes every act of a count, as it counts, with its value in each column, the columns, and whether the count is for
 *  outside the team, and returns the count; or refuses. The same acts in any order give the same. Never throws. */
// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export declare const countUse: (
  acts: readonly { readonly counts: ActCounts; readonly values: readonly SharedValue[] }[],
  columns: readonly SharedColumn[],
  outside: boolean,
) => { readonly ok: true; readonly counted: UseCounted } | { readonly ok: false; readonly code: CountMalformed };

// ---- what a case states ----

/** One act of a count as a case states it: where the case sets it beside the policy, by the places of the determination and
 *  the rule (`JudgedRef` of `slice/case-document`); and the row of the act in the table the case carries, by its place
 *  from zero, `null` where no column is counted by, or none of the table's is carried. */
export type UseAct = { readonly determination: number; readonly norm: number; readonly row: number | null };
/** The policy as a case names it, but how it stood on one day: that is each act's. */
export type PolicyNamed = Omit<RuleNamed, "inForce" | "binding" | "takenOn">;
/** How often an office followed a policy, as a case states it: the finding, by its key; the policy, with its words; the
 *  office; the duty that the acts come under, in the record's words, and the first and last day of the period; every act
 *  of it that the team's record holds, each stated in this case, in the order of its place; on how many more the day
 *  isn't known, so that they may lie in the period or not; how many the duty doesn't cover by an amount the record holds;
 *  the table that the columns are of, by the digest of the file
 *  the case carries (`CalculationInput`), `null` for none; the count; the columns of that table that say something of an
 *  act and by which nobody counted, by their names; and `says`, the whole of what Civicsmith says (`useSays`).
 *
 *  That these are all the acts the record holds is the team's word, and `says` says so. It names no member. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both
export type UseStated = {
  readonly finding: string;
  readonly policy: PolicyNamed;
  readonly office: string;
  readonly duty: string;
  readonly from: string;
  readonly to: string;
  readonly acts: readonly UseAct[];
  readonly undated: number;
  readonly outside: number;
  readonly table: string | null;
  readonly counted: UseCounted;
  readonly notCountedBy: readonly string[];
  readonly says: string;
};

/** Takes a statement but for its words, and returns the whole of what Civicsmith says, the one place where a count is
 *  worded, so a page and a case say the same, and no letter carries it: "In the team's record are 26 acts, from 1 January to 31 December
 *  2025, to which this policy may apply. It was followed in 14 of them and not followed in 6. It asked nothing of 2. Of 4
 *  it can't be told whether it was followed."; then, where there are any, how many acts have no known day, and how many the policy doesn't cover by their amount; then each
 *  column: "By district: District 7: followed in 2, not followed in 5, can't be told of 1." Of each number that is none, but
 *  followed and not followed, nothing is said. The office's and the duty's words, which may be a member's, stand in quotation
 *  marks and are joined to no sentence, as `civicsmithSays` of `slice/case-facts` has it. It never says uneven, unlawful,
 *  often or why. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination
// canon:98nbyw — A body found noncompliant with its own policy has not thereby acted unlawfully
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
export declare const useSays: (stated: Omit<UseStated, "says">) => string;
