// The contract of `substrate/organisations`: the organizations and people dimension. It holds the structure of bodies
// and offices as lines (dated, cited claims between two entities, graded in two parts, from a closed list of kinds),
// who held each post, a person's ties, and members' own declared ties, which are ordinary lines on the member's handle
// sourced to their own declaration, with their narrow sight, widened only by the member's own disclosure to a project
// or a case's; the machine matches them against projects for their member and administrators alone. It holds the people the record is about: one entity per
// person, identity claims that link records and never merge them, person facts, and the protected link from a source
// to a person; never a conclusion about a person. Interest checks run on their own and reach members only as
// "Noticed". It reads money for money given and received, and asks obligations, analysis, the inquiry and the sources'
// owner only through the slots below. Team-wide, in the meaning scope; interest checks' switches are rows keyed by
// project.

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
  PackageDeclaration,
  PackageStore,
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
} from "@civicsmith/substrate-entities";
import type {
  ContributeReader,
  LineReader,
  Money,
  MoneyFactId,
  MoneyKind,
  PositionReader,
} from "@civicsmith/substrate-money";
import type { Role, Time } from "@civicsmith/substrate-time";
import {
  acceptOrganisationsProposal as acceptOrganisationsProposalImpl,
  attestTies as attestTiesImpl,
  CHECK_ID as CHECK_IDImpl,
  careerOf as careerOfImpl,
  checkResults as checkResultsImpl,
  claimIdentity as claimIdentityImpl,
  declareTie as declareTieImpl,
  defineCheck as defineCheckImpl,
  disclosedTies as disclosedTiesImpl,
  discloseTie as discloseTieImpl,
  EXPORT_CLASSES as EXPORT_CLASSESImpl,
  expunge as expungeImpl,
  holderAt as holderAtImpl,
  IDENTITY_CLAIM_ID as IDENTITY_CLAIM_IDImpl,
  IDENTITY_CLAIM_TYPE as IDENTITY_CLAIM_TYPEImpl,
  identityOf as identityOfImpl,
  importSourceLines as importSourceLinesImpl,
  interestChecks as interestChecksImpl,
  LINE_ID as LINE_IDImpl,
  LINE_KINDS as LINE_KINDSImpl,
  LINE_ROLES as LINE_ROLESImpl,
  LINE_TYPE as LINE_TYPEImpl,
  linesOf as linesOfImpl,
  linkSourceToPerson as linkSourceToPersonImpl,
  ORGANISATIONS_PACKAGE as ORGANISATIONS_PACKAGEImpl,
  ORGANISATIONS_WORK_KINDS as ORGANISATIONS_WORK_KINDSImpl,
  openOrganisationsProposals as openOrganisationsProposalsImpl,
  PERSON_FACT_ID as PERSON_FACT_IDImpl,
  PERSON_FACT_TYPE as PERSON_FACT_TYPEImpl,
  partiesOf as partiesOfImpl,
  personAt as personAtImpl,
  personFactsOf as personFactsOfImpl,
  proceedingLinks as proceedingLinksImpl,
  proposeToOrganisations as proposeToOrganisationsImpl,
  readLine as readLineImpl,
  recordCheckGate as recordCheckGateImpl,
  recordLine as recordLineImpl,
  recordPersonFact as recordPersonFactImpl,
  samePersonCandidates as samePersonCandidatesImpl,
  sectorsOf as sectorsOfImpl,
  seedOffices as seedOfficesImpl,
  setAsideOrganisationsProposal as setAsideOrganisationsProposalImpl,
  setSector as setSectorImpl,
  sourceLinksOf as sourceLinksOfImpl,
  staffingAt as staffingAtImpl,
  structureAt as structureAtImpl,
  switchCheck as switchCheckImpl,
  tieDisclosuresOf as tieDisclosuresOfImpl,
  tieMatches as tieMatchesImpl,
  tiesOf as tiesOfImpl,
  withdrawIdentityClaim as withdrawIdentityClaimImpl,
  withdrawLine as withdrawLineImpl,
  withdrawPersonFact as withdrawPersonFactImpl,
} from "./src/declare.ts";
import {
  ORGANISATIONS_FIND_FIELDS as ORGANISATIONS_FIND_FIELDSImpl,
  ORGANISATIONS_LOOK_MAX as ORGANISATIONS_LOOK_MAXImpl,
} from "./src/find.ts";
import {
  holderOf as holderOfImpl,
  lineKinds as lineKindsImpl,
  lineReader as lineReaderImpl,
  overlapKinds as overlapKindsImpl,
  partiesForOf as partiesForImpl,
  partyReader as partyReaderImpl,
  registerBindingReader as registerBindingReaderImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerPositionReader as registerPositionReaderImpl,
  registerProjectConcerns as registerProjectConcernsImpl,
  registerRosterSource as registerRosterSourceImpl,
  registerSourceReader as registerSourceReaderImpl,
  seededOffice as seededOfficeImpl,
  tieAttestation as tieAttestationImpl,
  tiesConcerning as tiesConcerningImpl,
} from "./src/handle.ts";
import { linesListed as linesListedImpl, personFactsListed as personFactsListedImpl } from "./src/listed.ts";
import { ORGANISATIONS_READINGS as ORGANISATIONS_READINGSImpl } from "./src/readings.ts";
import { linesOutside as linesOutsideImpl, linesResting as linesRestingImpl } from "./src/resting.ts";
import { startOrganisations as startOrganisationsImpl } from "./src/start.ts";

// ---- ids ----

/** A line's id kind: prefix `LIN`, opaque, so a counter tells nothing of the declared ties minted between two lines a
 *  caller sees; a member's declared tie is a line and takes this kind. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINE_ID: IdKind<"LIN"> = LINE_IDImpl;

/** A line's id. */
export type LineId = Id<"LIN">;

/** An identity claim's id kind: prefix `IDC`, opaque, so a counter tells nothing of the claims resting on documents a
 *  caller may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const IDENTITY_CLAIM_ID: IdKind<"IDC"> = IDENTITY_CLAIM_IDImpl;

/** An identity claim's id. */
export type IdentityClaimId = Id<"IDC">;

/** A person fact's id kind: prefix `PFA`, opaque, so a counter tells nothing of the facts resting on documents a caller
 *  may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const PERSON_FACT_ID: IdKind<"PFA"> = PERSON_FACT_IDImpl;

/** A person fact's id. */
export type PersonFactId = Id<"PFA">;

/** An interest check's id kind: prefix `CHK`, sequential: every check is answered to every caller, so a counter tells
 *  nothing hidden. */
export const CHECK_ID: IdKind<"CHK"> = CHECK_IDImpl;

/** An interest check's id. */
export type CheckId = Id<"CHK">;

// ---- binding ----

/** What organisations declares to the store and to ops: its name, the meaning scope, its tables, its four id kinds and
 *  its dependencies. */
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

/** What organisations is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of entities, time and money; the jurisdiction reader; the contribute reader; the
 *  cover reader; and the clock. */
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
  readonly contribute: ContributeReader;
  readonly cover: CoverReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what organisations is given; registers its relationship kinds (one per line kind, `holds` one per capacity, and
 *  one per identity claim's kind, each evidenced and graded, hub bound 1,000) and its read with `kernel/dimension` (a
 *  read that never answers or counts a member's declared tie, so no walk, overlap or preset reaches one), with what
 *  organisations answers to a search, which never answers or counts one either; the
 *  consumer `interest-checks` with `kernel/scheduler` (it evaluates the checks over what the record already holds,
 *  fetching nothing, and holds their results, idempotently), the consumer `tie-matches` (it matches each member's
 *  standing declared ties against every project's concerns, read through the project reader and money's `factOf`,
 *  fetching nothing, and holds each match, idempotently, in its own table), each a pass that works within its budget
 *  at a firing and resumes where it stopped at the next, and its work kinds (a proposed person, line
 *  or identity match) with `kernel/work`; provides every op below; and returns the handle, or refuses. Called once, at
 *  startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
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

/** Takes the handle and the reader of the caller's position in a project, and registers it; there is one. Filled once at
 *  startup by the composition root with `kernel/authority`'s `positionReader`. A joined participant is one whose
 *  position is `joined` or `owner`, never one who only sees the project; until the reader is filled, no one switches a
 *  check and only administrators read the ties disclosed to a project. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export const registerPositionReader: (
  organisations: Organisations,
  reader: PositionReader,
) => Outcome<true, SlotClosed> = registerPositionReaderImpl;

/** One obligation binding a person on a date: the obligation's id, which organisations holds opaque, and whether the
 *  person is its obligor or its obligee. */
export type Binding = { readonly obligation: Id<string>; readonly as: "obligor" | "obligee" };

/** Obligations' read of what binds a person: takes the call's context, a person and a date, and answers the
 *  obligations binding them then, as the call's sight allows, or refuses with obligations' own code. */
export type BindingReader = (
  ctx: CallContext,
  person: EntityId,
  at: AsJson<DateTime>,
) => Outcome<readonly Binding[], ForeignCode>;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with `substrate/obligations`' read, which organisations imports not. Until it is filled, what binds a person reads
 *  undetermined. */
// canon:f85s4t — Every fact about a person lives with its one owner
export const registerBindingReader: (organisations: Organisations, reader: BindingReader) => Outcome<true, SlotClosed> =
  registerBindingReaderImpl;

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

/** A table's key as `substrate/analysis` holds it: the fingerprint of its canonical bytes, its only identity. Held
 *  opaque here. */
export type TableKey = Sha256Hex;

/** Why a source did not read a roster table it holds for the units: its vintage does not settle whether it is valid
 *  on the date. */
export type RosterNotReadCode = "vintage_undetermined";

/** One roster's answer: the table it is read from (by its key), its entries, whether more were held, and the level
 *  searched; or, for a table the source holds for the units and did not read, `notRead` with why, and no entries. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export type RosterAnswer = {
  readonly table: TableKey;
  readonly entries: readonly RosterEntry[];
  readonly more: boolean;
  readonly level: SearchLevel;
  readonly notRead?: RosterNotReadCode;
};

/** A source of rosters: takes the call's context and what is asked, and answers each roster it holds for the units,
 *  or refuses with its owner's code. */
export type RosterSource = (ctx: CallContext, ask: RosterAsk) => Outcome<readonly RosterAnswer[], ForeignCode>;

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** Takes the handle, a source's name and the source, and adds it to what `staffingAt` reads; one per name. Filled at
 *  startup by the composition root with `substrate/analysis`' roster tables, which organisations imports not. Until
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
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. A line (a member's declared tie
 *  included), an identity claim, a person fact or a check naming a hypothesis anywhere is refused, and until the test
 *  is filled every such write is refused. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (organisations: Organisations, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Whether a source is held and the call's caller may see it: the sources' owner's judgment, which organisations
 *  holds no table of. `false` for an id that names no source. */
export type SourceReader = (ctx: CallContext, source: Id<string>) => boolean;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with the reader of `intake/sources`, which holds sources. Until it is filled, linking a source to a person is
 *  refused. */
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export const registerSourceReader: (organisations: Organisations, reader: SourceReader) => Outcome<true, SlotClosed> =
  registerSourceReaderImpl;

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
 *  at startup by the composition root with `slice/projects`' reader. Until it is filled, no tie is matched and no tie is disclosed to a project: `tieMatches` and
 *  `discloseTie` refuse. */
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
 *  `holds`, one per capacity of `holds`, and one per identity claim's kind. `lines.part_of` is the one kind the
 *  composition root gives `substrate/time`'s `registerGoverningLines`. */
export const lineKinds: (organisations: Organisations) => {
  readonly lines: Readonly<Record<Exclude<LineKind, "holds">, RelationshipKindName>>;
  readonly holds: Readonly<Record<Capacity, RelationshipKindName>>;
  readonly identity: Readonly<Record<ClaimKind, RelationshipKindName>>;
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

/** A line's end: a registered entity; or, for a member's declared tie alone, the member's handle. A declared tie keeps
 *  its own narrowest sight, its member and administrators, and no caller of the assistant's class: it is answered
 *  only by `readLine`, `tiesOf`, `tiesConcerning`, `attestTies` and `tieDisclosuresOf`, to that sight, and to any other
 *  caller exactly as if none were held, filtered on every read. Two disclosures alone widen it, never to the
 *  assistant: a case concerning the tied entity, through `tiesConcerning` read by the slice that publishes; and the
 *  member's own disclosure to a project (`discloseTie`), answered by `disclosedTies` to that project's joined
 *  participants as a `DisclosedTie`, at the attribution the member chose. No other read here (`linesOf`,
 *  `structureAt`, `holderAt`, `partiesOf`, `proceedingLinks`, `careerOf`, `staffingAt`, `personAt`), the line reader,
 *  the dimension read or an interest check answers or counts one, whoever calls; the machine reads them only to match
 *  them (`tieMatches`), whose result is seen by the same narrow sight. None is ever exported (`EXPORT_CLASSES`). */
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
 *  the common form, a bound being a date or the event that bounds it (an appointment, a departure), with no date while
 *  that event is put off and its new day not known, or is canceled (`substrate/time`'s `dateGiven`), a missing end "not
 *  stated" and never "current"; its basis; its grade in two parts, who asserts it and how each end resolved, never
 *  combined; for a member's declared tie, the attribution its disclosure takes; who recorded it and when, marked
 *  machine-written where a rule wrote it; and its withdrawal, or `null`: its reason in the words of whoever withdrew it,
 *  or `null` where the source's own later row corrected the line, when `replacedBy` is the line that took its place, if
 *  the call may see that. It holds no amount. */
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
/** A reason, statement, title, name or note is blank or past its limit; the detail names it. */
export type TextMalformed = "text_malformed";
/** What is said of a person, or a line's title, holds what `found/jurisdictions`' `contactFinder` reads as a telephone
 *  number or a street address. Neither is taken into the record, whoever's it is; the document cited keeps it. A street
 *  is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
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
 *  validity, and the source's own system, key and the identifier that backs the row. */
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

/** Why one source row was not written: no identifier backs it, or a field is refused as `recordLine` refuses it. */
export type SourceRowRefusal =
  | BasisRefused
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
 *  written as a new line. Rows two of which carry one system and key are refused (`arguments_malformed`), since neither
 *  is the later. Pushed down by the slice that reads the source. It carries no rung, on the ground of machinery. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export const importSourceLines: Op<
  { readonly rows: readonly unknown[] },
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
 *  answered where none is set. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const sectorsOf: Op<
  { readonly entity: string },
  readonly SectorHeld[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = sectorsOfImpl;

/** An office seeded from a profile, as organisations' own table holds it (the entity registry holds no mark of its
 *  own): the office entity, the system rule that asserts it (the profile and its entry, the key that keeps seeding
 *  idempotent), machine-written, and when. */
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

// ---- reads of lines and structure ----

/** Takes a line, and answers it, as the call's sight allows; a member's declared tie only to its own sight (`LineEnd`). */
export const readLine: Op<{ readonly line: string }, Line, ArgumentsMalformed | LineUnknown, "look"> = readLineImpl;

/** Takes an entity, the kinds (or `null` for all), the direction (from it, to it, or both), whether withdrawn lines
 *  are listed, a position and a limit (at most 500), and answers a page of its lines, in the order recorded, never a
 *  member's declared tie (`LineEnd`); the position is the last line answered, so it counts nothing withheld. Lines are
 *  not walked here: a chain is a preset of the one exploration. */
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
  Page<Line>,
  ArgumentsMalformed | EntityRefused | VocabularyUnknown | PositionMalformed,
  "look"
> = linesOfImpl;

/** A read cut at the fan-out bound says so, never hiding what it left out. */
// canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
export type Truncated = { readonly truncated: boolean };

/** The structure around an entity as of a date: the lines of the structure kinds asked that hold then, and those whose
 *  validity neither includes nor excludes the date, each with why. */
export type Structure = Truncated & {
  readonly entity: EntityId;
  readonly at: AsJson<DateTime>;
  readonly held: readonly Line[];
  readonly undetermined: readonly { readonly line: Line; readonly why: string }[];
};

/** Takes an entity, a date and the structure kinds (or `null` for all), and answers its structure as of the date,
 *  never a member's declared tie (`LineEnd`). */
// canon:2ks885 — The organizations ladder
export const structureAt: Op<
  { readonly entity: string; readonly at: unknown; readonly kinds: readonly string[] | null },
  Structure,
  ArgumentsMalformed | EntityRefused | VocabularyUnknown | DateMalformed,
  "look"
> = structureAtImpl;

/** Who held an office on a date: the person, with the one `holds` line that covers the date; or undetermined, naming
 *  the lines it read and why: no line covers the date, two cover it, a line may cover it but its validity neither
 *  includes nor excludes the date (`line_undetermined`), or the read was cut. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
export type HolderAt =
  | { readonly holder: EntityId; readonly line: Line }
  | {
      readonly holder: null;
      readonly undetermined: "no_line_covers" | "lines_overlap" | "line_undetermined" | "read_truncated";
      readonly lines: readonly LineId[];
    };

/** Takes an office (an entity of kind `office`) and a date, and answers who held it then, read over its `holds` lines
 *  alone, never a member's declared tie (`LineEnd`); an organisation-level line is never read as a holder. */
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
 *  by the packages above that need an office's holder (`substrate/obligations`), never to fill in an event's
 *  participant. */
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
export type ProceedingParties = Truncated & {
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
  Truncated & {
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
  Page<Line>,
  ArgumentsMalformed | EntityRefused | PositionMalformed,
  "look"
> = careerOfImpl;

/** Staffing of an organisation as of a date: the people holding a `holds` line to it or to its parts then (never a
 *  member's declared employer tie, `LineEnd`), those undetermined, and beside them each roster's answer with its level, or that the payroll is held as a table and not
 *  read for overlaps. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export type Staffing = Truncated & {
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

// ---- what organisations answers to a search ----

/** The record type a line is answered to a search as; a member's declared tie never is. */
export const LINE_TYPE: ObjectTypeName = LINE_TYPEImpl;
/** The record type an identity claim is answered to a search as. */
export const IDENTITY_CLAIM_TYPE: ObjectTypeName = IDENTITY_CLAIM_TYPEImpl;
/** The record type a person fact is answered to a search as. */
export const PERSON_FACT_TYPE: ObjectTypeName = PERSON_FACT_TYPEImpl;

/** The most records the caller may see that one look of a search, a count or "find in this" goes through; past it the
 *  answer says it is bounded. Records the caller may not see, members' declared ties among them, are never counted
 *  towards it. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const ORGANISATIONS_LOOK_MAX: 2000 = ORGANISATIONS_LOOK_MAXImpl;

/** The fields a search may ask. Of a line: its `line_kind`, `role`, `capacity` and `title`. Of an identity claim: its
 *  `claim_kind`. Of a person fact: its `fact_kind`. Of each: the entities it is `from` and `to` (a claim's two records;
 *  a person fact's person, as `from`), its `grade`, and when it was `recorded`.
 *
 *  Only standing records are answered, each as the call's sight allows: lines first, then claims, then person facts.
 *  Their texts are a line's title and stated testimony, a claim's note and a member's word for it, and a person fact's
 *  value. The days asked are set against each one's validity, a bound not stated leaving it undetermined; a line whose
 *  events have since moved its end before its start is answered with neither bound. A claim is answered only where the
 *  call sees the lines corroborating it too. */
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
 *  name), and answers the member's standing ties to any of them, each with the attribution its disclosure takes. Read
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
 *  names: the work product (held opaque), the entities, the member and when. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TieAttestation = {
  readonly work: Id<string>;
  readonly entities: readonly EntityId[];
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes a work product and the entities it names (its subjects and the vendors named in its money facts), and records
 *  the caller's attestation that they hold no undeclared tie to any, as their own act; answers it with their declared
 *  ties to those entities, to be disclosed. A later attestation for the same work product takes the place of the
 *  caller's earlier one. It records what the member says. It carries no rung, on the ground of an observation. */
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

// ---- identity: one person, one record, never merged ----

/** An identity claim's kind: the same person, not the same person, or unsure. */
// canon:dk21v7 — Identity claims link records and never merge them
export type ClaimKind = "same_as" | "not_same_as" | "unsure";

/** What an identity claim rests on, which earns its grade: an identifier at both ends (A); a name corroborated by a
 *  cited fact true at both documents' dates, the same post, license or filer number (B), named as two lines, one from
 *  each record, of one kind to one entity (a license or filer number held as a credential line to its issuer), each
 *  holding at its own passage's document's date, else earning what a name alone earns; a name alone (C), a name read
 *  from a staff directory never above it; or a member's word alone with no captured document (D). Never a relation. */
// canon:ff5qgg — What earns an identity claim's grade
// canon:ry51qt — A name from a staff directory matches a person only at grade C
// canon:a345cf — Identity resolution never passes through a relation
export type ClaimBasis =
  | { readonly identifiers: { readonly space: string; readonly value: string } }
  | {
      readonly corroborated: {
        readonly a: HeldPassage;
        readonly b: HeldPassage;
        readonly fact: { readonly a: LineId; readonly b: LineId };
      };
    }
  | { readonly name: { readonly a: HeldPassage; readonly b: HeldPassage; readonly directory: boolean } }
  | { readonly memberWord: string };

/** An identity claim: its id, the two person records (which stay two), its kind, basis and grade, the member's note,
 *  the dates it holds between (derived, never given: for a basis of two passages, the earlier and the later of their
 *  documents' dates; for identifiers or a member's word, both bounds not stated), who made it and when, and its
 *  withdrawal, or `null`. Its words
 *  are "claimed the same person, grade B, because …", never "is the same person". */
// canon:fr0bs2 — Identity claim
// canon:dk21v7 — Identity claims link records and never merge them
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
export type IdentityClaim = {
  readonly id: IdentityClaimId;
  readonly a: EntityId;
  readonly b: EntityId;
  readonly kind: ClaimKind;
  readonly basis: ClaimBasis;
  readonly grade: Grade;
  readonly note: string;
  readonly valid: AsJson<Validity>;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** The grade asked is above what the basis earns; the detail names the grade it earns. */
export type GradeAboveBasis = "grade_above_basis";
/** Both records are one, or either is not a person. */
export type ClaimEndsRefused = "claim_ends_refused";
/** No identity claim has that id, or it is withdrawn. */
export type ClaimUnknown = "claim_unknown";

/** Takes two person records, a kind, a basis, the grade the member decides and a note, and records the claim, as the
 *  member's act; the cluster is derived again at once. */
// canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
// canon:b2hfhj — There is one entity per person across every role and every source
export const claimIdentity: Op<
  {
    readonly a: string;
    readonly b: string;
    readonly kind: string;
    readonly basis: unknown;
    readonly grade: string;
    readonly note: string;
  },
  IdentityClaim,
  | ArgumentsMalformed
  | NotAMember
  | ClaimEndsRefused
  | VocabularyUnknown
  | CitationRefused
  | GradeAboveBasis
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = claimIdentityImpl;

/** Takes a claim and a reason, and withdraws it, the withdrawal kept; the cluster is derived again at once. */
export const withdrawIdentityClaim: Op<
  { readonly claim: string; readonly reason: string },
  { readonly claim: IdentityClaimId },
  ArgumentsMalformed | NotAMember | ClaimUnknown | TextMalformed,
  "authored"
> = withdrawIdentityClaimImpl;

/** A person's identity cluster: the records its standing "same as" claims link to it, transitively within a
 *  component, each with the claims that link it; or undetermined where a "not the same as" claim sits inside the
 *  component. Derived, never stored as a merge. */
// canon:gjfcpz — Identity cluster
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export type IdentityCluster =
  | { readonly person: EntityId; readonly records: readonly EntityId[]; readonly claims: readonly IdentityClaim[] }
  | { readonly person: EntityId; readonly undetermined: true; readonly claims: readonly IdentityClaim[] };

/** Takes a person, and answers their identity cluster. */
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export const identityOf: Op<{ readonly person: string }, IdentityCluster, ArgumentsMalformed | EntityRefused, "look"> =
  identityOfImpl;

/** A possible match, explained field by field (identifiers, names, posts, dates), never with a probability. */
// canon:96be7r — A possible match is explained field by field, never with a probability
export type Candidate = {
  readonly person: EntityId;
  readonly fields: readonly { readonly field: string; readonly here: string; readonly there: string }[];
  readonly earns: Grade;
};

/** Takes a person and a limit (at most 50), and answers the records that may be the same person, each explained,
 *  never through a relation. It writes nothing: a claim is a member's act. */
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:a345cf — Identity resolution never passes through a relation
export const samePersonCandidates: Op<
  { readonly person: string; readonly limit: number },
  readonly Candidate[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = samePersonCandidatesImpl;

// ---- person facts ----

/** A person fact's kind: a dated name, a birth, a death, a locality, which is a town, a postal code or a neighborhood,
 *  and a contact as a document states it, such as an e-mail address. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export type PersonFactKind = "name" | "birth" | "death" | "locality" | "contact";

/** A person fact: its id, the person, its kind and value as the document states it, its validity, the passage it
 *  cites, its grade, who recorded it and when, and its withdrawal, or `null`. Read from one passage, a single reading,
 *  it earns C on the capture scale: the grade says how it was established, never that it is true. Seen as the cited
 *  document is seen. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:b9k6ym — Person fact
// canon:282yp2 — People are held fully: the record holds what cited documents state
export type PersonFact = {
  readonly id: PersonFactId;
  readonly person: EntityId;
  readonly kind: PersonFactKind;
  readonly value: string;
  readonly valid: AsJson<Validity>;
  readonly cites: HeldPassage;
  readonly grade: Grade;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** No person fact has that id, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";

/** Takes a person, a kind, the value as the document states it, a validity and the passage it cites, and records the
 *  fact, as the caller's act. There is no free-text biography. Of a home address its town, postal code and neighborhood
 *  are facts of their own, each citing the passage, which `localityReader` of `found/jurisdictions` can tell. Rung:
 *  reversible, by `withdrawPersonFact`. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:t27rzp — No free-text biography and no second home for one fact; a gift is never also a line
export const recordPersonFact: Op<
  {
    readonly person: string;
    readonly kind: string;
    readonly value: string;
    readonly valid: unknown;
    readonly cites: unknown;
  },
  { readonly fact: PersonFactId },
  | ArgumentsMalformed
  | NotAMember
  | EntityRefused
  | VocabularyUnknown
  | TextMalformed
  | ContactInText
  | ValidityMalformed
  | CitationRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = recordPersonFactImpl;

/** Takes a person fact and a reason, and withdraws it, the withdrawal kept. */
export const withdrawPersonFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: PersonFactId },
  ArgumentsMalformed | NotAMember | FactUnknown | TextMalformed,
  "authored"
> = withdrawPersonFactImpl;

/** Takes a person, and answers their person facts, as the call's sight allows. */
export const personFactsOf: Op<
  { readonly person: string },
  readonly PersonFact[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = personFactsOfImpl;

/** Obligations' binding reader is not registered yet, so what binds a person is undetermined. */
export type ObligationsUnread = "obligations_unread";

/** A person as of a date: the posts and memberships that hold then (never a member's declared tie, `LineEnd`), read up
 *  to the fan-out bound and saying so where cut, the person facts valid then, and the obligations binding them then, or undetermined with why where obligations cannot
 *  be read. What each owner holds, copied
 *  nowhere; the person's page is gathered from these and the other owners' reads. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
// canon:f85s4t — Every fact about a person lives with its one owner
export type PersonAt = Truncated & {
  readonly person: EntityId;
  readonly at: AsJson<DateTime>;
  readonly lines: readonly Line[];
  readonly facts: readonly PersonFact[];
  readonly bound: readonly Binding[] | { readonly undetermined: ForeignCode | ObligationsUnread };
};

/** Takes a person and a date, and answers the person as of the date. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
export const personAt: Op<
  { readonly person: string; readonly at: unknown },
  PersonAt,
  ArgumentsMalformed | EntityRefused | DateMalformed,
  "look"
> = personAtImpl;

// ---- the protected link from a source to a person ----

/** A link from a source to a person the record examines: the source (held opaque), the person, the evidence, the
 *  members who may read it, who linked it and when. It takes its own narrowest sight: any other caller is answered
 *  exactly as if none were held. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export type SourceLink = {
  readonly source: Id<string>;
  readonly person: EntityId;
  readonly evidence: string;
  readonly sight: readonly Actor[];
  readonly by: Actor;
  readonly at: Instant;
};

/** No source of that id is one the caller may see. */
export type SourceUnknown = "source_unknown";
/** The source reader is not registered yet. */
export type SourcesUnreadable = "sources_unreadable";

/** Takes a source, a person, the evidence and the members who may read the link, and links them, as the caller's act;
 *  a later link of the same pair governs, the one it replaces kept. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:4nb9x3 — People, members and sources are three regimes, kept apart
export const linkSourceToPerson: Op<
  { readonly source: string; readonly person: string; readonly evidence: string; readonly sight: readonly string[] },
  SourceLink,
  ArgumentsMalformed | NotAMember | SourceUnknown | SourcesUnreadable | EntityRefused | TextMalformed,
  "authored"
> = linkSourceToPersonImpl;

/** Takes a source or a person (one of the two), and answers the links on it that name the caller among those who may
 *  read them; a caller of the assistant's class is answered none. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const sourceLinksOf: Op<
  { readonly source: string | null; readonly person: string | null },
  readonly SourceLink[],
  ArgumentsMalformed,
  "look"
> = sourceLinksOfImpl;

// ---- expunging and export ----

/** No active jurisdiction profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a line, an identity claim, a person fact or a source link (by its source and person), and a ground, and
 *  expunges it through `kernel/store`, leaving a tombstone and never the content, as the act of a named member in
 *  their own session, the authority that releases and redacts; never a machine's. Expunging a member's declared tie
 *  expunges its disclosures and what the machine noticed of it. None of these belongs to one bundle, so the hold asked
 *  is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other three
 *  proceed with that recorded on the tombstone, from which the package that keeps the holds tells those owed word of it
 *  (`kernel/store`'s `expunge`): this act tells no one. A correction is a withdrawal, not this. Rung: terminal, and
 *  never undone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expunge: Op<
  { readonly item: unknown; readonly ground: ExpungeGround },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotAMember
  | LineUnknown
  | ClaimUnknown
  | FactUnknown
  | SourceUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeImpl;

/** The kinds of record this dimension holds, each with its export class: lines, identity claims and person facts
 *  but contacts are exported, each with its citation; contacts, members' declared ties, their
 *  disclosures and what the machine noticed of them, and source links never; interest checks, switches, gates and
 *  results to administrators alone. Read by the slice that exports or shares a pack. Declared ties are kept in tables
 *  apart from every other line's, and contacts apart from every other person fact's, so each table holds
 *  one class. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:gmza1f — Each fact about a person travels to another team with its citation
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const EXPORT_CLASSES: Readonly<
  Record<
    | "line"
    | "identity_claim"
    | "person_fact"
    | "contact"
    | "member_tie"
    | "tie_disclosure"
    | "tie_noticed"
    | "source_link"
    | "interest_check"
    | "check_result",
    ExportClass
  >
> = EXPORT_CLASSESImpl;

/** What organisations' rows name, for an export, stated for each table whose rows travel: each interest check's
 *  versions, as its history; and no file or text. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ORGANISATIONS_READINGS: OwnerReadings = ORGANISATIONS_READINGSImpl;

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told what
 *  here rests on documents that are about to be limited to some projects, by no edge of the record. A line, an identity
 *  claim or a person fact is seen only with every document and event it names, so one that names nothing besides goes
 *  with the documents. What counts is what is left behind: each standing line or claim that names one of them, or an
 *  event or a line that goes with them, beside something that does not; each standing money fact from elsewhere that
 *  concerns a line that goes; and what cites, outside those projects, a line, a claim or a person fact that goes. It
 *  answers `null` where such a money fact is from a table whose binding names no document, for which alone the context
 *  is asked. A member's declared tie names no document, and is never told. The composition root gives the reader to
 *  `intake/capture`'s `registerRestingReader`, and names this package among `CaptureStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const linesResting: (organisations: Organisations, whole: () => CallContext) => RestingReader = linesRestingImpl;

/** Takes the handle, and returns the reader of how a line, an identity claim or a person fact stands with whoever sees
 *  none of the projects named once the documents asked are limited to them: a withdrawn one as a standing one, and one
 *  not held `apart`, as is a member's declared tie, which names no document. For the packages above, whose own records
 *  name them. Internal: it applies no sight. */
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

/** Takes the same, and answers a page of the standing person facts as `linesListed` does the lines: never a
 *  contact, whoever calls. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export const personFactsListed: (
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<PersonFact>, ArgumentsMalformed | PositionMalformed> = personFactsListedImpl;

// ---- interest checks ----

/** One end of an interest check's condition: a line kind (with the counterparty's sector, or `null`), a role in an
 *  event, or a money kind and side. Each has counterparties, which the two ends are joined by: the line's other end;
 *  the other entities taking part in the event or that it concerns; the money's other party. An event put off with no
 *  new day known, or canceled (`substrate/time`'s `dateGiven`), is before and after nothing. */
export type CheckEnd =
  | { readonly line: LineKind; readonly sector: Sector | null }
  | { readonly eventRole: Role }
  | { readonly money: MoneyKind; readonly side: "payer" | "payee" };

/** An interest check's condition, as data: its two ends; the line kinds joining the second end to the first (or
 *  `null`); whether the second must follow the first, and within how many days (or `null`); and how many hops through
 *  "related to" and "associate of" it reaches, at most two. */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export type CheckCondition = {
  readonly from: CheckEnd;
  readonly to: CheckEnd;
  readonly join: readonly LineKind[] | null;
  readonly order: { readonly after: boolean; readonly withinDays: number | null } | null;
  readonly hops: 0 | 1 | 2;
};

/** An interest check's version: its id and version, name, condition and denominator, whether the machine ships it,
 *  who defined it and when, and its gate, the false-alarm rate measured on a named known set, or `null` while
 *  unmeasured. */
// canon:k5rxdp — Interest check
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export type InterestCheck = {
  readonly id: CheckId;
  readonly version: number;
  readonly name: string;
  readonly condition: CheckCondition;
  readonly denominator: string;
  readonly shipped: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly gate: { readonly goldSet: string; readonly falseAlarmRate: number; readonly by: Actor } | null;
};

/** What a check raised, reaching members as "Noticed", the machine's, as a hypothesis: the check and version, the cited
 *  derivation (the lines, events and money facts it matched), the denominator as its check states it, and how many
 *  people the last completed run counted in it by a fact the call may see (`null` before a run has counted that
 *  version). Shown only where the call may see every input, and an event's saying what it was matched by. Held in the
 *  checks' own table, never on the person; never a fact, and never a "conflict". */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:m3nb22 — A count is a disclosure
export type CheckNoticed = {
  readonly check: CheckId;
  readonly version: number;
  readonly derivation: readonly Id<string>[];
  readonly denominator: string;
  readonly counted: number | null;
};

/** A check version whose last completed run did not read everything the record holds: the entities of whom it read the
 *  first 500 lines, events or money facts at one end and not the rest, so that what rests on the rest was not checked.
 *  An entity is named only where the call itself may see more than 500, and what led the check to it, since to anyone
 *  else it would tell of what they may not see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m3nb22 — A count is a disclosure
export type CheckCut = { readonly check: CheckId; readonly version: number; readonly of: readonly EntityId[] };

/** No check has that id, or that version. */
export type CheckUnknown = "check_unknown";
/** The condition reaches more than two hops, or hops through a kind other than "related to" and "associate of". */
export type ConditionRefused = "condition_refused";
/** The caller has not joined the project, or does not hold contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type NotAContributor = "not_a_contributor";
/** The position reader is not registered yet, so no one can be shown to have joined. */
export type PositionsUnreadable = "positions_unreadable";
/** The rate is not a share from 0 to 1, or the known set is not named. */
export type GateMalformed = "gate_malformed";

/** Takes a check's id (or `null` for a new one), a name, a condition and a denominator, and defines the check, or its
 *  next version, as the caller's act. The caller gives their reason, which is kept with the version. A new version is
 *  shown once its own gate is recorded, so no act takes it back. Rung: reasoned. */
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export const defineCheck: Op<
  {
    readonly check: string | null;
    readonly name: string;
    readonly condition: unknown;
    readonly denominator: string;
    readonly reason: string;
  },
  { readonly check: CheckId; readonly version: number },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | CheckUnknown
  | VocabularyUnknown
  | ConditionRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = defineCheckImpl;

/** Takes a check, a project and on or off, and switches the check for that project, as the caller's act, kept as a row
 *  keyed by the project; the latest act governs, and with no act a check is on. Admitted to a joined participant
 *  holding contribute, by the caller's own position in the project and never by their sight of it. Rung: reversible, by
 *  switching it again. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
export const switchCheck: Op<
  { readonly check: string; readonly project: string; readonly on: boolean },
  { readonly check: CheckId; readonly project: Id<string>; readonly on: boolean },
  ArgumentsMalformed | CheckUnknown | NotAContributor | PositionsUnreadable,
  "authored"
> = switchCheckImpl;

/** Takes a check's version, a named known set and the false-alarm rate measured on it, and records the version's
 *  gate, as an administrator's act; a later measurement governs, the earlier kept. It carries no rung, on the ground of
 *  an observation. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const recordCheckGate: Op<
  { readonly check: string; readonly version: number; readonly goldSet: string; readonly falseAlarmRate: number },
  { readonly check: CheckId; readonly version: number },
  ArgumentsMalformed | NotAnAdministrator | CheckUnknown | GateMalformed,
  "authored"
> = recordCheckGateImpl;

/** Takes nothing, and answers every check's current version. */
export const interestChecks: Op<Record<never, never>, readonly InterestCheck[], never, "look"> = interestChecksImpl;

/** Takes a project, a position and a limit (at most 500), and answers a page of what the checks switched on for it
 *  noticed: only from a version whose gate is recorded, only where the call may see every input cited and the
 *  document each sector the check read rests on, never from members' declared ties or source links. The position is
 *  the last result's key, so it counts nothing withheld. Every page says of whom the checks shown did not read all
 *  that is held (`cut`), whether or not they noticed anything. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const checkResults: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  Page<CheckNoticed> & { readonly cut: readonly CheckCut[] },
  ArgumentsMalformed | PositionMalformed,
  "look"
> = checkResultsImpl;

// ---- what the assistant proposes ----

/** What the assistant proposes in this dimension, labeled as its own until a member keeps it: a person, with the
 *  passage that names them; a line, with its basis; or a possible identity match, explained field by field. Only at a
 *  member's request, and within their question, a person as any other party. */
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
  | { readonly match: { readonly a: EntityId; readonly candidate: Candidate } };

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

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, oldest first, each labeled with who proposed it and whether it is machine work; one
 *  that names anything the call may not see is neither listed nor counted. */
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
 *  `claimIdentity`, so accepting it makes nothing. It weighs as the heaviest of the acts it performs, `createEntity`,
 *  though a line can be withdrawn by `withdrawLine`: it carries no rung, on the ground of an observation. */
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
 *  aside, or names something the caller may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideOrganisationsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | ProposalUnknown,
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
