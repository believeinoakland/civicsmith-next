// The contract of `substrate/organisations`: the organizations and people dimension's lines. It holds the structure of
// bodies and offices, and who held each post, as lines: dated, cited claims between two entities, graded in two parts,
// from a closed list of kinds. A member's own declared tie is an ordinary line on the member's handle, sourced to
// their own declaration, with its narrow sight, widened only by the member's own disclosure to a project or a case's.
// It holds too what sector an organisation is in, where an office comes from and whether an administrator confirmed
// it, and what the assistant proposes in the dimension. What else the record holds of a person is
// `substrate/people`'s, and interest checks are `substrate/interest-checks`'; both stand above and read lines here. It
// reads money for the vendors a tie is matched against, and asks analysis, the inquiry and the projects' owner only
// through the slots below. Team-wide, in the meaning scope.
//
// What each act and read is asked and answers, and the codes by which they refuse, are items of
// `substrate/organisation-forms`, passed on here. Some of their comments tell how a line, a tie or a read behaves: whoever
// changes such a behavior here changes that comment there in the same pull request.
//
// Rule: an office. The office itself is an entity of `substrate/entities`; where it comes from and how it stands is
// held here alone. The latest act governs, and every earlier one is kept.
//
//   state      what moves it on                                    what it counts for
//   seeded     `seedOffices`, from a profile's entry               asserted by the profile's rule
//   named      none here: a member registered the entity           marked as named by a member
//   confirmed  `confirmOffices`, from any other state              an office the team deals with, no longer so marked
//   corrected  `correctOffice`, from any other state, to another   offered no more; whoever named it reads that office
//
// Seeding again changes no state. An office that a corrected one leads to is itself not corrected when the act is
// made, so following one to the next always ends.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { DimensionHold, FindField, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { OutsideReader, RestingReader } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExportClass,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { PartyReader } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Removed,
} from "@civicsmith/substrate-entities";
import type { LineReader, Money, MoneyFactId, PositionReader } from "@civicsmith/substrate-money";
import type {
  AmountRefused,
  ArgumentsMalformed,
  BasisRefused,
  Capacity,
  CitationRefused,
  ContactInText,
  CoverAbsent,
  DateMalformed,
  DemandKindUnlisted,
  DisclosedTie,
  EntityRefused,
  EventUnknown,
  ExpungedDespiteHold,
  HolderAt,
  HypothesesUnreadable,
  HypothesisCited,
  Line,
  LineId,
  LineKind,
  LineSeenBy,
  LineSelf,
  LinesConcerning,
  LineUnknown,
  LineWithdrawn,
  NotAMember,
  NotAnAdministrator,
  NotOwnTie,
  OfficeReading,
  OfficeState,
  OrganisationsProposal,
  OwnTieCode,
  ProceedingParties,
  ProjectNotConcerned,
  ProjectPublished,
  ProjectsUnreadable,
  ProjectUnknown,
  ProposalUnknown,
  RemovedForGood,
  RosterAnswer,
  RowsOver,
  SectorHeld,
  SeededOffice,
  SourceRowRefusal,
  Staffing,
  Structure,
  TextMalformed,
  TieAttestation,
  TieDisclosed,
  TieDisclosure,
  TieNoticed,
  Truncated,
  UnderHoldPosition,
  ValidityMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-organisation-forms";
import type { Time } from "@civicsmith/substrate-time";

import {
  lineSeenBy as lineSeenByImpl,
  linesAboveMark as linesAboveMarkImpl,
  linesConcerning as linesConcerningImpl,
  linesMark as linesMarkImpl,
  peopleWithLines as peopleWithLinesImpl,
  sectorRemovedFor as sectorRemovedForImpl,
  sectorsFor as sectorsForImpl,
} from "./src/above.ts";
import {
  acceptOrganisationsProposal as acceptOrganisationsProposalImpl,
  attestTies as attestTiesImpl,
  careerOf as careerOfImpl,
  confirmOffices as confirmOfficesImpl,
  correctOffice as correctOfficeImpl,
  declareTie as declareTieImpl,
  disclosedTies as disclosedTiesImpl,
  discloseTie as discloseTieImpl,
  EXPORT_CLASSES as EXPORT_CLASSESImpl,
  expunge as expungeImpl,
  holderAt as holderAtImpl,
  importSourceLines as importSourceLinesImpl,
  LINE_ID as LINE_IDImpl,
  LINE_KINDS as LINE_KINDSImpl,
  LINE_ROLES as LINE_ROLESImpl,
  LINE_TYPE as LINE_TYPEImpl,
  linesOf as linesOfImpl,
  linesRemovedOf as linesRemovedOfImpl,
  ORGANISATIONS_FREE_WORDS as ORGANISATIONS_FREE_WORDSImpl,
  ORGANISATIONS_PACKAGE as ORGANISATIONS_PACKAGEImpl,
  ORGANISATIONS_WORK_KINDS as ORGANISATIONS_WORK_KINDSImpl,
  officesAsHeld as officesAsHeldImpl,
  openOrganisationsProposals as openOrganisationsProposalsImpl,
  partiesOf as partiesOfImpl,
  proceedingLinks as proceedingLinksImpl,
  proposeToOrganisations as proposeToOrganisationsImpl,
  readLine as readLineImpl,
  recordLine as recordLineImpl,
  sectorRemoved as sectorRemovedImpl,
  sectorsOf as sectorsOfImpl,
  seedOffices as seedOfficesImpl,
  setAsideOrganisationsProposal as setAsideOrganisationsProposalImpl,
  setSector as setSectorImpl,
  staffingAt as staffingAtImpl,
  structureAt as structureAtImpl,
  tieDisclosuresOf as tieDisclosuresOfImpl,
  tieMatches as tieMatchesImpl,
  tiesOf as tiesOfImpl,
  withdrawLine as withdrawLineImpl,
} from "./src/declare.ts";
import {
  ORGANISATIONS_FIND_FIELDS as ORGANISATIONS_FIND_FIELDSImpl,
  ORGANISATIONS_LOOK_MAX as ORGANISATIONS_LOOK_MAXImpl,
} from "./src/find.ts";
import {
  holderOf as holderOfImpl,
  lastOfficeAct as lastOfficeActImpl,
  lineKinds as lineKindsImpl,
  lineReader as lineReaderImpl,
  officeReadAs as officeReadAsImpl,
  officeReadings as officeReadingsImpl,
  officesReadAlike as officesReadAlikeImpl,
  officesReadAlikeSince as officesReadAlikeSinceImpl,
  officesReadFor as officesReadForImpl,
  overlapKinds as overlapKindsImpl,
  partiesForOf as partiesForImpl,
  partyReader as partyReaderImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerPositionReader as registerPositionReaderImpl,
  registerProjectConcerns as registerProjectConcernsImpl,
  registerRosterSource as registerRosterSourceImpl,
  seededOffice as seededOfficeImpl,
  tieAttestation as tieAttestationImpl,
  tiesConcerning as tiesConcerningImpl,
  tiesMark as tiesMarkImpl,
} from "./src/handle.ts";
import { registerTieItems as registerTieItemsImpl, TIE_ITEMS as TIE_ITEMSImpl } from "./src/items.ts";
import { linesListed as linesListedImpl } from "./src/listed.ts";
import { ORGANISATIONS_READINGS as ORGANISATIONS_READINGSImpl } from "./src/readings.ts";
import { organisationsRebuild as organisationsRebuildImpl } from "./src/rebuild.ts";
import { linesExpungedUnderHold as linesExpungedUnderHoldImpl } from "./src/removed.ts";
import { linesOutside as linesOutsideImpl, linesResting as linesRestingImpl } from "./src/resting.ts";
import { startOrganisations as startOrganisationsImpl } from "./src/start.ts";

// ---- passed on from `substrate/organisation-forms` ----

export type {
  AmountRefused,
  ArgumentsMalformed,
  Attribution,
  BasisRefused,
  BoundAsked,
  Candidate,
  Capacity,
  CitationRefused,
  ContactInText,
  CoverAbsent,
  DateAsked,
  DateMalformed,
  DemandKindUnlisted,
  DisclosedTie,
  DocumentNotInUse,
  EntityRefused,
  EventUnknown,
  ExpungedDespiteHold,
  HolderAt,
  HypothesesUnreadable,
  HypothesisCited,
  Line,
  LineBasis,
  LineBasisAsked,
  LineEnd,
  LineExpunged,
  LineId,
  LineKind,
  LineSeenBy,
  LineSelf,
  LinesConcerning,
  LineUnknown,
  LineWithdrawn,
  NotAMember,
  NotAnAdministrator,
  NotOwnTie,
  OfficeAct,
  OfficeReading,
  OfficeState,
  OrganisationsProposal,
  OwnTieCode,
  PassageOutside,
  PassagesUnreadable,
  PassageUnknown,
  ProceedingParties,
  ProjectNotConcerned,
  ProjectPublished,
  ProjectsUnreadable,
  ProjectUnknown,
  ProposalUnknown,
  RemovedForGood,
  RosterAnswer,
  RosterEntry,
  RosterNotReadCode,
  RowsOver,
  Sector,
  SectorHeld,
  SeededOffice,
  ShownAs,
  SignatoriesUnread,
  SourceLineRow,
  SourceRowRefusal,
  Staffing,
  Structure,
  TableKey,
  TextMalformed,
  TieAttestation,
  TieDisclosed,
  TieDisclosure,
  TieNoticed,
  Truncated,
  UnderHoldPosition,
  ValidityAsked,
  ValidityMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-organisation-forms";

// ---- ids ----

/** A line's id kind: prefix `LIN`, opaque, so a counter tells nothing of the declared ties minted between two lines a
 *  caller sees; a member's declared tie is a line and takes this kind. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINE_ID: IdKind<"LIN"> = LINE_IDImpl;

// ---- binding ----

/** What organisations declares to the store and to ops: its name, the meaning scope, its tables, its id kinds (the
 *  line's, and one whose ids mark its own rows and tell nothing of them) and its dependencies. */
// canon:3yeakw — The registry of people is team-wide
export const ORGANISATIONS_PACKAGE: PackageDeclaration<MeaningScope> = ORGANISATIONS_PACKAGEImpl;

/** Organisations' handle: given by the composition root to the packages that depend on organisations, and through
 *  which the slots below are filled. */
export type Organisations = Branded<object, "Organisations">;

/** Takes a member, and answers the cover an administrator gave them, or `null` where none is given. Made by the
 *  composition root from `kernel/authority`, which organisations imports not; read only to show a tie a member
 *  disclosed at the attribution "cover". */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type CoverReader = (member: Actor) => string | null;

/** What organisations is given at startup: its store handle; its holds on ops, the dimension registry, the record,
 *  the scheduler and work; the handles of entities, time and money; the jurisdiction reader; the cover reader; the
 *  randomness that a secret is drawn from (`expunge`); and the clock. */
export type OrganisationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly jurisdiction: JurisdictionReader;
  readonly cover: CoverReader;
  readonly randomness: Randomness;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what organisations is given; registers its relationship kinds (one per line kind, `holds` one per capacity,
 *  each evidenced and graded, hub bound 1,000; named `line_` and the line's kind, `holds` as `line_holds_` and the
 *  capacity, and these names are kept, since who reads lines there tells one kind from another by them) and its read
 *  with `kernel/dimension` (which never answers or counts a member's declared tie, so no walk, overlap or preset
 *  reaches one), with what organisations answers to a search, which never does either; with `kernel/scheduler` the
 *  consumer `tie-matches` (it matches each member's standing declared ties against every project's concerns, read
 *  through the project reader and money's `factOf`, fetching nothing, and holds each match, idempotently, in its own
 *  table, in a pass that works within its budget at a firing and resumes where it stopped) and `organisations-expunged`
 *  (once a document is expunged, its lines go as by `expunge`, and what else cites it loses the passage; and so does,
 *  where a document stays while its file gives way to a copy (`replaceOriginal` of `kernel/record`), what was read of
 *  it up to then, a line without a word of it). From the moment the document is expunged, or its file gives way, no
 *  read here answers or counts any of that, though a hold may keep it; what is read in the copy is held anew.
 *  It registers its work kinds with `kernel/work`, provides every op below, and returns the handle, or refuses. Called
 *  at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const startOrganisations: (
  start: OrganisationsStart,
) => Outcome<
  Organisations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startOrganisationsImpl;

// ---- the slots organisations declares ----

/** A slot was filled after organisations served its first call, or a one-filler slot was filled twice; registration
 *  is closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and the reader of the caller's position in a project, and registers it; there is one. Filled once
 *  at startup by the composition root with `kernel/authority`'s `positionReader`. A joined participant is one whose
 *  position is `joined` or `owner`, never one who only sees the project; until the reader is filled, only
 *  administrators read the ties disclosed to a project. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export const registerPositionReader: (
  organisations: Organisations,
  reader: PositionReader,
) => Outcome<true, SlotClosed> = registerPositionReaderImpl;

/** One obligation binding a person on a date: the obligation's id, held opaque, and whether the person is its obligor
 *  or its obligee. */
export type Binding = { readonly obligation: Id<string>; readonly as: "obligor" | "obligee" };

/** Obligations' read of what binds a person: takes the call's context, a person and a date, and answers the
 *  obligations binding them then, as the call's sight allows, or refuses with obligations' own code. Asked by
 *  `substrate/people`, whose `registerBindingReader` takes it. */
export type BindingReader = (
  ctx: CallContext,
  person: EntityId,
  at: AsJson<DateTime>,
) => Outcome<readonly Binding[], ForeignCode>;

/** What a roster source is asked: the organisation, the units read with it (its parts as of the date), and the date. */
export type RosterAsk = {
  readonly organisation: EntityId;
  readonly units: readonly EntityId[];
  readonly at: AsJson<DateTime>;
};

/** Each roster a source holds for the units, and each it may not say that of (`RosterNotReadCode`); `removed` is of
 *  any that named one of them. */
export type RostersRead = { readonly rosters: readonly RosterAnswer[] } & Removed;

/** A source of rosters: answers what is asked, or refuses with its owner's code. */
export type RosterSource = (ctx: CallContext, ask: RosterAsk) => Outcome<RostersRead, ForeignCode>;

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** Takes the handle, a source's name and the source, and adds it to what `staffingAt` reads; one per name. Filled at
 *  startup by the composition root with `substrate/datasets`' roster tables, which organisations imports not. Until
 *  one is filled, staffing says the payroll is held as a table, not read. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export const registerRosterSource: (
  organisations: Organisations,
  name: string,
  source: RosterSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerRosterSourceImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which organisations holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. A line, a member's declared
 *  tie included, that names a hypothesis anywhere is refused, and until the test is filled every such write is
 *  refused. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (organisations: Organisations, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** What a project concerns, as its holder reads it for the call: the entities it concerns (its subjects), the money
 *  facts it holds (whose payees are its vendors, read through money's `factOf`), and whether it has published. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export type ProjectConcerns = {
  readonly entities: readonly EntityId[];
  readonly moneyFacts: readonly MoneyFactId[];
  readonly published: boolean;
};

/** Reads projects for organisations: every project the call may see, and what one concerns, or `null` where no project
 *  has that id or the call may not see it. */
export type ProjectConcernsReader = {
  readonly projects: (ctx: CallContext) => readonly Id<string>[];
  readonly concerns: (ctx: CallContext, project: Id<string>) => ProjectConcerns | null;
};

/** Takes the handle and the reader of projects' subjects and money facts, and registers it; there is one. Filled once
 *  at startup by the composition root with `slice/projects`' reader. Until it is filled, no tie is matched and no tie
 *  is disclosed to a project: `tieMatches` and `discloseTie` refuse. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export const registerProjectConcerns: (
  organisations: Organisations,
  reader: ProjectConcernsReader,
) => Outcome<true, SlotClosed> = registerProjectConcernsImpl;

// ---- what organisations offers the slots of lower packages ----

/** Takes the handle, and answers the reader `substrate/money`'s `registerLineReader` is filled with: whether a line is
 *  held, standing, and visible to the call. A member's declared tie is never found by it. */
// canon:8wq35e — A line holds no amount; money given is a money fact
export const lineReader: (organisations: Organisations) => LineReader = lineReaderImpl;

/** Takes the handle, and answers the reader `substrate/contracts`' `registerPartyReader` is filled with, as the
 *  call's sight allows: true where a standing "contracts with" line to or from the contract is held, or a signing
 *  event concerning it names a signatory other than the contract (`substrate/time`'s `eventsConcerning`); false where
 *  neither is; otherwise it refuses, passing time's refusal of the contract's id on. A member's declared tie is never
 *  found by it. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const partyReader: (organisations: Organisations) => PartyReader = partyReaderImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave organisations' kinds: one per line kind but
 *  `holds`, and one per capacity of `holds`. `lines.part_of` is the one kind the composition root gives
 *  `substrate/time`'s `registerGoverningLines`. */
export const lineKinds: (organisations: Organisations) => {
  readonly lines: Readonly<Record<Exclude<LineKind, "holds">, RelationshipKindName>>;
  readonly holds: Readonly<Record<Capacity, RelationshipKindName>>;
} = lineKindsImpl;

/** Takes the handle, and answers the kinds an overlap shares a node through, which the composition root gives
 *  `substrate/ties`' `registerOverlapKinds`: every `holds` kind (a post, an employer), `seat_on`, `belongs_to` (a
 *  board, a membership), `educated_at` (a school), `related_to` and `associate_of` (a stated tie). */
// canon:03dfck — The people ladder
export const overlapKinds: (organisations: Organisations) => readonly RelationshipKindName[] = overlapKindsImpl;

// ---- lines ----

/** The kinds, in the order above. */
export const LINE_KINDS: readonly LineKind[] = LINE_KINDSImpl;

/** The roles a line of each kind may carry, each a closed list: reports to (administrative, functional, budgetary);
 *  contracts with (the contracting parties' roles); acts for (lobbyist, agent, counsel); party to (a party's role in
 *  a proceeding). */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
export const LINE_ROLES: Readonly<Partial<Record<LineKind, readonly string[]>>> = LINE_ROLESImpl;

// ---- what organisations' acts take from outside ----

export type { PassageAsked } from "@civicsmith/substrate-money";

// ---- acts on lines ----

/** Takes a kind, two entities, a role, a capacity and a title (where the kind takes them), a validity and a basis, and
 *  records the line, as the caller's act; its grade is earned from its basis and the ends' resolutions, never given.
 *  A passage must lie in a document in use and inside it; where the record cannot tell whether it is inside, the line
 *  is recorded and its basis says so (`HeldPassage`), as every act below that takes a passage does.
 *  The machine never writes one through this op. A member's declared tie is not recorded here. Rung: reversible, by
 *  `withdrawLine`. */
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
// canon:dq4rvd — A holder is one person entity across every role, never text on an office
// canon:645961 — A credential's number lives on the issuer's identifier of the person
// canon:nb5m8x — Any line from a name match is a member's decision
// canon:t27rzp — No free-text biography and no second home for one fact; a gift is never also a line
export const recordLine: Op<
  {
    readonly kind: string;
    readonly from: string;
    readonly to: string;
    readonly role: string | null;
    readonly capacity: string | null;
    readonly title: string | null;
    readonly valid: unknown;
    readonly basis: unknown;
  },
  { readonly line: LineId },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | EntityRefused
  | LineSelf
  | ValidityMalformed
  | EventUnknown
  | CitationRefused
  | BasisRefused
  | AmountRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = recordLineImpl;

/** Takes a line and a reason, and withdraws it, the withdrawal kept with its author; nothing is deleted. A member's
 *  declared tie is withdrawn by its member or an administrator. */
export const withdrawLine: Op<
  { readonly line: string; readonly reason: string },
  { readonly line: LineId },
  ArgumentsMalformed | NotAMember | TextMalformed | LineUnknown | LineWithdrawn,
  "authored"
> = withdrawLineImpl;

/** Takes rows a source system holds (at most 500; seats and their holders from a legislative system's own records),
 *  and records a line from each row an identifier backs, asserted by a system rule and marked machine-written. A row
 *  already held that states the same is listed, not written twice. One that now states another end, role, capacity or
 *  period than the line standing from it corrects that line: a new line takes its place (`corrected`), the one before
 *  (`before`) is kept as withdrawn, naming what replaced it, and `kernel/record`'s cascade flags what cites it, its
 *  source having said something new; a row refused leaves the line as it stands. A line a source no longer lists stays.
 *  The days of a period are compared as the source writes them, whatever zone the caller reads them in. A line a member
 *  withdrew stays withdrawn while its row states the same, and is listed as `held`; a row that then states otherwise is
 *  written as a new line. Once a line from a row was expunged, no new line is written from that row, whatever it states;
 *  what still stands from it stays, and a member may record another line. Rows two of which carry one system and key are refused (`arguments_malformed`), since neither
 *  is the later.
 *
 *  `mark` is an opaque text of the caller's own, of at most 200 characters, one for each handing on of one set of rows;
 *  left out or `null`, there is none. A line written under a mark, or that a row is listed as `held` by,
 *  is kept with it, in the same transaction as what is written. So a caller
 *  that was stopped before it kept the answer gives the same rows again under the same mark, and is told also of each
 *  line written from them under it before, once: as `written`, or as `corrected` with `before`, and not as `held`; as
 *  `written` too where the one before was expunged since or may not be seen. A row that states what the last line
 *  it was written as or `held` by under the mark states writes nothing again, whatever another import wrote since, and
 *  is told as `held` by that line where it was then; one that states otherwise is answered besides as
 *  any row is, so one key can be answered more than once. What was written under another mark, or none, is told as
 *  without one. A line expunged leaves no mark, and no read tells one.
 *
 *  Pushed down by the slice that reads the source. It carries no rung, on the ground of machinery. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export const importSourceLines: Op<
  { readonly rows: readonly unknown[]; readonly mark?: string | null },
  readonly (
    | { readonly key: string; readonly written: LineId }
    | { readonly key: string; readonly held: LineId }
    | { readonly key: string; readonly corrected: LineId; readonly before: LineId }
    | { readonly key: string; readonly refused: SourceRowRefusal; readonly detail: string | null }
  )[],
  ArgumentsMalformed | RowsOver,
  "authored"
> = importSourceLinesImpl;

/** Takes an organisation (an entity of kind institution, body or movement), a sector and the passage that states it (or
 *  `null` for a member's word), and sets its sector, as the caller's act. It records what the passage, or the member,
 *  says the sector is. It carries no rung, on the ground of an observation. */
// canon:kk7x03 — Every organization carries a sector from a closed list
export const setSector: Op<
  { readonly entity: string; readonly sector: string; readonly basis: unknown },
  SectorHeld,
  ArgumentsMalformed | NotAMember | EntityRefused | VocabularyUnknown | CitationRefused,
  "authored"
> = setSectorImpl;

/** Takes an organisation, and answers its sector acts as the call's sight allows (an act from a passage only where the
 *  call may see its document), latest first, every earlier one kept; the first governs for the call, and none is
 *  answered where none is set. `sectorRemoved` tells whether a later one went. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const sectorsOf: Op<
  { readonly entity: string },
  readonly SectorHeld[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = sectorsOfImpl;

/** Takes an organisation, and answers what the call is told went from its sector (`Removed`), until somebody sets it
 *  after: an earlier act governs meanwhile, or none. */
export const sectorRemoved: Op<{ readonly entity: string }, Removed, ArgumentsMalformed | EntityRefused, "look"> =
  sectorRemovedImpl;

/** Takes nothing, and creates, for each office entry the active profiles hold that no `SeededOffice` row keys yet, an
 *  office entity in `substrate/entities` and its `SeededOffice` row; idempotent: each entry is claimed before its
 *  entity is created, so two calls never create one twice, and a call stopped partway is completed by the next. The
 *  entity's creation refuses as `createEntity` does. Admitted to an administrator's session, at setup and after a
 *  profile changes. It carries no rung, on the ground of machinery. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:r4ymb1 — An office is an entity distinct from its holder
export const seedOffices: Op<
  Record<never, never>,
  { readonly created: readonly SeededOffice[]; readonly held: number },
  NotAnAdministrator | TextMalformed,
  "authored"
> = seedOfficesImpl;

/** Takes an office, and answers its `SeededOffice` row, or `null` when a member created it. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export const seededOffice: (organisations: Organisations, ctx: CallContext, office: EntityId) => SeededOffice | null =
  seededOfficeImpl;

/** Takes up to 200 offices, and answers how each stands (`OfficeState`), in the order given. An id that names no
 *  office is refused. */
// canon:8a58kc — Places and offices
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export const officesAsHeld: Op<
  { readonly offices: readonly string[] },
  readonly OfficeState[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = officesAsHeldImpl;

/** Takes up to 200 offices, one or the whole list a team is shown, and confirms each as it stands, seeded, named by a
 *  member or corrected before, as the caller's act; all or none. One already confirmed is left as it is. An office
 *  that an administrator adds is confirmed by this act too. Rung: reversible, by `correctOffice`. */
// canon:8a58kc — Places and offices
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const confirmOffices: Op<
  { readonly offices: readonly string[] },
  readonly OfficeState[],
  ArgumentsMalformed | NotAnAdministrator | EntityRefused,
  "authored"
> = confirmOfficesImpl;

/** Takes an office and the office it really is, and corrects the first to the second, as the caller's act: nothing is
 *  merged, and what cites the first still does. Refused where either is no office, both are one, or the second is
 *  itself corrected; the detail names the end. Rung: reversible, by `confirmOffices`. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const correctOffice: Op<
  { readonly office: string; readonly to: string },
  OfficeState,
  ArgumentsMalformed | NotAnAdministrator | EntityRefused,
  "authored"
> = correctOfficeImpl;

/** Takes the handle and an office, and returns the office to read in its place, the last that corrections lead to, or
 *  itself (rule: an office). It answers at once. Internal: it applies no sight. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officeReadAs: (organisations: Organisations, office: EntityId) => EntityId = officeReadAsImpl;

/** Takes the handle and an office, and answers at once every office that `officeReadAs` answers the same for, itself
 *  among them. Internal: it applies no sight. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officesReadAlike: (organisations: Organisations, office: EntityId) => readonly EntityId[] =
  officesReadAlikeImpl;

/** Takes the handle, an office and the place of an act (`lastOfficeAct`), and answers at once every other office that an
 *  act after that one made be read as the same as this (`officesReadAlike`), though a later act parted them again: each
 *  once, in the order it first came so. One read as the same at that place already is answered only where the two were
 *  parted since and an act joined them again; one that was only parted from it, never. So a correction gives, for each
 *  of the two, the offices the other was then read as one with, and no other act gives any. For an id that no correction
 *  names it is empty, and it never holds more than the offices that corrections name. By it a package above that keeps
 *  which offices were read as one with another knows of one joined and parted between two looks. Internal: it applies
 *  no sight, since neither an office nor an act on one is hidden (`officesAsHeld`). */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const officesReadAlikeSince: (
  organisations: Organisations,
  office: EntityId,
  act: number,
) => readonly EntityId[] = officesReadAlikeSinceImpl;

/** Takes the handle and an office, and answers at once every office that was read in its place, in order: itself first,
 *  and last the one `officeReadAs` gives now. An entry is added only where an act made it read as another, so whoever
 *  keeps how long the list was knows how often that changed since; it is the same in a team's copy put back. It
 *  applies no sight, since none is hidden (`officesAsHeld`). */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officesReadFor: (organisations: Organisations, office: EntityId) => readonly EntityId[] =
  officesReadForImpl;

/** What `officesReadFor` answers, each with its act, by which whoever keeps what two offices came to can tell whether
 *  they were read as one all the while. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officeReadings: (organisations: Organisations, office: EntityId) => readonly OfficeReading[] =
  officeReadingsImpl;

/** The place of the last act on any office, 0 for none: while it is the same, every office is read as it was. */
export const lastOfficeAct: (organisations: Organisations) => number = lastOfficeActImpl;

// ---- reads of lines and structure ----

/** Takes a line, and answers it, as the call's sight allows; a member's declared tie only to its own sight
 *  (`LineEnd`). A bound set by an event that is lost to the call, withdrawn for it before another was joined into it
 *  (`eventLost` of `substrate/time`), has an empty `event` and no `at`: it is stated, and can't be told, and the event is
 *  named nowhere. So it is in every read of lines. */
export const readLine: Op<{ readonly line: string }, Line, ArgumentsMalformed | LineUnknown, "look"> = readLineImpl;

/** Takes an entity, the kinds (or `null` for all), the direction (from it, to it, or both), whether withdrawn lines
 *  are listed, a position and a limit (at most 500), and answers a page of its lines, in the order recorded, never a
 *  member's declared tie (`LineEnd`); the position is the last line answered, so it counts nothing withheld. Here, as
 *  in each read below, `removed` is of every line at the entity asked and of the events that bound them, and on a page
 *  the first alone gives it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:g7n2jv — Lines are not walked by this dimension; every chain is a preset of the one exploration
export const linesOf: Op<
  {
    readonly entity: string;
    readonly kinds: readonly string[] | null;
    readonly direction: "from" | "to" | "both";
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Line> & Removed,
  ArgumentsMalformed | EntityRefused | VocabularyUnknown | PositionMalformed,
  "look"
> = linesOfImpl;

/** Takes an entity, a date and the structure kinds (or `null` for all), and answers its structure as of the date. */
// canon:2ks885 — The organizations ladder
export const structureAt: Op<
  { readonly entity: string; readonly at: unknown; readonly kinds: readonly string[] | null },
  Structure,
  ArgumentsMalformed | EntityRefused | VocabularyUnknown | DateMalformed,
  "look"
> = structureAtImpl;

/** Takes an office (an entity of kind `office`) and a date, and answers who held it then, read over its `holds` lines
 *  alone, never a member's declared tie (`LineEnd`). */
// canon:0nexhf — From a name to a holder
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:qkn2ce — Holder
export const holderAt: Op<
  { readonly office: string; readonly at: unknown },
  HolderAt,
  ArgumentsMalformed | EntityRefused | DateMalformed,
  "look"
> = holderAtImpl;

/** Takes the handle, the call's context, an office and a date, and answers who held it then, as `holderAt` does. Read
 *  by the packages above that need an office's holder (`substrate/obligations`). */
// canon:1b822g — An event's participants are those a document states, never filled in from the office's holder
export const holderOf: (
  organisations: Organisations,
  ctx: CallContext,
  office: EntityId,
  at: AsJson<DateTime>,
) => Outcome<HolderAt, EntityRefused | DateMalformed> = holderOfImpl;

/** Takes a proceeding (an entity of kind `proceeding`) and a date (or `null` for every party ever held), and answers
 *  its parties, each with its role and line, and those undetermined on the date. */
export const partiesOf: Op<
  { readonly proceeding: string; readonly at: unknown },
  ProceedingParties,
  ArgumentsMalformed | EntityRefused | DateMalformed,
  "look"
> = partiesOfImpl;

/** Takes the handle, the call's context, a proceeding and a date (or `null`), and answers its parties as `partiesOf`
 *  does. Read by `substrate/judgments`, whose read of a proceeding carries its parties by role. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const partiesFor: (
  organisations: Organisations,
  ctx: CallContext,
  proceeding: EntityId,
  at: AsJson<DateTime> | null,
) => Outcome<ProceedingParties, EntityRefused | DateMalformed> = partiesForImpl;

/** Takes a proceeding, and answers its links to other proceedings, each with its kind, direction and line. */
export const proceedingLinks: Op<
  { readonly proceeding: string },
  Truncated &
    Removed & {
      readonly links: readonly {
        readonly kind: LineKind;
        readonly direction: "out" | "in";
        readonly other: EntityId;
        readonly line: Line;
      }[];
    },
  ArgumentsMalformed | EntityRefused,
  "look"
> = proceedingLinksImpl;

/** Takes a person, and answers their career: every `holds`, `belongs_to`, `educated_at` and `credentialed_by` line
 *  from them, in the order of their validity's start (lines starting together by id), undated ones last; never a
 *  member's declared tie (`LineEnd`). The position is the last line answered, so a line recorded between pages moves
 *  no other. */
// canon:f85s4t — Every fact about a person lives with its one owner
export const careerOf: Op<
  { readonly person: string; readonly after: string | null; readonly limit: number },
  Page<Line> & Removed,
  ArgumentsMalformed | EntityRefused | PositionMalformed,
  "look"
> = careerOfImpl;

/** Takes an organisation (an entity of kind institution, body or movement) and a date, and answers its staffing then:
 *  its parts and their `holds` lines read up to the fan-out bound in all, saying so where cut. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export const staffingAt: Op<
  { readonly organisation: string; readonly at: unknown },
  Staffing,
  ArgumentsMalformed | EntityRefused | DateMalformed,
  "look"
> = staffingAtImpl;

// ---- what the packages above read here ----

/** Takes the handle, the call's context, an entity, line kinds, the direction (from it, to it, or both), the id of the
 *  line to read after (or `null` for the start; one that the call may not see is refused as one never made) and a limit
 *  (1 to 1,000), and answers the entity's standing lines of those kinds that the call may see; none for an entity no
 *  line names. Never a member's declared tie. For the packages above that read in the middle of their own work, where
 *  an op can't be waited for, a scheduled run's among them. */
export const linesConcerning: (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
  kinds: readonly LineKind[],
  direction: "from" | "to" | "both",
  after: string | null,
  limit: number,
) => Outcome<LinesConcerning, ArgumentsMalformed | PositionMalformed> = linesConcerningImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of the people from whom a standing line leads that the call may see, in the order of their ids as
 *  text. A member's declared tie leads from no one here. Read by the scheduled run of `substrate/interest-checks`. */
export const peopleWithLines: (
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<EntityId>, ArgumentsMalformed | PositionMalformed> = peopleWithLinesImpl;

/** Takes the handle, the call's context and an organisation, and answers its sector acts as `sectorsOf` does. `sectorRemovedFor`
 *  tells whether a later one went. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const sectorsFor: (organisations: Organisations, ctx: CallContext, entity: Id<string>) => readonly SectorHeld[] =
  sectorsForImpl;

/** What `sectorRemoved` tells, read without waiting. */
export const sectorRemovedFor: (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
) => Removed["removed"] = sectorRemovedForImpl;

/** Takes the handle, and answers a mark of the lines and sectors held, opaque: another once a line was recorded,
 *  corrected, withdrawn or expunged, or a sector set, and the same while none was. No declared tie ever moves it. By
 *  it a scheduled run above knows that there is more to read. Internal: it applies no sight, and is told to nobody. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const linesMark: (organisations: Organisations) => string = linesMarkImpl;

/** Takes the handle and a body, and answers at once a mark of the lines that put it under another (`part_of`,
 *  `acts_for`), opaque: another once one was recorded from it, or one of them was corrected, withdrawn or expunged, or
 *  went with a file that gave way, and the same while none was. It is never again one it was before, so one recorded and withdrawn between two looks is
 *  told too. What is kept of a line expunged doesn't say its kind, so expunging any line that led from the body moves
 *  it. For an id that no line names it is a mark like any other. In a team's copy put back it is the same, but where the
 *  copy left out what is kept of the lines expunged. By it a package above that rests on what a body is part of or acts
 *  for knows that this may have changed. Internal: it applies no sight, and is told to nobody, so that no caller learns
 *  by it of a line they may not see, nor that there is one: whoever holds a mark with the body's id could find by trial
 *  whether it has any. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const linesAboveMark: (organisations: Organisations, body: Id<string>) => string = linesAboveMarkImpl;

/** Takes the handle and a line's id, and answers what the line is seen by, a withdrawn one too, and one since
 *  expunged by what was kept of it; `null` for no line, for a member's declared tie, and for a line that went with a file
 *  that gave way, of which nothing is kept, so that nobody sees what rests on it. Read by `substrate/people`,
 *  whose identity claims name lines, so that a line's expunging opens no claim it hid. Internal: it applies no sight,
 *  and is told to nobody. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const lineSeenBy: (organisations: Organisations, line: Id<string>) => LineSeenBy | null = lineSeenByImpl;

// ---- what organisations answers to a search ----

/** The record type a line is answered to a search as; a member's declared tie never is. */
export const LINE_TYPE: ObjectTypeName = LINE_TYPEImpl;

/** The most records the caller may see that one look of a search, a count or "find in this" goes through; past it the
 *  answer says it is bounded. Records the caller may not see, members' declared ties among them, are never counted
 *  towards it. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const ORGANISATIONS_LOOK_MAX: 2000 = ORGANISATIONS_LOOK_MAXImpl;

/** The fields a search may ask. Of a line: its `line_kind`, `role`, `capacity` and `title`, the entities it is `from`
 *  and `to`, its `grade`, and when it was `recorded`.
 *
 *  Only standing lines are answered, each as the call's sight allows. Their texts are a line's title and stated
 *  testimony. The days asked are set against each one's validity, a bound not stated leaving it undetermined; a line
 *  whose events have since moved its end before its start is answered with neither bound. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export const ORGANISATIONS_FIND_FIELDS: readonly FindField[] = ORGANISATIONS_FIND_FIELDSImpl;

// ---- members' declared ties ----

/** Takes an entity, a line kind of a person's family (or `holds`, with its capacity, for an employer), a note in the
 *  member's own words and the attribution its disclosure takes, and records the caller's own tie as a line from their
 *  handle to the entity, sourced to their own declaration (their testimony, at D). Nobody declares another's; the
 *  machine declares none. */
// canon:0acjgk — Each member declares their own ties; nobody declares another's
// canon:yd7a3e — Members are pseudonymous, carry no legal name, and their ties are recorded only by their own act
// canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
// canon:kp8tka — Member tie
export const declareTie: Op<
  {
    readonly entity: string;
    readonly kind: string;
    readonly capacity: string | null;
    readonly note: string;
    readonly attribution: string;
  },
  { readonly line: LineId },
  | ArgumentsMalformed
  | NotAMember
  | EntityRefused
  | VocabularyUnknown
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = declareTieImpl;

/** Takes a member (or `null` for the caller), and answers their declared ties, withdrawn ones included. Seen by that
 *  member and by administrators, never by a caller of the assistant's class; any other caller is answered exactly as
 *  for a member with none. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const tiesOf: Op<{ readonly member: string | null }, readonly Line[], ArgumentsMalformed, "look"> = tiesOfImpl;

/** Takes the handle, the call's context, a member and entities (a case's subjects and the vendors its money facts
 *  name), and answers the member's standing ties to any of them, each with the attribution its disclosure takes. A tie
 *  declared to an office corrected since, or to the one it really is, is to both; the line names whom it was declared to. Read
 *  by the slice that publishes, to disclose them; answered only where the call may see the member's ties: that member's
 *  or an administrator's, in their own session or made for them while they are away. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const tiesConcerning: (
  organisations: Organisations,
  ctx: CallContext,
  member: Actor,
  entities: readonly EntityId[],
) => readonly Line[] = tiesConcerningImpl;

/** Takes a work product and the entities it names (its subjects and the vendors named in its money facts), and
 *  records the caller's attestation that they hold no undeclared tie to any, as their own act; answers it with their
 *  declared ties to those entities, to be disclosed. It is held for one member and one work product, and a later one
 *  for the same two takes the place of the earlier. So whoever publishes names as the work product one edition, by an
 *  id no other edition has, never the case: each of a case's owners then attests for themself, and what was attested
 *  for an edition already published stands when the next is attested. A package calls it through `kernel/ops`'
 *  `call`, with the context of the act in which the member says so, their own session's; it commits by itself, before
 *  that act does. It records what the member says. It carries no rung, on the ground of an observation. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export const attestTies: Op<
  { readonly work: string; readonly entities: readonly string[] },
  { readonly attestation: TieAttestation; readonly ties: readonly Line[] },
  ArgumentsMalformed | NotAMember | EntityRefused,
  "authored"
> = attestTiesImpl;

/** Takes the handle, the call's context, a work product and a member, and answers the member's attestation for it, or
 *  `null`. Read by the slice that publishes before it starts. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export const tieAttestation: (
  organisations: Organisations,
  ctx: CallContext,
  work: Id<string>,
  member: Actor,
) => TieAttestation | null = tieAttestationImpl;

/** Takes one of the caller's standing declared ties, a project whose sight the call holds and that concerns the tied
 *  entity (among its entities, or the payee of a money fact it holds), and an attribution, and discloses the tie to
 *  that project's participants at that attribution, as the caller's own act in their own session, before the project
 *  publishes. Nobody else discloses a member's tie, an administrator included; the machine and the assistant never do.
 *  Without this act the tie keeps its narrow sight. No act takes a disclosure back, and what was read can't be called
 *  back. Rung: terminal. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:0acjgk — Each member declares their own ties; nobody declares another's
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const discloseTie: Op<
  { readonly tie: string; readonly project: string; readonly attribution: string },
  TieDisclosure,
  | ArgumentsMalformed
  | NotAMember
  | LineUnknown
  | NotOwnTie
  | LineWithdrawn
  | ProjectsUnreadable
  | ProjectUnknown
  | ProjectNotConcerned
  | ProjectPublished
  | VocabularyUnknown
  | CoverAbsent
  | TieDisclosed,
  "authored"
> = discloseTieImpl;

/** Takes a member (or `null` for the caller), and answers their disclosures, oldest first. Seen by that member and by
 *  administrators, never by a caller of the assistant's class; any other caller is answered exactly as for none. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const tieDisclosuresOf: Op<
  { readonly member: string | null },
  readonly TieDisclosure[],
  ArgumentsMalformed,
  "look"
> = tieDisclosuresOfImpl;

/** Takes a project, and answers the ties disclosed to it, each as a `DisclosedTie`: to a caller who has joined the
 *  project (`registerPositionReader`) or who administers, and never to a caller of the assistant's class, who is
 *  answered, as any other caller, exactly as for none. The one read that widens a tie's sight by a member's act. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const disclosedTies: Op<{ readonly project: string }, readonly DisclosedTie[], ArgumentsMalformed, "look"> =
  disclosedTiesImpl;

/** Takes the handle and a project, and answers at once a mark of the ties disclosed to it, opaque: another once one was
 *  disclosed, or a disclosed tie was corrected, withdrawn or expunged, and the same while none was. It is never again
 *  one it was before, not even where a tie disclosed since was expunged. Ties leave with no copy, so in a team's copy
 *  put back it is another where any had been disclosed, and else the same. By it a package above that rests on what
 *  `disclosedTies` told knows that it may tell otherwise. Internal: it applies no sight, and is told to nobody. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const tiesMark: (organisations: Organisations, project: Id<string>) => string = tiesMarkImpl;

/** Takes a member (or `null` for the caller), a position and a limit (at most 500), and answers a page of what the
 *  machine noticed matching their standing declared ties: seen by that member and by administrators, never by a caller
 *  of the assistant's class, any other caller answered exactly as for none; only for a project the call's sight holds,
 *  and only where it may see every money fact cited. No participant switches it off: it reaches no one else. A position
 *  is the last match's key, so it tells nothing of those withheld; one naming a match not shown to the call, or no
 *  longer raised, a withdrawn tie's among them, is refused as one never made. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const tieMatches: Op<
  { readonly member: string | null; readonly after: string | null; readonly limit: number },
  Page<TieNoticed>,
  ArgumentsMalformed | PositionMalformed | ProjectsUnreadable,
  "look"
> = tieMatchesImpl;

/** The kind of item organisations puts before members, for the composition root to bind to the catalog: one, a
 *  Noticed item for each project and each entity that a member's standing ties meet there (`TieNoticed`), told to
 *  that member and to administrators and seen by nobody else. It rests on the matches that `tieMatches` answers the
 *  call, and there is none without one, so that no project and no money fact hidden from the call raises one. It
 *  names the ties, the member, the project and at most 100 of the money facts of those matches, all counted, and is
 *  raised when the first of those matches was noticed. It stays while one does, the project told of the tie or not.
 *  No project sets it aside, and each may mute it for themself. It leads its member to `discloseTie`, while that can
 *  still be done, and doesn't stand for the attestation. Its key is made at random, so that what is kept of a mute
 *  tells of none, and stays the same while any tie of the member's to that entity is held, a withdrawn one too. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:m3nb22 — A count is a disclosure
export const TIE_ITEMS: readonly [ItemKind<OwnTieCode>] = TIE_ITEMSImpl;

/** Takes the handle and organisations' hold on the catalog of items, bound with `TIE_ITEMS`, and registers the
 *  producer that raises them; or refuses as `registerItemProducer` does. Until the project reader is filled
 *  (`registerProjectConcerns`) it answers `ProjectsUnreadable`, and never that there are none. Called once by the
 *  composition root, at startup. */
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
export const registerTieItems: (
  organisations: Organisations,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageDeclaration<MeaningScope>["name"] }
> = registerTieItemsImpl;

// ---- expunging and export ----

/** Takes a line (`{ line }`) and a ground, and expunges the line through `kernel/store`, leaving a tombstone and
 *  never the content, as the act of a named member in their own session, the authority that releases and redacts;
 *  never a machine's. Beside the tombstone is kept which entity the line led from and by which documents and events
 *  it was seen (`linesRemovedOf`, `lineSeenBy`), and of one from a source's row a digest of the row's system and key
 *  under a secret of the team's copy, by which `importSourceLines` doesn't write it again; and nothing else it said, the proposal it was taken up from
 *  expunged with it. Of a member's declared tie not even that is kept.
 *  Expunging one expunges its disclosures and what the machine noticed of it. A line belongs to no one bundle, so the
 *  hold asked is any in place. While one is, a line given in confidence goes out of sight at once as any does, and the
 *  store keeps a copy that nobody can open but a lawyer, by `slice/held-copies`, until a day after the last hold has
 *  ended; it is refused only where the holds can't be read. The other three grounds proceed, with the hold recorded on
 *  the tombstone as the store judges it, which `linesExpungedUnderHold` tells the package that keeps the holds, for those
 *  owed word of it: this act tells no one. A correction is a withdrawal, not this. Rung: terminal. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expunge: Op<
  { readonly item: unknown; readonly ground: ExpungeGround },
  { readonly expunged: true },
  ArgumentsMalformed | NotAMember | LineUnknown | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeImpl;

/** Takes an entity, a position and a limit (at most 500), and answers a page of the lines leading from it that were
 *  expunged, latest first, each to a call that might see the line if it still stood: one that sees each document and
 *  event it was seen by, a document since removed as it was limited when it went, and one purged seen by nobody. The
 *  entity a line led to is told nothing: told of at both, one removal would say that the two were joined. Nobody is
 *  told of a member's declared tie, of a line that went with a file that gave way, or of one whose document a
 *  copy put back brought expunged, its limits unknown; and what is withheld is neither counted nor hinted at by a
 *  position. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const linesRemovedOf: Op<
  { readonly entity: string; readonly after: string | null; readonly limit: number },
  Page<RemovedForGood>,
  ArgumentsMalformed | EntityRefused | PositionMalformed,
  "look"
> = linesRemovedOfImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns those of
 *  this package's expungings, in order, each act once, for the package that keeps the holds, which alone can tell the
 *  hold's placer and the administrators. A member's declared tie is among them, as any line, and nothing says that it
 *  was one; and so is, once, what was read of a file that gave way, and each proposal whose machine's words went. `next` is the position to read after, the one given where none is returned. A copy put back
 *  holds no answer of the hold's, so in it each of those made before reads `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const linesExpungedUnderHold: (
  organisations: Organisations,
  after: UnderHoldPosition | null,
  limit: number,
) => { readonly expunged: readonly ExpungedDespiteHold[]; readonly next: UnderHoldPosition | null } =
  linesExpungedUnderHoldImpl;

/** The kinds of record this dimension holds, each with its export class: lines are exported, each with its citation,
 *  and so are the acts on sectors and offices, the offices seeded and what the assistant proposed; members' declared
 *  ties, their disclosures and what the machine noticed of them never; members' attestations on ties, and whom a line
 *  removed for good led from, to administrators alone. Read by the slice that exports or shares a pack. Declared ties
 *  are kept in tables apart from every other line's, so each table holds one class. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:gmza1f — Each fact about a person travels to another team with its citation
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const EXPORT_CLASSES: Readonly<
  Record<
    | "line"
    | "line_removed"
    | "sector"
    | "seeded_office"
    | "office_act"
    | "member_tie"
    | "tie_disclosure"
    | "tie_noticed"
    | "tie_attestation"
    | "proposal",
    ExportClass
  >
> = EXPORT_CLASSESImpl;

/** What organisations' rows name, for an export, stated for each table whose rows travel: no history, file or text.
 *  The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ORGANISATIONS_READINGS: OwnerReadings = ORGANISATIONS_READINGSImpl;

/** What is done once a team's copy is put back: it finds which lines `linesRemovedOf` tells nobody of. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const organisationsRebuild: (organisations: Organisations) => OwnerRebuild = organisationsRebuildImpl;

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told
 *  what here rests on documents that are about to be limited to some projects, by no edge of the record. A line is
 *  seen only with every document and event it names, so one that names nothing besides goes with the documents. What
 *  counts is what is left behind: each standing line that names one of them, or an event that goes with them, beside
 *  something that does not; each standing money fact from elsewhere that concerns a line that goes; and what cites,
 *  outside those projects, a line that goes. It answers `null` where such a money fact is from a table whose binding
 *  names no document, for which alone the context is asked. A member's declared tie names no document, and is never
 *  told. The composition root gives the reader to `intake/withholding`'s `registerRestingReader`, and names this package
 *  among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const linesResting: (organisations: Organisations, whole: () => CallContext) => RestingReader = linesRestingImpl;

/** Takes the handle, and returns the reader of how a line stands with whoever sees none of the projects named once
 *  the documents asked are limited to them: a withdrawn one as a standing one, and one not held `apart`, as is a
 *  member's declared tie, which names no document. For the packages above, whose own records name them. Internal: it
 *  applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const linesOutside: (organisations: Organisations) => OutsideReader = linesOutsideImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of the standing lines the call may see, in the order of their ids as text, whatever the call's class:
 *  for the rendering of an export, which cites each by its id. Never a member's declared tie, whoever calls. One it may
 *  not see, and one withdrawn, is passed over and not said to be; one recorded behind the position while the listing
 *  goes on is not in it. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const linesListed: (
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<Line>, ArgumentsMalformed | PositionMalformed> = linesListedImpl;

// ---- what the assistant proposes ----

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. The assistant's is told only to a call that sees the project its run is over, and no match of
 *  its earns the grade of a member's own word (`arguments_malformed`). Members'
 *  ties, source links and a hidden project's rows are never in what the assistant reads. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const proposeToOrganisations: Op<
  Proposed<OrganisationsProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | EntityRefused | CitationRefused,
  "propose"
> = proposeToOrganisationsImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, oldest first, each labeled with who proposed
 *  it and whether it is machine work; one that names anything the call may not see is neither listed nor counted. By
 *  `about`, those alone of runs over projects or questions named. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openOrganisationsProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<OrganisationsProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openOrganisationsProposalsImpl;

/** Takes the acceptance of a proposal, set aside or not, and performs the act it proposes as the member's own, the
 *  uptake kept, after `kernel/work`'s `judgeUptake`: a person through `substrate/entities`' `createEntity`, a line
 *  through `recordLine`, each refusing as that act does; a match becomes an identity claim only with the member's basis
 *  and grade, in `substrate/people`'s `claimIdentity`, so accepting it makes nothing. It weighs as the heaviest of the
 *  acts it performs, `createEntity`, though a line can be withdrawn by `withdrawLine`: it carries no rung, on the
 *  ground of an observation. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const acceptOrganisationsProposal: Op<
  Acceptance<OrganisationsProposal>,
  { readonly made: EntityId | LineId | null },
  | ArgumentsMalformed
  | NotAMember
  | ProposalUnknown
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | EntityRefused
  | LineSelf
  | ValidityMalformed
  | EventUnknown
  | CitationRefused
  | BasisRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = acceptOrganisationsProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open, and it is kept apart with who set it
 *  aside, when and why, until a member takes it up. Refused, as its acceptance is, where it is not held, is already
 *  taken up or set aside, or names something the caller may not see. A reason that begins with a web address is
 *  `text_malformed`; any other that isn't taken is `arguments_malformed`. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideOrganisationsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideOrganisationsProposalImpl;

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`, and the rule of its head): the
 *  name of a person, which nothing here holds to the passage cited and without which no person is proposed; so whoever may
 *  not see all that its run had read is told of none. A line and a match are told by what they name. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const ORGANISATIONS_FREE_WORDS: FreeWords = ORGANISATIONS_FREE_WORDSImpl;

/** The three kinds of work organisations asks for, each received by `proposeToOrganisations`: a proposed person, a
 *  proposed line and a possible identity match. Taking one up never has a member vouch for a legal or authored
 *  statement. `startOrganisations` is given a `WorkHold` already bound, so the composition root binds these. */
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export const ORGANISATIONS_WORK_KINDS: readonly [
  WorkKind<JsonValue, OrganisationsProposal>,
  WorkKind<JsonValue, OrganisationsProposal>,
  WorkKind<JsonValue, OrganisationsProposal>,
] = ORGANISATIONS_WORK_KINDSImpl;
