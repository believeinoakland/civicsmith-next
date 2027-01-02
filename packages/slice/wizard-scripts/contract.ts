// The contract of `slice/wizard-scripts`: the wizard scripts a team keeps. A script is a name and a list of steps, each
// on a real screen of Civicsmith's, by which a wizard walks a member through a journey. A member records one, revises
// its words, copies one, puts a version in use and retires it. Civicsmith's own scripts ship with the interface and are
// never held here: they work where this package answers nothing, and are named here by their ids alone. Nothing here
// starts a wizard, walks one or presses anything, and where a member stopped in one is kept nowhere.
//
// Rule: how a script stands. A version is written once and never changed; a revision is a new version. No act deletes
// one. Every member reads every script, whoever recorded it, and any member who contributes may do any act on it:
// nobody approves another member's script. A script's state is worked out from the acts on it:
//
//  | State      | What it means                             | What moves it on                                         |
//  | ---------- | ----------------------------------------- | -------------------------------------------------------- |
//  | `awaiting` | another team's, not approved by this team | approved: `draft`; retired: `retired`                    |
//  | `draft`    | the team's, with no version in use        | a version used: `in_use`; retired: `retired`             |
//  | `in_use`   | one version is offered to members         | another used: `in_use`; the text of the one in use       |
//  |            |                                           | removed for good: `draft`; retired: `retired`            |
//  | `retired`  | offered to nobody, and still read         | a version used: `in_use`; approved, where it never was:  |
//  |            |                                           | `draft`                                                  |
//
// A new version changes no state, a retired script's included. A script that another team shared is revised, recorded
// anew, copied and used only once it is approved.
//
// Rule: what refuses a script. A script is judged when a version is written, when it is put in use and when it is read,
// by what exists at that moment: the screens of the interface (`ScreensReader`), the ops a member's own session is
// admitted to (`ActsReader`) and which of them take a draft (`DraftedReader`). Its faults are the codes of `ScriptFaultCode`, each with the step it is in. No version is
// ever written with one, but for a step's missing words (`step_unexplained`), which a recording has yet to be given and
// which refuse only putting it in use. An act refused for a fault names, as the fact `step`, the first step at fault,
// counted from 1; it never repeats what the step held.
//
// Rule: a broken script. One whose version in use has a fault now, since a later release took a screen or an act away
// or made an act weigh more or take no draft. It is offered to nobody while it has one, stays in use, and is offered again by itself
// once it has none; the member who put it in use is told (`SCRIPT_ITEMS`). A side trip to a wizard that is no longer
// offered is no such fault: the guide passes over it (`tripsGone`).

import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  DemandKindReader,
  DemandKindUnlisted,
  NotASession,
  NothingToExpunge,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpDescription,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
  TargetKind,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  DraftMarkMalformed,
  FreeWords,
  OpenProposal,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  RouteAbsent,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import {
  acceptScriptProposal as acceptScriptProposalImpl,
  approveScript as approveScriptImpl,
  askForScript as askForScriptImpl,
  copyScript as copyScriptImpl,
  expungeScriptWords as expungeScriptWordsImpl,
  finishWizard as finishWizardImpl,
  listScripts as listScriptsImpl,
  openScriptProposals as openScriptProposalsImpl,
  proposeScript as proposeScriptImpl,
  readScript as readScriptImpl,
  recordScript as recordScriptImpl,
  retireScript as retireScriptImpl,
  reviseScript as reviseScriptImpl,
  SCRIPT_ID as SCRIPT_IDImpl,
  SCRIPT_TARGET as SCRIPT_TARGETImpl,
  SCRIPT_WORK as SCRIPT_WORKImpl,
  scriptHistory as scriptHistoryImpl,
  scriptsInUse as scriptsInUseImpl,
  scriptVersions as scriptVersionsImpl,
  setAsideScriptProposal as setAsideScriptProposalImpl,
  shareScript as shareScriptImpl,
  takeInScript as takeInScriptImpl,
  timesFinished as timesFinishedImpl,
  useScript as useScriptImpl,
  WIZARD_SCRIPTS_PACKAGE as WIZARD_SCRIPTS_PACKAGEImpl,
} from "./src/declare.ts";
import { SCRIPT_FREE_WORDS as SCRIPT_FREE_WORDSImpl } from "./src/free-words.ts";
import { SCRIPT_ITEMS as SCRIPT_ITEMSImpl } from "./src/items.ts";
import {
  WIZARD_SCRIPTS_READINGS as WIZARD_SCRIPTS_READINGSImpl,
  wizardScriptsRebuild as wizardScriptsRebuildImpl,
} from "./src/readings.ts";
import { scriptWordsExpungedUnderHold as scriptWordsExpungedUnderHoldImpl } from "./src/removing.ts";
import { startWizardScripts as startWizardScriptsImpl } from "./src/start.ts";
import { SCRIPT_LIMITS as SCRIPT_LIMITSImpl } from "./src/values.ts";

// ---- ids ----

/** The id kind of a team's script: prefix `WIZ`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SCRIPT_ID: IdKind<"WIZ"> = SCRIPT_IDImpl;
/** The id of a script the team keeps. */
export type ScriptId = Id<"WIZ">;
/** The id of one of Civicsmith's own scripts, which ship with the interface: never the form of a team's. */
export type LibraryWizardId = Branded<string, "LibraryWizardId">;
/** What names any wizard: a script of the team's, whichever version of it is in use, or one of Civicsmith's. */
export type WizardRef = ScriptId | LibraryWizardId;

// ---- what a script says ----

/** One step: the screen it is on, by its id; the act it leads to, by its op's name, or `null` where the member only
 *  looks; what the step is and why it is needed, each `null` until said; the words offered to the member there as a
 *  labeled draft, for the field of the act that describes something and never for a reason, or `null`; and the wizard it
 *  may start as a side trip, to come back to this step, or `null`. */
// canon:41emm8 — The wizard opens the surface that owns each step, never a copy, and says what, why and how it serves
// canon:2t76ny — A wizard step may start another wizard and return to the step it left
export type Step = {
  readonly screen: string;
  readonly act: string | null;
  readonly what: string | null;
  readonly why: string | null;
  readonly draft: string | null;
  readonly trip: string | null;
};
/** What a script says: its name, and its steps in order. */
export type ScriptBody = { readonly name: string; readonly steps: readonly Step[] };
/** One step as a walk is recorded: the screen the member was on, and the act they pressed there, or `null` for none.
 *  A recording never holds what was typed, chosen or shown. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export type RecordedStep = { readonly screen: string; readonly act: string | null };
/** The most a script holds: its steps; the characters of its name, of a step's `what` and of its `why`, of a draft,
 *  and of the whole as canonical JSON; the characters of a reason and of what is asked for; and those of another team's
 *  file. */
export const SCRIPT_LIMITS: {
  readonly steps: number;
  readonly name: number;
  readonly what: number;
  readonly why: number;
  readonly draft: number;
  readonly body: number;
  readonly reason: number;
  readonly wish: number;
  readonly file: number;
} = SCRIPT_LIMITSImpl;

// ---- why a script is refused ----

/** The script has no step, or it passes a limit of `SCRIPT_LIMITS`; or its name is blank; or its name, a step's
 *  `what` or its `why` breaks its line; or a text holds a character no text can keep. The fact `step` is there where one
 *  step is at fault. */
export type ScriptMalformed = "script_malformed";
/** A step of a recording carries something beside its screen and its act. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export type RecordingCarriesMore = "recording_carries_more";
/** No screen has the id. */
export type ScreenUnknown = "screen_unknown";
/** No op that a member's own session is admitted to has the name. */
export type ActUnknown = "act_unknown";
/** The step doesn't say what it is, or why it is needed. */
export type StepUnexplained = "step_unexplained";
/** The step would put words in the member's mouth where the member alone must judge: it offers a draft beside an act
 *  that takes none (`DraftedReader`), or that can't simply be taken back (one of a rung above `reversible`, or whose
 *  effect is outside the team), or beside no act, where nothing says what the words would be for. What a script says is otherwise its author's, and is
 *  shown as theirs: no code can read whether a sentence tells a member what to conclude. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
export type StepConcludes = "step_concludes";
/** The side trip names no wizard that is offered: neither a script of the team's in use nor one of Civicsmith's. */
export type TripUnknown = "trip_unknown";
/** The side trip would never come back: it leads to this script itself, or to one whose own side trips lead here. */
export type TripNeverReturns = "trip_never_returns";
/** What can be wrong with a script (rule: what refuses a script). */
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
export type ScriptFaultCode =
  ScreenUnknown | ActUnknown | StepUnexplained | StepConcludes | TripUnknown | TripNeverReturns;
/** One fault: what it is, and the step it is in, counted from 1. */
export type ScriptFault = { readonly code: ScriptFaultCode; readonly step: number };

// ---- a script and its versions ----

/** Where a version came from. `recorded`: a walk a member recorded. `revised`: an earlier version of the same
 *  script. `copied`: a version of another of the team's, with the newer one now in use there, or `null` where there is
 *  none. `copied_from_civicsmith`: one of Civicsmith's, with the digest its text had, `null` once the version's own text
 *  is removed for good: where the shipped script's digest is now another, the original has changed. `taken_in`: another
 *  team's file, with the team it names (`null` when it names none), which nothing proves. `proposed`: a proposal a
 *  member took up. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type ScriptBeginning =
  | { readonly how: "recorded" }
  | { readonly how: "revised"; readonly version: number }
  | { readonly how: "copied"; readonly script: ScriptId; readonly version: number; readonly newer: number | null }
  | { readonly how: "copied_from_civicsmith"; readonly wizard: LibraryWizardId; readonly digest: Sha256Hex | null }
  | { readonly how: "taken_in"; readonly team: TeamSlug | null }
  | { readonly how: "proposed" };
/** How a version's words began, where the member who wrote it didn't write them first: as a held proposal, with whether
 *  a machine proposed it and how it was taken up; or as a machine's draft placed in a field, with whether it was edited.
 *  A revision or a copy of a version whose words began so says the same of its own, as edited (`edited`) once its text
 *  is another; where a revision began as a draft itself, it says that draft. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
export type WordsBeginning =
  | { readonly proposal: WorkProposalId; readonly machine: boolean; readonly uptake: Uptake<JsonValue>["uptake"] }
  | { readonly draft: DraftMark };
/** Where a script stands (rule: how a script stands). */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:qb6wyp — A shared script is approved by the importing team before use
export type ScriptState = "awaiting" | "draft" | "in_use" | "retired";
/** A version without its text: the script; its number, from 1; where it came from; how its words began, `null` where
 *  they began as neither a proposal nor a draft that this team knows of (another team's file says nothing of it); who wrote it or brought it in, and when; and whether it is in use, was in use once, or
 *  never was. */
export type VersionHead = {
  readonly script: ScriptId;
  readonly version: number;
  readonly beginning: ScriptBeginning;
  readonly began: WordsBeginning | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly used: "now" | "once" | "never";
};
/** One version whole: its head; what it says and the digest of that, the SHA-256 of its canonical JSON as a
 *  `ScriptBody`, both `null` once its text is removed for good; its faults now, in the order of its steps (rule: what
 *  refuses a script), none where its text is gone; the script's state; and the newest version there is. */
export type ScriptVersion = VersionHead & {
  readonly body: ScriptBody | null;
  readonly digest: Sha256Hex | null;
  readonly faults: readonly ScriptFault[];
  readonly state: ScriptState;
  readonly newest: number;
};
/** A script as it is listed: its state; its name, by the version in use or, where none is, by the newest, `null`
 *  once that text is removed for good; the version in use, or `null`; the newest version, by whom and when; whether it
 *  is broken (rule: a broken script), `false` where none is in use; and how many times it was finished. */
export type ScriptListed = {
  readonly script: ScriptId;
  readonly state: ScriptState;
  readonly name: string | null;
  readonly inUse: number | null;
  readonly newest: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly broken: boolean;
  readonly finished: number;
};
/** A script as it is offered: the version in use and what it says; the steps, counted from 1, whose side trip leads
 *  to a wizard that is no longer offered, which a guide passes over; and how many times it was finished. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export type ScriptInUse = {
  readonly script: ScriptId;
  readonly version: number;
  readonly body: ScriptBody;
  readonly tripsGone: readonly number[];
  readonly finished: number;
};
/** One act on a script: its number among the script's, from 1; what was done, on which version, or `null` where it
 *  was on none, by whom and when; and the reason of a retirement or a sharing, `null` for any other act and once it is
 *  removed for good. `text_expunged` is the removal of a version's text. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ScriptAct = {
  readonly n: number;
  readonly did:
    | "recorded"
    | "revised"
    | "copied"
    | "taken_in"
    | "proposal_taken_up"
    | "approved"
    | "used"
    | "retired"
    | "shared"
    | "text_expunged";
  readonly version: number | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
};
/** A page of a read: its items, and what to give as `after` for the next page, or `null` where there is no more. A
 *  page of long scripts may hold fewer than were asked for and still not be the last. */
export type Page<T, P> = { readonly items: readonly T[]; readonly next: P | null };

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
export const WIZARD_SCRIPTS_PACKAGE: PackageDeclaration<MeaningScope> = WIZARD_SCRIPTS_PACKAGEImpl;
/** The handle, held by the composition root. */
export type WizardScripts = Branded<object, "WizardScripts">;
/** The ids of every screen of the interface, as this release has them. They can't be imported here, since the
 *  screens run in a browser: the composition root gives them. */
export type ScreensReader = () => readonly string[];
/** Every op the call's context is admitted to, as `kernel/ops`' `offered` answers it. It is asked only for a
 *  member's own session, never for the assistant's class, to which no act is offered. */
export type ActsReader = (ctx: CallContext) => readonly OpDescription[];
/** The names of the acts that take a labeled draft: each has a field in which a member describes something, as a note, a
 *  request or a question, and none that asks for the member's reason or judgment. An act that isn't among them takes no
 *  draft, whatever it weighs. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
export type DraftedReader = () => readonly string[];
/** One of Civicsmith's own scripts as this release ships it: its id, and the SHA-256 of its text's canonical JSON as a
 *  `ScriptBody`. */
export type LibraryWizard = { readonly wizard: string; readonly digest: Sha256Hex };
/** Civicsmith's own scripts that this release offers, none while it ships none. */
export type LibraryReader = () => readonly LibraryWizard[];
/** The team's recorded slug, or `null` while none is recorded. */
export type TeamReader = () => TeamSlug | null;
/** What it is given at startup: its store handle; its holds on ops, on work, bound with `SCRIPT_WORK`, and on items,
 *  bound with `SCRIPT_ITEMS`; the readers above; authority's readers of who may contribute, who is active and which
 *  lawful demands there are; and the clock. */
export type WizardScriptsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly screens: ScreensReader;
  readonly acts: ActsReader;
  readonly drafted: DraftedReader;
  readonly library: LibraryReader;
  readonly team: TeamReader;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKind: DemandKindReader;
  readonly clock: Clock;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Takes what it is given; registers its producer of items, and with `kernel/work` what removes an AI's words from its
 *  proposals once something that its run had read is expunged; provides every op below; and returns the handle, or
 *  refuses. Called once, at startup. */
export const startWizardScripts: (
  start: WizardScriptsStart,
) => Outcome<
  WizardScripts,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startWizardScriptsImpl;
/** What the exported rows name: no file, text or history of another package's. */
export const WIZARD_SCRIPTS_READINGS: OwnerReadings = WIZARD_SCRIPTS_READINGSImpl;
/** Takes the handle, and returns what is done over its own tables once a team's copy is put back: where each script
 *  stands is worked out again from its versions and the acts on it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const wizardScriptsRebuild: (scripts: WizardScripts) => OwnerRebuild = wizardScriptsRebuildImpl;
/** The kind of object `reviseScript`, `useScript`, `retireScript`, `approveScript` and `shareScript` act on: a
 *  script of the team's. Each publishes, for a script and a caller, the refusals that turn on the two alone. Every
 *  authored op here but `finishWizard` and `expungeScriptWords` has a dry run, which finds those first and then those
 *  that turn on what the member enters. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export const SCRIPT_TARGET: TargetKind = SCRIPT_TARGETImpl;

// ---- refusals the acts share ----

/** No script of the team's has the id. */
export type ScriptUnknown = "script_unknown";
/** The script has no version of that number. */
export type VersionUnknown = "version_unknown";
/** The version's text was removed for good. */
export type ScriptWordsGone = "script_words_gone";
/** Another team shared the script, and this team hasn't approved it. */
// canon:qb6wyp — A shared script is approved by the importing team before use
export type ScriptNotApproved = "script_not_approved";
/** The script is retired. */
export type ScriptRetired = "script_retired";
/** No wizard of that id is there to copy or to finish: none of Civicsmith's own has it, nor, for one finished, a script of
 *  the team's in use. */
export type WizardUnknown = "wizard_unknown";
/** A reason, or what is asked for, is blank, is past its limit or holds a character no text can keep. */
export type TextMalformed = "text_malformed";
/** The script to read after is not one the read could have answered. */
export type PositionMalformed = "position_malformed";
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;
type Written = { readonly script: ScriptId; readonly version: number };

// ---- keeping a script ----

/** Takes a name, the steps of a walk as they were recorded and a script, or `null`, and keeps the recording as a
 *  draft: the first version of a new script, or a new version of the one named, which may so be given steps it never
 *  had. A recording that carries anything but screens and acts is refused, and nothing of it is kept. Its steps have no
 *  words yet: a revision gives them. Admitted to a member's session. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
export const recordScript: Op<
  { readonly script: string | null; readonly name: string; readonly steps: readonly RecordedStep[] },
  Written,
  ActRefused | ScriptUnknown | ScriptNotApproved | ScriptMalformed | RecordingCarriesMore | ScreenUnknown | ActUnknown,
  "authored"
> = recordScriptImpl;
/** A step of the revision is on a screen and at an act that the version revised doesn't have, or has fewer times. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export type StepNotRecorded = "step_not_recorded";
/** Takes a script, the version the member read, what it is to say and the mark of a machine's draft its words began
 *  as (or `null`), and writes a new version from that one, which stays as it was. A revision says a step's words, its
 *  draft and its side trip, and may leave steps out and change their order; it never adds a screen or an act that nobody
 *  recorded. A blank `what`, `why` or `draft` reads as not said. Admitted to a member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const reviseScript: Op<
  {
    readonly script: string;
    readonly version: number;
    readonly body: ScriptBody;
    readonly mark: DraftMark | null;
  },
  Written,
  | ActRefused
  | DraftMarkMalformed
  | ScriptUnknown
  | ScriptNotApproved
  | VersionUnknown
  | ScriptWordsGone
  | ScriptMalformed
  | StepNotRecorded
  | Exclude<ScriptFaultCode, StepUnexplained>,
  "authored"
> = reviseScriptImpl;
/** What is copied: a version of a script of the team's, whatever its state but `awaiting`; or one of Civicsmith's,
 *  with its text as the interface shipped it, since none is held here. */
export type CopiedFrom =
  { readonly script: string; readonly version: number } | { readonly wizard: string; readonly body: ScriptBody };
/** What is given as the text of one of Civicsmith's scripts isn't the text this release ships under that id. */
export type WizardTextDiffers = "wizard_text_differs";
/** Takes what is copied and a name, or `null` for the original's, and keeps the copy as the first version of a new
 *  script, a draft, that says where it came from, so that a change of the original shows (`ScriptBeginning`). The
 *  original stays as it is. Admitted to a member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
export const copyScript: Op<
  { readonly from: CopiedFrom; readonly name: string | null },
  Written,
  | ActRefused
  | ScriptUnknown
  | WizardUnknown
  | WizardTextDiffers
  | ScriptNotApproved
  | VersionUnknown
  | ScriptWordsGone
  | ScriptMalformed
  | Exclude<ScriptFaultCode, StepUnexplained>,
  "authored"
> = copyScriptImpl;
/** The version is in use already, and the script isn't retired. */
export type VersionInUse = "version_in_use";
/** Takes a script and one of its versions, and puts the version in use: from then on the wizard is offered to every
 *  member, in place of the version that was. It takes no other member's leave. An earlier version is put in use again
 *  the same way, and so is a retired script. Admitted to a member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
// canon:qb6wyp — A shared script is approved by the importing team before use
export const useScript: Op<
  { readonly script: string; readonly version: number },
  Written,
  ActRefused | ScriptUnknown | ScriptNotApproved | VersionUnknown | ScriptWordsGone | VersionInUse | ScriptFaultCode,
  "authored"
> = useScriptImpl;
/** Takes a script and the member's reason, and retires it: it is offered to nobody, and each version is still read.
 *  To put a version in use takes that back. Where none can be used as it stands, because its words are missing or a step
 *  names what is no longer there, a new version is written first, as of any script. Admitted to a member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
export const retireScript: Op<
  { readonly script: string; readonly reason: string },
  { readonly script: ScriptId },
  ActRefused | ScriptUnknown | ScriptRetired | TextMalformed,
  "authored"
> = retireScriptImpl;

// ---- reading ----

/** Which scripts to list: those `in_use`; the `drafts`, which are the team's scripts that aren't retired and have a
 *  version newer than the one in use, or none in use; those that are `awaiting` or `retired`; or, for `null`, all. */
export type ScriptsShown = "in_use" | "drafts" | "awaiting" | "retired";
/** Takes which scripts to list, the script to read after (`null` for the start) and a limit, read as 50 where it is
 *  larger, and answers a page of them, the one begun last first. Civicsmith's own aren't among them. Admitted to a
 *  member's session. */
// canon:1zf3sf — Wizards
// canon:6axazg — Two libraries of wizards, and three that are required
export const listScripts: Op<
  { readonly show: ScriptsShown | null; readonly after: string | null; readonly limit: number },
  Page<ScriptListed, ScriptId>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = listScriptsImpl;
/** Takes a screen, or `null` for every one, the script to read after (`null` for the start) and a limit, read as 50
 *  where it is larger, and answers a page of the scripts a member is offered whose first step is on that screen, the one
 *  begun last first. A broken one is left out (rule: a broken script). Admitted to a member's session, with no AI and no
 *  key. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
// canon:3n3ar6 — A wizard runs from a wizard script for every team, with no AI and no key
// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
export const scriptsInUse: Op<
  { readonly screen: string | null; readonly after: string | null; readonly limit: number },
  Page<ScriptInUse, ScriptId>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = scriptsInUseImpl;
/** Takes a script and a version, or `null` for the one in use or, where none is, the newest, and answers that
 *  version whole, whatever the script's state. Admitted to a member's session. */
export const readScript: Op<
  { readonly script: string; readonly version: number | null },
  ScriptVersion,
  ArgumentsMalformed | ScriptUnknown | VersionUnknown,
  "look"
> = readScriptImpl;
/** Takes a script, the version to read after (`null` for the start) and a limit, read as 100 where it is larger, and
 *  answers a page of its versions, newest first. Admitted to a member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
export const scriptVersions: Op<
  { readonly script: string; readonly after: number | null; readonly limit: number },
  Page<VersionHead, number>,
  ArgumentsMalformed | ScriptUnknown,
  "look"
> = scriptVersionsImpl;
/** Takes a script, the act to read after (`null` for the start) and a limit, read as 100 where it is larger, and
 *  answers a page of what was done to it, first to last. None is ever removed, though a reason may be. Admitted to a
 *  member's session. */
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const scriptHistory: Op<
  { readonly script: string; readonly after: number | null; readonly limit: number },
  Page<ScriptAct, number>,
  ArgumentsMalformed | ScriptUnknown,
  "look"
> = scriptHistoryImpl;

// ---- between teams ----

/** A script as a file to give away: its text, canonical JSON, and the digest of that text. It holds what the version
 *  says, the team's slug where one is recorded, and a digest of the two, by which a change made to it later is found
 *  when it is taken in, though not who made the file; it names no member, and carries no reason, id or history. A side trip
 *  to another script of the team's is left out, since it would lead nowhere elsewhere. */
export type ScriptFile = { readonly file: string; readonly digest: Sha256Hex };
/** Takes a script, one of its versions and the member's reason, which stays with the team, records the sharing, and
 *  answers the file. It sends nothing: the member gives the file on, so its publication says that the effect is outside
 *  the team. Only a version that could be put in use is shared. Admitted to a member's session. */
// canon:qb6wyp — A shared script is approved by the importing team before use
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const shareScript: Op<
  { readonly script: string; readonly version: number; readonly reason: string },
  ScriptFile,
  | ActRefused
  | ScriptUnknown
  | ScriptNotApproved
  | ScriptRetired
  | VersionUnknown
  | ScriptWordsGone
  | TextMalformed
  | ScriptFaultCode,
  "authored"
> = shareScriptImpl;
/** The text is not JSON that holds what a file of `shareScript`'s holds, or is past its limit. How that JSON is spaced
 *  or ordered doesn't matter. */
export type ScriptFileUnreadable = "script_file_unreadable";
/** What the file says isn't what it was given away with, by the digest it carries. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type ScriptFileAltered = "script_file_altered";
/** Takes another team's file, and keeps the script as this team's first version of it, `awaiting`: read by every
 *  member, and offered to nobody until a member approves it and puts it in use. A file whose text is held already, from
 *  another team and awaiting, answers the script held and writes nothing (`already`). Admitted to a member's session. */
// canon:qb6wyp — A shared script is approved by the importing team before use
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
export const takeInScript: Op<
  { readonly file: string },
  Written & { readonly already: boolean },
  ActRefused | ScriptFileUnreadable | ScriptFileAltered | ScriptMalformed | ScriptFaultCode,
  "authored"
> = takeInScriptImpl;
/** The script is the team's own, or is approved already. */
export type ScriptApproved = "script_approved";
/** Takes a script another team shared, and approves it as this team's own act: from then on it is a draft like any
 *  other. Admitted to a member's session, never to a machine. */
// canon:qb6wyp — A shared script is approved by the importing team before use
// canon:ktrr5h — The assistant proposes; a member confirms, and no machine approves a wizard script
export const approveScript: Op<
  { readonly script: string },
  { readonly script: ScriptId },
  ActRefused | ScriptUnknown | ScriptApproved | ScriptWordsGone,
  "authored"
> = approveScriptImpl;

// ---- how often one is finished ----

/** Takes a wizard that the member has walked to its end, and adds one to how many times it was finished: a script of
 *  the team's in use, or one of Civicsmith's. Only the count is kept with the wizard: nothing says who finished it, or
 *  when. That this package wrote something at that instant stands in the store, as of every write, and neither which
 *  wizard nor whose act it was. Nothing is kept of one that was left. Any member may walk a wizard, so it asks for no capability. Admitted to a member's session. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
// canon:mrj45g — Wizards are on the main roads and never gates; leaving one at any step is a non-event
export const finishWizard: Op<
  { readonly wizard: string },
  { readonly wizard: WizardRef },
  ArgumentsMalformed | NotASession | WizardUnknown,
  "authored"
> = finishWizardImpl;
/** Takes 1 to 200 wizards, Civicsmith's own among them, and answers how many times each was finished, over every
 *  version, in the order asked: 0 for one that never was, and `null` for a name that no wizard has. Admitted to a
 *  member's session. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export const timesFinished: Op<
  { readonly wizards: readonly string[] },
  { readonly finished: readonly (number | null)[] },
  ArgumentsMalformed,
  "look"
> = timesFinishedImpl;

// ---- what the assistant proposes ----

/** What is asked for: the journey the script is to walk a member through, in the member's words; and the version of
 *  a script of the team's that it is to start from, with what that says, or `null`. */
export type ScriptAsked = {
  readonly wish: string;
  readonly from: { readonly script: ScriptId; readonly version: number; readonly body: ScriptBody } | null;
};
/** What is proposed: the script of the team's it would be a new version of, or `null` for a new script; and what it
 *  would say. */
export type ScriptProposal = { readonly script: string | null; readonly body: ScriptBody };
/** The one kind of work of this package: a wizard script (`wizard_script`), received by `proposeScript`. Taking a
 *  proposal up vouches for nothing. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export const SCRIPT_WORK: readonly [WorkKind<ScriptAsked, ScriptProposal>] = SCRIPT_WORKImpl;
/** Where an AI's own words stand in a script it proposes (rule of `kernel/work`: on what a machine's words rest): a script
 *  is its words, so whoever may not see all that the AI's run had read is told of no such proposal, neither while its
 *  text stands nor once it went. One that a member took up as proposed, or left as it was throughout in an edit, is
 *  theirs. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const SCRIPT_FREE_WORDS: FreeWords = SCRIPT_FREE_WORDSImpl;
/** Takes what the member wishes for and a version to start from, or `null`, and asks for a script through
 *  `kernel/work`: what comes back is a proposal. Another team's script is no start until it is approved. Whoever takes
 *  the request keeps what it says, the text it starts from included, and a refusal of theirs is passed on. Admitted to a member's session. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export const askForScript: Op<
  { readonly wish: string; readonly from: { readonly script: string; readonly version: number } | null },
  { readonly request: WorkRequestId },
  | ActRefused
  | TextMalformed
  | ScriptUnknown
  | ScriptNotApproved
  | VersionUnknown
  | ScriptWordsGone
  | RouteAbsent
  | ForeignCode,
  "authored"
> = askForScriptImpl;
/** Receives a proposed script, and holds it apart under an id of its own, labeled, until a member's act decides. It
 *  is no script: nothing offers it as a wizard. It is refused for any fault but that an act isn't there or weighs too much
 *  for a draft, which are judged only once a member takes it up, since no act is offered to the assistant's class. One sent in a run over a project keeps that project, and is seen, taken up, set
 *  aside or removed only by whoever sees it; an AI's, only by whoever is told of it (`SCRIPT_FREE_WORDS`). Admitted to a member's session and to the assistant's class. */
// canon:3c03sk — Proposal
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export const proposeScript: Op<
  Proposed<ScriptProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | ScriptUnknown | ScriptMalformed | Exclude<ScriptFaultCode, ActUnknown>,
  "propose"
> = proposeScriptImpl;
/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, that the caller may see, oldest first; by
 *  `about`, those alone that came from runs over projects or questions named. An AI's words, and why another member set
 *  its proposal aside, are told as `SCRIPT_FREE_WORDS` says. Admitted to a member's session and to
 *  the assistant's class. */
// canon:3c03sk — Proposal
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openScriptProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<ScriptProposal>, WorkProposalId>,
  ArgumentsMalformed,
  "look"
> = openScriptProposalsImpl;
/** No proposal of that id is held; or it is already taken up, or set aside where the act is to set it aside, or its
 *  text was removed for good; or it came from a run over a project the caller does not see, or is an AI's of which the
 *  caller is not told (`SCRIPT_FREE_WORDS`). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProposalUnknown = "proposal_unknown";
/** Takes the acceptance of a proposal, set aside or not, and keeps it as a draft: the first version of a new script, or
 *  a new version of the one it names. It is then put in use by a member, as any other. What a member writes in its
 *  place keeps to the proposal's own screens and acts, as a revision does to its version's. Admitted to a member's
 *  session. */
// canon:ktrr5h — The assistant proposes; a member confirms, and no machine approves a wizard script
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
export const acceptScriptProposal: Op<
  Acceptance<ScriptProposal>,
  Written,
  | ActRefused
  | ProposalUnknown
  | ScriptUnknown
  | ScriptNotApproved
  | ScriptMalformed
  | StepNotRecorded
  | Exclude<ScriptFaultCode, StepUnexplained>,
  "authored"
> = acceptScriptProposalImpl;
/** Takes a proposal and a reason, or `null` for none, and sets the proposal aside: it is kept, is open no more, and
 *  stands apart with who set it aside, when and why, until a member takes it up. Admitted to a member's session. */
// canon:3c03sk — Proposal
export const setAsideScriptProposal: Op<
  SettingAside,
  ProposalSetAside,
  ActRefused | ProposalUnknown | TextMalformed,
  "authored"
> = setAsideScriptProposalImpl;

// ---- removing words for good ----

/** What an expunging reaches: what one version of a script says, or every version, for `null`; the reason one act on
 *  a script was done for, by its number; or what a proposal would have a script say, with the reason it was set aside.
 *  */
export type ScriptWordsItem =
  | { readonly script: string; readonly version: number | null }
  | { readonly script: string; readonly act: number }
  | { readonly proposal: string };
/** The script has no act of that number. */
export type ActAbsent = "act_absent";
/** A text that is still held: a version of a script, or a proposal. */
export type TextHeld = Written | { readonly proposal: WorkProposalId };
/** Takes what holds the words and the ground, and removes the words for good, leaving a tombstone and no digest of
 *  them. The rows that say who did what, and when, stay. A script whose version in use is so removed is a draft from
 *  then on. A proposal, decided or not, is open no more once it is so removed. Each text is kept apart, so the answer
 *  names every other one still held that may say the same: of this script, and of whatever is tied to it, at any
 *  distance, as a copy, as what it was copied from, or as a proposal for it, made on a request that started from it, or
 *  that became it. It names none for a
 *  reason, and leaves out a proposal the caller may not see or is not told of. A file already given away is beyond reach, and so is what
 *  a request for a script said. What a litigation hold does to the confidential ground `slice/litigation-holds` says
 *  ("what is covered, and what is locked"); it is asked of anything in the team or, for a proposal kept to a project
 *  whose words are a member's, of that project. A lawful demand is taken only of a kind an active profile lists. Any
 *  member who contributes may do it. It
 *  asks for the password, and can never be undone. Admitted to a member's session. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeScriptWords: Op<
  { readonly item: ScriptWordsItem; readonly ground: ExpungeGround },
  { readonly expunged: true; readonly stillHeld: readonly TextHeld[] },
  | ActRefused
  | ScriptUnknown
  | VersionUnknown
  | ActAbsent
  | ProposalUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeScriptWordsImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 200 count, and returns
 *  the acts that removed words here for good while a litigation hold stood, or could not be asked, in order, each once
 *  however many texts it took, those among them that took an AI's words after something its run had read was expunged: the ground, by whom and when, and never of which script. `next` is the position to read
 *  after, the one given where nothing followed. For the package that keeps the holds. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const scriptWordsExpungedUnderHold: (
  scripts: WizardScripts,
  after: number | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: number;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: number | null;
} = scriptWordsExpungedUnderHoldImpl;

// ---- what members are told ----

/** What an item of the one kind here says. `wizard_broken`: a script in use is broken (rule: a broken script); its
 *  values are `name`, the script's, and `step`, the first step at fault. `broken_since_unknown`: why no instant is
 *  given, since a break is found when it is read. */
export type ScriptItemCode = "wizard_broken" | "broken_since_unknown";
/** The kind of item it puts before members, for the composition root to bind to the catalog: a to-do, resolved by
 *  revising the script, putting another version in use or retiring it, and addressed to the member who put the version
 *  in use or, once that member isn't active, to nobody yet, so that any member may take it. It is answered to a member's
 *  own session alone, since nobody else is offered the acts a script is judged by. */
// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
export const SCRIPT_ITEMS: readonly [ItemKind<ScriptItemCode>] = SCRIPT_ITEMSImpl;
