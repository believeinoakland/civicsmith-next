// The contract of `slice/use-counts`: how often an office followed a policy and how often it didn't, out of how many
// acts, and what those left out have in common, as Civicsmith counts and states it. It holds the form of such a count,
// the fixed steps to it and its words, and nothing of the record.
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
// | `asked_nothing`, as of a contract under the limit, one an exception holds for, or one of an office that the policy didn't bind that day | none of the uses, and told apart |
// | `undetermined`, `no_measure`, none stated, one of another part of the policy, or nobody set it beside the policy | `not_told`: it can't be told, and that is said wherever the others are |
//
// Only Civicsmith's own outcomes are counted. A reading that somebody proposed and a member agreed to is none, so an act
// that has nothing else is `not_told`.
//
// So whoever sets beside the policy only the acts in which it wasn't followed gets a count that says of how many it
// can't be told. No share or percentage is given, since what isn't told would vanish in it.
//
// Rule: uneven. The use of a policy is uneven where it was followed in one act at least and not followed in another. It
// is nothing more: not a degree, and never why (`xq8p37`, `g666ab`). Where it was never followed, that is said, and
// each act stands by itself.
//
// Rule: what is said beside the numbers, always. Which acts were counted: their kind, the limits by which the policy
// itself leaves some out, the period, and the days on which that version of the policy stood. What was left out: how
// many more such acts are held of its other days, how many have no known day, and how many lie outside the limits. And
// that there may be others that the count doesn't have. A team chooses what it records and which months it looks at; so
// a reader is told of both, and that no count is of all that an office did.
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
//
// Rule: what they have in common. For each column a member chose, of a table of the acts whose cells come from
// documents, every value that an act of the count has is told, those with nothing left out among them, each with all
// four numbers. A value that a document doesn't state is told as not stated. The values stand in the order of their
// text, so that no order says which matters. The member's choice is what to count by; the columns of the table by which
// nobody counted are named beside it. Nothing says that a value is a cause.
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
//
// Rule: groups of people. A column of race, ethnicity, sex, age or the like is told outside the team by numbers alone:
// no act of the case says which value it has. But the case names the acts and what came of each, so a number can tell
// of a person too. This is the one place that says how such numbers are told (`groupsOutside`): of a count here, of a
// measure of what an office decided (`substrate/like-cases`), and of any other of one table's acts. The numbers of a
// value add up to all its acts: of a count they are its four. So a value is told by itself only where none of its
// numbers is from one to nine, and none that isn't zero is the number of all the acts that count so. Every other is
// joined: these are named together, with the numbers of all of them, and of each only whether it has fewer than ten
// acts. Where the numbers so joined would themselves break that rule, where one value alone would stand there, or where
// the number of one that has fewer than ten can be worked out from what is told, the smallest of the others is joined
// too, the first by its text of two alike, and so on. Where all would be joined, the column isn't given, and that is
// said. Nothing is ever told as fewer than ten that isn't.
//
// One column of people is told outside the team by a count, the first given that can be: by two, a group of the one
// within a group of the other could be worked out.
//
// Rule: beside what is public. Two tellings by such a column over acts of which one is the same could together tell of a
// person, by what the one has more than the other. So before a count is told outside the team, its numbers are set
// beside those of every published edition of the team, of this case or of any other, whichever project's, that tells of
// one of its acts by such a column (`besideEarlier`), each by itself:
//
// | Beside one that is public | Its numbers |
// |---|---|
// | are the very same, of the very same acts and column | are given, and the page says where they are given too |
// | are of the same column, with the same values joined and marked as fewer than ten; every value that changed has ten acts more or fewer, and so has each number told of it that isn't none in both; and no number has all its change in one value | are given |
// | are anything else, as of another column or of other values joined | aren't, and the page says why |
//
// Where the acts that a published edition counts come to other numbers today, by an answer corrected since, that it was
// wrong is said, whether new numbers are given or not; and its numbers are taken out of what the case rests on. Nothing
// but what is public is looked at, and nobody is told of numbers in a draft or a review copy.
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
//
// Rule: which part of the policy. Where the policy's list asks about a part of it only, the count is of that part. It
// names the part and what wasn't looked at wherever a number of it stands, and never says that the policy was followed
// without them. An act whose outcome speaks of another part, as by a list before this one, is `not_told`.
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it

import type { ListPart, OutcomeKind } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { RuleNamed } from "@civicsmith/slice-case-facts";
import type { EventKind } from "@civicsmith/substrate-time";

/** How one act counts (rule: how an act counts). */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export type ActCounts = "followed" | "not_followed" | "asked_nothing" | "not_told";
/** Takes what the evidence shows of an act and the part of the policy that this speaks of, `null` for both where no
 *  outcome is stated or nobody set the act beside the policy; and the part that the count is of, `null` for all of it;
 *  and returns how the act counts (rules: how an act counts; which part of the policy). */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export declare const countsAs: (
  outcome: { readonly reads: OutcomeKind; readonly part: ListPart | null } | null,
  of: ListPart | null,
) => ActCounts;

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
/** A column that a member counts by: its place in the table, from zero; what it is called there, in the document's
 *  words or Civicsmith's and never a member's; and whether it says of people their race, ethnicity, sex, age or the
 *  like (rule: groups of people). */
export type SharedColumn = { readonly column: number; readonly called: string; readonly ofPeople: boolean };
/** Values of a column of people that are told together, with the numbers of all of them, and of each whether it has fewer
 *  than ten acts. */
export type JoinedValues<N> = {
  readonly values: readonly { readonly is: SharedValue; readonly fewerThanTen: boolean }[];
  readonly of: N;
};
/** A published edition, by its case and number. */
export type ToldIn = { readonly case: Id<"CASE">; readonly edition: number };
/** What a published edition told by a column of people of acts that a count has too (rule: beside what is public): the
 *  same numbers of the same acts; or others, and whether its own acts come to other numbers today (`wrong`). */
export type ToldBefore = { readonly in: ToldIn } & ({ readonly same: true } | { readonly wrong: boolean });
/** The acts counted by one column, one entry for each value (rule: what they have in common). `joined` has, outside the
 *  team and of a column of people alone, the values told together, `null` for none; and `before`, what is public already,
 *  oldest first, none for any other column, inside the team, and as `countUse` answers it. Outside the team a column of
 *  people may be `notGiven`: since it would tell of one person; since another such column is told by this count; or since
 *  one could be told by it and what is public side by side, which `besideEarlier` finds and `countUse` never answers. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export type SharedCounted = SharedColumn & { readonly before: readonly ToldBefore[] } & (
    | {
        readonly groups: readonly { readonly is: SharedValue; readonly of: Tally }[];
        readonly joined: JoinedValues<Tally> | null;
      }
    | { readonly notGiven: "tells_of_one" | "another_told" | "beside_public" }
  );

/** A count: over all its acts, whether the use was uneven, and by each column. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export type UseCounted = {
  readonly all: Tally;
  readonly uneven: boolean;
  readonly shared: readonly SharedCounted[];
};
/** The acts and the columns don't fit: an act has another number of values than there are columns, a column is named
 *  twice, or one value has more numbers than another. */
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

/** One value of a column of people with its numbers, which add up to all its acts: of a count, how many were followed,
 *  not followed, asked nothing and can't be told; of a measure of what an office decided, how many ended in each way
 *  asked apart, or in the part measured and in the rest. */
export type GroupNumbers = { readonly is: SharedValue; readonly of: readonly number[] };
/** Values of a column of people as they are told outside the team: those told by themselves; those told together,
 *  `null` for none; or that the column isn't given (rule: groups of people). */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export type GroupsTold =
  | {
      readonly groups: readonly GroupNumbers[];
      readonly joined: JoinedValues<readonly number[]> | null;
    }
  | { readonly notGiven: "tells_of_one" };
/** Takes every value of one column of people, "not stated" and "can't be told" among them, each with as many numbers in
 *  one order, and returns how they are told outside the team, or refuses where the numbers don't fit. The same values
 *  in any order give the same. `countUse` asks it, and so does whoever prints a measure of `substrate/like-cases` by
 *  such a column. A figure `within` one value of such a column is told only where this tells that value by itself.
 *  Never throws. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export declare const groupsOutside: (
  values: readonly GroupNumbers[],
) => { readonly ok: true; readonly told: GroupsTold } | { readonly ok: false; readonly code: CountMalformed };

/** What a published edition tells by a column of people, of acts of which some are those now counted: where; whether the
 *  column is the same, by what it is called and what its numbers are of; whether the acts are the very same; what it
 *  tells; and whether its acts come to other numbers today, which its caller has counted (`wrong`). */
export type EarlierNumbers = {
  readonly in: ToldIn;
  readonly sameColumn: boolean;
  readonly sameActs: boolean;
  readonly told: Extract<GroupsTold, { readonly groups: unknown }>;
  readonly wrong: boolean;
};
/** Takes the numbers by a column of people as `groupsOutside` tells them, and what every published edition tells of any of
 *  the same acts by such a column, none of them left out; and returns whether these may be told beside each of those
 *  (rule: beside what is public), with what is said of them, in the order given. The one place where this is judged: of a
 *  count, and of a measure of what an office decided. Never throws. */
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export declare const besideEarlier: (
  now: EarlierNumbers["told"],
  earlier: readonly EarlierNumbers[],
) => { readonly told: boolean; readonly before: readonly ToldBefore[] };

/** Takes the name of a column of a frozen table of acts (`actsOfTable` of `substrate/datasets`), and returns what
 *  Civicsmith calls it, in the page's words, "kind of act" or "who decided"; `null` for one that is called by its
 *  document's own heading. */
export declare const columnCalled: (column: string) => string | null;

// ---- what a case states ----

/** A limit by which the policy itself leaves acts out: from a figure on or up to one, whether an amount of just that
 *  figure is taken in, and the figure as the policy words it, in the words by which the policy is named. */
export type UseLimit = {
  readonly side: "from" | "up_to";
  readonly including: boolean;
  readonly figure: string;
};
/** Which acts a count takes in, and what it leaves out (rule: what is said beside the numbers, always): their kind, of
 *  the record's closed list; the limits, none where the policy has none; the first and the last day of the period;
 *  those on which this version of the policy was in force, each `null` where that isn't known to the day; how many more
 *  acts of the kind that name the office are held of the other days on which this version stood (`otherDays`); of how
 *  many the day isn't known, so that they may lie in the period or not (`undated`); and how many in the period lie
 *  outside the limits by an amount the record holds (`outside`). */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export type UseOver = {
  readonly kind: EventKind;
  readonly limits: readonly UseLimit[];
  readonly from: string;
  readonly to: string;
  readonly stood: { readonly from: string | null; readonly to: string | null };
  readonly otherDays: number;
  readonly undated: number;
  readonly outside: number;
};
/** One act of a count as a case states it: where the case sets it beside the policy, by the places of the determination
 *  and the rule (`JudgedRef` of `slice/case-document`); and the row of the act in the table the case carries, by its
 *  place from zero, `null` where no column is counted by, or none of the table's is carried. */
export type UseAct = { readonly determination: number; readonly norm: number; readonly row: number | null };
/** The policy as a case names it, but how it stood on one day: that is each act's. */
export type PolicyNamed = Omit<RuleNamed, "inForce" | "binding" | "takenOn">;
/** How often an office followed a policy, as a case states it: the finding, by its key; the policy, with its words, and
 *  the part of it that its list asks about, `null` for all of it; the office; which acts it takes in and what it leaves out; every act counted, each stated in this case, in the order of
 *  its place; the table that the columns are of, by the digest of the file the case carries (`CalculationInput`),
 *  `null` for none, which is written for the case with the columns counted by alone, their persons and bodies by name,
 *  and never has how the duty stands (`state`), a reason, or a column of people; the count; the columns of that table
 *  that say something of an act and by which nobody counted, by their names; and `says`, the whole of what Civicsmith
 *  says (`useSays`).
 *
 *  That no act which counts for the project was left out is the team's word, and `says` never has that these are all.
 *  It names no member, and has no word of one: what the duty is called in the record isn't told. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export type UseStated = {
  readonly finding: string;
  readonly policy: PolicyNamed;
  readonly part: ListPart | null;
  readonly office: string;
  readonly over: UseOver;
  readonly acts: readonly UseAct[];
  readonly table: string | null;
  readonly counted: UseCounted;
  readonly notCountedBy: readonly string[];
  readonly says: string;
};

/** Takes a statement but for its words, and returns the whole of what Civicsmith says, the one place where a count is
 *  worded, so a page and a case say the same, and no letter carries it: "Counted are 26 awards from 1 January to 31
 *  December 2025 in which the team's record names this office. The policy was followed in 14 of them and not followed
 *  in 6. It asked nothing of 2. Of 4 it can't be told whether it was followed."; where the list asks about a part, "On when and
 *  where the contract was posted, the policy was followed in 14", and after these numbers "Not looked at:" with each such
 *  thing; then the days on which this version of
 *  the policy stood; then, where there are any, how many more there are on its other days, how many have no known day,
 *  and how many aren't counted since their amount is under or over what the policy states, with that figure; and always
 *  "There may be others that this count doesn't have."; then each column: "By district: District 7: followed in 2, not
 *  followed in 5, can't be told of 1.", those joined after the others, and of one not given that it isn't, and why;
 *  and of what is public already, by its case and number, that the same numbers stand there, or that those there were
 *  wrong. Of each number that is none, but followed and not followed,
 *  nothing is said. The names of the office, a column and a value stand in quotation marks and are joined to no
 *  sentence, as `civicsmithSays` of `slice/case-facts` has it. It never says uneven, unlawful, often or why, nor that
 *  these are all the acts, or all that the record holds. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:98nbyw — A body found noncompliant with its own policy has not thereby acted unlawfully
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export declare const useSays: (stated: Omit<UseStated, "says">) => string;
