// The contract of `slice/bias`: declared bias. It holds bias sets, each a bundle of statements that raise scrutiny,
// constrain inference or assert an evidenced pattern and never issue a verdict; the adoptions by which an administrator
// puts a set in force for the team and an owner for one project, each pinned to the exact revision read; the lens those
// adoptions form, with its fingerprint and everything it must disclose; the bias debt that work owes once its lens has
// changed, with every settlement; and the measures that say whether a statement's evidence still holds. It imports none
// of the packages whose work a lens shapes: they fill its slots. Its records live in the meaning scope, team-wide, save
// a set made for a project, which only those who see the project see. Nothing here is collected, released, refused or
// published differently because a lens exists: only a set's own structure is refused.

import type { CapabilityMissing, ContributeReader, PositionCode, PositionReader } from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, ObjectTypeName, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RefusedWhy,
} from "@civicsmith/kernel-ops";
import type { BundleType, BundleView, ProjectReader, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  OpenProposal,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  CitedPassage,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  RelationId,
  Unchecked,
} from "@civicsmith/substrate-entities";
import {
  debtOf as debtOfImpl,
  debtsRaised as debtsRaisedImpl,
  judgeRemake as judgeRemakeImpl,
  remakeFinished as remakeFinishedImpl,
  workFinished as workFinishedImpl,
} from "./src/debts.ts";
import {
  ADOPTION_REASON_MAX as ADOPTION_REASON_MAXImpl,
  acceptStatements as acceptStatementsImpl,
  adoptBiasSet as adoptBiasSetImpl,
  askForPolicyReading as askForPolicyReadingImpl,
  BIAS_BUNDLE as BIAS_BUNDLEImpl,
  BIAS_PACKAGE as BIAS_PACKAGEImpl,
  BIAS_SET_ID as BIAS_SET_IDImpl,
  biasDebtSettlements as biasDebtSettlementsImpl,
  biasDebts as biasDebtsImpl,
  biasOpeningText as biasOpeningTextImpl,
  biasSetHistory as biasSetHistoryImpl,
  biasSets as biasSetsImpl,
  CITATIONS_MAX as CITATIONS_MAXImpl,
  checkBiasSet as checkBiasSetImpl,
  createBiasSet as createBiasSetImpl,
  JUSTIFICATION_MAX as JUSTIFICATION_MAXImpl,
  keepStatement as keepStatementImpl,
  MEASURE_CADENCE_HOURS as MEASURE_CADENCE_HOURSImpl,
  moveBiasSet as moveBiasSetImpl,
  openStatementProposals as openStatementProposalsImpl,
  POLICY_STATEMENTS_WORK as POLICY_STATEMENTS_WORKImpl,
  POLICY_TEXT_MAX as POLICY_TEXT_MAXImpl,
  proposeStatements as proposeStatementsImpl,
  RESOLUTION_REASON_MAX as RESOLUTION_REASON_MAXImpl,
  readBiasDebt as readBiasDebtImpl,
  readBiasSet as readBiasSetImpl,
  readLens as readLensImpl,
  readPolicy as readPolicyImpl,
  readStatementStanding as readStatementStandingImpl,
  resolveBiasDebt as resolveBiasDebtImpl,
  reviseBiasSet as reviseBiasSetImpl,
  SECTION_MAX as SECTION_MAXImpl,
  SOURCE_MAX as SOURCE_MAXImpl,
  STATEMENT_KINDS as STATEMENT_KINDSImpl,
  STATEMENT_TEXT_MAX as STATEMENT_TEXT_MAXImpl,
  STATEMENTS_MAX as STATEMENTS_MAXImpl,
  setAsideStatements as setAsideStatementsImpl,
  statementEvidence as statementEvidenceImpl,
  TITLE_MAX as TITLE_MAXImpl,
  withdrawBiasAdoption as withdrawBiasAdoptionImpl,
} from "./src/declare.ts";
import { evidenceFallen as evidenceFallenImpl } from "./src/evidence.ts";
import {
  registerMeasure as registerMeasureImpl,
  registerTeamDescription as registerTeamDescriptionImpl,
  registerWorkOrder as registerWorkOrderImpl,
  registerWorkProducts as registerWorkProductsImpl,
} from "./src/handle.ts";
import {
  bearingOn as bearingOnImpl,
  lensFor as lensForImpl,
  stampLens as stampLensImpl,
  statementInForce as statementInForceImpl,
} from "./src/lens.ts";
import { lensMovedAfter as lensMovedAfterImpl } from "./src/lens-feed.ts";
import { BIAS_READINGS as BIAS_READINGSImpl } from "./src/readings.ts";
import { biasRebuild as biasRebuildImpl } from "./src/rebuild.ts";
import { startBias as startBiasImpl } from "./src/start.ts";
import { biasSetText as biasSetTextImpl } from "./src/team-text.ts";

// ---- binding ----

/** What bias declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
export const BIAS_PACKAGE: PackageDeclaration<MeaningScope> = BIAS_PACKAGEImpl;

/** What bias' rows name, for an export: a revision, its place in its set's history; every other table whose rows travel,
 *  nothing a check follows. A tombstone of a revision accounts for the gap it leaves. The composition root registers it
 *  with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const BIAS_READINGS: OwnerReadings = BIAS_READINGSImpl;

/** A bias set's id kind: prefix `BIAS`, opaque, so that no gap tells anyone that a set they may not see was made; an
 *  earlier sequential id is still read. */
// canon:a7ncz0 — The id grammar
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const BIAS_SET_ID: IdKind<"BIAS"> = BIAS_SET_IDImpl;

/** A bias set's id. */
export type BiasSetId = Id<"BIAS">;

/** The bias set's bundle type, `bias`, named by `BIAS_SET_ID`, given by the composition root to `kernel/record`'s
 *  `bindRecordPackage`. Its machine is `SetState`'s; `adopted` and `retired` bind, so only a member enters them. The
 *  bundle of a set made for a project is created restricted to that project (`Creation.restrictedTo`) and is never
 *  released, so the record answers it to nobody who does not see the project; and no bundle, edge or change says for
 *  which project a set was adopted. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:8ja166 — A bias set moves only along its permitted states
// canon:97q32s — A member authors every transition that binds
export const BIAS_BUNDLE: BundleType = BIAS_BUNDLEImpl;

/** Bias' handle: given by the composition root to the packages that work under a lens, and used to fill bias' slots. */
export type Bias = Branded<object, "Bias">;

/** Takes bias' handle, and returns what bias does over its own tables once a team's copy is put back: it draws anew the
 *  key its positions are made under, which never leaves. A position given before is then no longer known, and is read as
 *  the start. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const biasRebuild: (bias: Bias) => OwnerRebuild = biasRebuildImpl;

/** What a search is told of a bias set, in the shape `slice/find` asks (its `TeamText`): of the revision that stands, its
 *  title, and as parts the title again, its opening, each statement's text and justification, what it does not enforce,
 *  and the name of the outside policy it was drawn from, each marked as a machine's where it began as a machine's draft,
 *  edited since or not; and the entities its statements are about. It has no fields, and no state that awaits a review.
 *
 *  Whoever may see the set may see all of that (`Statement`). What a search doesn't find is what the set has beside it:
 *  a passage it cites, a revision offered or gone by, a reason in its history, an address, and that any project adopted
 *  it, which is not the set's to tell. `read` gives `null` for a set whose words are no longer held. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:67za9c — A project the viewer may not see answers as a project with no lens
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type BiasSetText = {
  readonly type: ObjectTypeName;
  readonly fields: readonly [];
  readonly awaitsReview: readonly [];
  readonly read: (set: BundleView) => {
    readonly title: string;
    readonly parts: readonly {
      readonly part: "title" | "opening" | "statement" | "justification" | "not_enforced" | "source";
      readonly text: string;
      readonly machineWritten: boolean;
    }[];
    readonly about: readonly EntityId[];
    readonly values: Readonly<Record<never, never>>;
  } | null;
};
/** Takes the handle, and returns that. The composition root registers it with the search. */
export const biasSetText: (bias: Bias) => BiasSetText = biasSetTextImpl;

/** Answers whether a member is active now. Read at each use, never kept. */
export type ActiveReader = (member: Actor) => boolean;

/** What bias is given at startup: its store handle; its holds on ops, the record (with `BIAS_BUNDLE`), the scheduler
 *  and work (with `POLICY_STATEMENTS_WORK`); entities' handle, whose registry is the subject registry; the reader of a
 *  project's owners; the reader of the caller's position in a project; the reader of who is active; the reader of the
 *  contribute capability; the jurisdiction reader, for the words of the team's language; the clock; and the randomness
 *  the key of its opaque positions is drawn from. */
export type BiasStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly projects: ProjectReader;
  readonly position: PositionReader;
  readonly active: ActiveReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what bias is given; registers with `kernel/record` the checks of a set's structure (`SetFindingCode`), the
 *  edge kind by which a set cites the documents its statements rest on, and the reader of the project a set was made
 *  for as its focus; registers with `kernel/scheduler` the consumers `bias-debt` and `bias-measures`; provides every op
 *  below; and returns the handle, or refuses. Called once, at startup. Every op that looks admits a member's session
 *  and the assistant, save `checkBiasSet` and `biasOpeningText`, which serve a member's writing and admit a member's
 *  session alone; `proposeStatements` admits both; every authored op admits a member's session alone; and none admits
 *  a caller with no credential, who reads a lens only as a published case prints it.
 *
 *  `bias-debt` compares work with the lens now in force. It is due while an input of any lens (an adoption, or the
 *  state or standing revision of an adopted set) differs from those of its last complete pass, or while a source of
 *  work products holds a finished one it has not compared, and wants no wake otherwise. `bias-measures` computes each
 *  measure that the standing revision of a set at `adopted` carries, whoever has adopted the set or nobody, once in
 *  `MEASURE_CADENCE_HOURS`, and wants no wake while there is none. Each takes a bounded batch a firing, in the order `WorkOrder` gives, work waiting longer than a whole cadence first; each
 *  writes its consequences before the mark that a pass is complete, so that one stopped at any instant is taken up
 *  again from what is held and nothing is raised or settled twice. */
// canon:thxehm — A sweep over unchanged lenses changes nothing
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startBias: (
  start: BiasStart,
) => Outcome<
  Bias,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startBiasImpl;

/** A slot was filled after bias served its first call, or a one-filler slot was filled twice. */
export type SlotClosed = "slot_closed";

// ---- codes shared by the ops ----

/** An argument is missing or not of its type, or is text that holds half of a surrogate pair, which could not be read
 *  back as it was sent. */
export type ArgumentsMalformed = "arguments_malformed";
/** The caller is not a member acting in their own session: a machine writes, moves, adopts, keeps and resolves
 *  nothing. */
// canon:kyqjd5 — No machine credential adopts
// canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
export type NotAMember = "not_a_member";
/** The caller does not administer. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export type NotAnAdministrator = "not_an_administrator";
/** No bias set of that id is held, or it was made for a project the caller may not see. The two answer alike. */
export type SetUnknown = "set_unknown";
/** The set has no revision of that number. */
export type RevisionUnknown = "revision_unknown";
/** The revision named is not the one the act must start from: the set moved on since the member read it. */
export type RevisionStale = "revision_stale";
/** A reason is absent, or shows nothing: only white space, controls and invisible marks. */
export type ReasonMissing = "reason_missing";
/** A reason is longer than its limit: `ADOPTION_REASON_MAX` for an adoption, its withdrawal, a revision, a move or a
 *  keeping;  `RESOLUTION_REASON_MAX` for a debt's resolution. */
export type ReasonOver = "reason_over";

/** The longest reason for an adoption, in characters, and for the withdrawal of one, a revision, a move and a
 *  keeping. */
// canon:m97ce0 — An adoption's reason is at most 2,000 characters
export const ADOPTION_REASON_MAX: 2000 = ADOPTION_REASON_MAXImpl;
/** The longest reason for resolving a debt, in characters. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
export const RESOLUTION_REASON_MAX: 4000 = RESOLUTION_REASON_MAXImpl;

// ---- a statement ----

/** The three kinds of statement, a closed set: `scrutiny` asks more of a source before its claims bear load;
 *  `inference` licenses or blocks one pattern of inference; `pattern` asserts an evidenced pattern of behaviour, which is
 *  analysis and cites the record. */
// canon:nkvnzq — There are three kinds of statement, a closed set
// canon:cqqff3 — Scrutiny statement
// canon:2ysmt3 — Inference statement
// canon:fk9yya — Pattern statement
export type StatementKind = "scrutiny" | "inference" | "pattern";

/** The kinds, in the order above. */
export const STATEMENT_KINDS: readonly StatementKind[] = STATEMENT_KINDSImpl;

/** What an inference statement does to the inference it describes. A licence serves the investigation only and never
 *  carries a published finding. */
// canon:2ysmt3 — Inference statement
export type InferenceEffect = "licenses" | "blocks";

/** A statement's id: given by bias when the statement is first written, stable through its set's revisions, and never
 *  given again in that set. */
// canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
export type StatementId = Branded<string, "StatementId">;

/** A statement named from outside its set. */
export type StatementRef = { readonly set: BiasSetId; readonly statement: StatementId };

/** That a text of a set began as a machine's draft: a draft placed in a field a member saved (`kernel/work`'s mark), or
 *  a held proposal of machine work that a member took up, by its id; with whether its words now differ from the
 *  machine's. Once a text carries one, a revision keeps it, `edited` turning `true` when its words change, until the
 *  text is emptied or a newer draft takes its place; a statement dropped and brought back under its id has the one it
 *  had when it was last held. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type MachineDraft = DraftMark | { readonly proposal: WorkProposalId; readonly edited: boolean };

/** A statement as held in a revision of its set.
 *  - `effect` is stated on an inference statement and `null` on the others.
 *  - `subject` is an entry of the entity registry, of any kind.
 *  - `text` is `null` only on a nullification.
 *  - `overrides` names the team statement a project's statement nullifies (no text) or replaces (with text), or `null`.
 *  - `locked` is a mark on a statement of the team's own set, which binds every project while the team's adoption of it
 *    is in force.
 *  - `citations` are the passages it rests on; one the record could not tell, when it was first cited, to lie inside its
 *    document says so (`Unchecked`).
 *  - `measure` is its measurable form, or `null`; none is ever required.
 *  - `drafted` says whether its text began as a machine's draft. No machine drafts a justification, which is the
 *    member's reason, so its mark is `null`, but on a statement held since before such a mark was refused: that one is
 *    kept through every revision, since who began the words doesn't change.
 *  Every caller who may see the set sees the whole statement: a set cites nothing seen more narrowly than itself. */
// canon:ye72t6 — Statement
// canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
// canon:dnkf6v — Every kind the registry carries is a legal subject
// canon:d32kxn — The same constraints bind a statement whatever its subject's kind
// canon:b6h764 — Lock
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
// canon:t6h33n — A statement may carry a measurable form, and none is forced to
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Statement = {
  readonly id: StatementId;
  readonly kind: StatementKind;
  readonly effect: InferenceEffect | null;
  readonly subject: EntityId;
  readonly text: string | null;
  readonly justification: string;
  readonly citations: readonly (CitedPassage & Unchecked)[];
  readonly overrides: StatementRef | null;
  readonly locked: boolean;
  readonly measure: MeasureAsked | null;
  readonly drafted: { readonly text: MachineDraft | null; readonly justification: MachineDraft | null };
};

/** The outside policy a set was drawn from: the organisation or title as the member writes it, its address (or `null`),
 *  the date it was retrieved (or `null`) and the digest of what was read (or `null`). */
// canon:a4esjz — Re-pinning on promotion keeps the adopter and the time of adoption
export type PolicySource = {
  readonly name: string;
  readonly address: string | null;
  readonly retrieved: string | null;
  readonly sha256: Sha256Hex | null;
};

/** What a revision of a set says: its title; its opening text, which may begin as the team's own description (`null`
 *  for none); its statements, in the member's order; what it does not enforce (`null` until stated); the outside policy
 *  it was drawn from, or `null`; and which of its own three texts began as a machine's draft. */
// canon:xsger2 — Bias set
// canon:663dzs — An adopted bias set states what it does not enforce
export type SetContent = {
  readonly title: string;
  readonly opening: string | null;
  readonly statements: readonly Statement[];
  readonly doesNotEnforce: string | null;
  readonly source: PolicySource | null;
  readonly drafted: {
    readonly title: MachineDraft | null;
    readonly opening: MachineDraft | null;
    readonly doesNotEnforce: MachineDraft | null;
  };
};

/** The content of a set as a member gives it: `SetContent` as JSON, each statement's `id` that of the statement it
 *  revises or `null` for a new one, and its `effect`, `overrides`, `measure` and draft marks stated, `null` for none. A
 *  mark is given as `kernel/work`'s `DraftMark`; one that names a proposal is bias' own to write, and is taken only
 *  where the text revised carries it already. So is any mark on a justification, since none is ever drafted. A read's
 *  content may be given back as it was answered. The content enters as given, and what is wrong with it is told by
 *  `checkBiasSet`. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type SetContentGiven = unknown;

/** The most statements one set holds. */
export const STATEMENTS_MAX: 200 = STATEMENTS_MAXImpl;
/** The most passages one statement cites. */
export const CITATIONS_MAX: 50 = CITATIONS_MAXImpl;
/** The longest a set's title may be, in characters. */
export const TITLE_MAX: 200 = TITLE_MAXImpl;
/** The longest a statement's text may be, in characters. */
export const STATEMENT_TEXT_MAX: 1000 = STATEMENT_TEXT_MAXImpl;
/** The longest a justification may be, in characters. */
export const JUSTIFICATION_MAX: 2000 = JUSTIFICATION_MAXImpl;
/** The longest a set's opening text, and its statement of what it does not enforce, may be, in characters. */
export const SECTION_MAX: 10_000 = SECTION_MAXImpl;
/** The longest the name and the address of an outside policy's source may each be, in characters. */
export const SOURCE_MAX: 2000 = SOURCE_MAXImpl;

// ---- what is wrong with a set ----

/** What a set's structure is refused for, whoever wrote it. Those that hold only from a state on say so; every other
 *  holds in every state, `draft` included. */
export type SetFindingCode =
  /** The content, or a statement in it, is not of its shape, or a text in it holds half of a surrogate pair, or a mark
   *  of a machine's draft stands where none is taken (`SetContentGiven`). */
  | "content_malformed"
  /** A title, a text, a justification, an opening, a section or a list is longer than its limit. */
  | "content_over"
  /** The set holds no statement and stands past `draft`. */
  | "statements_missing"
  /** A statement's id is not one of this set's, or two statements carry one id. */
  | "statement_id_refused"
  /** The kind is not one of the three. */
  | "kind_unknown"
  /** An inference statement does not say whether it licenses or blocks, or another kind says one. */
  | "effect_refused"
  /** The subject is not written as an entity's id: free text is never a subject. An id the registry does not hold is
   *  not refused (`SetNotice`). */
  | "subject_malformed"
  /** The statement has no justification. */
  | "justification_missing"
  /** The statement has no text and overrides nothing. */
  | "statement_empty"
  /** An override stands in a set made for the team, or names no statement of a set made for the team. */
  | "override_refused"
  /** A lock stands on a statement of a set made for a project, or on a nullification. */
  | "lock_refused"
  /** A pattern statement cites nothing, and the set stands past `draft`. */
  | "pattern_uncited"
  /** A passage cited is in no document the member may see. */
  | "citation_unknown"
  /** A passage newly cited is in a document not released for use, or one nothing can be cited from now: its first reading
   *  has not ended, or it is an observation its author withdrew. */
  | "citation_not_in_use"
  /** A passage newly cited does not lie inside its document; the finding says what it is outside, with the figure. */
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  | "citation_outside"
  /** Nothing can say now whether a passage newly cited lies inside its document. */
  | "citation_unreadable"
  /** A passage cited is in a document whose sight is limited to projects, and the set is seen beyond them. */
  | "citation_limited"
  /** The text assigns a truth value wholesale to a source or speaker, by the phrases of the team's language. Strong
   *  language without a verdict passes. */
  | "verdict_stated"
  /** The set stands past `draft`, and the text or the justification says in the member's own words that somebody broke or
   *  followed a rule, or calls a person or an office corrupt, a liar or the like (`accusingUnlessGiven` of
   *  `found/rule-questions`), in quotation marks too. Said of a text only where it isn't `verdict_stated` already. How
   *  the team reads what comes from somebody can still be declared. */
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
  | "words_accuse"
  /** The text sets a threshold (a count of sources, a grade floor, a required strength): the project's bar. */
  | "threshold_stated"
  /** The statement carries a required-strength or bar field. */
  | "bar_carried"
  /** The measure's kind is none registered, or its owner refuses its scope or what it asks. */
  | "measure_refused"
  /** The set stands at `adopted` and does not say what it does not enforce. */
  | "limits_unstated";

/** One thing wrong with a set: its code, and the position of the statement it concerns, from 0, or `null` for the set
 *  itself; and of a passage, its position among the statement's citations, from 0 (`cited`), and why its document is
 *  held out of use or cannot be cited now (`heldFor`), or what it lies outside (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type SetFinding = {
  readonly code: SetFindingCode;
  readonly at: number | null;
  readonly cited?: number;
} & RefusedWhy;

/** What a set would disclose once in force, told to its writer beforehand and refusing nothing:
 *  - `subject_shared`: a statement of a project's set stands on the subject of a team statement in force that it does
 *    not name, as `InteractionListed` says; its justification must address that statement.
 *  - `loosens`: the same, and by its effect it loosens that statement.
 *  - `override_idle`, `override_locked`: the statement it names to override is not in force, or is locked.
 *  - `subject_new`: the registry does not hold its subject.
 *  A nullification, and a statement whose override of a locked one is a violation, are never in force: of them only the
 *  override is told. */
// canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
// canon:8cnb7e — Introducing a new subject is a loud, disclosed act
// canon:98n310 — A project override of a locked team statement is a conformance error
export type SetNoticeCode = "subject_shared" | "loosens" | "override_idle" | "override_locked" | "subject_new";

/** One thing a set would disclose: its code, the position of the statement it concerns, from 0, and the team statement
 *  it concerns, `null` for `subject_new`. */
export type SetNotice = { readonly code: SetNoticeCode; readonly at: number; readonly team: StatementRef | null };

/** The set's structure is refused and nothing was written; `checkBiasSet` over the content it would hold says why. */
// canon:b85yvp — Nothing is refused because a lens exists or changed; only a set's own structure is
export type SetRefused = "set_refused";

/** Takes a set to be revised (or `null` for a new one), the project a new one is for (or `null` for the team), the
 *  content and the state it would stand at, and answers, having written nothing, every finding for which a write of it
 *  would be refused `set_refused`, in the statements' order, each passage refused told apart; what it would disclose
 *  beside the team's lens as it stands, or `null` while that lens cannot be computed; and whether the wording was
 *  judged. A text's wording is judged for verdicts and thresholds by the phrases of the team's language; where none
 *  are held for it, no text is refused for its wording and `wordingJudged` is `false`. The same judgment is used on
 *  what a policy reading proposes. Of a set past `draft`, a text and its justification are judged too for words that
 *  say whether a rule was followed or that accuse somebody (`words_accuse`), which are another list: where none is held,
 *  that refuses nothing and isn't told. A set in force when such words came to be looked for stays so; its next revision
 *  is judged, and it can always be retired. */
// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:6pjqx3 — Strong scrutiny language without a verdict passes
// canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
// canon:mj223e — A statement carrying a required-strength or bar field is refused
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
// canon:g5c4mg — A pattern statement cites evidence in the record or stays in draft
// canon:8fbmdz — A statement's subject is a registry entry, never free text
export const checkBiasSet: Op<
  {
    readonly set: string | null;
    readonly project: string | null;
    readonly content: SetContentGiven;
    readonly standsAt: string;
  },
  {
    readonly findings: readonly SetFinding[];
    readonly notices: readonly SetNotice[] | null;
    readonly wordingJudged: boolean;
  },
  ArgumentsMalformed | NotAMember | SetUnknown | PositionCode,
  "look"
> = checkBiasSetImpl;

// ---- a set and its life ----

/** The states: `draft` moves to `proposed` or `retired`; `proposed` to `draft`, `adopted` or `retired`; `adopted` to
 *  `retired`; nothing leaves `retired`. */
// canon:8ja166 — A bias set moves only along its permitted states
export type SetState = "draft" | "proposed" | "adopted" | "retired";

/** A revision's number within its set, from 1. */
export type RevisionNumber = Branded<number, "RevisionNumber">;

/** The state of one revision: that of its set while it is the standing one; `proposed` while it is offered beside an
 *  adopted one, and `retired` once that offer is withdrawn; or `superseded`, once a later revision took its place,
 *  standing or offered. A superseded or retired revision enters no state again. */
export type RevisionState = SetState | "superseded";

/** One revision of a set: its number, its state, who wrote it and when. */
export type Revision = {
  readonly revision: RevisionNumber;
  readonly standsAt: RevisionState;
  readonly by: Actor;
  readonly at: Instant;
};

/** A set as read: its id; the project it was made for, or `null` for the team's; its state; the revision answered with
 *  its content; its standing revision; and, for an adopted set, the later revision offered in its place, or `null`.
 *  A set made for a project is seen only by those who see the project, and is adopted for no other. */
// canon:7rne9a — Amending an adopted set makes a new revision of the same set
export type BiasSet = {
  readonly set: BiasSetId;
  readonly project: Id<string> | null;
  readonly state: SetState;
  readonly shown: Revision;
  readonly content: SetContent;
  readonly standing: RevisionNumber;
  readonly offered: RevisionNumber | null;
};

/** What a write to a set answers: the set, the revision written or moved and the state that revision stands at. */
export type SetWritten = {
  readonly set: BiasSetId;
  readonly revision: RevisionNumber;
  readonly standsAt: SetState;
};

/** The state asked cannot be entered from the one the set stands at, or a new set asks to stand past `proposed`. */
// canon:8ja166 — A bias set moves only along its permitted states
export type MoveIllegal = "move_illegal";

/** Takes the project the set is for (`null` for the team), its content and whether it stands at `draft` or `proposed`,
 *  and creates the set, as the member's act. The member holds contribute and, for a project's set, has joined the
 *  project. A subject the registry does not hold is not refused: the lens lists it. Rung: reversible: `moveBiasSet`
 *  retires the set. */
// canon:2j6wq5 — Declare a bias set and adopt it
// canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
export const createBiasSet: Op<
  { readonly project: string | null; readonly content: SetContentGiven; readonly standsAt: string },
  SetWritten,
  ArgumentsMalformed | NotAMember | PositionCode | CapabilityMissing | MoveIllegal | SetRefused | ForeignCode,
  "authored"
> = createBiasSetImpl;

/** Takes a set, the revision the member started from, the whole new content, the state the new revision stands at and a
 *  reason (or `null`), and writes it. The revision started from is the one offered where one is, and the standing one
 *  otherwise, so nobody replaces an offer they have not read. The state is the set's own or one it may move to, and
 *  for an adopted set also `proposed`: the revision then stands offered beside the adopted one, which stays in force,
 *  and replaces any offered before it. A reason is required, as for a move, wherever the state is not the set's own,
 *  and for every revision that stands at `adopted`. Writing a revision that stands at `adopted` moves every lens that adopted the set, so it is an administrator's act
 *  for the team's set and an owner's for a project's. Every adoption that pins the revision then in force, whoever made
 *  it, is pinned to the new one in the same act, its adopter and time unchanged and the policy source read from the new
 *  revision. An adoption that pins a proposed revision stays on it, and is in force as nothing: it comes into force
 *  only when that very revision is moved to `adopted`. The answer says nothing of which adoptions there are. */
// canon:7rne9a — Amending an adopted set makes a new revision of the same set
// canon:hqe124 — Promoting a set to adopted re-pins every adoption of it in the same act
// canon:a4esjz — Re-pinning on promotion keeps the adopter and the time of adoption
// canon:mdb39q — Adopting a proposed revision is a replacement, never a pre-authorization
// canon:343836 — A write over a stale base is never silently applied
export const reviseBiasSet: Op<
  {
    readonly set: string;
    readonly from: number;
    readonly content: SetContentGiven;
    readonly standsAt: string;
    readonly reason: string | null;
  },
  SetWritten,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | CapabilityMissing
  | NotAnAdministrator
  | RevisionStale
  | MoveIllegal
  | SetRefused
  | ReasonMissing
  | ReasonOver
  | ForeignCode,
  "authored"
> = reviseBiasSetImpl;

/** Takes a set, the revision to move (the standing one, or an adopted set's offered one), the state to enter and a
 *  reason, and moves it, its words and its number unchanged. An offered revision moves to `adopted`, or to `retired`,
 *  which withdraws the offer and leaves the set as it stands. A revision that enters `adopted` takes with it the
 *  adoptions `reviseBiasSet` says a new one takes, and brings into force those that pin it. Entering `adopted`, and
 *  retiring an adopted set, are an administrator's acts for the team's set and an owner's for a project's; every other
 *  move is any contributing member's who may revise the set. A retired set leaves every lens, and an offer beside it is
 *  superseded. Any other move is refused before anything is written. */
// canon:8ja166 — A bias set moves only along its permitted states
// canon:hqe124 — Promoting a set to adopted re-pins every adoption of it in the same act
// canon:2tm21e — A lock binds projects only
export const moveBiasSet: Op<
  { readonly set: string; readonly revision: number; readonly to: string; readonly reason: string },
  SetWritten,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | CapabilityMissing
  | NotAnAdministrator
  | RevisionStale
  | MoveIllegal
  | SetRefused
  | ReasonMissing
  | ReasonOver
  | ForeignCode,
  "authored"
> = moveBiasSetImpl;

/** Takes a set and a revision (`null` for the standing one), and answers it. */
export const readBiasSet: Op<
  { readonly set: string; readonly revision: number | null },
  BiasSet,
  ArgumentsMalformed | SetUnknown | RevisionUnknown,
  "look"
> = readBiasSetImpl;

/** A set as a list shows it. */
export type BiasSetListed = {
  readonly set: BiasSetId;
  readonly title: string;
  readonly project: Id<string> | null;
  readonly state: SetState;
  readonly standing: RevisionNumber;
  readonly offered: RevisionNumber | null;
};

/** Takes a project (its own sets) or `null` (the team's), a position and a limit of 1 to 200, and answers a page of the
 *  sets made for it, newest first. A project the caller may not see answers as one with none. */
export const biasSets: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  Page<BiasSetListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = biasSetsImpl;

/** One entry of a set's history: a revision written, with its reason or `null`; a move, with its reason; a proposal
 *  taken up, which made the set, with how it was and why, or `null` where none was asked then; an adoption, or the withdrawal of one, with the level it was made at,
 *  the revision pinned and the reason. */
// canon:xsger2 — Bias set
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type SetEntry =
  | { readonly entry: "revised"; readonly revision: Revision; readonly reason: string | null }
  | {
      readonly entry: "taken_up";
      readonly proposal: WorkProposalId;
      readonly uptake: "edited" | "own_words";
      readonly by: Actor;
      readonly at: Instant;
      readonly reason: string | null;
    }
  | {
      readonly entry: "moved";
      readonly revision: RevisionNumber;
      readonly from: SetState;
      readonly to: SetState;
      readonly by: Actor;
      readonly at: Instant;
      readonly reason: string;
    }
  | {
      readonly entry: "adopted" | "adoption_withdrawn";
      readonly project: Id<string> | null;
      readonly revision: RevisionNumber;
      readonly by: Actor;
      readonly at: Instant;
      readonly reason: string;
    };

/** Takes a set, a position and a limit of 1 to 200, and answers a page of its history, newest first. An adoption for a
 *  project the caller may not see is absent and uncounted. */
export const biasSetHistory: Op<
  { readonly set: string; readonly after: string | null; readonly limit: number },
  Page<SetEntry>,
  ArgumentsMalformed | SetUnknown | PositionMalformed,
  "look"
> = biasSetHistoryImpl;

/** The team's own account of itself, as the package that keeps it answers it: the kinds of team it chose, a kind it
 *  describes itself, or `null`, what it focuses on, and why it exists, or `null`. */
// canon:v74v0c — An administrator chooses the kind of team it is
export type TeamDescription = {
  readonly kinds: readonly string[];
  readonly ownKind: string | null;
  readonly focus: readonly string[];
  readonly purpose: string | null;
};

/** Answers the team's latest account of itself, or `null` while it has given none. */
export type TeamDescriptionReader = () => TeamDescription | null;

/** Takes the handle and the reader of the team's account of itself, and registers it; there is one. */
// canon:r225dx — The team's self-description may open a new bias set but proposes no statement
export const registerTeamDescription: (bias: Bias, reader: TeamDescriptionReader) => Outcome<true, SlotClosed> =
  registerTeamDescriptionImpl;

/** Offers a member the team's own account of itself as the opening text of a new set, or `null` where it has given none
 *  or no reader is registered. It proposes no statement, subject or justification, and writes nothing. */
// canon:r225dx — The team's self-description may open a new bias set but proposes no statement
export const biasOpeningText: Op<
  Record<string, never>,
  { readonly description: TeamDescription | null },
  ArgumentsMalformed | NotAMember,
  "look"
> = biasOpeningTextImpl;

// ---- adoption ----

/** An adoption as held: the set; the project it is for, or `null` for the team; the exact revision pinned; whether that
 *  revision is in force (it stands at `adopted`) or only proposed; the adopter, the time and the adopter's own reason;
 *  and the policy source of the revision pinned. */
// canon:hqyx02 — Adoption
// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
// canon:vm8mwb — An adoption that pins a proposed revision says so wherever the lens is read
export type Adoption = {
  readonly set: BiasSetId;
  readonly project: Id<string> | null;
  readonly revision: RevisionNumber;
  readonly pins: "in_force" | "proposed";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly source: PolicySource | null;
};

/** The revision named stands at `draft` or `retired`, or its set is retired. One superseded is `revision_stale`. */
// canon:yez18h — Only a member's authored adoption of an adopted revision puts a lens in force
export type RevisionNotOffered = "revision_not_offered";
/** The set was made for a project, and the adoption is for the team or another project. */
export type SetMadeForProject = "set_made_for_project";

/** Takes a set, the revision the member read (its standing one, or the one offered), the project it is adopted for
 *  (`null` for the team) and the adopter's reason, and adopts it, replacing any adoption of the same set at that level.
 *  An administrator adopts for the team, an owner for a project; a project the caller cannot see is refused before
 *  anything about who may adopt. Adopting a proposed revision replaces the level's lens for that set with words not yet
 *  in force: it stays on those words whatever happens to the proposal, puts nothing in force unless that revision itself
 *  is adopted, and never follows another written in its place. */
// canon:yez18h — Only a member's authored adoption of an adopted revision puts a lens in force
// canon:8fjfcz — An adoption carries the adopter's own reason, in their words
// canon:m97ce0 — An adoption's reason is at most 2,000 characters
// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
// canon:mdb39q — Adopting a proposed revision is a replacement, never a pre-authorization
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
// canon:tjpk6c — A lock is set by the team's adoption of the statement that carries it, so administrators set locks
export const adoptBiasSet: Op<
  {
    readonly set: string;
    readonly revision: number;
    readonly project: string | null;
    readonly reason: string;
  },
  Adoption,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | NotAnAdministrator
  | SetMadeForProject
  | RevisionUnknown
  | RevisionStale
  | RevisionNotOffered
  | ReasonMissing
  | ReasonOver,
  "authored"
> = adoptBiasSetImpl;

/** The set is not adopted at that level. */
export type AdoptionAbsent = "adoption_absent";

/** Takes a set, the project (`null` for the team) and a reason, and withdraws the adoption at that level, as whoever
 *  may adopt there; the adoption and its withdrawal stay in the set's history. */
export const withdrawBiasAdoption: Op<
  { readonly set: string; readonly project: string | null; readonly reason: string },
  { readonly set: BiasSetId; readonly project: Id<string> | null },
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | PositionCode
  | NotAnAdministrator
  | AdoptionAbsent
  | ReasonMissing
  | ReasonOver,
  "authored"
> = withdrawBiasAdoptionImpl;

// ---- the lens ----

/** The level a statement or an adoption is in force at. */
// canon:ycqrt0 — Team statement
// canon:fys2cf — Project statement
export type LensLevel = "team" | "project";

/** A lens's fingerprint: the digest (`kernel/grammar`'s `sha256`) of the canonical JSON (`canonicalJson`) of the list,
 *  over the whole effective set in its order, of each statement's `[set, id, kind, effect, subject, text,
 *  justification, locked]`. Two computations of one lens give one fingerprint, whatever page was asked, so whoever
 *  holds a lens in full can compute it again. */
// canon:t1rtdf — A lens has one fingerprint over its whole effective set
// canon:sxfc7j — What the fingerprint covers, computed before any paging
export type LensFingerprint = Branded<string, "LensFingerprint">;

/** A statement in force: the statement as its pinned revision holds it, its set and its level. A nullification is in
 *  force as nothing: it is only listed among the overrides. */
export type LensStatement = Statement & {
  readonly set: BiasSetId;
  readonly level: LensLevel;
  readonly text: string;
};

/** A set in force: the set, its title, the revision pinned, its level, who adopted it, when and why, the policy it was
 *  drawn from, what it says it does not enforce, `null` where its pinned revision does not say, and whether that text
 *  and the title began as a machine's draft. */
// canon:sp591w — Manifest
// canon:x6e0ym — The manifest carries each adoption's statement of what it does not enforce
export type SetInForce = {
  readonly set: BiasSetId;
  readonly title: string;
  readonly revision: RevisionNumber;
  readonly level: LensLevel;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly source: PolicySource | null;
  readonly doesNotEnforce: string | null;
  readonly drafted: Pick<SetContent["drafted"], "title" | "doesNotEnforce">;
};

/** An adoption that pins a revision not in force: the set, the revision, its level, the state the revision stands at
 *  (`superseded` or `retired` where the proposal it pins was replaced or withdrawn), who adopted it and when. Listed whether or not a lens is in force. */
// canon:vm8mwb — An adoption that pins a proposed revision says so wherever the lens is read
// canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
export type PinNotInForce = {
  readonly set: BiasSetId;
  readonly revision: RevisionNumber;
  readonly level: LensLevel;
  readonly standsAt: RevisionState;
  readonly by: Actor;
  readonly at: Instant;
};

/** A project statement that names the team statement it nullifies or replaces, and what came of it: `applied`, the team
 *  statement is out of the lens; `idle`, the one named is not in force; `violation`, the one named is locked, so it
 *  stands, and the project statement is not in force. The one named is a statement of a set made for the team, and the
 *  outcome is the same whichever level put that set in force; but its lock binds only where the team adopted the set,
 *  so one in force by the project's own adoption alone is overridden, `applied`, lock or none. Each with both justifications, and the team statement's `null`
 *  where it is not in force. */
// canon:qkr9cz — Override
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
// canon:wggwty — How the effective lens is formed
// canon:pqj6sp — An override is listed loudly as a disclosure, and nobody approves it
// canon:98n310 — A project override of a locked team statement is a conformance error
export type OverrideListed = {
  readonly by: StatementRef;
  readonly of: StatementRef;
  readonly does: "nullifies" | "replaces";
  readonly outcome: "applied" | "idle" | "violation";
  readonly justification: string;
  readonly teamJustification: string | null;
};

/** A statement in force at the project's level, on a subject that one in force at the team's level also addresses and
 *  that it does not name as the one it overrides: an override of one team statement hides no other. The subject is the
 *  same entity, or one the registry's declared relations join to it, and no further (`through` names the relation,
 *  `null` for the same entity). `loosens` is `true` where the two are inference statements and the project's licenses
 *  while the team's blocks: an override by effect that should have named what it loosens. It loosens nothing: where the
 *  two meet, the block applies (`bearingOn`). `locked` says the team statement is locked, and a loosening of it is then
 *  a conformance error. `false` says only that the effect cannot be told by machine: a reader judges the wording. */
// canon:n8sncs — Interaction
// canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
// canon:53hnbc — Override is defined by effect, not by form
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
// canon:er92en — The reader is the backstop
export type InteractionListed = {
  readonly project: StatementRef;
  readonly team: StatementRef;
  readonly through: RelationId | null;
  readonly loosens: boolean;
  readonly locked: boolean;
  readonly justification: string;
  readonly teamJustification: string;
};

/** Everything a lens says of itself aloud, none of it approved by anyone and none of it refusing anything: the
 *  overrides, the interactions, and the statements in force whose subject the registry does not hold. */
// canon:er92en — The reader is the backstop
// canon:8cnb7e — Introducing a new subject is a loud, disclosed act
export type LensDisclosures = {
  readonly overrides: readonly OverrideListed[];
  readonly interactions: readonly InteractionListed[];
  readonly newSubjects: readonly { readonly statement: StatementRef; readonly subject: EntityId }[];
};

/** A lens in force: the sets, with their revisions; the fingerprint; the statements, ordered by set and then by id;
 *  what it discloses; and the adoptions that pin a revision not in force. */
export type LensInForce = {
  readonly inForce: true;
  readonly fingerprint: LensFingerprint;
  readonly sets: readonly SetInForce[];
  readonly statements: readonly LensStatement[];
  readonly disclosures: LensDisclosures;
  readonly pinsNotInForce: readonly PinNotInForce[];
};

/** No manifest is in force: nothing is adopted, or nothing adopted stands at `adopted`. Never an empty lens. */
// canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
export type NoLens = { readonly inForce: false; readonly pinsNotInForce: readonly PinNotInForce[] };

/** The lens cannot be computed: the words of the revisions named are no longer held. Never "not in force". */
// canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
export type LensUndetermined = {
  readonly inForce: null;
  readonly unreadable: readonly {
    readonly set: BiasSetId;
    readonly revision: RevisionNumber;
    readonly level: LensLevel;
  }[];
  readonly pinsNotInForce: readonly PinNotInForce[];
};

/** The lens for a piece of work: the team's adopted statements at their pinned revisions, less those a project
 *  nullifies or replaces that are not locked, plus the project's own. A set adopted at both levels is the team's. */
// canon:sccy6z — Lens
// canon:wggwty — How the effective lens is formed
export type Lens = LensInForce | NoLens | LensUndetermined;

/** Takes the handle, the call's context and a project (or `null` for work outside any project, whose lens is the team's
 *  alone), and answers the whole lens as it stands, synchronously, writing nothing. Every caller who sees the project
 *  is answered the same lens. A project the caller may not see, and an id that names none, answer exactly as a project
 *  that has adopted nothing: with the team's own lens. */
// canon:wggwty — How the effective lens is formed
// canon:5sxb48 — Which adoptions the lens reads, and in what order
// canon:67za9c — A project the viewer may not see answers as a project with no lens
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
export const lensFor: (bias: Bias, ctx: CallContext, project: Id<string> | null) => Lens = lensForImpl;

/** Takes a project (or `null`), a position and a limit of 1 to 500, and answers the lens as `lensFor` does with one
 *  page of its statements, how many there are in all, and the position to read after. Everything but the statements is
 *  answered whole on every page. */
// canon:g4f60f — Read the lens in force
export const readLens: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  { readonly lens: Lens; readonly total: number; readonly next: string | null },
  ArgumentsMalformed | PositionMalformed,
  "look"
> = readLensImpl;

/** Whether one statement is in force: `true` with the statement as it stands and the fingerprint of the lens it was
 *  found in; `false` with that fingerprint, or `null` where no lens is in force; or `null`, undetermined, where the
 *  lens cannot be computed. What a caller applies to a leg or a conclusion it records with the fingerprint. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type StatementStanding =
  | { readonly inForce: true; readonly statement: LensStatement; readonly fingerprint: LensFingerprint }
  | { readonly inForce: false; readonly fingerprint: LensFingerprint | null }
  | { readonly inForce: null };

/** Takes the handle, the call's context, a project (or `null`) and a statement, and answers whether it is in force in
 *  the lens `lensFor` answers for them, synchronously. A statement or set that is not held, or that the caller may not
 *  see, is not in force. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const statementInForce: (
  bias: Bias,
  ctx: CallContext,
  project: Id<string> | null,
  statement: StatementRef,
) => StatementStanding = statementInForceImpl;

/** As `statementInForce`, for a member or the assistant. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
export const readStatementStanding: Op<
  { readonly project: string | null; readonly set: string; readonly statement: string },
  StatementStanding,
  ArgumentsMalformed,
  "look"
> = readStatementStandingImpl;

/** A statement in force that bears on a subject asked about: the subject; the relation that joins the statement's own
 *  subject to it, or `null` where they are one; and, for a licence, the blocking statements it yields to: those that
 *  bear on the same subject and that it names no override of. A licence that yields to one is not applied. A scrutiny
 *  statement always applies, so a weaker one beside it lifts nothing. */
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
export type StatementBearing = {
  readonly subject: EntityId;
  readonly statement: LensStatement;
  readonly through: RelationId | null;
  readonly yieldsTo: readonly StatementRef[];
};

/** Takes the handle, the call's context, a project (or `null`) and up to 500 entities (those a piece of evidence is
 *  attributed to by resolution), and answers, synchronously, the statements in force that bear on each, as far as the
 *  registry's declared relations reach and no further, with the lens's fingerprint; `null` where no lens is in force;
 *  or refuses where the lens cannot be computed. By it an evaluation applies the lens to evidence. What an evaluation
 *  makes of a statement is the evaluation's; whether two statements concern one pattern of inference is a reader's to
 *  judge, and bias takes the strict reading. */
// canon:rjh0x2 — How the lens meets evaluation
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export const bearingOn: (
  bias: Bias,
  ctx: CallContext,
  project: Id<string> | null,
  subjects: readonly EntityId[],
) => Outcome<
  { readonly fingerprint: LensFingerprint; readonly bearing: readonly StatementBearing[] } | null,
  LensUnreadable | SubjectsOver
> = bearingOnImpl;

/** The lens cannot be computed (`LensUndetermined`). */
export type LensUnreadable = "lens_unreadable";
/** More than 500 subjects were asked about. */
export type SubjectsOver = "subjects_over";

/** What a work product records of the lens it was made under: the project it was made for (`null` for none), and the
 *  lens then in force (its fingerprint, and each set with its revision and level), that none was, or that it could not
 *  be computed (`inForce` is `null`). Plain data, which its owner keeps with the work and never changes. */
// canon:9b0gb8 — Every work product cites the manifest in force when it was made
// canon:mfjdra — An AI run records the lens it was formed under
export type LensStamp = {
  readonly project: Id<string> | null;
  readonly lens:
    | {
        readonly inForce: true;
        readonly fingerprint: LensFingerprint;
        readonly sets: readonly {
          readonly set: BiasSetId;
          readonly revision: RevisionNumber;
          readonly level: LensLevel;
        }[];
      }
    | { readonly inForce: false }
    | { readonly inForce: null };
};

/** Takes the handle, the call's context and a project (or `null`), and answers the stamp of the lens in force now,
 *  synchronously, for the work about to be recorded: the lens `lensFor` answers for the same call. For a project the
 *  call may not see, and for an id that names none, it answers that the lens could not be computed, alike: a stamp is
 *  evidence, and never states a lens the work was not made under. Work made for a project is stamped under a context
 *  that sees it. */
// canon:9b0gb8 — Every work product cites the manifest in force when it was made
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const stampLens: (bias: Bias, ctx: CallContext, project: Id<string> | null) => LensStamp = stampLensImpl;

// ---- work made under a lens ----

/** A kind of work product, such as `ai_run` or `finding`: lower-case words of `[a-z0-9]` joined by underscores. */
export type WorkProductKind = Branded<string, "WorkProductKind">;

/** A work product named: its kind, and its owner's id for it. */
export type WorkProductRef = { readonly kind: WorkProductKind; readonly id: string };

/** A work product as its owner answers it: its id; what it was over, a question or a project; the project it was made
 *  for, or `null`; the member it is of, `null` where it is of none or they may no longer see it; the stamp it carries, or `null` where none was recorded; since when
 *  it stands; whether it is finished (a run opened and never run is not); and the work product of the same kind it was
 *  opened to re-make, or `null`. */
// canon:psnfrw — Work product
export type WorkProduct = {
  readonly id: string;
  readonly over: Id<string>;
  readonly project: Id<string> | null;
  readonly member: Actor | null;
  readonly lens: LensStamp | null;
  readonly since: Instant;
  readonly finished: boolean;
  readonly remakes: string | null;
};

/** What the owner of a kind of work product offers bias.
 *  - `page` answers every finished one, in the order they finished, with the position after the last it answers (`null`
 *    only where it answers none), so that one finishing later is always found after those read already, however early it
 *    was opened. Each is among them once and stays where it is. Internal: it applies no sight.
 *  - `read` answers one, finished or not, or `null` where none is held.
 *  - `sees` says whether the caller may see one, never `true` for work made for a project the caller may not see:
 *    everything bias shows of a debt is judged by it at each read. */
// canon:bws1me — A debt a viewer may not see answers as absent
export type WorkProductSource = {
  readonly page: (
    after: string | null,
    limit: number,
  ) => { readonly products: readonly WorkProduct[]; readonly next: string | null };
  readonly read: (id: string) => WorkProduct | null;
  readonly sees: (ctx: CallContext, id: string) => boolean;
};

/** The kind is not of its form. */
export type WorkProductKindMalformed = "work_product_kind_malformed";
/** A source of that kind is registered already. */
export type WorkProductKindTaken = "work_product_kind_taken";

/** Takes the handle, a kind of work product and its source, and registers it, returning the kind; or refuses. Called at
 *  startup by the composition root, once for each kind: the assistant's runs, and findings made under a project's
 *  lens, each a project's own reading of a question. Work of a kind nobody registers carries no debt: a shared question
 *  is none, nor is its own conclusion outside any project, which records its lens (`stampLens`) and owes nothing. */
// canon:psnfrw — Work product
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export const registerWorkProducts: (
  bias: Bias,
  kind: string,
  source: WorkProductSource,
) => Outcome<WorkProductKind, WorkProductKindMalformed | WorkProductKindTaken | SlotClosed> = registerWorkProductsImpl;

/** Takes the handle, and leaves the alarm armed at bias' own wake: called by the owner of a kind of work product once it
 *  has committed one that finished, so that an idle instance wakes to compare it. One never told of is found at the
 *  next firing all the same. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const workFinished: (bias: Bias) => Promise<void> = workFinishedImpl;

/** What work serves: a project's open gap, an aspiration in force, or neither. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type Serves = "objective_gap" | "aspiration" | null;

/** Answers what work over a question or project, made for a project or none, serves now. */
export type WorkOrder = (over: Id<string>, project: Id<string> | null) => Serves;

/** Takes the handle and the reader of what work serves, by which bias' consumers order more work than one batch takes;
 *  there is one. Until it is registered they take the longest waiting first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerWorkOrder: (bias: Bias, order: WorkOrder) => Outcome<true, SlotClosed> = registerWorkOrderImpl;

// ---- bias debt ----

/** How two lenses of one project differ: the statements in force under the second alone, under the first alone, and
 *  under both with other words, kind, effect, subject, justification or lock. */
// canon:kgyv0r — Old work stays honest as written because it cites its manifest
export type LensDifference = {
  readonly added: readonly StatementRef[];
  readonly removed: readonly StatementRef[];
  readonly changed: readonly StatementRef[];
};

/** How a debt was settled, each appended and none rewritten:
 *  - `lens_returned`: the lens moved back to the one the work was made under, or to one a member had already resolved
 *    for this work. Nobody did it, so it names no one and no reason.
 *  - `rerun`: a finished work product re-made this one under the lens then in force, which is `now`; it names that work
 *    product, or `null` where the caller may not see it (`WorkProductSource.sees`).
 *  - `resolved`: a member judged that the change does not bear on the work, and said why. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
// canon:hwvywx — Every settlement is appended, never rewritten
// canon:bws1me — A debt a viewer may not see answers as absent
export type Settlement = {
  readonly at: Instant;
  readonly then: LensStamp;
  readonly now: LensStamp;
} & (
  | { readonly settled: "lens_returned" }
  | { readonly settled: "rerun"; readonly by: WorkProductRef | null }
  | { readonly settled: "resolved"; readonly by: Actor; readonly reason: string }
);

/** A bias debt: the work product; the project it was made for; the lens it was made under and the lens in force as this
 *  is read; how they differ, or `null` where the words of either are no longer held; when it was raised; whom it goes
 *  to; whether it is open; and its newest settlements, newest first, at most 50 (`biasDebtSettlements` answers all). It
 *  goes to the work's member and its project's owners as they stand now, each only while active and able to see the
 *  work, and is assigned to nobody where there is none. It marks the work and blocks nothing. */
// canon:tecfvg — Bias debt
// canon:gsevcv — When a lens changes, existing work carries bias debt
// canon:e25vqf — A debt goes to the work product's member and its project's owners
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type BiasDebt = {
  readonly product: WorkProductRef;
  readonly project: Id<string> | null;
  readonly then: LensStamp;
  readonly now: LensStamp;
  readonly difference: LensDifference | null;
  readonly raisedAt: Instant;
  readonly to: readonly Actor[];
  readonly open: boolean;
  readonly settlements: readonly Settlement[];
};

/** What a work product owes, as it can be told now:
 *  - `none`: it was compared with the lens now in force, and never owed.
 *  - `open`, `settled`: its debt, which is given, compared with the lens now in force.
 *  - `not_compared`: it has not yet been compared with the lens now in force, which moved since; the next pass of
 *    `bias-debt` compares it. Never shown as nothing owed.
 *  - `undetermined`: the lens it was made under was not recorded, or either lens cannot be computed.
 *  - `unfinished`: it is not finished, and is compared once it is. */
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
// canon:gsevcv — When a lens changes, existing work carries bias debt
export type DebtStands = "none" | "open" | "settled" | "not_compared" | "undetermined" | "unfinished";

/** How a work product stands, and the debt held on it, open or settled, or `null` where none ever was: a debt raised
 *  earlier is given whichever way the work stands now. */
export type DebtStanding = { readonly stands: DebtStands; readonly debt: BiasDebt | null };

/** Takes the handle, the call's context and a work product, and answers how it stands and its debt, synchronously, for
 *  whoever shows the work; `null` where the work is not held, is of a kind nobody registered, or is not the caller's to
 *  see, which are not told apart. A debt is raised by the consumer `bias-debt` when the fingerprint of the lens now in
 *  force for the work's project is not the one it was made under, "no lens in force" being a recorded answer like any
 *  other; it is restated when the lens moves on. Nothing is raised or settled for work whose stamp was not recorded,
 *  or while either lens cannot be computed. */
// canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
// canon:bws1me — A debt a viewer may not see answers as absent
export const debtOf: (bias: Bias, ctx: CallContext, product: WorkProductRef) => DebtStanding | null = debtOfImpl;

/** The work product is not held or is of a kind nobody registered, or the caller may not see it. They answer alike. */
// canon:bws1me — A debt a viewer may not see answers as absent
export type WorkProductUnknown = "work_product_unknown";

/** Takes a work product, and answers how it stands and its debt, as `debtOf` does, or refuses. */
// canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
export const readBiasDebt: Op<
  { readonly kind: string; readonly id: string },
  DebtStanding,
  ArgumentsMalformed | WorkProductUnknown,
  "look"
> = readBiasDebtImpl;

/** Takes a work product, a position and a limit of 1 to 200, and answers a page of every settlement of its debt, newest
 *  first; none where it never owed. */
// canon:hwvywx — Every settlement is appended, never rewritten
export const biasDebtSettlements: Op<
  { readonly kind: string; readonly id: string; readonly after: string | null; readonly limit: number },
  Page<Settlement>,
  ArgumentsMalformed | WorkProductUnknown | PositionMalformed,
  "look"
> = biasDebtSettlementsImpl;

/** Takes a project (or `null` for every one), whether to answer open debts or settled ones, a position and a limit of 1
 *  to 200, and answers a page of the debts on work the caller may see, newest first; others are absent and
 *  uncounted. */
// canon:0p3yrm — Tracking is continuous; settlement can be batched
export const biasDebts: Op<
  {
    readonly project: string | null;
    readonly open: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<BiasDebt>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = biasDebtsImpl;

/** The work product has no debt, or the caller may not see it. The two answer alike. */
// canon:bws1me — A debt a viewer may not see answers as absent
export type DebtUnknown = "debt_unknown";
/** The debt is settled already; or the lens is back at the one the work was made under, or at one a member resolved for
 *  this work, which nobody settles: the next pass records it (`lens_returned`). */
export type DebtSettled = "debt_settled";
/** The lens moved again since the member read the debt; they read it again. */
export type DebtRestated = "debt_restated";
/** The debt goes to others (`BiasDebt.to`), and the caller does not administer. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type DebtNotYours = "debt_not_yours";

/** Takes a work product, the fingerprint of the lens now in force as the debt read it (`null` for none in force) and a
 *  reason, and settles its debt as resolved: by one it goes to, by an administrator who may see the work, or by any
 *  member who may see it where it goes to nobody. The settlement stands while the work's lens and the one in force
 *  differ as they do now, and the same difference is never asked again. While either lens cannot be computed nothing is
 *  settled. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
// canon:fq134w — A member is not asked the same question twice
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const resolveBiasDebt: Op<
  { readonly kind: string; readonly id: string; readonly now: string | null; readonly reason: string },
  BiasDebt,
  | ArgumentsMalformed
  | NotAMember
  | DebtUnknown
  | DebtNotYours
  | DebtSettled
  | DebtRestated
  | LensUnreadable
  | ReasonMissing
  | ReasonOver,
  "authored"
> = resolveBiasDebtImpl;

/** The work product named as re-made is the one doing it. */
export type RemakesItself = "remakes_itself";
/** The work product named as re-made is not held, or the caller may not see it. */
export type RemadeUnknown = "remade_unknown";
/** The work product named as re-made was over another question or project, or made for another project. */
export type RemadeElsewhere = "remade_elsewhere";

/** Takes the handle, the call's context and a work product about to be opened (its id, or `null` where it has none yet,
 *  what it is over and its project) with the one of its kind its opener says it re-makes, and accepts the link, or
 *  refuses it by name. Asked by the owner of the kind before it records the link, which is the opener's own word. */
// canon:p45szj — The re-run link is the opener's own word, and its refusals are named
export const judgeRemake: (
  bias: Bias,
  ctx: CallContext,
  opening: {
    readonly kind: WorkProductKind;
    readonly id: string | null;
    readonly over: Id<string>;
    readonly project: Id<string> | null;
    readonly remakes: string;
  },
) => Outcome<true, RemakesItself | RemadeUnknown | RemadeElsewhere> = judgeRemakeImpl;

/** What came of a finished work product that re-made another: the debt of the one re-made is settled; or it is not, and
 *  why: it re-made nothing, it is not finished, the one re-made has no open debt, it was made under another lens than
 *  the one now in force, or either lens was not recorded or cannot be computed. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
export type RemakeOutcome =
  | { readonly discharged: true; readonly remade: WorkProductRef }
  | {
      readonly discharged: false;
      readonly why: "remade_nothing" | "not_finished" | "no_open_debt" | "other_lens" | "lens_undetermined";
    };

/** Takes the handle and a work product its owner has just finished, reads it from its source, and settles the debt of
 *  the one it re-made where the lens it was made under is the one now in force; answers what came of it, for its owner
 *  to show. Called once the owner has committed the finish, outside any open transaction. Told twice it settles once.
 *  One never told is settled by `bias-debt`'s next pass all the same, which reads the source. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const remakeFinished: (bias: Bias, product: WorkProductRef) => Outcome<RemakeOutcome, WorkProductUnknown> =
  remakeFinishedImpl;

/** A position in the feed of debts raised. Made only by `debtsRaised`, and opaque, made under a key bias keeps, so that
 *  no two of them tell how many debts lie between them: a reader passes one back and orders nothing by them. */
// canon:bws1me — A debt a viewer may not see answers as absent
export type DebtFeedPosition = Branded<string, "DebtFeedPosition">;

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit, and answers the open debts
 *  raised or restated after it on work the call may see, oldest first, with the position to read after. Read by what
 *  puts items before members, for whom each is a To-do for those it goes to. From `null` it answers every open debt the
 *  call may now see, so a reader whose sight has changed starts again from there: a debt passed over unseen is not
 *  answered later from its old position. */
// canon:e25vqf — A debt goes to the work product's member and its project's owners
// canon:bws1me — A debt a viewer may not see answers as absent
export const debtsRaised: (
  bias: Bias,
  ctx: CallContext,
  after: DebtFeedPosition | null,
  limit: number,
) => { readonly debts: readonly BiasDebt[]; readonly next: DebtFeedPosition | null } = debtsRaisedImpl;

/** A position in the feed of what moved a declared bias. Made only by `lensMovedAfter`, and opaque, as
 *  `DebtFeedPosition` is. */
export type LensFeedPosition = Branded<string, "LensFeedPosition">;
/** One act that may have moved the declared bias in force somewhere: which set, at which revision, and when; and what was
 *  done. A set was adopted, or its adoption withdrawn, for a project or, as `null`, for the team; or a set was revised, or
 *  a revision of it moved from one state to another, one only offered included, which reaches every level that has the
 *  set adopted. */
export type LensMoved = {
  readonly set: BiasSetId;
  readonly revision: RevisionNumber;
  readonly at: Instant;
} & (
  | { readonly did: "adopted" | "withdrawn"; readonly project: Id<string> | null }
  | { readonly did: "revised" | "moved" }
);

/** Takes the handle, a position (or `null` for the start) and a limit, and returns the acts after it that may have moved
 *  a declared bias in force, oldest first, one undone since included, with the position to read after. It is for a
 *  package that holds something judged under a declared bias, such as a case checked and held, which is void though the
 *  bias comes back. From a position no longer known, as after a purge, it answers from the start again, so its reader
 *  goes by when each was. A set purged whole takes its acts with it. Internal: it applies no sight, and tells of a
 *  hidden project's adoptions. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const lensMovedAfter: (
  bias: Bias,
  after: LensFeedPosition | null,
  limit: number,
) => { readonly moved: readonly LensMoved[]; readonly next: LensFeedPosition | null } = lensMovedAfterImpl;

// ---- evidence accruing to statements ----

/** A kind of measure, such as `late_stage`, named as its owner registers it: lower-case words of `[a-z0-9]` joined by
 *  underscores. */
export type MeasureKind = Branded<string, "MeasureKind">;

/** What a measure is taken over: a registered entity, a progression, or the instances of a progression that follow one
 *  entity. Never a list of cases picked by hand. */
// canon:s0whc2 — A measure's scope is defined by the registry, never hand-picked
export type MeasureScope = { readonly entity: EntityId | null; readonly progression: string | null };

/** A statement's measurable form: its kind; its scope, naming an entity, a progression or both; the date it counts
 *  from, or `null` for all that is held; and what else its kind asks, each a named number or word (21 days, a stage).
 */
// canon:4th7cr — Measurable form
export type MeasureAsked = {
  readonly kind: MeasureKind;
  readonly scope: MeasureScope;
  readonly since: string | null;
  readonly asks: Readonly<Record<string, string | number>>;
};

/** A measure as it stood when computed: how many cases the scope holds, how many of them bear the statement out, how
 *  many cannot be told, and when it was computed. */
// canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
export type Standing = {
  readonly holds: number;
  readonly of: number;
  readonly undetermined: number;
  readonly at: Instant;
};

/** One case a measure counted: the event, document or other row it is, and whether it bears the statement out, does
 *  not, or cannot be told. */
// canon:mqr6sw — Observations the record generates attach to the statements they bear on
export type Observation = { readonly item: Id<string>; readonly bears: "out" | "against" | "undetermined" };

/** What the owner of a kind of measure offers bias.
 *  - `judge` says whether it can measure what is asked, as given.
 *  - `measure` computes it as of an instant, or answers `null` where it cannot. It counts only facts every member may
 *    see, whichever call it is given, so the same numbers are told to all and none tells of a limited document: the
 *    record is read under a call, and the call changes nothing of the answer.
 *  - `observations` answers a page of the cases it counts now, under the caller's sight. */
// canon:q38tsa — A measure is reported whichever way it cuts
export type MeasureSource = {
  readonly judge: (ctx: CallContext, asked: MeasureAsked) => boolean;
  readonly measure: (ctx: CallContext, asked: MeasureAsked, asOf: Instant) => Omit<Standing, "at"> | null;
  readonly observations: (
    ctx: CallContext,
    asked: MeasureAsked,
    after: string | null,
    limit: number,
  ) => Outcome<Page<Observation>, PositionMalformed>;
};

/** The kind of measure is not of its form. */
export type MeasureKindMalformed = "measure_kind_malformed";
/** A source of that kind of measure is registered already. */
export type MeasureKindTaken = "measure_kind_taken";

/** Takes the handle, a kind of measure and its source, and registers it, returning the kind; or refuses. Called at
 *  startup by the composition root. A statement asking for a kind nobody registers is refused `measure_refused`. */
export const registerMeasure: (
  bias: Bias,
  kind: string,
  source: MeasureSource,
) => Outcome<MeasureKind, MeasureKindMalformed | MeasureKindTaken | SlotClosed> = registerMeasureImpl;

/** How often each measure is computed again, in hours. */
export const MEASURE_CADENCE_HOURS: 24 = MEASURE_CADENCE_HOURSImpl;

/** That a member kept a statement whose measure had fallen, and why: the standing they named as the one they saw, who
 *  and when. */
// canon:ews8td — Decay is loud and never blocking
export type Kept = {
  readonly standing: Standing;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** A statement's evidence as it stands: the measure asked; its first standing since these words and this measure first
 *  stood in a revision at `adopted`; its latest, both reported whichever way they cut and both `null` until one is computed; whether the latest
 *  could be computed when last tried; whether it has fallen, the share of the settled cases that bear the statement out
 *  being lower than at the first; and the latest keeping, or `null`. The measure is a dated attachment: it never edits
 *  the statement, is no part of the fingerprint, raises no debt and refuses nothing. None of it depends on which levels
 *  adopted the set, so it tells nobody of an adoption they may not see. */
// canon:s8eqge — A measure never edits the statement
// canon:q38tsa — A measure is reported whichever way it cuts
// canon:ews8td — Decay is loud and never blocking
// canon:47x5ac — The machine never blocks on its own
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export type StatementEvidence = {
  readonly statement: StatementRef;
  readonly asked: MeasureAsked;
  readonly first: Standing | null;
  readonly latest: Standing | null;
  readonly readable: boolean;
  readonly fallen: boolean;
  readonly kept: Kept | null;
};

/** The statement carries no measure, or is not one the caller may see. */
export type EvidenceUnknown = "evidence_unknown";

/** Takes a statement, a position and a limit of 1 to 200, and answers how its evidence stands and a page of the cases
 *  its measure counts now that the caller may see, those the caller may not see left out and not said to be. */
// canon:mqr6sw — Observations the record generates attach to the statements they bear on
export const statementEvidence: Op<
  { readonly set: string; readonly statement: string; readonly after: string | null; readonly limit: number },
  { readonly evidence: StatementEvidence; readonly observations: Page<Observation> },
  ArgumentsMalformed | EvidenceUnknown | PositionMalformed,
  "look"
> = statementEvidenceImpl;

/** The statement's measure has not fallen, or was kept at this standing already. */
export type NothingFallen = "nothing_fallen";

/** The latest standing is not the one the member names: the measure was computed again since, and they read it again. */
export type StandingStale = "standing_stale";

/** Takes a statement whose measure has fallen, the instant of the latest standing as the member read it
 *  (`StatementEvidence.latest`) and a reason, and records that the statement is kept as it is. The member holds
 *  contribute and, for a statement of a project's set, has joined the project. It is not raised again until the share falls below the one kept at. */
// canon:ews8td — Decay is loud and never blocking
// canon:fq134w — A member is not asked the same question twice
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
export const keepStatement: Op<
  { readonly set: string; readonly statement: string; readonly seen: string; readonly reason: string },
  StatementEvidence,
  | ArgumentsMalformed
  | NotAMember
  | EvidenceUnknown
  | PositionCode
  | CapabilityMissing
  | NothingFallen
  | StandingStale
  | ReasonMissing
  | ReasonOver,
  "authored"
> = keepStatementImpl;

/** A position in the feed of statements whose measure fell. Made only by `evidenceFallen`, and opaque as
 *  `DebtFeedPosition` is. */
export type EvidenceFeedPosition = Branded<string, "EvidenceFeedPosition">;

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit, and answers the statements
 *  whose measure fell after it, or that came into force fallen, oldest first, with the position to read after. Each is
 *  in force at a level the call may see, the team's or that of a project in its sight; one in force only elsewhere is
 *  absent, so the feed is read under the context of whoever is to be told. One kept at its standing is absent too. From
 *  `null` it answers every one that stands so now, and a reader whose sight has changed starts again from there. */
// canon:ews8td — Decay is loud and never blocking
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const evidenceFallen: (
  bias: Bias,
  ctx: CallContext,
  after: EvidenceFeedPosition | null,
  limit: number,
) => { readonly fallen: readonly StatementEvidence[]; readonly next: EvidenceFeedPosition | null } = evidenceFallenImpl;

// ---- reading an outside policy ----

/** The longest policy text one reading takes, in characters. */
export const POLICY_TEXT_MAX: 500_000 = POLICY_TEXT_MAXImpl;

/** One sentence of a policy as the machine reads it: a scrutiny or an inference statement it could become (with what an
 *  inference does), without subject or justification, which are a member's; a bar, which belongs to the project's
 *  required strength; or left over, and why: it issues a verdict, it is a claim of a pattern, which must rest on
 *  evidence in this record, or it is none of these. Never a pattern statement. */
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
// canon:mj223e — A statement carrying a required-strength or bar field is refused
export type PolicySentence =
  | {
      readonly reads: "statement";
      readonly text: string;
      readonly kind: "scrutiny" | "inference";
      readonly effect: InferenceEffect | null;
    }
  | { readonly reads: "bar"; readonly text: string }
  | { readonly reads: "left_over"; readonly text: string; readonly why: "verdict" | "pattern" | "neither" };

/** The policy's text is longer than `POLICY_TEXT_MAX`. */
export type PolicyOver = "policy_over";
/** No phrases are held for the team's language, so the machine reads no sentence; a member still may. */
export type LanguageNotHeld = "language_not_held";

/** Takes a policy's text, a position and a limit of 1 to 500, and answers a page of its sentences as the machine reads
 *  them, in order, and how many there are. It writes, installs and adopts nothing. */
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
// canon:e4ec2h — Draft a bias proposal from an outside policy
export const readPolicy: Op<
  { readonly text: string; readonly after: string | null; readonly limit: number },
  { readonly sentences: Page<PolicySentence>; readonly total: number },
  ArgumentsMalformed | PolicyOver | LanguageNotHeld | PositionMalformed,
  "look"
> = readPolicyImpl;

/** What is asked when a policy's reading is asked for: its text, where it comes from, and the project the set would be
 *  for, or `null` for the team. */
export type PolicyAsked = {
  readonly text: string;
  readonly source: PolicySource;
  readonly project: Id<string> | null;
};

/** What a reading of a policy proposes: the set it would open (its title, its project or `null`, its source); each
 *  statement, a scrutiny or an inference; the sentences that are bars; and what the set would not enforce. As proposed,
 *  a statement names no subject and no justification: a member gives both in taking it up. */
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
// canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
export type StatementsProposed = {
  readonly title: string;
  readonly project: Id<string> | null;
  readonly source: PolicySource;
  readonly statements: readonly {
    readonly kind: "scrutiny" | "inference";
    readonly effect: InferenceEffect | null;
    readonly text: string;
    readonly subject: EntityId | null;
    readonly justification: string | null;
  }[];
  readonly bars: readonly string[];
  readonly doesNotEnforce: string | null;
};

/** The proposal is not of its shape, has a text or a list longer than a set's may be, or bars that together are longer
 *  than a policy may be (`POLICY_TEXT_MAX`), holds a pattern statement, a verdict or a threshold among its statements,
 *  or comes with a subject or a justification. */
export type StatementsRefused = "statements_refused";

/** Receives a proposal of statements from a policy, and holds it apart under its own new id, labeled, until a member
 *  takes it up; the same sent twice is held twice. The assistant's is for the project its run is over, or for none,
 *  whatever it says. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
export const proposeStatements: Op<
  Proposed<StatementsProposed>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | StatementsRefused | PositionCode,
  "propose"
> = proposeStatementsImpl;

/** Bias' kind of work, received by `proposeStatements`: a policy read into proposed statements. It does not vouch: a
 *  proposal taken up as it came is refused (`StatementsUnwritten`), since what makes a statement the member's is theirs
 *  to write. */
export const POLICY_STATEMENTS_WORK: WorkKind<PolicyAsked, StatementsProposed> = POLICY_STATEMENTS_WORKImpl;

/** Takes a policy's text, its source and the project (or `null`), and asks for it to be read into proposed statements,
 *  through `kernel/work`: the member does it, or hands it to the assistant. Rung: reversible: what comes of it is set
 *  aside by `setAsideStatements`. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForPolicyReading: Op<
  { readonly text: string; readonly source: unknown; readonly project: string | null },
  { readonly request: WorkRequestId },
  ArgumentsMalformed | NotAMember | PolicyOver | PositionCode | CapabilityMissing | ForeignCode,
  "authored"
> = askForPolicyReadingImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals neither taken up nor set aside, or with `aside` of those set aside, oldest first, each labeled with
 *  who proposed it and whether it is machine work; one for a project the call may not see is neither listed nor
 *  counted, nor is a machine's that no member took up where something is kept from the call that its run had read, but
 *  to whoever set it aside; and why another did is `null` to such a call. By `about`, those alone for projects, or of
 *  runs over questions, named. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openStatementProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<StatementsProposed>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openStatementProposalsImpl;

/** No proposal of that id is held, it is already taken up, or set aside where the act is to set it aside, or it is for a
 *  project the caller may not see. */
export type ProposalUnknown = "proposal_unknown";

/** A proposal's content as a member takes it up: as proposed, and of each statement which of those proposed it came
 *  from, by its position there, from 0 (`from`), or `null` for one the member added. One left out is refused, never read
 *  as `null`. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type StatementsTaken = Omit<StatementsProposed, "statements"> & {
  readonly statements: readonly (StatementsProposed["statements"][number] & { readonly from: number | null })[];
};

/** The proposal is taken up as it came, or a statement kept has no subject or no justification: the member writes
 *  both. */
export type StatementsUnwritten = "statements_unwritten";

/** Takes the acceptance of a proposal, set aside or not, its content with each statement kept given a subject and a justification, and why
 *  the member takes it up, and creates a set at `draft` holding its title, statements, source and what it does not
 *  enforce, as `createBiasSet` does; the bars open no statement. The set's history keeps the proposal, its uptake and
 *  the reason (`SetEntry`). Where the
 *  proposal was machine work and is taken up edited, each text that came from it carries its mark (`MachineDraft`): a
 *  statement that says so (`StatementsTaken`), or that is word for word one proposed. In a member's own words, none
 *  does. It offers and adopts nothing. Rung: reasoned: the proposal is taken up for good, and retiring the set does not
 *  open it again. */
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const acceptStatements: Op<
  Acceptance<StatementsTaken> & { readonly reason: string },
  SetWritten,
  | ArgumentsMalformed
  | NotAMember
  | ProposalUnknown
  | PositionCode
  | CapabilityMissing
  | StatementsUnwritten
  | ReasonMissing
  | ReasonOver
  | SetRefused
  | ForeignCode,
  "authored"
> = acceptStatementsImpl;

/** Takes a proposal and why the member sets it aside (or `null`), and sets it aside: it is no longer open, and it is
 *  kept apart, with who set it aside, when and why, until a member takes it up. It creates no set. Refused as `acceptStatements`
 *  refuses, by the same position and capability. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideStatements: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | ProposalUnknown | PositionCode | CapabilityMissing,
  "authored"
> = setAsideStatementsImpl;
