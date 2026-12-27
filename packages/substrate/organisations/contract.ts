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

import type { DateTime, Validity } from "@civicsmith/found-civil-time";
import type {
  DimensionHold,
  EndGrades,
  FindField,
  Grade,
  RelationshipKindName,
  SearchLevel,
} from "@civicsmith/kernel-dimension";
import type {
  Branded,
  Id,
  IdKind,
  Instant,
  JsonValue,
  ObjectTypeName,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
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
  OpenProposal,
  OpenProposalsAsked,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { HeldPassage, PartyReader } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Removed,
} from "@civicsmith/substrate-entities";
import type { LineReader, Money, MoneyFactId, PassageAsked, PositionReader } from "@civicsmith/substrate-money";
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

// ---- ids ----

/** A line's id kind: prefix `LIN`, opaque, so a counter tells nothing of the declared ties minted between two lines a
 *  caller sees; a member's declared tie is a line and takes this kind. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINE_ID: IdKind<"LIN"> = LINE_IDImpl;

/** A line's id. */
export type LineId = Id<"LIN">;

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

/** One row of a roster as the table states it: the row's key, the name and post as written, and the person a member
 *  matched it to (only at C, by name), or `null`. Never copied into lines. */
// canon:ry51qt — A name from a staff directory matches a person only at grade C
export type RosterEntry = {
  readonly row: string;
  readonly name: string;
  readonly post: string | null;
  readonly person: EntityId | null;
};

/** A table's key as `substrate/datasets` holds it: the fingerprint of its canonical bytes, its only identity. Held
 *  opaque here. */
export type TableKey = Sha256Hex;

/** Why a source did not read a roster table: it holds it for the units, and its vintage does not settle whether it is valid
 *  on the date; or it lies in a text that only members may read, and the call is no member's: this is said of every such
 *  table, whether or not it names the units on the date, which would be to tell what it says. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type RosterNotReadCode = "vintage_undetermined" | "members_only";

/** One roster's answer: the table it is read from (by its key), its entries, whether more were held, and the level
 *  searched; or, for a table the source did not read, `notRead` with why, and no entries. */
export type RosterAnswer = {
  readonly table: TableKey;
  readonly entries: readonly RosterEntry[];
  readonly more: boolean;
  readonly level: SearchLevel;
  readonly notRead?: RosterNotReadCode;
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

/** More signing events concern a contract than one of time's reads holds, and none read names a signatory, so
 *  whether a signatory is recorded is not read. Answered by the party reader as a foreign code. */
export type SignatoriesUnread = "signatories_unread";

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

// ---- organisations and offices ----

/** An organisation's sector, a closed list. */
// canon:kk7x03 — Every organization carries a sector from a closed list
export type Sector =
  "government" | "company" | "nonprofit" | "association" | "political" | "religious" | "education" | "other";

/** An organisation's sector as held: the entity, its sector, the passage that states it or `null` for a member's
 *  word, who set it and when. The latest act governs, every earlier one kept. */
// canon:prmc39 — Organization
// canon:pqn47h — Organizations of every kind are held
export type SectorHeld = {
  readonly entity: EntityId;
  readonly sector: Sector;
  readonly basis: HeldPassage | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An administrator's latest act on an office: that it is confirmed as it stands, or that it is really the other
 *  office named (`correctedTo`), with who and when. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export type OfficeAct = {
  readonly correctedTo: EntityId | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An office as it stands (the head's rule "an office"): the profile's rule that seeded it, or `null` for one that a
 *  member named; the latest act on it, or `null`; and, where that corrects it, the office to read in its place, the
 *  last that corrections lead to. One with neither rule nor act is marked as named by a member. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export type OfficeState = {
  readonly office: EntityId;
  readonly seeded: SeededOffice | null;
  readonly latest: OfficeAct | null;
  readonly readAs: EntityId | null;
};

// ---- lines ----

/** A line's kind, a closed list in three families. Structure: part of, post in, holds (with a capacity), reports to,
 *  oversees, appoints, seat on, funds, contracts with (with roles), acts for, responsible for, custodian of, successor
 *  of. A person's: belongs to, educated at, credentialed by, owns interest in, related to (the relationship as
 *  written), associate of (only where a document states it). Proceedings: party to, and the links between
 *  proceedings. A new family is added to the list, never retrofitted. */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
// canon:yhtfd2 — New line families are added to the closed list rather than retrofitted
// canon:z0pn1d — "Successor of" is the line kind for a renamed, merged or split body
// canon:z996tq — "Seat on" is only for a seat's place within a body; a person's post is a "holds" line
export type LineKind =
  | "part_of"
  | "post_in"
  | "holds"
  | "reports_to"
  | "oversees"
  | "appoints"
  | "seat_on"
  | "funds"
  | "contracts_with"
  | "acts_for"
  | "responsible_for"
  | "custodian_of"
  | "successor_of"
  | "belongs_to"
  | "educated_at"
  | "credentialed_by"
  | "owns_interest_in"
  | "related_to"
  | "associate_of"
  | "party_to"
  | "appeal_of"
  | "consolidated_with"
  | "remanded_to"
  | "arises_from";

/** The kinds, in the order above. */
export const LINE_KINDS: readonly LineKind[] = LINE_KINDSImpl;

/** The capacity a post is held in, a closed list. */
// canon:xj5pn0 — Capacity, of a post
// canon:myvnev — "Holds" carries a capacity from a closed list
export type Capacity =
  | "employee"
  | "elected"
  | "appointed"
  | "acting"
  | "interim"
  | "ex_officio"
  | "board_member"
  | "officer_or_director"
  | "partner"
  | "military_service"
  | "volunteer"
  | "contractor"
  | "other";

/** The roles a line of each kind may carry, each a closed list: reports to (administrative, functional, budgetary);
 *  contracts with (the contracting parties' roles); acts for (lobbyist, agent, counsel); party to (a party's role in
 *  a proceeding). */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
export const LINE_ROLES: Readonly<Partial<Record<LineKind, readonly string[]>>> = LINE_ROLESImpl;

/** Who asserts a line, the first part of its grade: a captured source with its passage; a system rule, a profile's
 *  entry or a source system's own row backed by an identifier; or a member's testimony, at D, with its author and
 *  statement. A member's declared tie is their testimony about themselves, sourced to their own declaration. */
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export type LineBasis =
  | { readonly passage: HeldPassage }
  | { readonly rule: { readonly profile: string; readonly entry: string } }
  | { readonly sourceRow: { readonly system: string; readonly key: string; readonly identifier: string } }
  | { readonly testimony: { readonly author: Actor; readonly statement: string } };

/** A line's end: a registered entity; or, for a member's declared tie alone, the member's handle. A declared tie
 *  keeps its own narrowest sight, its member and administrators, and no caller of the assistant's class: it is
 *  answered only by `readLine`, `tiesOf`, `tiesConcerning`, `attestTies`, `tieDisclosuresOf`, `tieMatches` and the
 *  item that tells of a match (`TIE_ITEMS`), to that sight, and to any other caller exactly as if none were held,
 *  filtered on every read. Two disclosures alone widen it, never to the assistant: a case concerning the tied entity,
 *  through `tiesConcerning` read by the slice that publishes; and the member's own disclosure to a project
 *  (`discloseTie`), answered by `disclosedTies` to that project's joined participants as a `DisclosedTie`, at the
 *  attribution the member chose. No other read here answers or counts one, whoever calls, nor the line reader or the
 *  dimension read; so none reaches `substrate/people` or `substrate/interest-checks`, which read lines here. One
 *  expunged under a hold is told of as any line is (`linesExpungedUnderHold`). None is ever exported
 *  (`EXPORT_CLASSES`). */
// canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export type LineEnd = { readonly entity: EntityId } | { readonly member: Actor };

/** How a member chose a declared tie to be disclosed in a case concerning the tied entity: as the team's, the
 *  project's, under their cover, or by name. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export type Attribution = "team" | "project" | "cover" | "name";

/** A line: its id, kind and ends; its role, capacity (`holds` alone) and title as the basis words it; its validity in
 *  the common form, a bound being a date or the event that bounds it (an appointment, a departure), with no date
 *  while that event is put off and its new day not known, or is canceled (`substrate/time`'s `dateGiven`), a missing
 *  end "not stated" and never "current"; its basis; its grade in two parts, who asserts it and how each end resolved,
 *  never combined; for a member's declared tie, the attribution its disclosure takes; who recorded it and when,
 *  marked machine-written where a rule wrote it; and its withdrawal, or `null`: its reason in the words of whoever
 *  withdrew it, or `null` where the source's own later row corrected the line, when `replacedBy` is the line that
 *  took its place, if the call may see that. */
// canon:8b4704 — Line
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:xw2sj3 — Two-part grade
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
// canon:8wq35e — A line holds no amount; money given is a money fact
export type Line = {
  readonly id: LineId;
  readonly kind: LineKind;
  readonly from: LineEnd;
  readonly to: { readonly entity: EntityId };
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly title: string | null;
  readonly valid: AsJson<Validity>;
  readonly basis: LineBasis;
  readonly assertion: Grade;
  readonly ends: EndGrades | null;
  readonly attribution: Attribution | null;
  readonly machineWritten: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: {
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string | null;
    readonly replacedBy?: LineId;
  } | null;
};

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** A reason, statement, title, name or note is blank or past its limit, or, since nothing can cut it later, a
 *  member's reason begins with a web address, a declared tie's note, an identity claim's note and member's word and a
 *  source link's evidence being such reasons; the detail names it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** What is said of a person, or a line's title, holds what `found/jurisdictions`' `contactFinder` reads as a telephone
 *  number or a street address. Neither is taken into the record, whoever's it is; the document cited keeps it. A street
 *  is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ContactInText = "phone_in_text" | "street_address_in_text";

/** A kind, capacity, role, sector, attribution, claim kind, fact kind or selector is not one of its list; the detail
 *  names which. */
export type VocabularyUnknown = "vocabulary_unknown";

/** An entity named is unknown, or of a kind the field does not take (a holder not a person, a seat's ends not an
 *  office and a body, a proceeding's line not to a proceeding, an office not an office); the detail names the end. */
export type EntityRefused = "entity_refused";

/** Both ends name the same entity. */
export type LineSelf = "line_self";

/** The validity is not of the common form, a bound gives both a value and an event, or its end falls before its
 *  start. */
export type ValidityMalformed = "validity_malformed";

/** An event bounding a line is unknown, the call's sight may not see it, or it is not of a kind that bounds a line. */
export type EventUnknown = "event_unknown";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** The passage lies in a document that is held and that the call may see, and that is not released for use, or that no
 *  passage can be cited from now, so nothing new is cited from it; the detail names the document (`items`) and says why
 *  (`heldFor`). It is asked again as the act writes, so a document put out of use while the act waited is refused too.
 *  A fact already held on it is still read. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type DocumentNotInUse = "document_not_in_use";

/** The passage's extent lies outside its document, as the record's passage reader judges it; the detail names the
 *  document (`items`), and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutside = "passage_outside_document";

/** The record has no passage reader yet, so no passage can be judged and none is cited. */
export type PassagesUnreadable = "passages_unreadable";

/** Why an act that cites a passage is refused for that passage. */
export type CitationRefused = PassageUnknown | DocumentNotInUse | PassageOutside | PassagesUnreadable;

/** The basis is missing, or of a form the act does not take: the machine writes only from a rule backed by an
 *  identifier, and a line from a name match is a member's decision. */
// canon:nb5m8x — Any line from a name match is a member's decision
export type BasisRefused = "basis_refused";

/** The act carries an amount: money given is a money fact. */
// canon:8wq35e — A line holds no amount; money given is a money fact
export type AmountRefused = "amount_refused";

/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";

/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";

/** No line has that id, or the call's sight may not see it; a member's declared tie the call may not see answers
 *  exactly so. */
export type LineUnknown = "line_unknown";

/** The line is already withdrawn. */
export type LineWithdrawn = "line_withdrawn";

/** The caller is not a member acting in their own session. */
export type NotAMember = "not_a_member";

/** The line is not a declared tie of the caller's own: another member's tie, which only its member may disclose, or a
 *  line that is no declared tie. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type NotOwnTie = "not_own_tie";

/** No project has that id, or the call's sight does not hold it. */
export type ProjectUnknown = "project_unknown";

/** The project concerns not the tied entity: it is neither among the project's entities nor the payee of a money fact
 *  it holds. */
export type ProjectNotConcerned = "project_not_concerned";

/** The project has published; a tie is then disclosed by the case (`tiesConcerning`), not by the member's act. */
export type ProjectPublished = "project_published";

/** The attribution asked is "cover", and no cover is given to the member. */
export type CoverAbsent = "cover_absent";

/** The tie is already disclosed to that project. */
export type TieDisclosed = "tie_disclosed";

/** The project reader is not registered (`registerProjectConcerns`). */
export type ProjectsUnreadable = "projects_unreadable";

/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";

/** The date is not a real date, or its zone is unknown. */
export type DateMalformed = "date_malformed";

// ---- what organisations' acts take from outside ----

export type { PassageAsked } from "@civicsmith/substrate-money";

/** A date as each read here takes its `at`: a day (`YYYY-MM-DD`), read in the jurisdiction's zone; an instant
 *  (`YYYY-MM-DDTHH:MM:SSZ`, fractions allowed); or a date-time with its precision and zone, an EDTF band among them.
 *  This type and those after it only name what an act takes as `unknown`: each act still judges what it is given, and
 *  refuses what is not of its shape. */
export type DateAsked = string | AsJson<DateTime>;

/** One bound of a validity as an act takes it: a value at the validity's precision, plainly or as `value`; the event
 *  that bounds a line, by its start or its end; or `null`, or nothing, for not stated. */
export type BoundAsked =
  string | { readonly value: string } | { readonly event: string; readonly edge: "start" | "end" } | null;

/** A validity as an act takes it: its precision is a day where absent, and its zone the jurisdiction's. */
export type ValidityAsked = {
  readonly valid: {
    readonly from?: BoundAsked;
    readonly to?: BoundAsked;
    readonly precision?: "day" | "minute" | "second" | "edtf" | "instant" | null;
    readonly zone?: string | null;
  };
};

/** A line's basis as `recordLine` takes it: a passage, or the caller's own testimony. `setSector` takes the passage
 *  alone, or `null`. */
export type LineBasisAsked =
  { readonly passage: PassageAsked } | { readonly testimony: { readonly author: string; readonly statement: string } };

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

/** One row a source system holds, as the slice that reads it gives it: the line's kind, ends, role, capacity and
 *  validity, and what backs the row: `system`, the id space of an identifier that an end holds, and `identifier`, its
 *  value there in that space's normal form. `key` is the source's own for the row, and must tell one source's system
 *  from another's too, since two may number their rows alike. */
export type SourceLineRow = {
  readonly kind: LineKind;
  readonly from: EntityId;
  readonly to: EntityId;
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly valid: AsJson<Validity>;
  readonly system: string;
  readonly key: string;
  readonly identifier: string;
};

/** More rows than one call takes (500). */
export type RowsOver = "rows_over";

/** A line from that source's row was expunged, so the machine writes none from the row again: nothing that is left tells
 *  whether the row says the same still. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type LineExpunged = "line_expunged";

/** Why one source row was not written: no identifier backs it, a line from it was expunged, or a field is refused as
 *  `recordLine` refuses it. */
export type SourceRowRefusal =
  | BasisRefused
  | LineExpunged
  | VocabularyUnknown
  | EntityRefused
  | LineSelf
  | ValidityMalformed
  | EventUnknown
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable;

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

/** An office seeded from a profile, as organisations' own table holds it (rule: an office): the office entity, the system
 *  rule that asserts it (the profile and its entry, the key that keeps seeding idempotent), machine-written, and when.
 *  `rule.entry` is written `counterparties/<role>/<body>`, in the profile's own words for both, and that form stays. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export type SeededOffice = {
  readonly office: EntityId;
  readonly rule: { readonly profile: string; readonly entry: string };
  readonly machineWritten: true;
  readonly at: Instant;
};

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

/** Takes the handle and an office, and answers at once every office that was read in its place, in order: itself first,
 *  and last the one `officeReadAs` gives now. An entry is added only where an act made it read as another, so whoever
 *  keeps how long the list was knows how often that changed since; it is the same in a team's copy put back. It
 *  applies no sight, since none is hidden (`officesAsHeld`). */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officesReadFor: (organisations: Organisations, office: EntityId) => readonly EntityId[] =
  officesReadForImpl;

/** One office read in another's place, and the place, among all acts on offices, of the act that made it so: 0 for an
 *  office read as itself from the first. Two offices that one act made read as another have one place. */
export type OfficeReading = { readonly office: EntityId; readonly act: number };

/** What `officesReadFor` answers, each with its act, by which whoever keeps what two offices came to can tell whether
 *  they were read as one all the while. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const officeReadings: (organisations: Organisations, office: EntityId) => readonly OfficeReading[] =
  officeReadingsImpl;

/** The place of the last act on any office, 0 for none: while it is the same, every office is read as it was. */
export const lastOfficeAct: (organisations: Organisations) => number = lastOfficeActImpl;

// ---- reads of lines and structure ----

/** Takes a line, and answers it, as the call's sight allows; a member's declared tie only to its own sight
 *  (`LineEnd`). */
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

/** A read cut at the bound says so. */
// canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
export type Truncated = { readonly truncated: boolean };

/** The structure around an entity as of a date: the lines of the structure kinds asked that hold then, and those whose
 *  validity neither includes nor excludes the date, each with why. */
export type Structure = Truncated &
  Removed & {
    readonly entity: EntityId;
    readonly at: AsJson<DateTime>;
    readonly held: readonly Line[];
    readonly undetermined: readonly { readonly line: Line; readonly why: string }[];
  };

/** Takes an entity, a date and the structure kinds (or `null` for all), and answers its structure as of the date. */
// canon:2ks885 — The organizations ladder
export const structureAt: Op<
  { readonly entity: string; readonly at: unknown; readonly kinds: readonly string[] | null },
  Structure,
  ArgumentsMalformed | EntityRefused | VocabularyUnknown | DateMalformed,
  "look"
> = structureAtImpl;

/** Who held an office on a date: the person, with the one `holds` line that covers the date; or undetermined, naming
 *  the lines it read and why: none covers the date, two do, one may but its validity neither includes nor excludes it
 *  (`line_undetermined`), or the read was cut. `removed` is of the office's `holds` lines, of any date, until
 *  one covering the date is recorded after; of an event that bounded one, after the day told. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
export type HolderAt =
  | ({ readonly holder: EntityId; readonly line: Line } & Removed)
  | ({
      readonly holder: null;
      readonly undetermined: "no_line_covers" | "lines_overlap" | "line_undetermined" | "read_truncated";
      readonly lines: readonly LineId[];
    } & Removed);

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

/** A proceeding's parties as read on a date: each party with its role and line, those undetermined on the date with
 *  why, and whether the read was cut. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export type ProceedingParties = Truncated &
  Removed & {
    readonly parties: readonly { readonly party: EntityId; readonly role: string | null; readonly line: Line }[];
    readonly undetermined: readonly { readonly party: EntityId; readonly line: Line; readonly why: string }[];
  };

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

/** Staffing of an organisation as of a date: the people holding a `holds` line to it or to its parts then (never a
 *  member's declared employer tie, `LineEnd`), those undetermined, and beside them each roster's answer with its
 *  level, or that the payroll is held as a table and not read for overlaps. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export type Staffing = Truncated &
  Removed & {
    readonly organisation: EntityId;
    readonly at: AsJson<DateTime>;
    readonly units: readonly EntityId[];
    readonly staff: readonly Line[];
    readonly undetermined: readonly { readonly line: Line; readonly why: string }[];
    readonly rosters: readonly ({ readonly source: string } & (RosterAnswer | { readonly refused: ForeignCode }))[];
    readonly rostersRead: boolean;
  };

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

/** An entity's lines as one read answers them, in the order recorded, and whether the call may see more of them. */
export type LinesConcerning = { readonly lines: readonly Line[]; readonly more: boolean } & Removed;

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

/** What a line is seen by, all of it needed to see the line: the document its passage lies in and the events that
 *  bound it, none for a line that names neither; whether the line is still held, or was expunged; and, of one expunged,
 *  whether the document it was seen by was purged since, or took it along, as it does from the moment it is expunged or
 *  its file gives way, so that nobody might see it. That of a line
 *  held is judged by the document, which it names still. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type LineSeenBy = {
  readonly held: boolean;
  readonly purged: boolean;
  readonly documents: readonly Id<string>[];
  readonly events: readonly Id<string>[];
};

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

/** A member's attestation, before a work product is published, that they hold no undeclared tie to the entities it
 *  names: the work product (held opaque, as `attestTies` says), the entities, the member and when. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TieAttestation = {
  readonly work: Id<string>;
  readonly entities: readonly EntityId[];
  readonly by: Actor;
  readonly at: Instant;
};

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

/** A member's disclosure of a declared tie to a project: the tie, the project, the attribution they chose, who
 *  disclosed it (always the tie's member) and when. Seen by the tie's own sight (`tieDisclosuresOf`). */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type TieDisclosure = {
  readonly tie: LineId;
  readonly project: Id<string>;
  readonly attribution: Attribution;
  readonly by: Actor;
  readonly at: Instant;
};

/** Who a disclosed tie is shown as, by the attribution its member chose: a member of the team, a participant of the
 *  project, their cover, or their handle. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type ShownAs =
  { readonly team: true } | { readonly project: true } | { readonly cover: string } | { readonly member: Actor };

/** A disclosed tie as a project's participants read it: the tie's id at the attribution "name" (else `null`, since
 *  the id is the same in every project and would join this disclosure to one by name elsewhere), its kind, capacity
 *  (`holds` alone), the tied entity and validity; who it is shown as; the project; when it was disclosed; and when the
 *  tie was withdrawn, or `null`. It carries no handle but at the attribution "name", and never the tie's basis. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:ttfbje — A member's ties are seen by that member and by administrators
export type DisclosedTie = {
  readonly tie: LineId | null;
  readonly kind: LineKind;
  readonly capacity: Capacity | null;
  readonly entity: EntityId;
  readonly valid: AsJson<Validity>;
  readonly shownAs: ShownAs;
  readonly project: Id<string>;
  readonly at: Instant;
  readonly withdrawn: Instant | null;
};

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

/** What the machine noticed matching a member's declared tie against a project, reaching that member and
 *  administrators as "Noticed", the machine's, a hypothesis, never a "conflict": the project; the tie and its member;
 *  the entity matched, as the tie's own entity exactly, and how the project names it (among its entities, or as the
 *  payee of a money fact it holds); the denominator (the member's standing ties, against the project's entities and
 *  money facts, counted at the read as the call may see them); and when it was noticed. Held in its own table, never on
 *  the person, the project or the tie. It widens no one's sight of the tie, and does not stand for the attestation
 *  before publication. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:m3nb22 — A count is a disclosure
export type TieNoticed = {
  readonly project: Id<string>;
  readonly tie: LineId;
  readonly member: Actor;
  readonly entity: EntityId;
  readonly through: { readonly subject: true } | { readonly vendor: MoneyFactId };
  readonly denominator: string;
  readonly at: Instant;
};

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

/** What the item about a tie that matched says: that a tie of the member's meets a project; the kinds of the ties,
 *  the entity, and whether the project has been told of them; and how it was matched, among the project's entities or
 *  as the payee of a money fact it holds. */
export type OwnTieCode = "own_tie_matched" | "tie_and_project" | "matched_subject" | "matched_vendor";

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

/** No active jurisdiction profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a line (`{ line }`) and a ground, and expunges the line through `kernel/store`, leaving a tombstone and
 *  never the content, as the act of a named member in their own session, the authority that releases and redacts;
 *  never a machine's. Beside the tombstone is kept which entity the line led from and by which documents and events
 *  it was seen (`linesRemovedOf`, `lineSeenBy`), and of one from a source's row a digest of the row's system and key
 *  under a secret of the team's copy, by which `importSourceLines` doesn't write it again; and nothing else it said, the proposal it was taken up from
 *  expunged with it. Of a member's declared tie not even that is kept.
 *  Expunging one expunges its disclosures and what the machine noticed of it. A line belongs to no one bundle, so the
 *  hold asked is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other
 *  three proceed with that recorded on the tombstone, which `linesExpungedUnderHold` tells the package that keeps the
 *  holds, for those owed word of it: this act tells no one. A correction is a withdrawal, not this. Rung: terminal. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expunge: Op<
  { readonly item: unknown; readonly ground: ExpungeGround },
  { readonly expunged: true },
  ArgumentsMalformed | NotAMember | LineUnknown | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeImpl;

/** That something about an entity was removed for good, as its tombstone holds it: what kind of thing; on which
 *  ground, with the court order or the kind of demand where the ground names one; by whom and when. Never what it
 *  said, or whom else it named. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RemovedForGood = {
  readonly what: "line" | "identity_claim" | "person_fact";
  readonly ground: ExpungeGround["ground"];
  readonly named: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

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

/** A position in a feed of what was expunged under a litigation hold. Positions only increase, and are no count. */
export type UnderHoldPosition = Branded<number, "UnderHoldPosition">;

/** An expunging that went on while a litigation hold stood, or could not be asked: on what ground, by whom and when,
 *  and never of what; with the document whose hold was asked (`over`) where that was not any in the team, as for what was
 *  read of a file that gave way. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type ExpungedDespiteHold = {
  readonly position: UnderHoldPosition;
  readonly over?: Id<string>;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns those of
 *  this package's expungings, in order, each act once, for the package that keeps the holds, which alone can tell the
 *  hold's placer and the administrators. A member's declared tie is among them, as any line, and nothing says that it
 *  was one; and so is, once, what was read of a file that gave way. `next` is the position to read after, the one given where none is returned. A copy put back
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const linesResting: (organisations: Organisations, whole: () => CallContext) => RestingReader = linesRestingImpl;

/** Takes the handle, and returns the reader of how a line stands with whoever sees none of the projects named once
 *  the documents asked are limited to them: a withdrawn one as a standing one, and one not held `apart`, as is a
 *  member's declared tie, which names no document. For the packages above, whose own records name them. Internal: it
 *  applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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

/** A possible match, explained field by field, never with a probability. */
// canon:96be7r — A possible match is explained field by field, never with a probability
export type Candidate = {
  readonly person: EntityId;
  readonly fields: readonly { readonly field: string; readonly here: string; readonly there: string }[];
  readonly earns: Grade;
};

type CandidateNamed = Omit<Candidate, "fields"> & {
  readonly fields: readonly ("identifiers" | "names" | "posts" | "dates")[];
};

/** What the assistant proposes in this dimension, labeled as its own until a member keeps it: a person, with the
 *  passage that names them; a line, with its basis; or a possible identity match, by the names of its fields: what each
 *  says, `samePersonCandidates` reads. Only at a member's request, and within their question, a person as any other. */
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export type OrganisationsProposal =
  | { readonly person: { readonly label: string; readonly passage: HeldPassage } }
  | {
      readonly line: {
        readonly kind: LineKind;
        readonly from: EntityId;
        readonly to: EntityId;
        readonly role: string | null;
        readonly capacity: Capacity | null;
        readonly passage: HeldPassage;
      };
    }
  | { readonly match: { readonly a: EntityId; readonly candidate: CandidateNamed } };

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. Members' ties, source links and a hidden project's rows are never in what the assistant
 *  reads. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const proposeToOrganisations: Op<
  Proposed<OrganisationsProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | EntityRefused | CitationRefused,
  "propose"
> = proposeToOrganisationsImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a
 *  page of the proposals not yet decided, oldest first, each labeled with who proposed it and whether it is machine
 *  work; one that names anything the call may not see is neither listed nor counted. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openOrganisationsProposals: Op<
  OpenProposalsAsked,
  Page<OpenProposal<OrganisationsProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openOrganisationsProposalsImpl;

/** No proposal of that id is held, it is already taken up or set aside, or it names something the caller may not
 *  see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and performs the act it proposes as the member's own, the uptake kept, after
 *  `kernel/work`'s `judgeUptake`: a person through `substrate/entities`' `createEntity`, a line through `recordLine`,
 *  each refusing as that act does; a match becomes an identity claim only with the member's basis and grade, in
 *  `substrate/people`'s `claimIdentity`, so accepting it makes nothing. It weighs as the heaviest of the acts it
 *  performs, `createEntity`, though a line can be withdrawn by `withdrawLine`: it carries no rung, on the ground of
 *  an observation. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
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
 *  nothing the proposal proposes, the proposal is no longer among those open and is never taken up, and it is kept
 *  with who set it aside, when and why. Refused, as its acceptance is, where it is not held, is already taken up or set
 *  aside, or names something the caller may not see. A reason that begins with a web address is `text_malformed`; any
 *  other that isn't taken is `arguments_malformed`. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideOrganisationsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideOrganisationsProposalImpl;

/** The three kinds of work organisations asks for, each received by `proposeToOrganisations`: a proposed person, a
 *  proposed line and a possible identity match. Taking one up never has a member vouch for a legal or authored
 *  statement. `startOrganisations` is given a `WorkHold` already bound, so the composition root binds these. */
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export const ORGANISATIONS_WORK_KINDS: readonly [
  WorkKind<JsonValue, OrganisationsProposal>,
  WorkKind<JsonValue, OrganisationsProposal>,
  WorkKind<JsonValue, OrganisationsProposal>,
] = ORGANISATIONS_WORK_KINDSImpl;
