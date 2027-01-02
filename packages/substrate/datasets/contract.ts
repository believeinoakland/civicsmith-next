// The contract of `substrate/datasets`: what is counted. It holds tables, each a captured dataset a member declared,
// held as canonical bytes and named by their fingerprint, with their rows and which version is valid on a date; the
// bindings of a table's columns to money that members adopted, and what was written by them, through money's own act
// and at a member's request alone; frozen sets of the record's ids; draws from a set or from a table's rows, members'
// visits to what was drawn, and the estimate over them; and frozen tables of what offices did: the held uses of powers,
// or the acts that one duty covers. What is computed over all this is `substrate/analysis`', which reads it through the
// promises under "for the package that computes"; nothing here asks what a calculation says. It fills two slots below
// it: money's binding resolver and organisations' roster source. It reads file formats through `found/formats`; the
// captures reach it through a port. Team-wide, in the meaning scope, each record naming the project it was made in as
// its focus.
//
// What the parts of a table are, what is said of its data, and what a frozen table of acts tells, are items of
// `substrate/dataset-forms`, passed on here. Some of their comments tell how a table is read or seen: whoever changes that
// here changes the comment there in the same pull request.
//
// Rule: what the call may not see. One table's bytes may be declared more than once, and one set's ids frozen more than
// once, inside a hidden project and outside it. Whatever is told of a table or a set (its grade, its project, what
// superseded it, who declared it) is told by a declaration or a freezing the call sees, the first where one answers for
// it, and never by another. The call sees one whose project, if it names one, the fence holds open to the caller, and
// which rests on what the caller sees: a table's document, or what `TableUnknown` says of a frozen table of acts; every
// id of a set. A draw is seen with what it was drawn from, by its own project, and with every visit's testimony and
// exhibits. What the call does not see so is answered as one not held, and is neither listed nor counted, nor told of
// by a position. The same holds for everybody of a declaration read in a document since deleted, or in a file of it that
// has given way since to a copy without a passage (`readBefore` of `kernel/passages`), and of a standing read there, from
// the commit in which it was: what is declared or said from the copy counts as any other, and a table whose cells the
// copy has too is seen by that declaration.
//
// Rule: which of two tables is the later. Two tables with one vintage key and period are states of the same data, and
// one supersedes the other only where the dates that their documents state of themselves put it after
// (`substrate/time`'s `statedOrder`), whichever was declared first; for a document that states none, as the call sees
// it, the date that a member gave it with that declaration (`SourceDate`) stands in its place. Where these don't settle
// it, neither supersedes the other. Only of two readings of one capture at one extent, as when a column's type is
// corrected, does the one declared later supersede. A table read from several files under one vintage key and period supersedes by any one of them, and is
// superseded only by what is later than every one, so no two ever supersede each other there. It is worked out at each
// read, from the dates as they stand then, and from the declarations and dates that the call may see.
//
// Rule: what is said of a table's data. A member says, as a table is declared or later (`stateTableData`), how settled
// its source calls the data, of which period its rows are, and the date of a source that states none. None of them is
// part of what the table is, so its key stays as it is; each that nobody said, and no cell tells, is undetermined, and
// nothing is refused or waits for it. Each is said of one declaration, and seen with it; a standing is seen besides only
// by who sees the document of the passage that says it, and any other is told the last one they may see. What was said
// before is kept.
//
// Rule: what is left out of a table's cells. A telephone number and a street address are left out of a cell as the table
// is declared, before its canonical bytes and its key are made, so whoever holds its rows has the same key. In the place
// of each stands `PHONE_LEFT_OUT` or `ADDRESS_LEFT_OUT` of `found/jurisdictions`, and the words around it stay. Under a
// heading that names a street address, and in a column of text under one that names a telephone number (`headingReads`
// of `found/register-files`), the whole cell is the mark. Kept as written are the cells of a column of which a member
// says that its numbers and addresses are none of a person's (`Column.contacts`); a cell that reads as the type of its
// column, of numbers, days or yes-and-no, whose heading names no telephone number; and in a column of text, one that a
// workbook stores as a number, a day or a yes-or-no. Every other cell is searched, by `contactFinder`, under the
// profiles active then, by itself and with the heading of its column before it (`headingLabel` of
// `found/jurisdictions`), so that "612 345 678" under "Home" is found, and after a cell of its row that names its
// kind, "Home phone" under "Kind" beside "5550142" under "Value" (`inRows` of its `telephoneHeadings`, which says
// where one does); but a cell that reads as its column's type, under a heading that names a telephone number, by
// itself alone, since it may be an amount. An empty cell stays empty. A cell with a mark is held and read with it, is
// no value to anything that is counted, matched, resolved or written, and is not undetermined. So these stay: a street
// that nothing shows to be one ("100 Broadway"); seven digits run together that no word beside them, in their column's
// heading or in such a cell says are a telephone's; and a telephone number typed as a number into a column of amounts.
// A heading is searched as a cell of text is, unless the member says that its column's are none of a person's: it is held
// and answered with the mark, its place in the header after that in parentheses where two would be alike; it is given as
// the file has it or as it is held, and the file's own heading row is known by either. The name of the sheet a table is
// read from is searched so too, and the sheet is still found in the captured file, by its place there; the
// workbook is then read whole for it, and is held to the bounds of one. The captured file is never changed.
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
//
// Rule: what is kept inside the team. A table's cells and headings are its file's words. Where any place it was declared
// from lies in a text kept inside the team, or touches one, no word of it goes to a caller but a member, signed in or
// away, and the scheduler's own call: `keptFrom` of `intake/text`, which this package is given at its start, says which.
// So is a frozen table of acts kept whole, where a reason, a decision or a class in it was read at such a place.
// The words by which another document says how settled its data is are judged by their own passage: where that is kept so,
// the standing is told, and the words and the passage are `null`.
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { HiddenReader, NotASession, PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type {
  DespiteHold,
  LimitAsked,
  OutsideReader,
  RemovedNote,
  RestingReader,
  StandsOutside,
} from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  CellUndetermined,
  Column,
  ColumnRole,
  FrozenOf,
  SourceDate,
  SourceExtent,
  TableKey,
  TableLeftOut,
  TableResolution,
  TableRow,
  TableSaid,
  TableStanding,
  Vintage,
} from "@civicsmith/substrate-dataset-forms";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  Entities,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type { BindingResolver, ContactInText, Money, RowWritten } from "@civicsmith/substrate-money";
import type { ObligationId, Obligations, ObligationUnknown } from "@civicsmith/substrate-obligations";
import type { OfficeActs } from "@civicsmith/substrate-office-acts";
import type { Organisations, RosterSource } from "@civicsmith/substrate-organisations";
import type { People } from "@civicsmith/substrate-people";
import type { EventId, Time } from "@civicsmith/substrate-time";
import { NONE_HELD as NONE_HELDImpl, NOT_STATED as NOT_STATEDImpl } from "./src/acts-table.ts";
import {
  adoptBinding as adoptBindingImpl,
  COLUMN_ROLES as COLUMN_ROLESImpl,
  DATASETS_PACKAGE as DATASETS_PACKAGEImpl,
  declareTable as declareTableImpl,
  drawsFrom as drawsFromImpl,
  drawsHeld as drawsHeldImpl,
  freezeOccurrences as freezeOccurrencesImpl,
  freezeSet as freezeSetImpl,
  freezeUses as freezeUsesImpl,
  frozenStands as frozenStandsImpl,
  readDraw as readDrawImpl,
  readMoneyIngest as readMoneyIngestImpl,
  readTable as readTableImpl,
  recordDraw as recordDrawImpl,
  recordVisit as recordVisitImpl,
  spotCheck as spotCheckImpl,
  stateTableData as stateTableDataImpl,
  tablesHeld as tablesHeldImpl,
  tablesRemoved as tablesRemovedImpl,
  tableValidOn as tableValidOnImpl,
  writeMoneyFromTable as writeMoneyFromTableImpl,
} from "./src/declare.ts";
import { datasetsExpungedUnderHold as datasetsExpungedUnderHoldImpl } from "./src/expunged.ts";
import { actsOfTable as actsOfTableImpl } from "./src/frozen-stands.ts";
import {
  registerHypothesisTest as registerHypothesisTestImpl,
  rosterSource as rosterSourceImpl,
} from "./src/handle.ts";
import { headingsOf as headingsOfImpl } from "./src/headings.ts";
import { bindingResolver as bindingResolverImpl, tableSources as tableSourcesImpl } from "./src/ingest.ts";
import {
  countedLost as countedLostImpl,
  countedOf as countedOfImpl,
  drawWhole as drawWholeImpl,
  papersOfTable as papersOfTableImpl,
  setWhole as setWholeImpl,
  supersessionSeen as supersessionSeenImpl,
  supersessionsOf as supersessionsOfImpl,
  tableWhole as tableWholeImpl,
  takeUpTable as takeUpTableImpl,
} from "./src/offered.ts";
import { DATASETS_READINGS as DATASETS_READINGSImpl } from "./src/readings.ts";
import {
  countedCould as countedCouldImpl,
  countedThrough as countedThroughImpl,
  datasetsOutside as datasetsOutsideImpl,
  datasetsResting as datasetsRestingImpl,
} from "./src/resting.ts";
import { isTableSaid as isTableSaidImpl } from "./src/said.ts";
import { tableStandIn as tableStandInImpl } from "./src/stand-in.ts";
import { startDatasets as startDatasetsImpl } from "./src/start.ts";

// ---- passed on from `substrate/dataset-forms` ----

export type {
  CellUndetermined,
  CellWhy,
  ClassBy,
  Column,
  ColumnRole,
  FigureLocale,
  FrozenOf,
  ResolutionWhy,
  Resolves,
  RowsPeriod,
  Said,
  SourceDate,
  SourceExtent,
  StandingWhy,
  TableKey,
  TableLeftOut,
  TableResolution,
  TableRow,
  TableSaid,
  TableStanding,
  Vintage,
} from "@civicsmith/substrate-dataset-forms";

// ---- ids ----

/** A money binding's key: a digest, under a secret of the team's copy, of the table and the roles adopted together, so
 *  that nothing of the table can be told by it once that is expunged. */
export type BindingKey = Sha256Hex;

/** A frozen set's key: the SHA-256 of its sorted ids. */
export type SetKey = Sha256Hex;

/** A draw's key: a SHA-256 over what was asked of it, a table by its stand-in, and an id made at random as it is recorded, so that nobody can
 *  work out the key of a draw they don't see, and one made in a project, or with the visits of another recording, is
 *  never answered for the same draw recorded elsewhere. */
export type DrawKey = Sha256Hex;

// ---- the ports the composition root binds ----

/** A capture as this package and `substrate/analysis` read it: its bytes, the document whose sight every record resting
 *  on it follows, and its capture grade as provenance grades it. */
export type CaptureRead = { readonly bytes: Uint8Array; readonly document: DocumentId; readonly grade: Grade };

/** Tells what of a document is kept from a call, as `keptFrom` of `intake/text` has it, which the composition root binds
 *  with its handle: `null` for a document none of whose words are, else a test of a place in it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KeptReader = (ctx: CallContext) => (document: string) => ((place: Extent) => boolean) | null;

/** The capture holds more bytes than were asked for at most; the detail carries how many. */
export type CaptureOver = "capture_over";

/** What reads a capture for this package and `substrate/analysis`: takes the call's context, a capture and the most
 *  bytes to read, and answers it when the call may see it and its file safety verdict releases it for use. It refuses
 *  one not held or not seen `capture_unknown`; one seen and not released `document_not_in_use`, naming its document, so
 *  the member is told it waits and not that it is missing; one over the bytes asked `capture_over`; and anything else
 *  with its owner's code. Asked for no bytes (0), it says only whether the capture may be read, answering empty bytes
 *  and never `capture_over`. Given by the composition root from `intake/file-safety`, which offers the one gated read
 *  of a capture's bytes; a reader of the held parts alone would answer bytes that no verdict has released. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type CaptureReader = (
  ctx: CallContext,
  capture: Sha256Hex,
  maxBytes: number,
) => Promise<
  Outcome<
    CaptureRead,
    CaptureUnknown | DocumentNotInUse | CaptureOver | ForeignCode,
    OffendingItems & { readonly size?: number }
  >
>;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const DATASETS_PACKAGE: PackageDeclaration<MeaningScope> = DATASETS_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table: the captured file a declared table was read
 *  from; and no text or history. None holds what a source gave of itself, so every table that travels does so in both
 *  kinds of a team's copy. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const DATASETS_READINGS: OwnerReadings = DATASETS_READINGSImpl;

/** This package's handle: given by the composition root to `substrate/analysis`, and through which the slot below is
 *  filled. */
export type Datasets = Branded<object, "Datasets">;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of money, whose facts written from a table go with its document, of time, obligations and office-acts, which hold
 *  the acts of offices and what is stated of them, and of entities, organisations and people, by which a subject's
 *  class and a relationship are told; the jurisdiction reader; the reader of a caller's position in a project, which
 *  alone says who has joined one; the fence, which says whether what was made in a project may be shown to a caller;
 *  the capture reader; the randomness that a secret is drawn from (`tableStandIn`, `ValidOn`); and the clock. What
 *  names a project as its focus is there only for a caller to whom the fence holds that project open. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export type DatasetsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly money: Money;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly officeActs: OfficeActs;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly people: People;
  readonly jurisdiction: JurisdictionReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly keptFrom: KeptReader;
  readonly randomness: Randomness;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers two consumers with `kernel/scheduler`: `datasets-money-ingest`, which
 *  writes the rows of members' requested ingests within its budget, each row once, and `datasets-expunged`, by which
 *  what was read of a document goes once that is expunged, or in a file of it once that gave way, a table's rows and
 *  its key with the last declaration of it that was read elsewhere, or in the copy, and a frozen table of acts with the
 *  first document that alone stated something it tells; provides every op below; and returns the handle, or refuses.
 *  Its records are rows, which never pass the record's gate, so the gate's rules are kept at its own write sites: a
 *  table's raw file is never changed, and no set names a hypothesis. Called once, at startup, before
 *  `substrate/analysis`' `startAnalysis`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:2fvj3r — Expunging
export const startDatasets: (
  start: DatasetsStart,
) => Outcome<
  Datasets,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startDatasetsImpl;

/** A position in what `datasetsExpungedUnderHold` tells. */
export type DatasetsUnderHold = Branded<number, "DatasetsUnderHold">;
/** What so went though a hold stood, for the package that keeps the holds: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const datasetsExpungedUnderHold: (
  datasets: Datasets,
  after: DatasetsUnderHold | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<DatasetsUnderHold>[];
  readonly next: DatasetsUnderHold | null;
} = datasetsExpungedUnderHoldImpl;

// ---- the slot this package declares ----

/** A slot was filled after its package served its first call, or filled twice; registration is closed. */
export type SlotClosed = "slot_closed";

/** Whether an id names a hypothesis: the inquiry's own judgment, which no package here holds a table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. Freezing a set that holds a
 *  hypothesis is refused `hypothesis_cited`; until the test is filled, declaring a table, freezing a set and adopting a
 *  binding are refused `hypotheses_unreadable`. */
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export const registerHypothesisTest: (datasets: Datasets, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

// ---- what this package offers the slots of lower packages ----

/** Takes the handle, and answers the resolver `substrate/money`'s `registerBindingResolver` is filled with: the binding
 *  of that key a member adopted for that table, with who and when, or `null` when none is adopted that the call may
 *  see. One adopted over a declaration of the table the call may not see is not answered to it, nor one whose payer,
 *  payee or fund is read through a crosswalk's table it may not see, so a fact written through a crosswalk is seen only
 *  with it. It names the passage the table was read from (the sheet's range, or the whole document, also where
 *  something is left out of the sheet's name, since no passage could be found by what is left of it), of a declaration
 *  the call sees, one whose document is in use where there is one; none for a frozen table of acts, which was read from
 *  no document. With the passage goes what is said of that declaration's data (rule: what is said of a table's data),
 *  read afresh at each call: how settled its source calls the table as a whole, with the source's words and passage, or
 *  that a member found that it says nothing; and the date that a member gave the source. Neither is told where nobody
 *  has said it, nor the first where the source says it row by row; and what went of the first is told as money's slot
 *  takes it (`standingRemoved`, as of the parties that a fact joins). `membersOnly` says that the table's words are
 *  kept from the call, by any place it was declared from, whether or not the passage named is one (rule: what is kept
 *  inside the team), and money keeps those of its facts so too. Money's slot names a table and a binding by this
 *  package's own keys (money's `TableKey` and `BindingKey` are these), which are their only identity, and a row crosses
 *  to money as the decimal form of the row number its sheet gave it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const bindingResolver: (datasets: Datasets) => BindingResolver = bindingResolverImpl;

/** Takes the handle and the key of a table that is held, and returns the table's stand-in, or `null` where none of that
 *  key is held. A table's key is a digest of its cells, so no row may keep it once the table is expunged: whoever keeps
 *  something said of a table names it by its stand-in from the start, and then nothing of theirs has to change as it goes,
 *  in whatever order the packages hear of it. `tableSources` and `countedThrough` take either, before the expunging and
 *  after. The columns of a table resolved through it as a crosswalk name it so from the expunging on.
 *
 *  A stand-in is a digest of the key under a secret of the team's copy, in the form of a key. It is the same for every
 *  declaration of a table and in every package; and a table that comes in again after it was expunged, cell for cell the
 *  same, is another table, under its plain key and with another stand-in, which no read ties to the first. It stands
 *  beside each table, so in a team's copy put back every one still answers. The secret itself is in no copy, of either
 *  kind, so nobody who holds one can try what an expunged table may have been; and nothing here tells a caller whether
 *  a stand-in is a given table's. Internal: it applies no sight. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tableStandIn: (datasets: Datasets, table: TableKey) => TableKey | null = tableStandInImpl;

/** One declaration of a table, by where it was read from: the passage that `bindingResolver` names of it, and when it was
 *  declared; with the table's stand-in (`tableStandIn`), by which whoever keeps something said of the table names it. */
export type TableSource = { readonly passage: CitedPassage; readonly at: Instant; readonly standIn: TableKey };
/** Takes a call's context, or `null` where no call asks, and a table's key, and answers where the table was read from,
 *  by every declaration of it, in the order declared; nothing for a frozen table of acts, or for a table not held. A
 *  call is told the declarations it sees and never that there are others (rule: what the call may not see). With `null`
 *  it is internal and applies no sight: it takes the table's stand-in too, and tells every declaration, one whose
 *  document is no longer held among them, and one read in a file of it that gave way, which `at` tells (`readBefore` of
 *  `kernel/passages`), so that whoever keeps something said of the table can remove it with any document the table was
 *  read from; whoever asks so shows none of it to anybody. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type TableSourcesReader = (ctx: CallContext | null, table: TableKey) => readonly TableSource[];
/** Takes the handle, and answers that reader, which the composition root gives to `slice/contradiction`. */
export const tableSources: (datasets: Datasets) => TableSourcesReader = tableSourcesImpl;

/** A column of a table that was declared from a document: which table; a key of its own, another once any cell or heading of
 *  the table reads otherwise; its heading, as it is held (rule: what is left out of a table's cells); and, read only when
 *  asked, every cell beneath it in the rows' order, "" for an empty one, or `null` where one of them couldn't be read, or
 *  can't be told from an empty one, or the rows are held no more. */
export type ColumnHeaded = {
  readonly table: TableKey;
  readonly key: string;
  readonly heading: string;
  readonly values: () => Promise<readonly string[] | null>;
};
/** Takes the handle, the call's context and a document, and returns every column of each table that the call sees declared
 *  from the document's file, by this document or by another of the same bytes: each table once, in the order declared, one
 *  superseded too, its columns in their order. Nothing tells that there are others (rule: what the call may not see). A table
 *  whose words are kept from the call is left out (rule: what is kept inside the team). At once.
 *  For whoever judges what an exhibit of a letter tells of people. A case goes by what a member says of a document. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export const headingsOf: (datasets: Datasets, ctx: CallContext, document: Id<string>) => readonly ColumnHeaded[] =
  headingsOfImpl;

/** Takes the handle, and answers the source `substrate/organisations`' `registerRosterSource` is filled with, under the
 *  name `datasets`: for an organisation, its units and a date, each table with roster roles whose vintage is valid on
 *  the date and that the call may see, with its rows for those units as written and the person a member matched each
 *  to; a table with rows for those units whose vintage is undetermined on the date is not read, and is answered without
 *  entries, with `notRead` saying why. So is each table with roster roles whose words are kept from the call, whatever
 *  units and date are asked for, since whether it names them is of its words (rule: what is kept inside the team). No row
 *  is copied into lines. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export const rosterSource: (datasets: Datasets) => RosterSource = rosterSourceImpl;

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A question, terms, a reason, a note, a label or a source's words are blank or past their limit, a draw's seed is past
 *  its own (400 characters), or, since nothing can cut it later, a member's reason begins with a web address, the notes
 *  of a workbook's second check and against its lint being such reasons; the detail names it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** A kind, role, field type, finding, outcome or lint kind is not one of its list; the detail names the list. */
export type VocabularyUnknown = "vocabulary_unknown";
/** A date, a period or a vintage is not a real date or band at its precision, or a period ends before it begins. Of a
 *  table's three (its vintage, the period all of it is of, its source's date) the detail names which, and of the period
 *  what is wrong with it. */
export type DateMalformed = "date_malformed";
/** The caller is not a member acting in their own session; a machine is refused here. */
export type NotAMember = "not_a_member";
/** No capture of that address is held, or the call's sight may not see it. */
export type CaptureUnknown = "capture_unknown";
/** A document newly cited is not released for use, or nothing in it can be cited now, whether for a passage, as the
 *  capture a table or workbook is read from or money facts are written from, as a visit's testimony or exhibit, or as
 *  an id frozen in a set; the detail names it, and where it names that one alone, says why (`heldFor`). What rested on
 *  it before its release was withdrawn stays held and read. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";
/** A passage lies in no document the call's sight may see, or its document does not hold it; the detail names the
 *  document, and says what the passage is outside, with the figure (`outside`). */
export type PassageUnknown = "passage_unknown";
/** Nothing can say whether a passage lies inside its document, since the reader that says it is not registered. */
export type PassagesUnreadable = "passages_unreadable";
/** An entity named is unknown, or the call's sight may not see it. */
export type EntityUnknown = "entity_unknown";
/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";
/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";
/** A foundation port or the capture reader refused; the detail carries its code. */
export type PortRefused = "port_refused";
/** A project named as focus is one the caller has not joined, though custody or its directory may show it to them. */
export type FocusRefused = "focus_refused";

/** What a refusal here calls wrong, told by name in its facts. Under `field`: which text; which part of a declared
 *  schema, a column's own part with the column's place in the header, from 1, under `number`; which closed list a word
 *  is not of; which date of a table's; or that the roles given are no roles. Under `role`: a money role, by its own name, a fund's by whose fund
 *  it is. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusedPart =
  | "query"
  | "question"
  | "reason"
  | "seed"
  | "words"
  | "header"
  | "columns"
  | "column"
  | "column_name"
  | "column_role"
  | "column_resolves"
  | "column_unit"
  | "crosswalk"
  | "width"
  | "column_roles"
  | "field_types"
  | "figure_locales"
  | "findings"
  | "standings"
  | "period_units"
  | "vintage"
  | "whole_period"
  | "source_date"
  | "roles"
  | "payer_fund"
  | "payee_fund"
  | "class_frozen"
  | "class_project"
  | "class_column"
  | "class_names"
  | "class_people";

// ---- tables ----

/** The roles, in the order above. */
export const COLUMN_ROLES: readonly ColumnRole[] = COLUMN_ROLESImpl;

/** A table as held: its key; the capture and extent it was declared from, both `null` for a frozen table of acts, which
 *  was read from no document, and for no other; its columns and declared header; its counts of rows and bytes; the
 *  cells left undetermined (their count, and the first 200); what was left out of its cells, `null` for a frozen table
 *  of acts and for one declared before this was told; its vintage; the table that superseded it, and in `unordered` one
 *  with the same vintage key and period that neither supersedes it nor is superseded by it (each the latest of those
 *  the call may see, one that no other of them supersedes, or any one of those that supersede each other in a ring, as
 *  documents that state different kinds of date can; `null` for none; rule: which of two tables is the later); how
 *  settled its source calls its data, its natural resolution, and the date a member stated for its source (`null` for
 *  none), a frozen table of acts having none of the three; the project it names as its focus; who declared it and when;
 *  and `frozen`, of a frozen table of acts what it was asked for, `null` for any other and for one frozen before this
 *  was held. `standingRemoved` tells whoever
 *  may see a letter that something it said of how settled the data is went, a passage of the letter having been
 *  removed, and the day (`removedNotes` of `kernel/passages`, which says who is told where a document is itself gone),
 *  so that `standing` is what is left: till somebody says something later. It is empty for anybody else, for a caller
 *  that any of the document's words are kept from, and wherever nothing went. `editionsRemoved` tells the same callers
 *  that a table declared with the same vintage key went so, one that may have superseded this or stood beside it, for
 *  whichever period it was: which is no more known. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:kv0cy9 — Table, in analysis
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export type Table = {
  readonly key: TableKey;
  readonly capture: Sha256Hex | null;
  readonly extent: SourceExtent | null;
  readonly columns: readonly Column[];
  readonly header: readonly string[];
  readonly rows: number;
  readonly bytes: number;
  readonly undetermined: { readonly count: number; readonly listed: readonly CellUndetermined[] };
  readonly leftOut: TableLeftOut | null;
  readonly vintage: Vintage | null;
  readonly supersededBy: TableKey | null;
  readonly unordered: TableKey | null;
  readonly editionsRemoved: readonly RemovedNote[];
  readonly standing: TableStanding;
  readonly standingRemoved: readonly RemovedNote[];
  readonly resolution: TableResolution;
  readonly sourceDate: SourceDate | null;
  readonly focus: Id<string> | null;
  readonly frozen: FrozenOf | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The table is over its size bound, or one row of it, or its columns with their header, over what is held as one piece
 *  (2,000,000 bytes); the detail names the size and the bound, or, where a member freezes more uses than one table
 *  takes, the bound alone, since they are read no further than that. */
// canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
export type TableOver = "table_over";
/** The declared header or columns do not match the cells read, a role is declared twice, or a resolved role names no
 *  way to resolve; the detail says which. */
export type SchemaRefused = "schema_refused";
/** No table of that key is held, or the call's sight may not see it, or it was made in a project fenced from them; or,
 *  where the act names the capture and the project too, none that the call sees was declared from that capture there. A
 *  frozen table of acts is seen only by who may see each act in it, each power it used or was asked for, or its duty,
 *  and a document that states each thing its rows tell: its kind, who decided, whom it concerned, its day and its
 *  grade; that it names whom the duty's trigger names; the reason or the decision, or that a document states none; what says how
 *  the source stood that day; the amounts that put it within the duty's condition; the match or the calculation, and the
 *  days, by which it has its state;
 *  each line that makes a relationship; and what states the class, a table it was read from among it. So it is with
 *  each act told beside the rows, since its number would tell of it. That something isn't held or wasn't looked for
 *  rests on nothing: it is so as whoever froze the table saw the record, on that day. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type TableUnknown = "table_unknown";

/** Takes a value from outside, and answers whether every part of it is of the form `TableSaid` states, no text of it one
 *  that the act would refuse (`TextMalformed`), for whoever keeps one to be said later. Whether the passage can be
 *  cited, and whether the source's words hold a telephone number or a street address, is for the act that says it to
 *  judge. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const isTableSaid: (value: unknown) => value is TableSaid = isTableSaidImpl;

/** What `declareTable` takes as `unknown`. As `MoneyRolesGiven` and `ObservedGiven`, it only names what is taken: the
 *  act still judges what it is given. */
export type TableGiven = Pick<Table, "extent" | "columns" | "vintage"> & { readonly said?: TableSaid | null };

/** Takes a capture, the extent within it, the columns and the declared header, its vintage (or `null`) and a project
 *  as its focus (or `null`), and declares the table, as the caller's act: the cells are read through `found/formats`
 *  to the source's end, a telephone number or a street address left out of them and of the header (rule: what is left out
 *  of a table's cells), put in canonical form and keyed by their fingerprint; the raw file is never changed. A machine
 *  may not declare a table. What the member says of its data (`TableSaid`; absent or `null` for nothing) is held with
 *  it. Declaring the same canonical bytes again answers the table held, and holds what the member then says of its data
 *  as `stateTableData` does. It carries no rung, on the ground of an observation. */
// canon:sma7zs — A table is declared by a member from a captured source, never by a machine
// canon:skqqds — The raw file of a table is never changed
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const declareTable: Op<
  {
    readonly capture: string;
    readonly extent: unknown;
    readonly columns: readonly unknown[];
    readonly header: readonly string[];
    readonly vintage: unknown;
    readonly focus: string | null;
    readonly said?: unknown;
  },
  Table,
  | ArgumentsMalformed
  | NotAMember
  | CaptureUnknown
  | DocumentNotInUse
  | PassageUnknown
  | PassagesUnreadable
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | SchemaRefused
  | DateMalformed
  | TableOver
  | PortRefused
  | FocusRefused
  | HypothesesUnreadable,
  "authored"
> = declareTableImpl;

/** Takes a table, the capture it was read from, the project it names (or `null`), and what the caller says of its data
 *  (`TableSaid`, one part at least), and holds each part said, as the caller's act, of every declaration of the table
 *  from that capture that names that project and that the call sees; a part that says what is held already is not held
 *  again. It answers the table as one of those declarations tells it. What was said before is kept. No figure computed
 *  over the table changes; but a date said, corrected or taken back may change which table supersedes which, by which
 *  `substrate/analysis` marks a calculation stale. A machine may not say any of it. It carries no rung, on the ground of
 *  an observation. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export const stateTableData: Op<
  { readonly table: string; readonly capture: string; readonly focus: string | null; readonly said: unknown },
  Table,
  | ArgumentsMalformed
  | NotAMember
  | TableUnknown
  | VocabularyUnknown
  | TextMalformed
  | ContactInText
  | DateMalformed
  | PassageUnknown
  | PassagesUnreadable
  | DocumentNotInUse
  | FocusRefused,
  "authored"
> = stateTableDataImpl;

/** Takes a table, a position and a limit (at most 500 rows), and answers the table with a page of its rows. One whose
 *  words are kept from the call is refused as `not_a_session` (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const readTable: Op<
  { readonly table: string; readonly after: string | null; readonly limit: number },
  { readonly table: Table; readonly rows: Page<TableRow> },
  ArgumentsMalformed | TableUnknown | PositionMalformed | NotASession,
  "look"
> = readTableImpl;

/** Takes a position and a limit (at most 100), and answers a page of the tables held, frozen tables of acts among them,
 *  the last declared first, each once and as `readTable` answers it, and only those the call may see (the head's rule).
 *  One whose words are kept from the call is left out, and `membersOnly` says so; where that leaves none, it is refused
 *  as `not_a_session` (rule: what is kept inside the team). A position is the key of a table the read answered; any
 *  other is refused, a hidden one's as one never made. */
// canon:m3nb22 — A count is a disclosure
export const tablesHeld: Op<
  { readonly after: string | null; readonly limit: number },
  Page<Table> & { readonly membersOnly?: true },
  ArgumentsMalformed | PositionMalformed | NotASession,
  "look"
> = tablesHeldImpl;

/** Takes a document, and answers what the call is told went from the tables read of it, for whatever shows them
 *  (`removedNotes` of `kernel/passages`): that one was read in the letter that the document is, or, of a frozen table
 *  of acts, was told by it, before a passage of the letter was removed; and the day, whatever is declared from its copy
 *  since. One that a calculation or a money fact gave a state goes with that, which its own package tells. It is empty
 *  where nothing went, and for a caller that any of the document's words are kept from. */
// canon:tnxf4b — The removal of cited material is never silent
export const tablesRemoved: Op<
  { readonly document: string },
  { readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | DocumentUnknown,
  "look"
> = tablesRemovedImpl;

/** Which version of a dataset is valid on a date: the table, or undetermined with why (no version's vintage settles
 *  the date, two do, or a vintage's bound is not stated) and the versions read. Never the latest by default.
 *  `removed` tells whoever may see a letter that a version was read in it before a passage of it was removed, or whoever
 *  could see a document since gone that one was read there, and the day (`removedNotes` of `kernel/passages`), so that an older one may answer, or none: whatever date is asked, since the dates it was valid on
 *  went with it, and whatever is declared from the letter's copy since. It is empty for a caller that any of the
 *  document's words are kept from, and wherever nothing went.
 *
 *  That version is found again by a mark: a digest of its vintage's key under a secret of the team's copy, left in place
 *  of the key for good. Mark and secret go along in both kinds of a team's copy, for
 *  administrators alone, who could so try whether the team once held a version under a key they guess; nothing else
 *  gives either, and no answer says whether one matches but by the note, to whom it is told. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
// canon:tnxf4b — The removal of cited material is never silent
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type ValidOn = (
  | { readonly table: TableKey }
  | { readonly undetermined: "none_settles" | "several_settle" | "vintage_open"; readonly tables: readonly TableKey[] }
) & { readonly removed: readonly RemovedNote[] };

/** Takes a vintage's key and a date, and answers the table valid on that date, among the versions the call may see. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
export const tableValidOn: Op<
  { readonly vintage: string; readonly at: string },
  ValidOn,
  ArgumentsMalformed | DateMalformed,
  "look"
> = tableValidOnImpl;

// ---- money from tables ----

/** A binding of a table's columns to money's fields a member adopted: its key, the table, each money role mapped to a
 *  column declared with that role or (for kind, phase, stage, basis, currency and period) to one value for every row,
 *  who adopted it and when. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export type MoneyBinding = {
  readonly key: BindingKey;
  readonly table: TableKey;
  readonly roles: Readonly<Record<string, { readonly column: string } | { readonly value: string }>>;
  readonly by: Actor;
  readonly at: Instant;
};

/** A role is not a money role, names a column not declared with it, or a required role (amount, payer, payee, kind,
 *  phase, basis, currency, period) is missing; or the column it names is resolved through a crosswalk's table the call
 *  may not see; or money cannot read a value given for every row. The detail names the role. */
export type BindingRolesRefused = "binding_roles_refused";
/** No binding of that key is held, or the call's sight may not see it, or a crosswalk's table its columns are resolved
 *  through. */
export type BindingUnknown = "binding_unknown";

/** What `adoptBinding` takes as `unknown`. */
export type MoneyRolesGiven = MoneyBinding["roles"];

/** Takes a table and the roles, and adopts the binding, as the caller's act; the same roles again answer the binding
 *  held, where it was adopted over a declaration of the table the caller may see, and else adopt it as the caller's.
 *  The caller gives their reason, which is kept. Rung: reasoned. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const adoptBinding: Op<
  { readonly table: string; readonly roles: unknown; readonly reason: string },
  MoneyBinding,
  ArgumentsMalformed | NotAMember | TableUnknown | BindingRolesRefused | HypothesesUnreadable | TextMalformed,
  "authored"
> = adoptBindingImpl;

/** A money ingest's key: a digest, under a secret of the team's copy, of the binding, the rows asked and the member's
 *  request. */
export type IngestKey = Sha256Hex;

/** A member's request to write money facts from a table, and what it has done so far: its key and binding; the rows
 *  asked (`null` for every row) and the reason for taking every row (`null` when rows were named); who asked and when;
 *  each row's outcome as money answered it, written, already written with its held fact, or not written with its
 *  reason; and whether every row asked has been tried. Every row's outcome is kept. */
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export type MoneyIngest = {
  readonly key: IngestKey;
  readonly binding: BindingKey;
  readonly rows: readonly number[] | null;
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly outcomes: Page<RowWritten>;
  readonly done: boolean;
};

/** Taking every row names no reason. */
export type ReasonMissing = "reason_missing";
/** No ingest of that key is held, or the call's sight may not see it, or a crosswalk's table its rows were resolved
 *  through. */
export type IngestUnknown = "ingest_unknown";

/** Takes a binding and the rows asked (their row numbers, or `null` for every row with a stated reason), and records
 *  the caller's request to write a money fact from each row whose payer and payee resolve; the consumer
 *  `datasets-money-ingest` then writes them within its budget through `substrate/money`'s `writeFactsFromTable`, in
 *  pages of 500, so no member's call waits on a ledger. Reading a ledger writes nothing by itself. A table with a column
 *  of the role `standing` gives each row's cell of it along, whatever the binding maps, in the words read there: that is
 *  the fact's standing, and never the table's. Each fact cites the
 *  table's document anew, so the request is refused while that is not released for use, and a row whose turn comes
 *  after its release was withdrawn is kept as refused (`binding_refused`, with `document_not_in_use`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const writeMoneyFromTable: Op<
  { readonly binding: string; readonly rows: readonly number[] | null; readonly reason: string | null },
  { readonly ingest: IngestKey },
  ArgumentsMalformed | NotAMember | BindingUnknown | DocumentNotInUse | ReasonMissing | TextMalformed,
  "authored"
> = writeMoneyFromTableImpl;

/** Takes an ingest, a position and a limit (at most 500), and answers it with a page of its rows' outcomes. */
export const readMoneyIngest: Op<
  { readonly ingest: string; readonly after: string | null; readonly limit: number },
  MoneyIngest,
  ArgumentsMalformed | IngestUnknown | PositionMalformed,
  "look"
> = readMoneyIngestImpl;

// ---- frozen sets, draws and visits ----

/** A frozen set: its key, the saved query it answered (in words, as the finding slice gave it), its ids, how many, the
 *  project it names as its focus, who froze it and when. */
// canon:hrrzmc — Frozen set
// canon:vja5dn — A count over the team's own record is a recipe over a frozen set, with its denominator
export type FrozenSet = {
  readonly key: SetKey;
  readonly query: string;
  readonly ids: readonly Id<string>[];
  readonly size: number;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An id is not held by the record, the call's sight may not see it, or an id is repeated. */
export type IdsRefused = "ids_refused";
/** More ids than one set takes (100,000). */
export type IdsOver = "ids_over";
/** No set or draw of that key is held, nor, where one is drawn from, a table; or the call may not see it (the head's
 *  rule). */
export type SetUnknown = "set_unknown";

/** Takes the saved query in words, the ids it answered and a project as focus (or `null`), and freezes them, as the
 *  caller's act; the same ids again, with the same words and focus, answer the freezing held, and with others are a
 *  freezing of their own under the same key. It carries no rung, on the ground of an observation. */
export const freezeSet: Op<
  { readonly query: string; readonly ids: readonly string[]; readonly focus: string | null },
  FrozenSet,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | IdsRefused
  | IdsOver
  | DocumentNotInUse
  | FocusRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = freezeSetImpl;

/** A recorded draw: its key; what it was drawn from (`set`: a frozen set, a frozen table of acts, or a declared table),
 *  with the fingerprint of all the names drawn from and how many; the seed the member gave; how many; the method; the
 *  names drawn, in rank order: an id of the set; the event of a use; or, for a row of a declared table, the table's
 *  key, a colon and the number its sheet gave the row (`<key>:17`), which is that row's name wherever it is spoken of;
 *  the question each drawn item is judged by (or `null`); the project it names as its focus; who drew it and when. */
// canon:prp5rz — Draw
// canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export type RecordedDraw = {
  readonly key: DrawKey;
  readonly set: SetKey | TableKey;
  readonly frameHash: string;
  readonly frameSize: number;
  readonly seed: string;
  readonly n: number;
  readonly method: string;
  readonly sample: readonly string[];
  readonly question: string | null;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The sample is larger than what it is drawn from, or the seed is empty; the detail carries `found/calc`'s code. */
export type DrawRefused = "draw_refused";

/** Takes a frozen set, a frozen table of acts or a declared table, whose every row can then be drawn, how many to draw,
 *  the seed, the question each item is judged by (or `null`) and a project as focus (or `null`), and records the draw,
 *  as the caller's act: `found/calc`'s draw, which ranks every key on the SHA-256 of the seed and the key and reads no
 *  clock. The same draw again (of the same set or table, seed, size, method, question and project) answers the first
 *  held that the call sees; where it sees none, the draw is recorded as the caller's own, under a key of its own, with
 *  no visit, and nothing tells that another is held. A mechanical selection, never the machine choosing what to look
 *  into. It carries no rung, on the ground of an observation. */
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const recordDraw: Op<
  {
    readonly set: string;
    readonly n: number;
    readonly seed: string;
    readonly question: string | null;
    readonly focus: string | null;
  },
  RecordedDraw,
  ArgumentsMalformed | TextMalformed | NotAMember | SetUnknown | DrawRefused | FocusRefused,
  "authored"
> = recordDrawImpl;

/** A visit's finding against the draw's question. */
export type Finding = "yes" | "no" | "could_not_tell";

/** A member's visit to one drawn item: the draw, the item as the draw names it, the member's testimony (a document of
 *  theirs that the record holds: one captured, or an observation of `slice/content`), the finding, the exhibits (a
 *  photo among them where one could be taken; none is required), when they observed it (or `null`), the visitor and
 *  when it was recorded. Never changed or removed. */
// canon:pvqsaq — Visit, to a drawn item
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
// canon:ybe348 — A spot-check visit needs no photo
export type Visit = {
  readonly draw: DrawKey;
  readonly item: string;
  readonly testimony: DocumentId;
  readonly finding: Finding;
  readonly exhibits: readonly DocumentId[];
  readonly observedAt: AsJson<DateTime> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The item is not one the draw drew. */
export type ItemNotDrawn = "item_not_drawn";
/** The testimony is not a document the visitor authored. */
export type TestimonyRefused = "testimony_refused";
/** A document named is not held, or the call's sight may not see it. */
export type DocumentUnknown = "document_unknown";

/** What `recordVisit` takes as `unknown`: when the member observed it. */
export type ObservedGiven = Visit["observedAt"];

/** Takes a draw, a drawn item, the caller's testimony, the finding, the exhibits and when they observed it (or
 *  `null`), and records the visit as the caller's own; a member records only their own testimony. Exhibits are at most
 *  500, each named once: others are `arguments_malformed`. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export const recordVisit: Op<
  {
    readonly draw: string;
    readonly item: string;
    readonly testimony: string;
    readonly finding: string;
    readonly exhibits: readonly string[];
    readonly observedAt: unknown;
  },
  Visit,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | ItemNotDrawn
  | TestimonyRefused
  | DocumentUnknown
  | DocumentNotInUse
  | VocabularyUnknown
  | DateMalformed,
  "authored"
> = recordVisitImpl;

/** A draw without the names drawn, which `readDraw` answers a page at a time. */
export type DrawMade = Omit<RecordedDraw, "sample">;

/** One thing drawn: its name, as the draw holds it; the row it names, for one of a declared table (`null` otherwise),
 *  its cells in the order of the table's header; and every visit to it, in the order recorded. */
export type DrawnThing = { readonly item: string; readonly row: TableRow | null; readonly visits: readonly Visit[] };

/** Takes a draw, a position and a limit (at most 500), and answers the draw, with its seed and its question, and a page
 *  of the things drawn, in rank order, whether or not any was visited. A position is the name of a thing the draw drew.
 *  Of a table whose words are kept from the call each `row` is `null`, and `membersOnly` says so (rule: what is kept
 *  inside the team). */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const readDraw: Op<
  { readonly draw: string; readonly after: string | null; readonly limit: number },
  { readonly draw: DrawMade; readonly things: Page<DrawnThing>; readonly membersOnly?: true },
  ArgumentsMalformed | SetUnknown | PositionMalformed,
  "look"
> = readDrawImpl;

/** Takes a frozen set or a table, a position and a limit (at most 500), and answers a page of the draws from it that
 *  the call may see (the head's rule), in the order they were made. A position is the key of a draw the read answered;
 *  any other is refused, a hidden one's as one never made. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:m3nb22 — A count is a disclosure
export const drawsFrom: Op<
  { readonly set: string; readonly after: string | null; readonly limit: number },
  Page<DrawMade>,
  ArgumentsMalformed | SetUnknown | PositionMalformed,
  "look"
> = drawsFromImpl;

/** Takes a position and a limit (at most 100), and answers a page of the draws held, whatever each was drawn from, the
 *  last made first, and only those the call may see (the head's rule). A position is the key of a draw the read answered;
 *  any other is refused, a hidden one's as one never made. */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:m3nb22 — A count is a disclosure
export const drawsHeld: Op<
  { readonly after: string | null; readonly limit: number },
  Page<DrawMade>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = drawsHeldImpl;

/** A population estimate over a draw's visits: the size of what was drawn from (called the set here, though it be a
 *  table's rows) and the draw's; the items judged and those judged yes; the share judged yes; the exact interval at the
 *  confidence, as counts of the set and as shares of it; the estimated count, a decimal never rounded to a whole one,
 *  but written, as each share is, to 12 places where it doesn't end; what was counted apart by reason (could not tell,
 *  visits that disagree, not visited), never as no and never as zero; the items whose visits disagree, as the draw
 *  names them, each visit kept; the assumption it states (that the judged items are treated as a simple random draw
 *  from the set), a code the interface words; and its grade, testimony's. */
// canon:5cz5s7 — A population estimate is answered only over a recorded draw, with its exact interval
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
// canon:t6hk4d — The interval is exact for sampling without replacement, at 0.95 unless the terms state another, and the count is never rounded to a whole one
// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
export type Estimate = {
  readonly draw: DrawKey;
  readonly setSize: number;
  readonly drawn: number;
  readonly judged: number;
  readonly yes: number;
  readonly share: string;
  readonly interval: {
    readonly confidence: string;
    readonly low: number;
    readonly high: number;
    readonly lowShare: string;
    readonly highShare: string;
  };
  readonly estimated: string;
  readonly apart: { readonly couldNotTell: number; readonly disagree: number; readonly notVisited: number };
  readonly inTension: readonly string[];
  readonly assumption: "simple_random_draw";
  readonly grade: Grade;
};

/** No item of the draw is judged yet. */
export type NoneJudged = "none_judged";
/** More items of the draw are judged than an interval is worked out for (2,000, `found/calc`'s bound); the detail names
 *  how many and the bound. */
export type EstimateOver = "estimate_over";

/** Takes a draw and a confidence (or `null` for 0.95), and answers the estimate over its visits with the visits; a
 *  draw the call may not see, or one any of whose visits' testimony or exhibits it may not see, is answered as
 *  absent. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const spotCheck: Op<
  { readonly draw: string; readonly confidence: string | null },
  { readonly estimate: Estimate; readonly visits: readonly Visit[] },
  ArgumentsMalformed | SetUnknown | NoneJudged | EstimateOver,
  "look"
> = spotCheckImpl;

// ---- frozen tables of acts ----
//
// What each column holds, and what is told beside the rows, are rules at the head of `substrate/dataset-forms`.

/** What a `subject_class` cell reads where nothing held states the class. */
// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export const NOT_STATED: "not stated" = NOT_STATEDImpl;
/** What a `relationship` cell reads where no line is held. */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
export const NONE_HELD: "none held" = NONE_HELDImpl;

/** A frozen table of acts, with each row's grade (its act's governing attestation's) and the table's (its weakest
 *  row's), which a reason, a class or a relationship doesn't move. */
// canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
export type FrozenUses = { readonly table: Table; readonly grade: Grade; readonly rowGrades: readonly Grade[] };

/** The class can't be read from that table; the detail says why (`field`): it is a frozen one (`class_frozen`); it, or
 *  the crosswalk it is read through, was declared in a project alone that isn't the one this table names as its focus
 *  (`class_project`); it has no such column (`class_column`); no other column of it, or more than one, resolves an entity
 *  (`class_names`); or the member said that the column is not of people, and a subject is a person (`class_people`). */
export type SubjectClassRefused = "subject_class_refused";

/** Takes the powers whose uses are asked for (or `null` for every one), an office (or `null` for every one), the
 *  inclusive local days (each `null` for open), the class (or `null` for none) and a project as focus (or `null`), and
 *  freezes the held uses the caller may see, as `heldUses` of `substrate/obligations` answers them, as the caller's
 *  act; a machine never freezes one. A power that is none the caller may see is refused, and not taken for one without
 *  uses. The uses of one provision are those of the powers it gives, and those of two offices are told apart by asking
 *  for one office. More than 5,000, those told beside among them, are refused, never frozen short. It carries no rung,
 *  on the ground of an observation. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:jxc94a — Policy against what an office does holds the provision at its version beside the measured rate, never storing practice as a norm
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export const freezeUses: Op<
  {
    readonly powers: readonly string[] | null;
    readonly office: string | null;
    readonly from: string | null;
    readonly to: string | null;
    readonly classBy: unknown;
    readonly focus: string | null;
  },
  FrozenUses,
  | ArgumentsMalformed
  | NotAMember
  | EntityUnknown
  | ObligationUnknown
  | DateMalformed
  | FocusRefused
  | TableUnknown
  | SubjectClassRefused
  | TableOver,
  "authored"
> = freezeUsesImpl;

/** The obligation is a power, or no event sets it running: that a yearly report never came is no act. */
export type DutyWithoutActs = "duty_without_acts";
/** What sets the duty running, or meets it, couldn't all be read. */
export type OccurrencesUnread = "occurrences_unread";

/** Takes a duty or a prohibition, the instant it is read as of, the first and the last day, inclusive, the class (or
 *  `null`) and a project as focus (or `null`), and freezes the acts that set it running, as `occurrencesFor` and
 *  `occurrenceAt` of `substrate/obligations` answer them to the caller, as the caller's act. Every dated event is a
 *  row, one too that gives no occurrence for its day (`covered` is `no`), but those told beside (`FrozenOf`) and those
 *  from after the duty was withdrawn, of which it never asked anything: nobody picks the acts, which are those that `slice/policy-use` counts. All the rest is read in the turn that writes. A
 *  paper that had gone by then, as that of a provision withdrawn, keeps the table from whoever couldn't see it as it went,
 *  and from nobody else, as it does one of `freezeUses`; nor does the table go with it. Over
 *  5,000 acts, those told beside among them, are refused. It carries no rung, on the ground of an observation. */
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:4ahvgz — Every read of occurrences names the date it is read as of
export const freezeOccurrences: Op<
  {
    readonly obligation: string;
    readonly asOf: string;
    readonly from: string;
    readonly to: string;
    readonly classBy: unknown;
    readonly focus: string | null;
  },
  FrozenUses,
  | ArgumentsMalformed
  | NotAMember
  | ObligationUnknown
  | DutyWithoutActs
  | OccurrencesUnread
  | DateMalformed
  | FocusRefused
  | TableUnknown
  | SubjectClassRefused
  | TableOver,
  "authored"
> = freezeOccurrencesImpl;

/** Takes a frozen table of acts, and answers whether the same asking would give this call the `same` cells now, or they
 *  would `differ`, as where a reason was found or an act came in since; or that it can't be asked any more, as where
 *  the class's table went (`untold`). It writes nothing, and no calculation becomes stale by it: a member freezes anew. */
export const frozenStands: Op<
  { readonly table: string },
  { readonly now: "same" | "differ" | "untold" },
  ArgumentsMalformed | TableUnknown | NotASession,
  "look"
> = frozenStandsImpl;

// ---- for the package that computes ----

/** A table as the call sees it, with `rows`, which reads all its rows in their order. They never change under a table's
 *  key, so whoever asks for the table alone reads none. `membersOnly` says that its words are kept from the call, though
 *  they are given here to be computed over: whoever answers the call gives it none (rule: what is kept inside the
 *  team). */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type TableWhole = {
  readonly table: Table;
  readonly rows: () => readonly TableRow[];
  readonly membersOnly?: true;
};

/** Takes the handle, the call's context and a table's key, and answers the table whole, as `readTable` answers it but refused
 *  to no call for its words being kept (`TableWhole`); or
 *  refuses. */
export const tableWhole: (datasets: Datasets, ctx: CallContext, table: TableKey) => Outcome<TableWhole, TableUnknown> =
  tableWholeImpl;

/** What the rows of a frozen table of acts are of: which table it is; the powers used or asked for that the call sees,
 *  or the one duty; the event of each row, in the rows' order; and each column by which acts can be alike, but the
 *  reason, since its words are the office's own: `act`, `provision`, `decider`, `subject`, `subject_class` where a
 *  class was picked, `relationship`, `month` and `year`. `called` is the heading that a class read from a declared
 *  table has there, and `null` for every other column, which is worded by its name. `ofPeople` is as in `Column`;
 *  `namesPersons` says that a cell of it, as of `subject`, is a person of whom the call sees no office, seat or post
 *  held. The cells are `tableWhole`'s: an empty one can't be told. */
export type ActsOfTable = {
  readonly of: FrozenOf["of"];
  readonly obligations: readonly ObligationId[];
  readonly acts: readonly EventId[];
  readonly columns: readonly {
    readonly column: string;
    readonly called: string | null;
    readonly ofPeople: boolean;
    readonly namesPersons: boolean;
  }[];
};

/** Takes the handle, the call's context and a table's key, and answers that, or refuses, one that is no such table too.
 *  For `slice/policy-use`, which asks whether a table holds the very acts it counts, and `substrate/like-cases`. */
export const actsOfTable: (
  datasets: Datasets,
  ctx: CallContext,
  table: TableKey,
) => Outcome<ActsOfTable, TableUnknown> = actsOfTableImpl;

/** Takes the handle, the call's context and a set's key, and answers the set with every id, as the call sees it; or
 *  refuses. */
export const setWhole: (datasets: Datasets, ctx: CallContext, set: SetKey) => Outcome<FrozenSet, SetUnknown> =
  setWholeImpl;

/** How a thing drawn stands by its visits: yes or no where those that found either agree, `disagree` where they find
 *  both, `could_not_tell` where none finds either, and `not_visited` where there is none. */
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
export type DrawStanding = Finding | "disagree" | "not_visited";

/** A draw as the call sees it, with how each thing drawn stands, in rank order; or `null` where the draw carries no
 *  question, so that no standing says of what, and a calculation takes the things alone. */
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export type DrawWhole = {
  readonly draw: RecordedDraw;
  readonly standings: readonly { readonly item: string; readonly standing: DrawStanding }[] | null;
};

/** Takes the handle, the call's context and a draw's key, and answers the draw whole, or refuses. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const drawWhole: (datasets: Datasets, ctx: CallContext, draw: DrawKey) => Outcome<DrawWhole, SetUnknown> =
  drawWholeImpl;

/** What is held here that a number can be computed over. */
export type CountedRef = { readonly table: TableKey } | { readonly set: SetKey } | { readonly draw: DrawKey };

/** Why what is counted has its grade: its capture's; capped at C, a table's cells being a single machine reading; or a
 *  person's word: a visit's, or, for a frozen table of acts, its weakest act's; or `no_capture`, undetermined since
 *  nothing captured and no visit stands behind it, as behind a set, and a draw with no question or no visit. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export type CountedGradeWhy = "capture" | "derivation_cap" | "testimony" | "no_capture";

/** What is told of a table, a set or a draw without its rows, as it stands at this read. Its fingerprint: its key; or,
 *  for a draw that carries a question, the digest of how each thing drawn stands, which a visit can change. Its grade,
 *  with why: a set's, and a draw's with no question or no visit, undetermined (`no_capture`); a visited draw's,
 *  testimony's, naming whoever recorded its first visit. And the document a table was read from: `null` for a frozen
 *  table of acts, a set and a draw, whatever rests on which is found through them. */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
export type CountedFacts = {
  readonly fingerprint: Sha256Hex;
  readonly grade: Grade;
  readonly why: CountedGradeWhy;
  readonly document: DocumentId | null;
};

/** Takes the handle, the call's context and what is counted, and answers what is told of it, or refuses what the call
 *  may not see (the head's rule): by it is told whether one is seen, whether a draw still reads as it was computed
 *  over, and what a number over it is graded. In one turn it says of a draw what `drawWhole` does. */
// canon:m3nb22 — A count is a disclosure
export const countedOf: (
  datasets: Datasets,
  ctx: CallContext,
  counted: CountedRef,
) => Outcome<CountedFacts, TableUnknown | SetUnknown> = countedOfImpl;

/** Takes the same, and answers whether the call may see a table, or a draw made from one, or could but that a row of the
 *  table names an event of which all that the call saw was withdrawn as another was joined into it (`eventLost` of
 *  `substrate/time`): that id is the other's to the call since, so the table is withheld. Internal: a package goes by it to
 *  say that something can't be told, and tells nobody of the table. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const countedLost: (datasets: Datasets, ctx: CallContext, counted: CountedRef) => boolean = countedLostImpl;

/** That a declaration of another table with the same vintage and period supersedes one (rule: which of two tables is the
 *  later), with the declarations by which that one would stand, for a call that sees them: opaque, the same in a team's
 *  copy put back, and kept by the package that computes as what made a calculation stale. It is shown to nobody. */
export type SupersessionId = Branded<string, "SupersessionId">;

/** Takes the handle, the call's context and a table's key, and returns every supersession of a declaration of it by the
 *  dates the call may see (rule: which of two tables is the later), in the order the superseding ones were declared. One
 *  that it no longer answers, once a date was corrected or marked stale or another file of the table declared, stands no
 *  more, and whoever keeps it says so. Internal: it doesn't ask whether the call may see the declarations, so each is
 *  asked of `supersessionSeen` before anything is told by it. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const supersessionsOf: (datasets: Datasets, ctx: CallContext, table: TableKey) => readonly SupersessionId[] =
  supersessionsOfImpl;

/** Takes the handle, the call's context and a supersession, and returns whether it holds for the call as it was
 *  answered: only where the call may see both declarations, and none by which the table would stand. Whether the dates
 *  still put them so is `supersessionsOf`'s to say, not asked here. */
// canon:m3nb22 — A count is a disclosure
export const supersessionSeen: (datasets: Datasets, ctx: CallContext, supersession: SupersessionId) => boolean =
  supersessionSeenImpl;

/** By what readers may be told apart of a table: the documents that every declaration of it, and of each other table of a
 *  vintage it was declared with, was read from, with those that say how settled the data of any of these is; and the
 *  projects these were declared in, a hidden one of which alone sees its own. */
export type TablePapers = { readonly documents: readonly DocumentId[]; readonly projects: readonly Id<string>[] };

/** Takes the handle and a table's key, and answers its `TablePapers`, whoever may see them: wider than what one reading
 *  of the table turned on, since a paper that decides nothing beside another may decide for whoever doesn't see that
 *  one. Internal: it applies no sight, and is told to nobody. For the package that computes, which works out whom a
 *  change of a table concerns. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const papersOfTable: (datasets: Datasets, table: TableKey) => TablePapers = papersOfTableImpl;

/** A proposal of a table being taken up. What it makes: a table from `declareTable`'s arguments; or, with other
 *  columns, the held table the call sees, from its capture and extent, with its header, its vintage and the project it
 *  names, what was said of its data, as whoever said it, and on the column of that name what a member said of its
 *  telephone numbers and addresses (`Column.contacts`), whether the other columns give it or not; a frozen table of
 *  acts, which has neither, is refused `capture_unknown`. `open`, which answers why the proposal can no longer be
 *  decided, or `null`. And `mark`, which marks it as taken up, given the transaction and the table's key. */
export type TableTaking<C extends string> = {
  readonly makes:
    | { readonly table: unknown }
    | { readonly types: { readonly table: TableKey; readonly columns: readonly unknown[] } };
  readonly open: () => C | null;
  readonly mark: (tx: Transaction, made: TableKey) => Outcome<true, C>;
};

/** Takes the handle, the call's context and a proposal being taken up, and declares the table as the caller's own act,
 *  and marks the proposal, in one transaction, answering the table's key. It judges and refuses as `declareTable` does,
 *  and refuses whatever `open` and `mark` refuse.
 *
 *  `open` is asked before anything is judged, and first again after every wait: so a proposal decided meanwhile is
 *  refused as decided, never for what that decision changed. After the last wait, in the turn that writes, all that may
 *  have changed is asked again: whether the caller may name the project; whether they see the document, and that of a
 *  passage that says how settled its data is, both still in use, the table whose columns are changed and each
 *  crosswalk's; and whether the same declaration is held by now. One that
 *  is held is answered and marked, and nothing is declared twice.
 *
 *  `mark` is run last in that transaction, which its package joins with its own store handle. Where it refuses or
 *  throws, nothing stands: no declaration, no row, and nobody a roster's row was matched to; and what it refused with
 *  is the answer. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const takeUpTable: <C extends string>(
  datasets: Datasets,
  ctx: CallContext,
  taking: TableTaking<C>,
) => Promise<
  Outcome<
    { readonly made: TableKey },
    | C
    | ArgumentsMalformed
    | NotAMember
    | TableUnknown
    | CaptureUnknown
    | DocumentNotInUse
    | PassageUnknown
    | PassagesUnreadable
    | TextMalformed
    | ContactInText
    | VocabularyUnknown
    | SchemaRefused
    | DateMalformed
    | TableOver
    | PortRefused
    | FocusRefused
    | HypothesesUnreadable,
    OffendingItems
  >
> = takeUpTableImpl;

// ---- limiting a document afterward ----

/** Takes the handle, the reader of which projects are hidden and the reader of how whatever the record holds stands,
 *  and returns the reader by which is told what here rests on documents that are about to be limited to some projects,
 *  by no edge of the record. A table, a frozen set, a draw or an ingest is seen only with everything it rests on, so
 *  one that rests on those documents alone goes with them, and counts only where something outside those projects cites
 *  it. Any other counts: one that rests on something besides that stays; one made in a project that is not among them,
 *  which is that project's work whatever it rests on; a table of which a document that goes says how settled its data
 *  is, since nothing then tells it; a draw whose visit's testimony or exhibit goes, since it is then answered to nobody
 *  outside; and a table a column of which is resolved through a crosswalk's table that goes, with what is written from
 *  it, since whom its values name is then told by nothing. One made in a hidden project among them is seen by nobody
 *  outside, and counts for nothing.
 *
 *  Not told: a declaration of a table whose bytes another shows still, for what is computed over it; an adopted
 *  binding, which is its table's; the money facts written from a table, which `substrate/money` tells of; and what is
 *  computed over any of these, which `analysesResting` of `substrate/analysis` tells of. It answers `null` where how
 *  something it rests on stands can't be told. The composition root gives it `kernel/authority`'s `hiddenReader` and
 *  `kernel/passages`' `standsOutside` over the packages whose rows a set or a table of acts may name, gives the reader
 *  to `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const datasetsResting: (datasets: Datasets, hidden: HiddenReader, stands: OutsideReader) => RestingReader =
  datasetsRestingImpl;

/** Answers, of what is counted, how each thing it is seen by stands with whoever sees none of the projects named once
 *  the documents asked are limited to them, or `null` where that can't be told. It is seen by all of them together, so
 *  it goes where one does; and where another stays, whatever is computed over it rested on that too. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type CountedOutside = (asked: LimitAsked) => (counted: CountedRef) => readonly (StandsOutside | null)[];

/** Takes the same, and returns the reader of how a table, a set or a draw stands with whoever sees none of the projects
 *  named, by the rules of `datasetsResting`. One not held answers one alone, as `goneOutside` of `kernel/passages` says
 *  where no document is told. A set may hold calculations, which it asks of the reader given, as anything else it names.
 *  For `substrate/analysis`, whose calculations rest on these.
 *  Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const datasetsOutside: (datasets: Datasets, hidden: HiddenReader, stands: OutsideReader) => CountedOutside =
  datasetsOutsideImpl;

/** One way by which something counted is seen: the project it was made in, `null` for none, every id it takes to see,
 *  and, of each further thing told, the statements any one of which tells it, each the ids that one takes; and when it was
 *  declared, frozen or drawn, by which an id of an event among these is read as it was then. What is told to whoever doesn't
 *  see something is no statement here, nor what a key of `standsOn` tells; of each thing the others alone. */
export type SeenThrough = {
  readonly project: Id<string> | null;
  readonly ids: readonly Id<string>[];
  readonly stated: readonly (readonly (readonly Id<string>[])[])[];
  readonly at: Instant;
};

/** Takes the handle, a call's context, the same key or stand-in, and what says of an id whether the call could see it, and
 *  answers whether the call could see that: by all that `countedThrough` answers, each project open to it, and, of a
 *  frozen table of acts, by what that leaves out, as the table itself is shown: what is told to whoever doesn't see
 *  something, and to whom a key of `standsOn` is for. For `substrate/analysis`, of a calculation that went. Internal: it
 *  tells what it is given to know. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const countedCould: (
  datasets: Datasets,
  ctx: CallContext,
  key: TableKey | SetKey | DrawKey,
  could: (id: string) => boolean,
) => boolean = countedCouldImpl;

/** Takes the handle and a table's, a set's or a draw's key, or a table's stand-in, and answers what it takes to see that: every part, and of
 *  each any one way. A table has a way for each declaration, a set for each freezing; a draw is what it was drawn from
 *  and, besides, itself with its visits. One not held has a part without a way. A declaration whose document is expunged,
 *  or whose file gave way, is among them, and so is a document that had gone before a table was made, so that `substrate/analysis` can tell who could see what went. Internal: it
 *  applies no sight. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const countedThrough: (
  datasets: Datasets,
  key: TableKey | SetKey | DrawKey,
) => readonly (readonly SeenThrough[])[] = countedThroughImpl;
