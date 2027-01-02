// The contract of `substrate/contracts`: the contracts dimension. It holds one record of each contract, keyed by its
// entity in `substrate/entities`, with no identity of its own: the contract's kind, its terms as an instrument whose
// versions are its amendments and whose clauses are portions with quoted passages (the shape is `found/passages`',
// below both this package and the norms, so a clause is never a norm), and its period. Every other fact about a
// contract stays with its owner: parties are lines, the award and signing are events, amounts are money facts. Its
// value and a debt instrument's debt-service schedule are reads over money facts, answered through the slot
// `substrate/money-sums` fills, and whether any party is recorded is read through the slot `substrate/organisations`
// fills. Its records are team-wide, in the meaning scope.

import type {
  Figure,
  FigureResolution,
  FigureStanding,
  LeftOutCode,
  PeriodOver,
  StateChosen,
  StateLeftOutCode,
  StatesWaitCode,
} from "@civicsmith/found-calc";
import type { DateTime, Validity } from "@civicsmith/found-civil-time";
import type { InstrumentKey, PortionPath } from "@civicsmith/found-passages";
import type { DimensionHold, FindField, Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { despiteHold, RemovedNote, RestingReader } from "@civicsmith/kernel-passages";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  JurisdictionReader,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import {
  CONTRACT_BUNDLE as CONTRACT_BUNDLEImpl,
  CONTRACT_KINDS as CONTRACT_KINDSImpl,
  CONTRACT_TYPE as CONTRACT_RECORDImpl,
  CONTRACTS_PACKAGE as CONTRACTS_PACKAGEImpl,
  contractsOfKind as contractsOfKindImpl,
  contractValue as contractValueImpl,
  debtService as debtServiceImpl,
  holdClause as holdClauseImpl,
  holdTerms as holdTermsImpl,
  joinSubcontract as joinSubcontractImpl,
  readContract as readContractImpl,
  recordContract as recordContractImpl,
  setKind as setKindImpl,
  setPeriod as setPeriodImpl,
  withdrawSubcontract as withdrawSubcontractImpl,
} from "./src/declare.ts";
import {
  contractsExpungedUnderHold as contractsExpungedUnderHoldImpl,
  contractsFollowExpunged as contractsFollowExpungedImpl,
} from "./src/expunged.ts";
import {
  CONTRACTS_FIND_FIELDS as CONTRACTS_FIND_FIELDSImpl,
  CONTRACTS_LOOK_MAX as CONTRACTS_LOOK_MAXImpl,
} from "./src/find.ts";
import { CONTRACTS_READINGS as CONTRACTS_READINGSImpl } from "./src/readings.ts";
import { contractsResting as contractsRestingImpl } from "./src/resting.ts";
import {
  clauseAt as clauseAtImpl,
  periodOf as periodOfImpl,
  registerMoneyReader as registerMoneyReaderImpl,
  registerPartyReader as registerPartyReaderImpl,
  startContracts as startContractsImpl,
  subcontractKind as subcontractKindImpl,
} from "./src/start.ts";

// ---- binding ----

/** What contracts declares to the store, to ops and to the record: its name, the meaning scope, its tables, its id
 *  kind for the contract bundle, and its dependencies. */
export const CONTRACTS_PACKAGE: PackageDeclaration<MeaningScope> = CONTRACTS_PACKAGEImpl;

/** What contracts' rows name, for an export, stated for each table: each contract's versions, as its history; and no
 *  file or text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const CONTRACTS_READINGS: OwnerReadings = CONTRACTS_READINGSImpl;

/** The contract bundle's type, which the composition root declares with contracts' declaration when it binds contracts
 *  to the record: one schema version, its one state `held`, its id kind the declaration's. Its bundles' ids are never
 *  offered: every item takes the contract's entity. They are sequential: every contract's record is answered to every
 *  caller, only what a passage they may not see states withheld, so a counter tells nothing hidden. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
export const CONTRACT_BUNDLE: BundleType = CONTRACT_BUNDLEImpl;

/** Contracts' handle: given by the composition root to the packages that cite clauses (`substrate/obligations`) and
 *  through which `substrate/money-sums` and `substrate/organisations` fill the slots below. */
export type Contracts = Branded<object, "Contracts">;

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes contracts' store handle, its holds on ops, the record (with the contract bundle type declared) and the
 *  dimension registry, entities' handle, the jurisdiction reader and the clock (whose year a new record's bundle id
 *  carries); registers with the record the contract bundle's checks and its focus reader, which answers every project
 *  the bundle was ever restricted to, released since or not, and none for one that never was; and `subcontract_of` and
 *  what contracts answers to a search with `kernel/dimension`; provides every op below; and returns the handle,
 *  or refuses. Called once, at startup. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const startContracts: (
  store: PackageStore,
  ops: PackageOps,
  record: RecordHold,
  dimension: DimensionHold,
  entities: Entities,
  jurisdiction: JurisdictionReader,
  clock: Clock,
) => Outcome<
  Contracts,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startContractsImpl;

/** Takes the handle and contracts' hold on the scheduler, and registers what takes out of each contract, once a document
 *  is expunged, what was read from it, which nobody is shown by then and whoever could see it is told went (`TermsVersion`): the passages of its text, of its clauses, of what
 *  they require and of a subcontract's join, and each date that such a clause states; and the same of what was read in a
 *  document's file before that gave way, where the document stays. Called once, at startup. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const contractsFollowExpunged: (
  contracts: Contracts,
  scheduler: SchedulerHold,
) => Outcome<true, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  contractsFollowExpungedImpl;

/** A position in what `contractsExpungedUnderHold` tells. */
export type ContractsUnderHold = Branded<number, "ContractsUnderHold">;

/** What so went though a hold stood, for the package that keeps the holds, one for each contract's bundle, and one for
 *  each document's file that gave way of which anything went so: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const contractsExpungedUnderHold: (
  contracts: Contracts,
  after: ContractsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<ContractsUnderHold>> = contractsExpungedUnderHoldImpl;

// ---- passages as held ----

/** A passage as a held fact cites it: the passage, and, only where the record could not tell, when the passage was
 *  cited, whether its extent lies inside the document, that this is undetermined, at which level and why
 *  (`UncheckedBound`). It says what was so at the citing and is not judged again at a read. A passage given to an act
 *  may carry the mark, and it is then set aside: each act judges for itself. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type HeldPassage = CitedPassage & Partial<UncheckedBound>;

// ---- the record ----

/** A contract's kind, a closed list: a franchise, a grant, a memorandum of understanding, a settlement agreement, a
 *  debt instrument (a bond indenture, a loan agreement, a lease-purchase or a certificate of participation), or
 *  another contract. A purchase order number is an identifier, not a kind; a consent decree is a court's order, held
 *  with the norms. */
// canon:x5bmt4 — Franchises, grants, memoranda of understanding and settlement agreements are contracts
// canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
export type ContractKind =
  "franchise" | "grant" | "memorandum_of_understanding" | "settlement_agreement" | "debt_instrument" | "other_contract";

/** The kinds, in the order above. */
export const CONTRACT_KINDS: readonly ContractKind[] = CONTRACT_KINDSImpl;

/** A version's number within its instrument: 1 for the first text held, each amendment the next. */
export type VersionNumber = Branded<number, "VersionNumber">;

/** What the instrument key of a contract whose body publishes no number reads: unpublished at source, never
 *  undetermined. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export type UnpublishedAtSource = "unpublished_at_source";

/** The instrument of a contract whose body publishes no number, held from the captured text of the contract: its key
 *  reads unpublished at source, and it names the contract whose terms it is, since no number names it. */
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export type UnpublishedInstrument = { readonly key: UnpublishedAtSource; readonly contract: EntityId };

/** The instrument a contract's terms are held as: its key composed from the profiles and the citation, or, where the
 *  body publishes no number, the instrument whose key reads unpublished at source. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
export type ContractInstrument = InstrumentKey | UnpublishedInstrument;

/** A clause as an obligation cites it: the instrument (its key, or the unpublished instrument naming its contract), the
 *  version and the clause's section path. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
export type ClauseRef = {
  readonly instrument: ContractInstrument;
  readonly version: VersionNumber;
  readonly path: PortionPath;
};

/** One thing a clause requires: a quoted passage of the held text, never a paraphrase (`found/passages`'
 *  `Requirement`, as JSON). */
// canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
export type ClauseRequirement = { readonly quoted: HeldPassage };

/** A clause as held, in `found/passages`' portion shape: its path, the passage it points at, and what it requires,
 *  each a quoted passage of the held text, never a paraphrase. No binding answer reaches it. */
// canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
export type Clause = {
  readonly path: PortionPath;
  readonly passage: HeldPassage;
  readonly requires: readonly ClauseRequirement[];
};

/** What a later version is to the one before isn't told to the caller: a document amends the text and the caller may not
 *  see it, and neither the document nor its id is told; or the version reads the text before it again, which the caller
 *  isn't told. The two read alike, so neither says that something went. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type AmendmentWithheld = "withheld";

/** One version of a contract's terms: its number; the passages its text is held as; the document that amends the
 *  text, withheld from a caller who may not see it, or `null` for the first, and for one that reads again the text before
 *  it, to whoever that one's `removed` tells so (`AmendmentWithheld`); who held it and when; and its clauses. A
 *  passage, a clause or a requirement in a document the caller may not see is left out; and from everybody, one read in
 *  a file that its document has no more, having given way to another. Of what was so read, or read in a document that is gone, `removed` tells whoever may see
 *  that document, or could as it went, that something went, and the day (`removedNotes` of `kernel/passages`), whatever is read again since; it
 *  is empty for anybody else, and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
// canon:r3z84g — A contract's text is captured content, and its passages may be cited as legs
export type TermsVersion = {
  readonly version: VersionNumber;
  readonly text: readonly HeldPassage[];
  readonly amendedBy: DocumentId | AmendmentWithheld | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly clauses: readonly Clause[];
  readonly removed: readonly RemovedNote[];
};

/** A bound of a contract's period: a dated value with its precision and zone, citing the clause of the contract's own
 *  held terms that states it (its version named, so a bound citing a version an amendment superseded says so); not
 *  stated, which never reads as "always" or "current"; or, to a caller who may not see the passage of the clause it
 *  cites, or to anyone once that passage was read in a file that its document has no more, withheld, which says neither
 *  its value nor its clause; and `removed` tells whoever may see that document, or could as it went, that it went, and the
 *  day, as in `TermsVersion`, until a later clause the caller may see states the bound. So one that is set to not stated
 *  while nothing has stated it again reads withheld to them, and not stated to anybody else. Once a later clause that they
 *  may see has stated it, that note is gone for good: a member who then sets the bound to not stated takes away what
 *  stood, and it reads not stated to them. Whoever may not see that later clause is told of the earlier one still. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export type PeriodBound =
  | { readonly stated: true; readonly value: AsJson<DateTime>; readonly cites: ClauseRef }
  | { readonly stated: false }
  | { readonly stated: "withheld"; readonly removed: readonly RemovedNote[] };

/** A contract's period: its start, its end and its longest extension, each a bound as above; and the same bounds in
 *  the common validity form, made from them on every write and never set apart from them, which is what any "as of a
 *  date" read of the contract takes, through `found/civil-time`'s `validAt` alone: `term` from the start to the end,
 *  `extended` from the start to the longest extension, each with its precision and zone, its basis the clauses its
 *  bounds cite, and a bound not stated held as not stated. As read, a withheld bound is held as not stated in the
 *  validity form too, so no "as of" read takes its value. Renewal and termination are events in time, read beside it,
 *  never written into it. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
// canon:zxbwkb — Validity is read only through the engine's one "valid at" read
export type Period = {
  readonly start: PeriodBound;
  readonly end: PeriodBound;
  readonly longestExtension: PeriodBound;
  readonly term: AsJson<Validity>;
  readonly extended: AsJson<Validity>;
};

/** A contract's own record: the contract entity it is keyed by, its kind, its terms (the instrument and its versions,
 *  oldest first; `null` while no text is held), its period, and the grade of its terms and period as the call sees them:
 *  C on the capture scale, each clause and each bound being read from one passage, a single reading; undetermined where
 *  no passage is held, as while there are no terms. It holds no value and no party. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
// canon:1wwb06 — Each fact about a contract lives in its owner's home
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export type ContractRecord = {
  readonly contract: EntityId;
  readonly kind: ContractKind;
  readonly terms: { readonly instrument: ContractInstrument; readonly versions: readonly TermsVersion[] } | null;
  readonly period: Period;
  readonly grade: Grade;
};

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The entity is unknown, or not of kind `contract`. */
export type NotAContract = "not_a_contract";
/** The contract already has its record. */
export type RecordHeld = "record_held";
/** The contract has no record yet. */
export type RecordAbsent = "record_absent";
/** The kind is not one of `CONTRACT_KINDS`. */
export type KindUnknown = "kind_unknown";
/** A passage lies in no captured document the call's sight may see. Every passage contracts holds lies in a captured
 *  document, so none names a hypothesis, which no world fact may reference (`chgaaz`). */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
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
/** A reason is blank or longer than its limit, or, since nothing can cut it later, begins with a web address. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** The instrument's key cannot be composed from the profiles and the citation, for one of the reasons `found/passages`'
 *  `InstrumentKeyUndetermined` names, and the citation is not of a body whose number is unpublished at source. */
export type InstrumentKeyUnresolved = "instrument_key_unresolved";
/** The instrument's key composed is already the key of another contract's terms. */
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export type InstrumentHeld = "instrument_held";
/** The version named is not held. */
export type VersionUnknown = "version_unknown";
/** A clause's passage, or a requirement's, is not part of the version's held text. */
export type ClauseNotInText = "clause_not_in_text";
/** The version already holds a clause at that path. */
export type ClauseHeld = "clause_held";
/** A version is written against a version that is no longer the latest; the member reads again. */
export type VersionStale = "version_stale";
/** A period's end falls before its start, or its extension before its end. */
export type PeriodInverted = "period_inverted";

// ---- acts ----

/** Takes a contract entity and a kind, and creates the contract's record, as the caller's act. No party is required.
 *  The caller gives their reason, which is kept. Rung: reasoned. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const recordContract: Op<
  { readonly contract: string; readonly kind: string; readonly reason: string },
  ContractRecord,
  ArgumentsMalformed | NotAContract | RecordHeld | KindUnknown | TextMalformed,
  "authored"
> = recordContractImpl;

/** Takes a contract and a kind, and corrects the record's kind, as the caller's act; answers the record as
 *  the call may see it. Rung: reversible, by setting it again. */
export const setKind: Op<
  { readonly contract: string; readonly kind: string },
  ContractRecord,
  ArgumentsMalformed | NotAContract | RecordAbsent | KindUnknown,
  "authored"
> = setKindImpl;

/** Takes a contract, the citation its text is known by (from which, with the profiles, the instrument's key is
 *  composed on the first version), the passages of the held text, the document that amends it (`null` for the first)
 *  and the latest version it follows (`null` for the first), and holds the next version of its terms, as the caller's
 *  act. No document amends it either where it reads again the text of that latest version: where the caller is told
 *  that something went from that one (`TermsVersion`), and the text given has a passage of a letter so named; a
 *  version after the first that names none is refused otherwise. Where the citation names the contracts source of a
 *  body the profiles mark as publishing no contract or purchase order numbers and states no number, the terms are held
 *  all the same, from the captured text cited by document and passage, under the instrument whose key reads
 *  unpublished at source. The instrument is fixed by the first version: a later version's citation is not read for a
 *  key, so a number cited by an amendment changes neither the instrument nor its clauses' references. Every passage,
 *  and the amending document, must be in use, and each passage inside its document as far as the record can tell. It
 *  carries no rung, on the ground of an observation. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
// canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
export const holdTerms: Op<
  {
    readonly contract: string;
    readonly citation: string;
    readonly text: readonly unknown[];
    readonly amendedBy: string | null;
    readonly follows: number | null;
  },
  { readonly instrument: ContractInstrument; readonly version: VersionNumber },
  | ArgumentsMalformed
  | NotAContract
  | RecordAbsent
  | CitationRefused
  | InstrumentKeyUnresolved
  | InstrumentHeld
  | VersionUnknown
  | VersionStale,
  "authored"
> = holdTermsImpl;

/** Takes a contract, a version, a section path, the clause's passage and what it requires (each `{ quoted }`, a
 *  passage), and holds the clause in that version, as the caller's act. Each passage must lie in a document the call
 *  may see and that is in use, and inside it as far as the record can tell. It carries no rung, on the ground of an
 *  observation. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
export const holdClause: Op<
  {
    readonly contract: string;
    readonly version: number;
    readonly path: string;
    readonly passage: unknown;
    readonly requires: readonly unknown[];
  },
  ClauseRef,
  ArgumentsMalformed | NotAContract | RecordAbsent | CitationRefused | VersionUnknown | ClauseNotInText | ClauseHeld,
  "authored"
> = holdClauseImpl;

/** Takes a contract and its start, end and longest extension, each a value at its precision with the clause of its
 *  held terms that states it (`cites: { version, path }`, in the contract's own instrument), or `null` for not
 *  stated, and records the period with its validity form, as the caller's act. A stated bound needs a held clause
 *  whose passage the call may see; any other is refused as `clause_unknown`, as `clauseAt` answers it. The document
 *  of each clause cited must be in use, since the act rests a date on it. It answers the period as the caller reads it
 *  (`PeriodBound`). Rung: reversible, by setting it again. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
export const setPeriod: Op<
  { readonly contract: string; readonly start: unknown; readonly end: unknown; readonly longestExtension: unknown },
  Period,
  ArgumentsMalformed | NotAContract | RecordAbsent | ClauseUnknown | DocumentNotInUse | PeriodInverted,
  "authored"
> = setPeriodImpl;

/** The subcontract and the contract are one entity. */
export type SubcontractSelf = "subcontract_self";
/** The subcontract is already joined to that contract, by a join the caller sees. */
export type SubcontractHeld = "subcontract_held";
/** No standing `subcontract_of` the caller sees joins the two. */
export type SubcontractAbsent = "subcontract_absent";

/** Takes a subcontract and the contract it falls under, both contract entities, and the passage that states it, and
 *  joins them by `subcontract_of`, a relationship from contract to contract registered with `kernel/dimension`, as the
 *  caller's act. It is not a line. A join follows the sight of the document stating it: to a call that may not see that
 *  document it is as one not made, in the walk, in what is counted, and here, where it may state the join itself. Rung:
 *  reversible, by `withdrawSubcontract`. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const joinSubcontract: Op<
  { readonly subcontract: string; readonly contract: string; readonly cites: unknown },
  { readonly subcontract: EntityId; readonly contract: EntityId },
  ArgumentsMalformed | NotAContract | CitationRefused | SubcontractSelf | SubcontractHeld,
  "authored"
> = joinSubcontractImpl;

/** Takes a subcontract, its contract and a reason, and withdraws the join, as the caller's act: every one of the two
 *  that the caller sees. */
export const withdrawSubcontract: Op<
  { readonly subcontract: string; readonly contract: string; readonly reason: string },
  { readonly subcontract: EntityId },
  ArgumentsMalformed | NotAContract | SubcontractAbsent | TextMalformed,
  "authored"
> = withdrawSubcontractImpl;

/** The position the walk was given is not one contracts' read of `subcontract_of` made, or names a join since
 *  withdrawn, or one the call no longer sees: a position is the last join's own id, so that it tells of none passed
 *  over, and the walk is then begun again. Answered to `kernel/dimension` as the owner's code. */
// canon:m3nb22 — A count is a disclosure
export type PositionMalformed = "position_malformed";

/** Takes the handle, and answers the name `kernel/dimension` gave `subcontract_of`. */
export const subcontractKind: (contracts: Contracts) => RelationshipKindName = subcontractKindImpl;

// ---- reads ----

/** Whether a contract's parties are recorded, as the read answers it: some party is recorded; no party is recorded,
 *  which is said and never an error; or unread, while no party reader is registered or it refused (with its code). Where
 *  none is recorded, `removed` tells that something said in a letter of who is tied to the contract went, a passage of
 *  the letter having been removed, and the day (`removedNotes` of `kernel/passages`), so that nobody who is told takes
 *  the contract for one that never had a party. It is of parties, so of what went as confidential only whoever could
 *  see the document removed is told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export type PartiesRecorded =
  | { readonly parties: "recorded" }
  | { readonly parties: "none_recorded"; readonly removed: readonly RemovedNote[] }
  | { readonly parties: "unread"; readonly refused: ForeignCode | null };

/** A contract as read: its record, and whether any party is recorded; and what the call is told went from the joins of a
 *  subcontract that this contract is an end of, which no walk tells (`joinsRemoved`, as `removed` in `TermsVersion`). */
// canon:tnxf4b — The removal of cited material is never silent
export type ContractRead = ContractRecord & {
  readonly parties: PartiesRecorded;
  readonly joinsRemoved: readonly RemovedNote[];
};

/** Takes a contract, and answers its record with whether any party is recorded, read through the registered party
 *  reader with the call's sight; where none is recorded, the read says so. A passage, clause or requirement in a
 *  document the call may not see is left out, and an amending document or a period bound's clause it may not see is
 *  withheld. A join needs no record, so `record_absent` tells what `joinsRemoved` would, for each letter as the facts
 *  `removed_from`, its id, and `removed_on`, the day; and nothing where nothing is told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const readContract: Op<
  { readonly contract: string },
  ContractRead,
  ArgumentsMalformed | NotAContract | RecordAbsent,
  "look"
> = readContractImpl;

/** No clause is held at that reference. */
export type ClauseUnknown = "clause_unknown";

/** Takes the handle, the call's context and a clause's reference, and answers the clause, with the contract it
 *  belongs to and its requirements in documents the call may not see left out; or refuses, as for a clause not held,
 *  where the call may not see the clause's passage. Either says whether something went from that clause, as `removed` does
 *  in `TermsVersion`: with a refusal, that the clause itself did. Read by `substrate/obligations` when an obligation
 *  cites a clause. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
export const clauseAt: (
  contracts: Contracts,
  ctx: CallContext,
  ref: ClauseRef,
) => Outcome<
  { readonly contract: EntityId; readonly clause: Clause; readonly removed: readonly RemovedNote[] },
  ClauseUnknown,
  { readonly removed: readonly RemovedNote[] }
> = clauseAtImpl;

/** Takes the handle, the call's context and a contract's id from outside, and answers, synchronously, the contract's
 *  period as `readContract` gives it, each bound citing a clause the call may not see withheld; or refuses. Any caller
 *  may read it, the scheduler's consumers among them. Read by `substrate/obligations`, which sets the period beside an
 *  obligation under a contract's clause. */
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
export const periodOf: (
  contracts: Contracts,
  ctx: CallContext,
  contract: unknown,
) => Outcome<Period, NotAContract | RecordAbsent> = periodOfImpl;

/** Takes a kind (or `null` for all), a position and a limit (at most 500), and answers a page of contract records,
 *  each with the call's sight applied as `readContract` applies it. */
export const contractsOfKind: Op<
  { readonly kind: string | null; readonly after: string | null; readonly limit: number },
  { readonly items: readonly ContractRecord[]; readonly next: string | null },
  ArgumentsMalformed | KindUnknown,
  "look"
> = contractsOfKindImpl;

// ---- what contracts answers to a search ----

/** The record type a contract's own record is answered to a search as. The record is named there by its contract's
 *  entity, since its bundle's id is never offered. */
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export const CONTRACT_RECORD: ObjectTypeName = CONTRACT_RECORDImpl;

/** The most records the caller may see that one look of a search, a count or "find in this" goes through; past it the
 *  answer says it is bounded. Records the caller may not see are never counted towards it. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const CONTRACTS_LOOK_MAX: 500 = CONTRACTS_LOOK_MAXImpl;

/** The fields a search may ask of a contract's record: its `kind`; its `instrument`'s key (none where no text is held
 *  or the key reads unpublished at source); how many `versions` its terms have; when its latest text was held
 *  (`terms_held`); its `start`, `end` and `longest_extension`, each undetermined where it is not stated; and its
 *  `grade`, undetermined where it holds no text.
 *
 *  The days asked are set against the period from its start to its end. A record is answered only where the call may
 *  see every passage, amending document and clause it rests on; otherwise it is left out and not counted, though
 *  `readContract` shows its parts in sight. What was read in a file that its document has no more hides no record from
 *  whoever may see that document: it is found by the rest, and only `readContract` tells that something went. The only text words are matched against is the instrument's key, so a
 *  contract is not found by its name, which is its entity's, nor by the words of its captured text. A document asked
 *  finds the records that quote it or were amended by it; an amending document, held with no passage, is cited whole.
 *  "Find in this" also answers the standing joins of a subcontract at a passage, each named by its subcontract where
 *  that contract has a record the call sees so. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:8ghvb1 — Undetermined is a first-class answer
export const CONTRACTS_FIND_FIELDS: readonly FindField[] = CONTRACTS_FIND_FIELDSImpl;

// ---- the slots contracts declares ----

/** A party reader is already registered, or contracts has served its first call. */
export type PartyReaderClosed = "party_reader_closed";

/** Whether any party of a contract is recorded, as the owner of the "contracts with" lines and the signing events
 *  reads it with the call's sight, with what the call is told went of these, as `PartiesRecorded` has it; or that
 *  owner's refusal. */
export type PartyReader = (
  ctx: CallContext,
  contract: EntityId,
) => Outcome<{ readonly recorded: boolean; readonly removed: readonly RemovedNote[] }, ForeignCode>;

/** Takes the handle and the party reader, and registers it; there is one. Filled once at startup by the composition
 *  root with `substrate/organisations`' `partyReader` (its "contracts with" lines and signing participants); closed
 *  at the first call contracts serves. Until filled, `readContract` answers parties as unread, never as none
 *  recorded. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const registerPartyReader: (contracts: Contracts, reader: PartyReader) => Outcome<true, PartyReaderClosed> =
  registerPartyReaderImpl;

// ---- money read over a contract ----

/** What a member chose for the sums of one answer: which state counts wherever a figure is held in several, the latest
 *  or that of a standing, or `null` where nothing was chosen; states chosen by themselves (`facts`), each for its own
 *  figure, before that; and the resolution, `natural` until a member asks for a period or accepts one that was
 *  suggested. It is answered with the result, kept nowhere, and no project or team sets one. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export type MoneyChosen = {
  readonly states: Exclude<StateChosen, { readonly by: "state" }> | null;
  readonly facts: readonly Id<string>[];
  readonly resolution: FigureResolution;
};

/** What is chosen as an op is given it, unchecked: `MoneyChosen`, where `resolution` as `null` is the natural one, and
 *  `body`, or `start` with `end` (`YYYY-MM-DD`), goes with a fiscal year or a period named by its two days. The money
 *  reader judges it. An op takes `null` for nothing chosen. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type MoneyChosenAsked = {
  readonly states: { readonly by: string; readonly standing?: string } | null;
  readonly facts: readonly string[];
  readonly resolution: {
    readonly by: string;
    readonly over?: {
      readonly unit: string;
      readonly body?: string;
      readonly start?: string;
      readonly end?: string;
    };
  } | null;
};

/** A money fact that a side doesn't add, and why, which is never that it is wrong: another state of its figure was
 *  chosen (`earlier_state`, `other_standing`, `other_state`); another state of the same amount is counted
 *  (`counted_once`); the amount that it adjusts doesn't count (`adjusted_left_out`); or its period goes past an edge of
 *  the one asked for (`period_crosses_edge`), holds the whole of it and more (`period_coarser`), or lies outside it
 *  (`period_outside`). */
// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type MoneyLeftOut = {
  readonly fact: Id<string>;
  readonly why: StateLeftOutCode | LeftOutCode | "counted_once" | "adjusted_left_out" | "period_outside";
};

/** Whether the words cited for a money fact have its amount, and its year or day, as the money reader tells it; `null`
 *  where that can't be told. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export type MoneyInText = { readonly amount: boolean | null; readonly period: boolean | null };

/** What a side waits for; more than one may stand in its way: that a member says whether the facts named are one payment
 *  or two (`one_or_two_unsaid`); a choice among the states of one figure, or another choice, all of them shown with
 *  what each says, in id order and none leading (`found/calc`'s `StatesWaitCode`), and whether the words cited have it
 *  (`inText`; `beneath`, of one read from another figure, the same of that one), which bars none from being chosen; or
 *  that the period asked for can be placed, since the jurisdiction doesn't say where it begins (`period_asked_unread`). */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
// canon:8ghvb1 — Undetermined is a first-class answer
export type MoneyWaitsOn =
  | { readonly why: "one_or_two_unsaid"; readonly facts: readonly Id<string>[] }
  | {
      readonly why: StatesWaitCode;
      readonly states: readonly {
        readonly fact: Id<string>;
        readonly figure: AsJson<Figure>;
        readonly standing: FigureStanding;
        readonly inText?: MoneyInText;
        readonly beneath?: MoneyInText;
      }[];
    }
  | { readonly why: "period_asked_unread"; readonly over: PeriodOver };

/** One side of what a contract's money facts sum to, for what was chosen: the sum under the summation rule with the facts
 *  that count in it; or the rule's refusal, answered as the refusal and never as a figure, with every fact it was read
 *  from and what it waits for, nothing where no choice or word of a member's would settle it. Either says which facts
 *  are left out, and why. Never stored. */
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type MoneySide = { readonly facts: readonly Id<string>[]; readonly leftOut: readonly MoneyLeftOut[] } & (
  | { readonly sum: AsJson<Figure> }
  | { readonly refused: ForeignCode; readonly waitsOn: readonly MoneyWaitsOn[] }
);

/** What was committed on a contract (the encumbered actual facts concerning its award and its change orders) and
 *  what was paid on it (the paid actual facts concerning it and those a member counted toward it), with what was
 *  chosen for both. `removed` tells what the call is told went, with a passage of a letter removed since, and the day
 *  (`removedNotes` of `kernel/passages`): of these facts, one read there or found by an event that was; of how settled a
 *  source says these figures are; or of which facts were said to state one figure. The sums then count by what is left.
 *  Of a fact, which joins two parties, whoever could see the document removed is told, where it went as confidential. It
 *  is empty for anybody else, and where nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
// canon:ff7mcn — What was paid on a contract is the paid actual money facts concerning it, and those a member counted toward it
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type ContractMoney = {
  readonly chosen: MoneyChosen;
  readonly committed: MoneySide;
  readonly paid: MoneySide;
  readonly removed: readonly RemovedNote[];
};

/** One row of a debt instrument's debt-service schedule: the date due, the principal and the interest due then (each
 *  a side summed under the summation rule, answered as the rule's refusal where it refuses, or `null` where no fact
 *  states it), and the money facts of kind debt it is read from. Where the states of one figure are due on different
 *  dates, each of those rows waits until a choice tells the date; the figure is then due on that one alone. Where the
 *  state chosen is among the undated since its event is put off or canceled, no other counts in its place, and a row of
 *  another names that one as left out. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export type DebtServiceRow = {
  readonly due: AsJson<DateTime>;
  readonly principal: MoneySide | null;
  readonly interest: MoneySide | null;
  readonly facts: readonly Id<string>[];
};

/** A debt instrument's debt-service schedule, with what was chosen for its sums: its rows in date order, and, apart from
 *  them, each money fact of kind debt the call may see that no known date places in one, with why: it concerns no dated
 *  event the call may see, or names one before it that was withdrawn (`no_dated_event`), or the event that dates it is
 *  put off and its new day not known (`event_put_off`), or canceled (`event_canceled`; `substrate/time`'s `dateGiven`). Its amount is still owed, and is
 *  in no row's sum. `removed` is as in `ContractMoney`, and of what went of the events that date these facts too. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type DebtService = {
  readonly chosen: MoneyChosen;
  readonly removed: readonly RemovedNote[];
  readonly rows: readonly DebtServiceRow[];
  readonly undated: readonly {
    readonly fact: Id<string>;
    readonly why: "no_dated_event" | "event_put_off" | "event_canceled";
  }[];
};

/** The read of money facts over a contract, which `substrate/money-sums` offers: committed and paid; and, for a debt
 *  instrument, its debt-service schedule. Each takes what was chosen for the answer, unchecked, or `null` for nothing;
 *  reads with the call's sight; and refuses with its owner's own codes, a choice it can't read among them, and with
 *  what these tell, each code told naming whose it is. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type ContractMoneyReader = {
  readonly money: (
    ctx: CallContext,
    contract: EntityId,
    chosen: MoneyChosenAsked | null,
  ) => Outcome<ContractMoney, ForeignCode, OffendingItems>;
  readonly debtService: (
    ctx: CallContext,
    contract: EntityId,
    chosen: MoneyChosenAsked | null,
  ) => Outcome<DebtService, ForeignCode, OffendingItems>;
};

/** A money reader is already registered, or contracts has served its first call. */
export type MoneyReaderClosed = "money_reader_closed";

/** Takes the handle and the reader `substrate/money-sums` offers, and registers it; there is one. Filled once at startup
 *  by the composition root (`contractMoneyReader`); closed at the first call contracts serves. */
export const registerMoneyReader: (
  contracts: Contracts,
  reader: ContractMoneyReader,
) => Outcome<true, MoneyReaderClosed> = registerMoneyReaderImpl;

/** No money reader was registered: the record's money cannot be read. */
export type MoneyUnread = "money_unread";
/** The contract is not a debt instrument. */
export type NotADebtInstrument = "not_a_debt_instrument";

/** Takes a contract and what was chosen for the sums (`null` for nothing), and answers its value: what was committed and
 *  what was paid, read over money facts through the registered reader at the moment asked, never stored on the record.
 *  A choice that can't be read is refused with the reader's code. */
// canon:1wwb06 — Each fact about a contract lives in its owner's home
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const contractValue: Op<
  { readonly contract: string; readonly chosen: MoneyChosenAsked | null },
  ContractMoney,
  ArgumentsMalformed | NotAContract | RecordAbsent | MoneyUnread | ForeignCode,
  "look"
> = contractValueImpl;

/** Takes a debt instrument and what was chosen for the sums (`null` for nothing), and answers its debt-service schedule,
 *  read over money facts of kind debt through the registered reader; it is not held as a record of its own. A choice
 *  that can't be read is refused with the reader's code. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const debtService: Op<
  { readonly contract: string; readonly chosen: MoneyChosenAsked | null },
  DebtService,
  ArgumentsMalformed | NotAContract | RecordAbsent | NotADebtInstrument | MoneyUnread | ForeignCode,
  "look"
> = debtServiceImpl;

// ---- limiting a document afterward ----

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told what
 *  here rests on documents that are about to be limited to some projects, by no edge of the record: each contract whose
 *  record names one of them, by the id of the bundle that holds it: in the text of any version of its terms, within which
 *  every clause lies, or as what amended it. A contract's record is seen by its entity, so it is seen still once such a
 *  document is not, without what was read there. A subcontract's join is seen only with the document stating it, so it
 *  goes with that and is not told. The context, which sees the whole record, only reads the files that name them. The
 *  composition root gives the reader to `intake/withholding`'s `registerRestingReader`, and names this package among
 *  `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const contractsResting: (contracts: Contracts, whole: () => CallContext) => RestingReader = contractsRestingImpl;
