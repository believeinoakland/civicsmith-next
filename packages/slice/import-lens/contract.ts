// The contract of `slice/import-lens`: an imported edition under this team's own view. Its findings are weighed again
// under a lens and set against this team's bar or a project's; a member applies this side's own statements of bias to
// its legs, and takes them off; and a project of this team's that redoes the work is set beside the source's, finding
// by finding.
//
// The edition never changes, and nothing here is written on it but this package's own rows. What the source published,
// its bar and its lens are always said to be the source's. The edition, its findings and its check are
// `slice/import-keeping`'s, and accepting is `slice/import`'s: weighing a finding is no acceptance of it, and neither
// is redoing it.
//
// It lives in the meaning scope. What is weighed under the team's own lens is seen by every member. A project's rerun,
// what it pairs, and a statement a project applies are that project's, and answer a call that may not see it as though
// they had never been made; no other answer, count, feed or refusal hints at them. A refusal that names something with
// no id tells it as a fact (`RefusalFact`).

import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
  PositionReader,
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
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type {
  Actor,
  Clock,
  ExpungeGround,
  FilesUnavailable,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { AgainstBar, AppliedStatement, Axis, Bar, FrozenStrength } from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint } from "@civicsmith/slice-bias";
import type { LensStatement } from "@civicsmith/slice-case-document";
import type { ImportHold, TextMalformed } from "@civicsmith/slice-import";
import type {
  EditionExpunged,
  EditionRefused,
  FindingAsked,
  ImportedAsked,
  ImportedFindingId,
  ImportedFindingRef,
  ImportedFindingUnknown,
  ImportedRef,
  ImportPage,
  ImportsHeld,
  PositionMalformed,
  PublisherStanding,
  RegistrationRefused,
  TextLost,
  Words,
} from "@civicsmith/slice-import-keeping";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { Lens, Reweighing, StatementRef } from "@civicsmith/tool-case-checker";

import {
  applyOwnStatement as applyOwnStatementImpl,
  endRerun as endRerunImpl,
  expungeAppliedWords as expungeAppliedWordsImpl,
  IMPORT_LENS_PACKAGE as IMPORT_LENS_PACKAGEImpl,
  pairFinding as pairFindingImpl,
  readRerun as readRerunImpl,
  reruns as rerunsImpl,
  startRerun as startRerunImpl,
  takeOffStatement as takeOffStatementImpl,
  weighImported as weighImportedImpl,
} from "./src/declare.ts";
import {
  appliedExpungedUnderHold as appliedExpungedUnderHoldImpl,
  registerProjects as registerProjectsImpl,
} from "./src/handle.ts";
import { RERUN_ID as RERUN_IDImpl } from "./src/ids.ts";
import { IMPORT_LENS_READINGS as IMPORT_LENS_READINGSImpl } from "./src/readings.ts";
import { startImportLens as startImportLensImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Its tables hold the statements applied to imported findings, with the words of each, and each
 *  project's reruns and pairings. All are exported, each row of a project's marked with the project, but the last
 *  position of its feed and the secret that positions are sealed under, which never are. None tells who gave this team
 *  anything, so none is a source's; and none is made from others. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_LENS_PACKAGE: PackageDeclaration<MeaningScope> = IMPORT_LENS_PACKAGEImpl;
/** What these rows name, for an export: nothing. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_LENS_READINGS: OwnerReadings = IMPORT_LENS_READINGSImpl;

/** The id kind of a project's rerun of another team's case: prefix `RERUN`, opaque, so that no gap tells of a hidden
 *  project's. */
// canon:qgyxh3 — Rerun
// canon:dcw5xt — An id carries no count and is never issued again
export const RERUN_ID: IdKind<"RERUN"> = RERUN_IDImpl;
/** A rerun's id. */
export type RerunId = Id<"RERUN">;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type ImportLens = Branded<object, "ImportLens">;

/** Answers the name of the subject of one of this team's bias statements, as a case prints the subjects of its own, or
 *  `null` where the registry holds none that the call may see. Given by the composition root, from
 *  `substrate/entities`: an id names an entity in one team's copy alone, so two teams' statements are matched by it. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type SubjectNamer = (ctx: CallContext, subject: string) => string | null;

/** What it is given at startup: its store handle; its hold on ops; the reading handle of `slice/import-keeping`, the
 *  hold of `slice/import`, and the handle of bias, from which this side's own lens comes; the readers of the contribute
 *  capability, of a caller's place in a project, of the lawful demands this team's jurisdiction profiles list, and of
 *  the name of a statement's subject; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ImportLensStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly held: ImportsHeld;
  readonly within: ImportHold;
  readonly bias: Bias;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly demandKnown: KnownDemand;
  readonly subjectNamed: SubjectNamer;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what it is given; fills the slot of `slice/import` by which every word applied to an edition goes as that
 *  edition is expunged (`registerWrittenOn`), a project's and the team's alike, in the same transaction; provides every
 *  op below; and returns the handle, or refuses. Called once by the composition root, at startup, which fills
 *  the slot of `registerProjects` once a package offers the reader.
 *
 *  Every op that looks admits a member's session and the assistant; every authored op, a session of a member who holds
 *  contribute; and no machine. No other class of caller is admitted to any. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:97q32s — A member authors every transition that binds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startImportLens: (
  start: ImportLensStart,
) => Outcome<
  ImportLens,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startImportLensImpl;

// ---- the slot a higher package fills ----

/** What one of a project's own questions comes to as the project reads it, under its own lens: its claim, `null` where
 *  the project has not concluded it; its strength; and what the caller is told went of all that strength is read
 *  through (`removed`), which is told to that one call and kept nowhere. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type OwnReading = {
  readonly claim: string | null;
  readonly strength: FrozenStrength;
  readonly removed: readonly RemovedNote[];
};
/** What the package that keeps projects offers: `bar`, a project's declared bar, or with `null` the team's default,
 *  `null` where there is none and `undetermined` where it can't be told; and `reading`, a question as a project reads
 *  it, or `null` where the project does not draw on it. Each is asked under the call's context, of a project the caller
 *  was judged to see. */
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export type ProjectsReader = {
  readonly bar: (ctx: CallContext, project: Id<string> | null) => Bar | null | "undetermined";
  readonly reading: (ctx: CallContext, project: Id<string>, question: QuestionId) => Promise<OwnReading | null>;
};
/** A reader is already registered. */
export type ProjectsRegistered = "projects_registered";
/** Takes the handle and the reader the package that keeps projects offers, and registers it; there is one. No package
 *  offers one yet, so nobody fills this slot: until it is filled every bar of this team's is undetermined, and no
 *  question can be paired. */
// canon:962bct — An imported finding is shown against the importing team's own bar
export const registerProjects: (lens: ImportLens, reader: ProjectsReader) => Outcome<true, ProjectsRegistered> =
  registerProjectsImpl;

// ---- against this team's own bar, and under another lens ----

/** Whose bar and lens an imported case is set against: a project's, which the caller has joined; or, with `null`, the
 *  team's: its default bar and its own adopted statements. */
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type Under = string | null;

/** The bar set against, or that none is declared, or that it can't be told now. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
// canon:8ghvb1 — Undetermined is a first-class answer
export type OwnBar = { readonly bar: Bar | null } | { readonly bar: "undetermined" };

/** An application's id: opaque. */
export type ApplicationId = Branded<string, "ApplicationId">;
/** One application of a statement to a leg of an imported finding, by this team or a project: its id; where; the
 *  statement, by its id in the case's lens or in this side's own; what it does there, which only weakens; whether it
 *  bears now, or its statement is no longer in force on this side, when it is weighed as though not made, and said; and
 *  who applied it, when, and why.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `applyOwnStatement` | applied, and bears while its statement is in force on this side |
 *  | applied | `takeOffStatement` | taken off: weighed and listed no longer, and found by its id |
 *  | applied, taken off | `expungeAppliedWords` | as it was, its words answering that they were expunged |
 *  | any | the edition is expunged | gone with it | */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type AppliedHere = {
  readonly application: ApplicationId;
  readonly finding: ImportedFindingId;
  readonly leg: number;
  readonly by: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly bears: "now" | StatementNotHeld;
  readonly appliedBy: Actor;
  readonly appliedAt: Instant;
  readonly reason: Words;
};

/** An imported edition weighed: under which lens; as the checker weighs it, by the document's keys, with its honest
 *  limit, the strength it gives one beneath being worked out and never one the edition published; each finding set
 *  against this side's own bar, as published and under the lens, beside the source's bar, which the checker's answer
 *  holds and which is never this side's; the statements of this side's own lens it was weighed under, with their lens's
 *  fingerprint, `null` where no statement is in force; which of the case's statements this side holds too; what this
 *  side applied; and how the edition stands with its publisher, so that what it took back is said beside what is
 *  weighed. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:9bwc6m — Every regrade report states its honest limit
// canon:jkcfra — How regrade and rerun work
export type Weighed = {
  readonly at: ImportedRef;
  readonly reweighing: Reweighing;
  readonly ownBar: OwnBar;
  readonly publisher: PublisherStanding;
  readonly against: readonly {
    readonly finding: ImportedFindingId;
    readonly key: string;
    readonly published: AgainstBar | null;
    readonly under: AgainstBar | null;
  }[];
  readonly own: {
    readonly fingerprint: LensFingerprint | null;
    readonly statements: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
    readonly shared: readonly string[];
    readonly applied: readonly AppliedHere[];
  } | null;
};

/** This side's lens can't be computed now. It is never read as one with no statement. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type OwnLensUnreadable = "own_lens_unreadable";

/** Takes an edition, which lens (as published, bias removed, or this side's own) and whose bar and lens, and answers
 *  the case weighed so. Under its own lens, a statement of the case's stands where this side has one in force of the
 *  same kind, subject and text, and every other application of the case's is reversed; and this side's own statements
 *  bear where a member applied them. It reads the case document alone, changes nothing and is kept nowhere. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:jkcfra — How regrade and rerun work
// canon:jx2en8 — Regrade
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
export const weighImported: Op<
  { readonly at: ImportedAsked; readonly lens: Lens["is"]; readonly under: Under },
  Weighed,
  ArgumentsMalformed | EditionRefused | PositionCode | OwnLensUnreadable | TextLost | FilesUnavailable,
  "look"
> = weighImportedImpl;

/** The statement is not in force on this side, or not one the case prints that this side holds too. A refusal tells the
 *  `statement` as a fact. */
export type StatementNotHeld = "statement_not_held";
/** The finding has no such leg. Facts tell the `leg` asked for and how many `legs` it has. */
export type LegNotThere = "leg_not_there";
/** Takes an edition, whose lens, a statement, a finding and its leg, what the statement does there and why, and applies
 *  it in this side's own weighing, answering the application. It is recorded with the leg and who applied it. A
 *  project's is applied by a member who has joined it, and seen only there; the team's by any contributing member. The
 *  imported case does not change. Rung: reasoned. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export const applyOwnStatement: Op<
  {
    readonly at: ImportedAsked;
    readonly under: Under;
    readonly finding: FindingAsked;
    readonly leg: number;
    readonly by: StatementRef;
    readonly effect: AppliedStatement["effect"];
    readonly reason: string;
  },
  AppliedHere,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | PositionCode
  | ImportedFindingUnknown
  | LegNotThere
  | StatementNotHeld
  | OwnLensUnreadable
  | TextMalformed,
  "authored"
> = applyOwnStatementImpl;

/** No application has the id, or it is of a project the call may not see; the two answer alike. To `takeOffStatement`
 *  one taken off already is none either; `expungeAppliedWords` still finds it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ApplicationUnknown = "application_unknown";
/** Takes an application and a reason, and takes it off, whether or not its statement is still in force. Whoever might
 *  apply it may. Rung: reasoned. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
export const takeOffStatement: Op<
  { readonly application: string; readonly reason: string },
  { readonly application: ApplicationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ApplicationUnknown | TextMalformed,
  "authored"
> = takeOffStatementImpl;

/** Takes an application, one taken off too, by the id it was answered with, the ground and a reason, and removes for
 *  good why it was made, and why it was taken off, leaving that this was done, by whom, when and on what ground. The
 *  application itself stays as it is, and bears as it did (`AppliedHere`); the case's history tells nothing of it. A
 *  litigation hold is asked of the project whose application it is, or, of one of the team's, of any in the team. What
 *  it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other
 *  three go on. Any contributing member may, of one of the
 *  team's; of a project's, one who sees the project. The reason given here goes with the edition alone, so one that
 *  begins with a web address is refused (`TextMalformed`). Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeAppliedWords: Op<
  { readonly application: string; readonly ground: ExpungeGround; readonly reason: string },
  { readonly application: ApplicationId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ApplicationUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeAppliedWordsImpl;
/** A position in the feed below. Positions only increase, and are no count. */
export type AppliedPosition = Branded<number, "AppliedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the applications whose
 *  words were expunged so while a litigation hold covered them, or could not be asked, in order, for the package that
 *  keeps the holds. `over` is what the hold was asked of, by which its placers are found: the project, or `null`, any
 *  hold in the team, for one of the team's. Those that went with an edition are told with it, by
 *  `importsExpungedUnderHold` of `slice/import`. Internal: it applies no sight, so whoever reads it tells of a
 *  project's only those who may see the project. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const appliedExpungedUnderHold: (
  lens: ImportLens,
  after: AppliedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: AppliedPosition;
    readonly application: ApplicationId;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: AppliedPosition | null;
} = appliedExpungedUnderHoldImpl;

// ---- redoing the work under one's own lens ----

/** A project's rerun: an ordinary project of this team's that redoes an imported edition's work under its own lens; who
 *  declared it and when; and whether it was ended. */
// canon:qgyxh3 — Rerun
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
export type Rerun = {
  readonly rerun: RerunId;
  readonly project: Id<string>;
  readonly of: ImportedRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly ended: Instant | null;
};

/** The project is declared a rerun of that edition already. */
export type RerunDeclared = "rerun_declared";
/** No rerun has the id, or the call may not see its project; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RerunUnknown = "rerun_unknown";
/** The rerun was ended. */
export type RerunEnded = "rerun_ended";

/** Takes one of the team's own projects and an edition, and declares the project a redoing of that edition's work. An
 *  owner of the project does it. The work itself is the project's ordinary work, from its own reading of the evidence:
 *  nothing of the imported case is copied into it, no finding of it takes the source's grade, and a rerun is no
 *  acceptance. Rung: reversible. */
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
// canon:qgyxh3 — Rerun
// canon:jkcfra — How regrade and rerun work
// canon:czthvc — Another team's case
export const startRerun: Op<
  { readonly project: string; readonly at: ImportedAsked },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | EditionRefused | RerunDeclared,
  "authored"
> = startRerunImpl;
/** Takes a rerun and ends it: it can still be read, and nothing more is paired. An owner of the project does it. */
export const endRerun: Op<
  { readonly rerun: string },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | RerunUnknown | RerunEnded,
  "authored"
> = endRerunImpl;

/** The question is not one the project draws on, or the call may not see it. */
export type QuestionNotDrawn = "question_not_drawn";
/** Takes a rerun, one of the edition's findings, one of the project's own questions, and whether they are paired, and
 *  records that a member says the two answer the same claim, or no longer says so. Any participant who has joined and
 *  holds contribute may. A finding may be paired with several, and a question too. A pairing never enters anyone's
 *  strength. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
export const pairFinding: Op<
  { readonly rerun: string; readonly finding: FindingAsked; readonly question: string; readonly paired: boolean },
  { readonly rerun: RerunId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | RerunUnknown
  | RerunEnded
  | ImportedFindingUnknown
  | QuestionNotDrawn,
  "authored"
> = pairFindingImpl;

/** How the statements of the two lenses differ, matched by kind, subject and text: those only the source printed; those
 *  only the project has in force; and those both hold; or that the project's lens can't be computed now. */
// canon:jkcfra — How regrade and rerun work
export type LensesCompared =
  | {
      readonly onlySource: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
      readonly onlyOwn: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
      readonly both: readonly Pick<LensStatement, "kind" | "subject" | "text">[];
    }
  | OwnLensUnreadable;

/** One finding of the source beside one of the project's own that answers the same claim: the question, its claim, or
 *  `null` where it is not concluded, and its strength as the project reads it, or that it can't be told, with what the
 *  caller is told went of what that is read through (`removed` of `OwnReading`); who paired them and when; on which
 *  axes the two strengths part, or that this can't be told because one is not graded there; and on which they part
 *  still once the source's finding is weighed under the project's lens. Where the last is empty the difference is one
 *  of lens; where it is not, the two differ in evidence or analysis, which is a question of whether the work can be
 *  reproduced and not one of judgment. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:ba6par — The partner team
// canon:tnxf4b — The removal of cited material is never silent
export type Paired = {
  readonly question: QuestionId;
  readonly claim: string | null;
  readonly own: FrozenStrength | "undetermined";
  readonly removed: readonly RemovedNote[];
  readonly by: Actor;
  readonly at: Instant;
  readonly parts: readonly Axis[] | "undetermined";
  readonly partsBeyondLens: readonly Axis[] | "undetermined";
};

/** One finding of the source in a rerun: what it is; its strength as published, `null` for one beneath, and weighed
 *  under the project's lens; the statements that made that difference; and what the project paired with it, empty where
 *  nobody has yet. */
// canon:jkcfra — How regrade and rerun work
export type RerunFinding = {
  readonly finding: ImportedFindingRef;
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly underOwnLens: FrozenStrength | "undetermined";
  readonly made: Reweighing["findings"][number]["made"];
  readonly paired: readonly Paired[];
};

/** Takes a rerun, a position (or `null`) and a limit, and answers the two pieces of work side by side: the lenses
 *  compared, how the edition stands with its publisher, and each finding of the edition in the case's order. That a
 *  difference is one of lens is worked out from the printed statements, the project's own and the members' pairings,
 *  and is no cause the system found; `limit` says what weighing again can't do. It is answered to a call that sees the
 *  project in full. One of an edition since expunged stays listed (`reruns`), and has nothing left to be set beside. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
// canon:9bwc6m — Every regrade report states its honest limit
export const readRerun: Op<
  { readonly rerun: string; readonly after: string | null; readonly limit: number },
  ImportPage<RerunFinding> & {
    readonly rerun: Rerun;
    readonly lenses: LensesCompared;
    readonly publisher: PublisherStanding;
    readonly limit: Reweighing["limit"];
  },
  ArgumentsMalformed | RerunUnknown | EditionExpunged | PositionMalformed | TextLost | FilesUnavailable,
  "look"
> = readRerunImpl;

/** Takes a project, or `null` for every one, an edition, or `null` for any, a position (or `null`) and a limit, and
 *  answers the reruns of projects the call sees in full. It says nothing of any other. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const reruns: Op<
  {
    readonly project: string | null;
    readonly of: ImportedAsked | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ImportPage<Rerun>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = rerunsImpl;
