// The contract of `slice/policy-use`: how often an office followed one of its policies, in one project, on one
// question. It holds what a member set out to have counted (the duty that the policy lays on the office, the period,
// the question it bears on, and the columns to count by) and no number: the acts are read from the record and their
// outcomes from `slice/determinations` at each read, and `slice/use-counts` counts them and gives the words. Each act
// is judged by the policy's one published list of questions, beneath; here nobody judges, and no act takes an outcome.
//
// It keeps no word of a member's, so nothing in it can accuse anybody and nothing is ever expunged here.
//
// Rule: which acts are counted. Every one that counts for the project, and never those a member picks: each event in
// the period that sets the duty running (`occurrencesFor` of `substrate/obligations`), whatever is held of whether the
// duty was met, since that rests on what members matched and is no outcome. With them goes each event of the period that
// gives no occurrence, the duty's source being known not to have been in force on the day that would set it off
// (`NotOwed`), as where another text stood in the portion's place, or where what it asks was due before the policy came
// in: what the policy asked of that act is for the evidence to say, and none is left out in silence. A canceled event is none, and one whose day
// isn't known is told apart (`undated`), since it may lie in the period or not. An event that the duty's condition
// leaves out by an amount held, as a contract under the limit, is no act of it, and how many there are is told
// (`outside`); one whose amount isn't held is an act like any other. The acts are read anew each time: one that enters
// the record tomorrow is counted tomorrow.
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
//
// Rule: by which duty. A member states a duty, and could steer by it which acts are taken in. So one is counted by only
// where all of this is so, and Civicsmith says the kind of act and the limits with the count, in no word of the duty's:
//
// - its source is a policy or a commitment;
// - an event sets it running, for what was never done at all is no act;
// - the entity that its events concern is the office that owes it, and not a vendor, an applicant or another office;
// - each limit of its condition is a figure read in the text of that very policy.
//
// Rule: over which days. A count is of one version of a policy, since each version is a norm of its own. The period
// lies within the days on which that version was in force, as far as these are known, and has ended before today. A
// member chooses it; so whatever it leaves out of these days is told beside the count, as a number (`otherDays`).
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
//
// Rule: for whom it counts. A count is one for the project, whoever reads it: an event counts whose attestations count
// there as documents do in `slice/norm-answers` (its rule "for whom an answer counts"). Whoever may not see one of
// these acts or what its outcome rests on is given no number, only that something is withheld, since the others less
// those they see would tell it; and that comes before any refusal that would tell a number, such as too many acts. A
// count over days of the caller's own choosing is given only to who has joined the project: else whoever may read it
// could find, by ever shorter periods, the day of an act that is withheld from them. What of the record doesn't count
// for the project is told to nobody, and so no count says that it has all that the record holds.
//
// Rule: by which columns. Of a frozen table of the duty's acts (`substrate/datasets`), whose cells are taken from
// documents. The table must hold the very acts that are counted, else it says nothing of what they have in common: once
// one came or went the columns are `outdated`, and nothing is told by them until a member names a table frozen since. A
// column is kept by its place, and no word of it: which there are, and what is said of each, is `actsOfTable`'s; what
// one is called is its document's heading, or `columnCalled` of `slice/use-counts`; and a cell with an entity's id is
// told by the name it has in the record. One that says of people their race or the like is counted by in one count
// alone of those whose days meet, since the difference of two would tell of single persons.
//
// Rule: how a count stands.
//
// | It is | When | Moved on by |
// |---|---|---|
// | `open` | nobody took it back | `takeBackCount` |
// | `taken_back` | a member did | nothing; the same can be set out again, as another |
//
// Rule: acts that meet. Two members who set out counts at once that share a day make one: the second is `count_held`.
// `countBy` holds for the newest columns named. Nothing else here is changed by two.

import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { DeterminationId, Determinations } from "@civicsmith/slice-determinations";
import type { Inquiries, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { ActCounts, SharedColumn, SharedValue, UseCounted, UseOver } from "@civicsmith/slice-use-counts";
import type { Datasets, TableKey, TableUnknown } from "@civicsmith/substrate-datasets";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { ObligationId, Obligations, ObligationUnknown } from "@civicsmith/substrate-obligations";
import type { EventId, EventKind, Time } from "@civicsmith/substrate-time";

// ---- binding ----

/** What policy-use declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. All
 *  its rows leave with a copy of either kind, marked with their project; a purge of a project's records clears them. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export declare const POLICY_USE_PACKAGE: PackageDeclaration<MeaningScope>;
/** What its rows name, for an export: ids alone. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const POLICY_USE_READINGS: OwnerReadings;
/** The id kind of a count set out here: prefix `USE`, opaque. */
export declare const USE_ID: IdKind<"USE">;
/** The id of one. */
export type UseId = Id<"USE">;

/** What policy-use is given: `whole` is the scheduler's own call, which sees all, for what is shown to nobody. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PolicyUseStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly determinations: Determinations;
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly obligations: Obligations;
  readonly datasets: Datasets;
  readonly money: Money;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly time: Time;
  readonly contribute: ContributeReader;
  readonly readAs: (office: EntityId) => EntityId;
  readonly whole: () => CallContext;
  readonly clock: Clock;
};
/** Policy-use's handle, for the packages that depend on it. */
export type PolicyUse = Branded<object, "PolicyUse">;
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Takes what policy-use is given, provides every op below, and returns the handle, or refuses. Called once, at
 *  startup. Every op that looks admits a member's session and the assistant. Every authored op admits the session of a
 *  member who holds contribute and has joined the project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
export declare const startPolicyUse: (
  start: PolicyUseStart,
) => Outcome<
  PolicyUse,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** The most acts one count takes, counts of one project, and columns of one count. */
export declare const POLICY_USE_MAX: { readonly acts: 200; readonly counts: 200; readonly columns: 6 };

// ---- the acts ----

/** What is counted, unchecked: a project; the duty that the policy lays on an office; and the first and the last day of
 *  the period, inclusive, in the team's zone. The duty gives the policy, its portion and the office. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export type UseAsked = {
  readonly project: string;
  readonly duty: string;
  readonly from: string;
  readonly to: string;
};
/** The same as it is read: with the policy, its portion, as the duty names it, and the office, the one read in a
 *  corrected one's place; and which acts these are: their kind, and the money fact of each limit (rule: by which duty).
 *  */
export type UseOf = {
  readonly project: Id<string>;
  readonly duty: ObligationId;
  readonly from: string;
  readonly to: string;
  readonly policy: NormId;
  readonly portion: string | null;
  readonly office: EntityId;
  readonly kind: EventKind;
  readonly limits: readonly {
    readonly side: "from" | "up_to";
    readonly including: boolean;
    readonly fact: MoneyFactId;
  }[];
};
/** The duty isn't one to count by (rule: by which duty): its source is no policy or commitment (`source`), such as a
 *  law, by which each act is judged by itself; no event sets it running (`trigger`); its events concern another than
 *  the office that owes it (`entity`); a limit isn't read in the policy's own text (`limit`); the policy has no
 *  published list of questions, so that of no act the evidence can show whether it was followed (`no_list`); or it was
 *  withdrawn (`withdrawn`). The refusal tells which (`reason`). */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export type DutyNotCounted = "duty_not_counted";
/** A day is none of the calendar, the last comes before the first, or the last isn't over yet. */
export type PeriodMalformed = "period_malformed";
/** The period has a day on which this version of the policy was not in force; the refusal gives the days it was. An act
 *  of another day is counted by the version that stood then. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export type PeriodNotInForce = "period_not_in_force";
/** More acts come under the duty in that period than one count takes; the refusal names the bound. The period is made
 *  shorter: none is left out in silence. */
export type TooManyActs = "too_many_acts";
/** What sets the duty running couldn't all be read, so that nobody can say out of how many. It is asked again later. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ActsUnread = "acts_unread";
/** Why what is counted is refused. A project whose thinking the caller may not read answers as a duty that isn't held.
 *  */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type UseRefused =
  ObligationUnknown | DutyNotCounted | PeriodMalformed | PeriodNotInForce | TooManyActs | ActsUnread;

/** One act of a count: the event; how it counts, by the outcome that every determination of it in the project gives;
 *  one of those, one that rests on the count's question before any other, `null` where nobody set the act beside the
 *  policy yet, which counts as `not_told`; and its value in each column. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export type ActOfUse = {
  readonly event: EventId;
  readonly counts: ActCounts;
  readonly determination: DeterminationId | null;
  readonly values: readonly SharedValue[];
};
/** A count as it is worked out now: its acts, by their day; which acts it takes in and how many it leaves out, by what
 *  (`UseOver`); the count; and what Civicsmith says of it, whole (`useSays` of `slice/use-counts`). It is `withheld`,
 *  with none of these, where the call may not see something that it rests on (rule: for whom it counts). */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type UseRead =
  | {
      readonly withheld: false;
      readonly acts: readonly ActOfUse[];
      readonly over: UseOver;
      readonly counted: UseCounted;
      readonly says: string;
    }
  | { readonly withheld: true };
/** Takes a duty and a period, and answers what a count over them would give now, by no column, to a call for a member
 *  who has joined the project (rule: for whom it counts). It writes nothing. By it a member sees which acts nobody set
 *  beside the policy yet, and begins a determination of each (`beginDetermination` of `slice/determinations`). It is a
 *  promise. */
export declare const lookAtUse: Op<
  UseAsked,
  { readonly of: UseOf; readonly read: UseRead },
  ArgumentsMalformed | PositionCode | UseRefused,
  "look"
>;

// ---- setting out a count ----

/** The question is none that the project works on, for the call. */
export type QuestionNotHere = "question_not_here";
/** On that question stands a count of the same policy, portion and office whose period shares a day with this one, by
 *  whichever duty; the refusal names it. No act is counted twice there. */
export type CountHeld = "count_held";
/** The project has as many counts as one takes. */
export type TooManyCounts = "too_many_counts";
/** Takes a duty, a period and a question of the project, and sets out the count on it. It takes no number and says
 *  nothing of an outcome. A case that states a finding on that question states the count with it. Rung: reversible. */
// canon:6yerxn — A member takes every act that commits the team
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export declare const setOutCount: Op<
  UseAsked & { readonly question: string },
  { readonly use: UseShown },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | UseRefused
  | QuestionUnknown
  | QuestionNotHere
  | CountHeld
  | TooManyCounts,
  "authored"
>;
/** No count of that id is held, for the call. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type UseUnknown = "use_unknown";
/** The count was taken back. */
export type UseTakenBack = "use_taken_back";
/** The table isn't one of this duty's acts, or doesn't hold the very acts counted; it is frozen anew. */
export type TableNotOfActs = "table_not_of_acts";
/** A column named isn't one of the table's; or says nothing of an act that others could share: its day, its reason in
 *  the source's words, or how the duty reads there; or names persons in no official, professional or public role; or
 *  says of people their race or the like, and a count of the project whose days meet these, standing or taken back, is
 *  or was counted by such a one. The refusal tells which (`reason`: `none_such`, `not_shared`, `names_persons` or
 *  `people_twice`). */
// canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export type ColumnRefused = "column_refused";
/** Takes a count, a table of its acts and the columns of it to count by, none to count by no column, and counts by
 *  these from then on, in the place of any before. The other columns are named beside what is told. Rung: reversible.
 *  */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
// canon:7cyfr6 — The group a person belongs to is taken from a cited document, never guessed
export declare const countBy: Op<
  { readonly use: string; readonly table: string; readonly columns: readonly number[] },
  { readonly use: UseShown },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | UseUnknown
  | UseTakenBack
  | UseRefused
  | TableUnknown
  | TableNotOfActs
  | ColumnRefused,
  "authored"
>;
/** Takes a count and takes it back: no case states it any more, and it stays readable, with who did and when. A
 *  published edition doesn't change by it. Rung: reversible. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export declare const takeBackCount: Op<
  { readonly use: string },
  { readonly use: UseShown },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | UseUnknown | UseTakenBack,
  "authored"
>;

// ---- reading ----

/** A count as it is read: what it is of and on which question; who set it out and when; the table and the columns it is
 *  counted by, `null` for none, whether the table still holds the very acts (`outdated`), and the columns by which
 *  nobody counts, `null` too where the table is withheld from the call, when `read` is `withheld`; what it gives now,
 *  or why it can't be worked out any more, as where the duty was withdrawn; and who took it back and when. */
export type UseShown = {
  readonly use: UseId;
  readonly of: UseOf;
  readonly question: QuestionId;
  readonly by: Actor;
  readonly at: Instant;
  readonly shared: {
    readonly table: TableKey;
    readonly columns: readonly SharedColumn[];
    readonly outdated: boolean;
    readonly notCountedBy: readonly string[];
  } | null;
  readonly read: UseRead | { readonly none: UseRefused };
  readonly takenBack: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes a count, and answers it as it reads now. */
export declare const readUse: Op<
  { readonly use: string },
  { readonly use: UseShown },
  ArgumentsMalformed | UseUnknown,
  "look"
>;
/** A count as a list has it: what `readUse` tells but the numbers and what they are counted by, of which nothing is
 *  worked out here. */
export type UseListed = Omit<UseShown, "read" | "shared">;
/** Takes a project, or a question of it, and answers its counts, the newest first, those taken back last; none for a
 *  project whose thinking the caller may not read. */
export declare const usesOf: Op<
  { readonly project: string; readonly question: string | null },
  { readonly uses: readonly UseListed[] },
  ArgumentsMalformed,
  "look"
>;

// ---- for a case ----

/** How a count stood when it was asked, opaque and shown to nobody: another once an act came under it or went, the day
 *  of one, or the duty, moved, or it was counted by something else. That an outcome moved is told by the mark of its
 *  determination, and not here. */
export type UseMark = Branded<string, "UseMark">;
/** A count as a case is to state it: with no number, since the case counts what it states itself (`countUse`), which
 *  may tell less than the team's own page. For each act, every live determination of it by that policy: the case takes
 *  the one it states, and states no count where it states none of an act's. `values` are those of the table, in its
 *  columns' order. The events that are left out stand by their ids, so that the case can tell whether each may be known
 *  outside the team, and only their number is stated. `outdated`: the table doesn't hold these very acts any more. */
export type UseForCase = {
  readonly use: UseId;
  readonly question: QuestionId;
  readonly of: UseOf;
  readonly acts: readonly {
    readonly event: EventId;
    readonly determinations: readonly DeterminationId[];
    readonly row: number | null;
    readonly values: readonly SharedValue[];
  }[];
  readonly stood: UseOver["stood"];
  readonly otherDays: readonly EventId[];
  readonly undated: readonly EventId[];
  readonly outside: readonly EventId[];
  readonly table: TableKey | null;
  readonly outdated: boolean;
  readonly columns: readonly SharedColumn[];
  readonly notCountedBy: readonly string[];
  readonly mark: UseMark;
};
/** Takes the handle, the call's context, a project and questions of it, and returns every count that stands on one of
 *  them, as that context sees it; and `untold`, each that it may not see whole, or that can't be worked out now. A case
 *  with one of these isn't ready: a count is never left out in silence. The composition root gives it to `registerUses`
 *  of `slice/case-checks`. It is a promise. */
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const usesForCase: (
  uses: PolicyUse,
  ctx: CallContext,
  project: Id<string>,
  questions: readonly QuestionId[],
) => Promise<{ readonly uses: readonly UseForCase[]; readonly untold: readonly UseId[] }>;
/** Takes the handle and a mark, and returns `same` where nothing by which a count could be another was recorded, moved
 *  or removed since, of the events, their days and amounts, the policy's days, the duty, the table or the count itself;
 *  else `untold`: whoever prepared the case has it judged whole again. It reads no occurrence and answers at once, by
 *  the ids of all the office's events of the kind (`eventIdsConcerning` of `substrate/time`) and how each stood.
 *  Internal: it applies no sight. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export declare const useStands: (uses: PolicyUse, mark: UseMark) => "same" | "untold";
/** Takes the handle and determinations, whichever project's, and returns the event of each, in their order, `null` for
 *  one that is held no more. By it whoever prepares a case knows of which acts a published edition told (`registerUses`
 *  of `slice/case-checks`). It answers at once. Internal: it applies no sight, and nobody is told what it answers. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export declare const eventsDetermined: (
  uses: PolicyUse,
  determinations: readonly DeterminationId[],
) => readonly (EventId | null)[];
