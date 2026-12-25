// The contract of `slice/content`: the unit everything cites. A piece of content is a part of one captured document, up
// to the whole, named by an address computed from the capture, the part and how its text was made. It comes into being
// when somebody first marks, types or cites it, is never rewritten, and keeps resolving after the document is read
// again. Here a member finds the passages of a document, what each says and how far it can be trusted, types what a
// machine could not read, attests a text against the page, sees the part as a picture, reads it in their own language,
// and asks whether it still stands in a newer copy. Here too are a member's firsthand observations, which are content
// they wrote; and the copies in which a photo and a member's document travel in a published case.
//
// How a document's text as a whole is read, page by page, is `intake/acquisition`'s; its files as they came, and the
// safe view of them, are `intake/file-safety`'s; a redacted copy is a document of its own, which `intake/capture`
// makes. Legs, narrowing and the notices to whoever cites a passage are the citing package's. It lives in the corpus.
//
// The same bytes may be held as several documents, one open and others limited to a member's projects, and an address
// names bytes, not a document. So a piece is one of one document, named by both (`PieceNamed`), and what is known of it
// in one (who made it, its attestations, whether it is stale) shows in no other.
//
// A document the call may not see answers exactly as one that is not held, in every item that takes a context, and is
// left out of every list and count. A document held out of use gives no text, no picture and no copy, whatever was read
// before. No answer names a question, a project, a finding or a run that cites a passage or had it made.

import type { DateTime, Jurisdiction } from "@civicsmith/found-civil-time";
import type { UnitKind } from "@civicsmith/found-formats";
import type { CleanCode, CleanFormat, CoverCode, CropCode, PixelsRefusal, StripCode } from "@civicsmith/found-images";
import type {
  CanonicalExtent,
  CitedAs,
  ContentAddress,
  Extent,
  ExtentBounds,
  ExtentKind,
} from "@civicsmith/found-passages";
import type { Words } from "@civicsmith/found-query";
import type { RedactableFormat, RedactRefusal } from "@civicsmith/found-redaction";
import type { CanonicalChain, Cap, CapLetter, ChainKind } from "@civicsmith/found-text-chain";
import type { Acquiring } from "@civicsmith/intake-acquisition";
import type {
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  GradeNote,
  HeldFrom,
  InformationId,
  NothingCaptured,
  PositionMalformed,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { AsData, FileSafety, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { ChainShown, ReadingUnderWay, TextKeeping, TextWaiting } from "@civicsmith/intake-text";
import type { RemovalPlace, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type {
  Branded,
  GradeLetter,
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
  RefusedWhy,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { PassageReader } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, BundleView, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileAbsent,
  FileStore,
  FilesUnavailable,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  RangeMalformed,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { Bound } from "@civicsmith/slice-basis";
import type { ExtractedUnit, HomeDetail, LeftOutOfCopy, OriginalSecret } from "@civicsmith/slice-case-facts";
import type { TextOriginCheck } from "@civicsmith/substrate-policies";
import type { Connection, Ties } from "@civicsmith/substrate-ties";
import { carriageLapsed as carriageLapsedImpl, carry as carryImpl } from "./src/carrying.ts";
import { readCopy as readCopyImpl } from "./src/copies.ts";
import {
  coverDocument as coverDocumentImpl,
  coveredText as coveredTextImpl,
  printedDetails as printedDetailsImpl,
  tellsCovered as tellsCoveredImpl,
} from "./src/covering.ts";
import {
  attestText as attestTextImpl,
  CONTENT_PACKAGE as CONTENT_PACKAGEImpl,
  contentOfDocument as contentOfDocumentImpl,
  expungeObservation as expungeObservationImpl,
  howItTravels as howItTravelsImpl,
  markCitable as markCitableImpl,
  markPhoto as markPhotoImpl,
  myObservations as myObservationsImpl,
  newerCopiesOf as newerCopiesOfImpl,
  openObservation as openObservationImpl,
  originalShown as originalShownImpl,
  photoMarks as photoMarksImpl,
  proposeCitable as proposeCitableImpl,
  readContent as readContentImpl,
  readObservation as readObservationImpl,
  recordObservation as recordObservationImpl,
  translateContent as translateContentImpl,
  typePart as typePartImpl,
  typingsOf as typingsOfImpl,
  withdrawAttestation as withdrawAttestationImpl,
  withdrawMark as withdrawMarkImpl,
  withdrawObservation as withdrawObservationImpl,
} from "./src/declare.ts";
import { forgetContent as forgetContentImpl } from "./src/forget.ts";
import { OBSERVATION_ID as OBSERVATION_IDImpl, OBSERVATION as OBSERVATIONImpl } from "./src/ids.ts";
import { staleAfter as staleAfterImpl } from "./src/listening.ts";
import { cite as citeImpl } from "./src/making.ts";
import {
  observationsExpungedUnderHold as observationsExpungedUnderHoldImpl,
  observationsNamed as observationsNamedImpl,
  observationText as observationTextImpl,
} from "./src/observing.ts";
import { memberAccounts as memberAccountsImpl, passageReader as passageReaderImpl } from "./src/passages.ts";
import { pictureOf as pictureOfImpl } from "./src/pictures.ts";
import { portionEarns as portionEarnsImpl } from "./src/portion.ts";
import { CONTENT_READINGS as CONTENT_READINGSImpl, contentRebuild as contentRebuildImpl } from "./src/readings.ts";
import {
  contentNamed as contentNamedImpl,
  contentWhere as contentWhereImpl,
  earnedBy as earnedByImpl,
} from "./src/reads.ts";
import { registerRowPlaces as registerRowPlacesImpl } from "./src/registers.ts";
import { originalSeal as originalSealImpl } from "./src/sealing.ts";
import { registerCited as registerCitedImpl, startContent as startContentImpl } from "./src/start.ts";
import { affectedBy as affectedByImpl, survivesIn as survivesInImpl } from "./src/surviving.ts";
import { registerTranslator as registerTranslatorImpl } from "./src/translating.ts";
import {
  AROUND_MAX as AROUND_MAXImpl,
  CONTENT_PAGE_MAX as CONTENT_PAGE_MAXImpl,
  KEPT_WORDS_MAX as KEPT_WORDS_MAXImpl,
  MARK_AREAS_MAX as MARK_AREAS_MAXImpl,
  NEWER_COMPARED_MAX as NEWER_COMPARED_MAXImpl,
  OBSERVATION_MAX as OBSERVATION_MAXImpl,
  SIMILAR_AT as SIMILAR_ATImpl,
  TRANSLATED_MAX as TRANSLATED_MAXImpl,
  TYPING_MAX as TYPING_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What content declares to the store and to ops: its name, the corpus, its tables, its id kind and its dependencies.
 *  Every row about a document names it, so a purge of the document takes them all, and nothing else removes a row but
 *  an expunging. Passages with the words kept of them, typings, attestations, the marks on photos and the secrets that
 *  seal originals' fingerprints are exported; what is waiting to be made and the record of copies never are. No table says what cites a passage, or for what it was
 *  made. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
export const CONTENT_PACKAGE: PackageDeclaration<CorpusScope> = CONTENT_PACKAGEImpl;

/** What content's exported rows name, for whoever checks an export: nothing a check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTENT_READINGS: OwnerReadings = CONTENT_READINGSImpl;

/** Content's handle, given by the composition root to the packages that depend on it. */
export type Contents = Branded<object, "Contents">;

/** What content is given at startup: its store handle; the handles of review (the documents held, and which are newer),
 *  withholding (by which it forgets a document expunged), file safety, text, acquisition, provenance and ties; its holds
 *  on ops and on the record, bound with `OBSERVATION`; the readers of the contribute capability, of a member's place in
 *  a project, of active members and of a project's owners; the team's jurisdiction, in whose zone a member's dates are
 *  read; whether an active profile lists a kind of lawful demand; the clock and the randomness.
 *
 *  And what makes copies, which are given all three or left out all three: `derived`, its own space of the files the
 *  system derives (`kernel/store`'s `derived`), where the copies are kept; `capturing`, capture's handle, which tells
 *  where a document came from; and `scheduler`, its hold there. Without them no copy is made, and each item of a copy is
 *  a defect and throws: `photoMarks`, `markPhoto`, `withdrawMark`, `readCopy`, `howItTravels`, `carry`,
 *  `carriageLapsed`, `coverDocument`, `coveredText` and `tellsCovered`. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContentStart = {
  readonly store: PackageStore;
  readonly derived?: FileStore;
  readonly capturing?: Capturing;
  readonly scheduler?: SchedulerHold;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly acquiring: Acquiring;
  readonly provenance: Provenance;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly owners: ProjectReader;
  readonly ties: Ties;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKnown: (kind: string) => boolean;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries the code it gave
 *  (`packageCode`), apart from this one. */
export type RegistrationRefused = "registration_refused";
/** One or two of the three that make copies were given (`ContentStart`), and not all. */
export type CopiesGivenInPart = "copies_given_in_part";

/** Takes what content is given; gives `intake/text` its reading listener (`registerReadingListener`), so that in the
 *  transaction that changes a document's reading, or clears its text, every piece whose text rested on the earlier
 *  chain is marked stale; gives withholding `forgetContent` (`registerDocumentForgetter`); registers with the record who
 *  may open an observation to the team; registers its consumer, where it is given what makes copies; provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, which then gives
 *  `passageReader` to `kernel/passages` and `memberAccounts` to `substrate/policies`, and fills the slots below.
 *  Withholding is given this package's name among those that must forget a document (`WithholdingStart.forgetters`).
 *
 *  It goes by the chains told (`ReadingChanged`), never by which reading it is, since one reading may be told of again
 *  as more of its pages land. The pages told spare no piece: every address is of the document's whole chain. A new
 *  reading marks a piece stale, and the attestations of its text with it, only where its own chain is another now, so a
 *  reading that gave the same chain marks none, and one that gave none, having failed, marks none either. Where a text
 *  is cleared, or the words of a picture, every piece that rested on them is marked then. Stale is never undone. Where a
 *  document comes back to a chain it had before, once cleared too, its pieces of that chain are again those of its
 *  current reading (`current`), though they stay marked stale. A typing, an image cited as itself and an observation
 *  rest on no reading and are never stale.
 *
 *  `content-copies` makes a cleaned copy of every document that needs one as soon as the document is in use, whether or
 *  not anybody relies on it; makes a photo's copy that its mark's act was stopped before making; and removes the copies
 *  no row names. It takes a claim, which expires by itself, before it makes one, writes the row that says a copy is
 *  made last, and tries one whose failure may pass at most three times within an hour, each wait longer than the last,
 *  and then once a day. With nothing to do it wants no wake. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startContent: (
  start: ContentStart,
) => Outcome<
  Contents,
  CopiesGivenInPart | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startContentImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const CONTENT_PAGE_MAX: 200 = CONTENT_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type ContentPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** Takes the handle, and returns what content does over its own tables once a team's copy is put back: it starts its
 *  feeds again past the last position they gave. No table of it is made from others. The copies of photos and of members'
 *  documents, whose files never leave, are made again by the consumer as each document comes into use there. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const contentRebuild: (contents: Contents) => OwnerRebuild = contentRebuildImpl;

// ---- where a passage is ----

/** What holds content: a captured document, or a member's observation. */
export type HoldsContent = InformationId | ObservationId;

/** The place given is none that `found/passages` can read, or it is longer than a place is. The refusal tells as facts
 *  the field that cannot be read (`field`) and why (`reason`), or the place's length (`size`) and the most there may be
 *  (`bound`); of a value that is no place at all, such as one of an unknown kind, it tells nothing more. */
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export type PlaceMalformed = "place_malformed";
/** The place lies outside the document, or is of a kind this document does not have; the refusal carries what it lies
 *  outside, with the figure where there is one (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceOutside = "place_outside";
/** The place names a part whose text no reading gave: the document holds no text, or its reading was refused whole;
 *  it is a page, or a region of one, of which nothing was read though something may stand there, as a page nobody
 *  opened; or it is an image inside a file cited as text that no engine has read. Any other place inside its document
 *  is accepted, one that holds nothing included. The refusal tells as a fact (`reason`) which it is, by the codes of
 *  `WordsAbsent`: `no_text`, where all of it was read, or `not_read`, so that nothing says whether it holds any. The
 *  whole document can still be cited, an image cited as itself, and what a part says typed. */
// canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
export type PlaceWithoutText = "place_without_text";
/** Why a place cannot be made content of. */
export type PlaceRefused = PlaceMalformed | PlaceOutside | PlaceWithoutText;
/** What a refusal of a place tells beyond its code, in the form in which an op's refusal does (`RefusedWhy` of
 *  `kernel/ops`), so that whoever asks passes it on as it is. It is told only of a document the call may see. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceFinding = Pick<RefusedWhy, "outside" | "facts">;

/** Why nothing of a document can be cited now. While its first reading goes on nothing is, since how the whole was read
 *  is part of every address; while it is read again the reading held answers. A source cited and never captured has no
 *  bytes, and content belongs to a capture. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:x25aa5 — Every piece of content belongs to exactly one capture
export type NotCitableNow = DocumentNotInUse | ReadingUnderWay | NothingCaptured | TextWaiting;

/** A piece as it is asked for: the document or observation it is in, and its address. A reference to a piece keeps
 *  both, since the same bytes held as two documents give one address in each. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type PieceNamed = { readonly document: Id<string>; readonly address: ContentAddress };
/** A piece named as an op is given it, unchecked. */
export type PieceAsked = { readonly document: string; readonly address: string };

/** No piece of that address is held in that document, or the call may not see the document; the two answer alike. */
export type ContentUnknown = "content_unknown";

// ---- the rows of a public register ----

/** A limit on how a register's rows are used, as `slice/registers` tells it: its key in the profiles, `null` for one a
 *  member stated; the law or the terms it comes from, and their own words, which go with every row wherever it is
 *  shown. It is information for the reader: nothing is left out of a case or an export for it. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type UseLimit = {
  readonly limit: string | null;
  readonly law: string;
  readonly words: string;
};

/** What `slice/registers` answers of a document that is a register's kept file, in place of a reading of it, since no
 *  reader reads one: whether it is one; how many rows and columns it has, the headings' row counted, `null` until that
 *  is known, and nothing of it is cited before; the cells of a stretch of rows, counted from 1 with the headings, from
 *  the first asked on, at least one, fewer than asked meaning only that the rest is to be asked for; and the limit on the use of what stands in a document, `null` for none, for a kept file and
 *  for a document rows were taken from. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RowPlaces = {
  readonly holds: (document: Id<string>) => boolean;
  readonly size: (document: Id<string>) => { readonly rows: number; readonly columns: number } | null;
  readonly cells: (
    ctx: CallContext,
    document: Id<string>,
    first: number,
    last: number,
  ) => Promise<Outcome<readonly (readonly string[])[], DocumentUnknown | "not_a_row" | "row_held">>;
  readonly limitOn: (document: Id<string>) => UseLimit | null;
};
/** The rows of registers are answered already. */
export type RowPlacesRegistered = "row_places_registered";
/** Takes the handle and what `slice/registers` offers of its kept files, and registers it; there is one. A kept file is
 *  a file of one sheet, `csv`, as `found/formats` names the sheet of a delimited file, and its rows are cited as ranges
 *  of cells there. Its text is the source's own bytes, so its chain is that of a delimited file and no machine's reading
 *  lowers it. Until this is filled no document is known for one, and no limit on a use is told. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export const registerRowPlaces: (contents: Contents, places: RowPlaces) => Outcome<true, RowPlacesRegistered> =
  registerRowPlacesImpl;

// ---- a piece of content ----

/** Who first had a piece made: a member or the assistant, whether by marking the place or by citing it, which are not
 *  told apart; or this program, which makes the whole of an observation and nothing else. Nothing more is told of it
 *  anywhere: not the member's name, not when, not for what, nor that a citation needed it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
export type MadeBy = "member" | "assistant" | "system";

/** Why a question about a chain or a cap does not apply: an image is cited as itself, or the words are a member's own
 *  account. */
// canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
export type NoChainApplies = "cited_as_itself" | "own_account";

/** How far a piece's text can be trusted to be what its bytes say, as its chain computes it over its place: a letter;
 *  undetermined, with why, `no_chain` for a document that holds no text or whose reading was refused; or that the
 *  question does not apply. A typing's is undetermined by its kind. */
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
// canon:h12s7h — The cap is computed; a caller never declares it
// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
export type ContentCap =
  | { readonly cap: "letter"; readonly letter: CapLetter }
  | {
      readonly cap: "undetermined";
      readonly why: Extract<Cap, { readonly letter: null }>["undetermined"] | "no_chain";
    }
  | { readonly cap: "does_not_apply"; readonly why: NoChainApplies };

/** What a leg citing a piece may claim for it, and what holds it there: the grade of the document it is in; the cap of
 *  its text; whether an attestation that stands covers it, which puts B in the place of that cap where the cap is
 *  weaker or undetermined; and the weakest of those that apply. `mayClaim` is `null` where one of them is undetermined,
 *  or the piece is of an observation its author withdrew, and then no letter is earned. An observation that stands is
 *  testimony, at D. Nothing here says that what the piece states is true. */
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:xxh3eq — There is no third scale: fidelity bounds the capture grade as its weakest link
// canon:qdr5q5 — OCR never raises a capture grade
// canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
// canon:takdxa — A leg on OCR'd text that names no region is admitted and capped, never refused for the missing region
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export type ContentStanding = {
  readonly axis: "capture" | "testimony";
  readonly document: GradeNote | null;
  readonly cap: ContentCap;
  readonly attested: boolean;
  readonly mayClaim: GradeLetter | null;
};

/** A bound of a place that could not be checked: at which level, and why. The place was admitted all the same. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type BoundUntold = Omit<Extract<ExtentBounds, { readonly within: "undetermined" }>, "ok" | "within">;

/** When and why a member took back what they had said. It stays readable, marked so. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type Withdrawn = { readonly at: Instant; readonly reason: string };

/** A piece of content as it is read: its address; the document or observation it is in, and that one's capture; its
 *  place, with the form a person reads, which is never the words of whoever named it; what it is cited as; what kind
 *  of part it is, such as a footnote, a comment or a header, `null` where it is several, which its words then tell
 *  apart (`WordStretch`), or its reader did not say; whether the file is known to hide any of it, `false` never saying
 *  that all of it shows; whether more stands at its place than was read, or may (`readInPart`): of a piece of the
 *  current reading as it is now, of any other as it was when the piece was made; whether its words are of more than
 *  its place (`wordsWider`), as those of a region of a page are the whole page's where no reading tells which of them
 *  stand in it, so that whoever quotes or attests them is told that some may stand outside; its chain, `null` where
 *  there is none, and how its place was read, `null` where that cannot be told; whether a machine read or wrote any of
 *  its text; whether a member typed it; who had it made; whether the text it rests on was read otherwise, or cleared,
 *  since it was made, which is never undone (`stale`); whether its text is that of the document's current reading, or
 *  rests on none (`current`), which a stale piece's is again where the document came back to its chain; when and why
 *  the observation it is of was withdrawn, `null` where it stands or is a document; any bound of its place left
 *  unchecked; its standing; the limit the law or a register's terms put on the use of what stands in its document,
 *  `null` for none, whose words whoever shows the piece shows with it; and why its document is out of use, `null`
 *  where it is not. A piece of a document out of use still resolves, without its words, so that whoever cited it is
 *  told why. */
// canon:6t411w — Content
// canon:tpjpq2 — Content carries two intrinsic properties: its extent and its extraction method
// canon:a7xhap — Content is the unit the record points at; a whole document is its widest extent
// canon:ca9j12 — An extent names its kind and carries a form a person can read
// canon:t8dwf6 — A portion means only that portion
// canon:ycxmf0 — Stale
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type ContentShown = {
  readonly address: ContentAddress;
  readonly document: HoldsContent;
  readonly capture: Sha256Hex;
  readonly place: AsData<Extent>;
  readonly citedAs: CitedAs;
  readonly part: UnitKind | null;
  readonly hidden: boolean;
  readonly readInPart: boolean;
  readonly wordsWider: boolean;
  readonly chain: ChainShown | null;
  readonly how: ChainKind | null;
  readonly machineRead: boolean;
  readonly typed: boolean;
  readonly madeBy: MadeBy;
  readonly stale: boolean;
  readonly current: boolean;
  readonly withdrawn: Withdrawn | null;
  readonly unchecked: AsData<BoundUntold> | null;
  readonly standing: ContentStanding;
  readonly useLimit: UseLimit | null;
  readonly heldFrom: HeldFrom | null;
};

/** Why a piece is shown without its words: its document is out of use; it is cited as itself, and is looked at with
 *  `pictureOf`; its document holds no text there, all that stands there having been read; nobody read what stands
 *  there, or it was not legible, so that nothing says whether it holds any; or its words were longer than are kept, and
 *  the reading that gave them has since been replaced. */
export type WordsAbsent = "held" | "cited_as_itself" | "no_text" | "not_read" | "not_kept";

/** The longest words kept with a piece, in characters. The words of a longer one are read from the document's current
 *  reading while that gives them as they were when it was made. Of rows of a register's kept file, which is never read
 *  again, the first `KEPT_WORDS_MAX` characters are kept and given, however many more there are. */
export const KEPT_WORDS_MAX: 100_000 = KEPT_WORDS_MAXImpl;

/** A stretch of a piece's words, from one offset to before another in them: what kind of part it is of, `null` where
 *  the reader did not say; whether it is the document's own text, or what the file carries beside it, such as a
 *  reviewer's comment, a tracked deletion or a header; whether the file is known to hide it; and whether a machine read
 *  or wrote it. Whoever shows or quotes words of the envelope says that they are. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type WordStretch = {
  readonly from: number;
  readonly to: number;
  readonly part: UnitKind | null;
  readonly says: "document" | "envelope";
  readonly hidden: boolean;
  readonly machineRead: boolean;
};

/** A piece's words: exactly as they stood when it was made, for a piece since read otherwise too; what each stretch of
 *  them is, in order, together covering them all, neighbors that are alike joined; and whether they are all of it,
 *  since one answer holds `KEPT_WORDS_MAX` characters and a longer piece is read on with `intake/acquisition`'s
 *  `readText`. `digest` is of all the piece's words, whether or not all are given here; it is what an attestation
 *  names, and it stays where the words were not kept. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type ContentWords =
  | {
      readonly words: string;
      readonly stretches: readonly WordStretch[];
      readonly digest: Sha256Hex;
      readonly whole: boolean;
    }
  | { readonly words: null; readonly why: "not_kept"; readonly digest: Sha256Hex }
  | { readonly words: null; readonly why: Exclude<WordsAbsent, "not_kept"> };

/** Takes a piece and answers it: what it is, what it says, the attestations that bear on it, and the releases of its
 *  file's holds, which whoever shows its words shows beside them. It is asked when a member opens a citation. It does
 *  not say what cites it, or whether anything does. Admitted to a member's session and to the assistant, which is given
 *  30,000 characters of the words at most. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:fycvfs — A project's interest in material is a property of the project
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export const readContent: Op<
  PieceAsked,
  ContentShown & {
    readonly text: ContentWords;
    readonly attestations: readonly AttestationShown[];
    readonly releases: readonly AsData<HoldRelease>[];
  },
  ArgumentsMalformed | ContentUnknown,
  "look"
> = readContentImpl;

/** Takes a document or an observation, a position (or `null`) and a limit, and answers the pieces made of it, in the
 *  document's order and then by address. Every piece is listed, whoever had it made: that a passage was marked is part
 *  of the shared record, and in whose work is told to nobody. The order says nothing of when. Admitted to a member's
 *  session and to the assistant. */
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const contentOfDocument: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  ContentPage<ContentShown>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = contentOfDocumentImpl;

// ---- marking a passage ----

/** The words given as the passage's own are not there, letter for letter but for its spacing. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export type QuoteAbsent = "quote_absent";
/** The assistant gave no quote for a place that has text. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export type QuoteMissing = "quote_missing";

/** Takes a document, a place in it (`null` for the whole) and the words found there, or `null`, and marks the place as
 *  one that can be cited: the piece is made, or found where it was made before, and answered. Marking puts it in no
 *  finding, and counts for nothing until a member's leg cites it. A quote that is given is held to the document's
 *  words. Admitted to a session of a member who holds contribute, at the reversible rung; the assistant has
 *  `proposeCitable`. */
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
export const markCitable: Op<
  { readonly document: string; readonly place: JsonValue; readonly quote: string | null },
  ContentShown,
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotCitableNow | PlaceRefused | QuoteAbsent,
  "authored"
> = markCitableImpl;

/** Takes the same from the assistant, on its own, and marks the place as `markCitable` does. A quote is required where
 *  the place has text, and is held to the document's words. A piece it is the first to have made is labeled the
 *  assistant's for good, whoever cites it later, and is a proposal: nothing rests on it until a member's leg cites it.
 *  Admitted to the assistant alone. */
// canon:0hxwea — The machine may mark a passage as citable, an assistant on its own
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeCitable: Op<
  { readonly document: string; readonly place: JsonValue; readonly quote: string | null },
  ContentShown,
  ArgumentsMalformed | DocumentUnknown | NotCitableNow | PlaceRefused | QuoteAbsent | QuoteMissing,
  "propose"
> = proposeCitableImpl;

// ---- typing what a part says ----

/** The longest typing, in characters, one outside Unicode's first plane counted as two. */
export const TYPING_MAX: 100_000 = TYPING_MAXImpl;
/** The typing is blank or longer than `TYPING_MAX`. It is never cut. */
export type TypingMalformed = "typing_malformed";

/** Takes a document, a part of it a member selected and what they typed, and keeps the typing, letter for letter, as a
 *  piece of its own, answering it. The screen shows the part and an empty field: nothing is prefilled, a machine's
 *  reading of the part included. Its chain is one step, typed by that member; its fidelity is undetermined until
 *  another member attests it; and it neither changes the machine's text there nor is bounded by it. Another typing of
 *  the same part is another piece, and the same one again by the same member is the same: the step names the member and
 *  the text's digest and never the instant, which is part of no address and is kept beside the piece (`TypingShown`).
 *
 *  It may be done while the document is still being read, and where nothing of it could be: what is typed rests on no
 *  reading, and a bound of its place that no reading gave is stated as unchecked. An image inside a file may be typed
 *  from. Admitted to a session of a member who holds contribute; no machine types. Rung: reversible. */
// canon:m7stk4 — A member may select a part of a document and type what it says, with nothing prefilled
// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
export const typePart: Op<
  { readonly document: string; readonly place: JsonValue; readonly typed: string },
  ContentShown,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | PlaceMalformed
  | PlaceOutside
  | TypingMalformed,
  "authored"
> = typePartImpl;

/** A typing as it is listed: the piece; who typed it, and when; and how many attestations of it stand. What it says is
 *  `readContent`'s. */
export type TypingShown = {
  readonly content: ContentShown;
  readonly by: Actor;
  readonly at: Instant;
  readonly attestedBy: number;
};

/** Takes a document, a position (or `null`) and a limit, and answers what members typed of it, newest first. Typings
 *  of one part that differ all stand, each with who typed it. Admitted to a member's session and to the assistant. */
// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
export const typingsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  ContentPage<TypingShown>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed,
  "look"
> = typingsOfImpl;

// ---- attesting a text against the page ----

/** An attestation's id, opaque. */
export type AttestationId = Branded<string, "AttestationId">;

/** A member's statement that a text matches the page: its id; who and when; the place it is of; what they compared, in
 *  their words; whether it is stale, the text it was of having been read otherwise, or cleared, since, which is never undone; when and why its author withdrew
 *  it, `null` while they have not; and whether it covers the piece it is answered with. Only one that is neither stale
 *  nor withdrawn, and whose place covers the whole of the piece, raises what a leg may claim. */
// canon:hg809e — Attestation
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
// canon:6k9gjx — Nothing outside an attested extent inherits the attestation
// canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
export type AttestationShown = {
  readonly attestation: AttestationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly place: AsData<Extent>;
  readonly compared: string;
  readonly stale: boolean;
  readonly withdrawn: Withdrawn | null;
  readonly covers: boolean;
};

/** The member typed the text themself, and nobody attests their own typing. */
// canon:j7dqx8 — A second member's attestation raises a typing; the typist's own attestation is refused
export type OwnTyping = "own_typing";
/** There is no text to attest: an image cited as itself, a place with no text, or a member's own account. */
export type NothingToAttest = "nothing_to_attest";
/** The words shown to the member are no longer the piece's: it is read again and judged afresh. */
export type WordsChanged = "words_changed";
/** The piece's text is not that of the document's current reading (`ContentShown.current`), in which the passage is
 *  attested. A piece marked stale whose chain the document came back to is not refused. */
// canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
export type ContentStale = "content_stale";
/** The caller has an attestation of this piece that stands, neither withdrawn nor stale. */
export type AttestedAlready = "attested_already";
/** The piece is longer than `KEPT_WORDS_MAX`, so no answer shows a member all of it; shorter parts of it are attested,
 *  each for itself. */
// canon:6k9gjx — Nothing outside an attested extent inherits the attestation
export type AttestingOver = "attesting_over";

/** Takes a piece, the digest of the words the member was shown, and what they compared them with, in their words, and
 *  records that the text matches the page over that place, answering the piece with its standing now. Of a machine's
 *  text it covers every piece of the same reading that lies within the place, and no typing; of a typing it covers that
 *  typing alone. It raises what a leg may claim to B and no further, changes no text and no cap, and approves nothing.
 *  Where its words are of more than its place (`wordsWider`) it speaks for the words that stand in the place alone, and
 *  raises no piece outside it. Admitted to a session of a member who holds contribute, at the reasoned rung, what they
 *  compared being the reason; a machine never attests. */
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
// canon:zzyyeh — An attestation needs an extent, and a machine credential cannot attest
// canon:j7dqx8 — A second member's attestation raises a typing; the typist's own attestation is refused
// canon:mqvx9r — An attestation of the machine text does not raise a typing, nor a typing's attestation the machine text
// canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
// canon:vfj8fz — The refusals on the content axis are mechanical preconditions, never another person's approval
export const attestText: Op<
  PieceAsked & { readonly shown: string; readonly compared: string },
  ContentShown,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ContentUnknown
  | DocumentNotInUse
  | NothingToAttest
  | OwnTyping
  | ContentStale
  | AttestingOver
  | WordsChanged
  | AttestedAlready
  | WordsMalformed,
  "authored"
> = attestTextImpl;

/** The caller made no attestation of that id, or may not see the document it is of any longer; the two answer alike. */
export type AttestationUnknown = "attestation_unknown";
/** The caller withdrew the attestation already. */
export type AttestationWithdrawn = "attestation_withdrawn";
/** Takes an attestation of the caller's own and a reason, and withdraws it. It stays readable, marked, and raises
 *  nothing from then on; what rested on it reads lower at once. Admitted to a member's session, at the reasoned
 *  rung. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const withdrawAttestation: Op<
  { readonly attestation: string; readonly reason: string },
  AttestationShown,
  ArgumentsMalformed | NotASession | AttestationUnknown | AttestationWithdrawn | WordsMalformed,
  "authored"
> = withdrawAttestationImpl;

// ---- a part as a picture ----

/** Why no picture of a place can be given: the code of `found/images`' refusal; or that the place is no picture, its
 *  document being text, or a PDF whose page is no scan, which is looked at in its safe view. */
export type NotPictured = CropCode | PixelsRefusal["code"] | "place_not_a_picture";

/** The picture of a place as it is told of: always a derived rendition, made from the capture and the place, never kept
 *  as evidence and never cited; what it was made from; the digest, size and media type of the picture file; its width
 *  and height; and whether it is known to stand upright, `null` where that cannot be told. */
// canon:xsda2k — A crop shown to a member is a derived rendition and says so
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type PictureShown = {
  readonly derived: true;
  readonly of: { readonly capture: Sha256Hex; readonly place: AsData<Extent> };
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string;
  readonly width: number;
  readonly height: number;
  readonly upright: true | null;
};

/** No picture can be made; the detail says why. */
export type PictureUnmade = "picture_unmade";

/** Takes the handle, the call's context, a document and a place in it, and returns the picture of that place with its
 *  bytes, or refuses: an image a page paints or a file holds, a page that is a scan, a region of one, or a photo that
 *  is a document. It is made as it is asked for and kept nowhere. It is what a member types from, attests against, and
 *  is shown for an image cited as itself. For the edge, which serves it to a member's session alone: the assistant
 *  reads extracted text and never a picture. */
// canon:xsda2k — A crop shown to a member is a derived rendition and says so
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const pictureOf: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue,
) => Promise<
  Outcome<
    { readonly shown: PictureShown; readonly file: Uint8Array },
    | NotASession
    | DocumentUnknown
    | DocumentNotInUse
    | NothingCaptured
    | PlaceMalformed
    | PlaceOutside
    | PictureUnmade
    | FilesUnavailable,
    PlaceFinding & { readonly why?: NotPictured }
  >
> = pictureOfImpl;

// ---- reading a passage in a member's language ----

/** What a translation is asked for: the words; the language to put them in, as a BCP 47 tag; the document they are of,
 *  by which it is judged whether an AI may see them; the project the member works in, `null` for none; and the account
 *  that is to pay, as the assistant's packages name one, `null` for the one they would take by themselves. */
export type TranslationAsk = {
  readonly words: string;
  readonly to: string;
  readonly document: Id<string>;
  readonly project: Id<string> | null;
  readonly account: string | null;
};

/** The translator `slice/assistant` offers. It judges, in the member's own call, whether a model may be given these
 *  words, by this member, for this project, on this account; and answers the translation with the model's name and
 *  version and the language it took the words to be in, or its own code. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:hjk254 — The assistant never reads material under a keep-away limit
export type Translator = (
  ctx: CallContext,
  ask: TranslationAsk,
) => Promise<
  Outcome<
    { readonly text: string; readonly from: string; readonly model: string; readonly version: string },
    ForeignCode
  >
>;
/** A translator is already registered. */
export type TranslatorRegistered = "translator_registered";
/** Takes the handle and the translator, and registers it; there is one. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const registerTranslator: (contents: Contents, translator: Translator) => Outcome<true, TranslatorRegistered> =
  registerTranslatorImpl;

/** No translator is registered: this copy has no assistant. */
export type NoTranslator = "no_translator";
/** The language is no well-formed BCP 47 tag. */
export type LanguageMalformed = "language_malformed";
/** The project is not one the caller has joined: one that does not exist and one they may not see answer alike. */
export type ProjectNotJoined = "project_not_joined";
/** The longest words one translation takes, in characters. */
export const TRANSLATED_MAX: 20_000 = TRANSLATED_MAXImpl;
/** The piece is longer than `TRANSLATED_MAX`; a shorter part of it can be asked for. */
export type TranslationOver = "translation_over";
/** The piece's words were longer than are kept, and its reading has been replaced since. The passage can be asked for
 *  in the current reading. */
export type WordsNotKept = "words_not_kept";

/** The piece has no words: it is cited as itself, its place holds no text, or nobody read what stands there. */
export type NothingToTranslate = "nothing_to_translate";

/** A piece's words in another language, as a machine put them: always labeled so, with the original beside it and the
 *  digest of the words it is of. It is not the document's words nor the member's: it is kept nowhere, is no content, is
 *  never cited, quoted, attested, searched or published, and is made anew each time it is asked for. */
// canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type Translated = {
  readonly machine: { readonly model: string; readonly version: string };
  readonly from: string;
  readonly to: string;
  readonly text: string;
  readonly original: string;
  readonly of: Sha256Hex;
};

/** Takes a piece, a language, the project the member works in (or `null`) and an account (or `null`), and answers the
 *  piece's words in that language. The words leave the team for the account's provider, which cannot be taken back, and
 *  the account pays: its weight says that its effect is outside. An observation is the team's own writing; a captured
 *  document's passage is read the same way. Admitted to a member's session, at the member's own asking and never as a
 *  page is drawn, at the reversible rung, since nothing of it is kept. */
// canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const translateContent: Op<
  PieceAsked & {
    readonly to: string;
    readonly project: string | null;
    readonly account: string | null;
  },
  Translated,
  | ArgumentsMalformed
  | NotASession
  | ContentUnknown
  | DocumentNotInUse
  | NothingToTranslate
  | LanguageMalformed
  | ProjectNotJoined
  | TranslationOver
  | WordsNotKept
  | NoTranslator
  | ForeignCode,
  "authored"
> = translateContentImpl;

// ---- whether a passage survives into another reading or a newer copy ----

/** Why it cannot be told whether a passage stands in another document or reading. Of the document: the place lies
 *  outside it, and its words were not looked for elsewhere, since its text is not whole (`outside_there`). Of the
 *  record: it is held out of use; nobody has read it, as a picture whose words no engine read, or it is still being
 *  read; its reading was refused whole; it was all read, and holds no text to look in; it was read only in part, and
 *  the words are not in that part; the passage has no words to compare, being cited as itself or its place holding
 *  none that was read, or they were not kept; or it is a member's typing, whose words another reading may miss by its
 *  own errors; or its words are of more than its place (`ContentShown.wordsWider`) and do not all stand there, so that
 *  what differs may be no part of it. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
export type SurvivalUntold =
  | "outside_there"
  | "there_held"
  | "there_unread"
  | "there_being_read"
  | "there_refused"
  | "there_without_text"
  | "there_read_in_part"
  | "no_words"
  | "words_not_kept"
  | "typed"
  | "words_wider";

/** The least likeness at which another text is called similar, from 0 to 1: the share of words, counted as often as
 *  each occurs, that the two have in common. A word is what stands between white space, exactly as written, its
 *  punctuation, sign and case included. */
export const SIMILAR_AT: 0.7 = SIMILAR_ATImpl;

/** Whether a passage stands in another text, by its words alone. `A`: the text at the same place is identical, byte for
 *  byte. `B`: identical text elsewhere, and where. No difference is passed over for either: one in case, punctuation, a
 *  sign or spacing is `C` at best. `C`: text like it (`SIMILAR_AT`), where, and how like. `not_found`: none of these,
 *  said only where the other's text is held whole. `undetermined`: why. That the place exists there is never taken as a
 *  sign that the words do. Only what was read is compared: of what a place shows besides (`readInPart`) no grade says
 *  anything. These letters grade a likeness and no evidence. */
// canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
// canon:rqrw41 — The grade is computed from the text held for both captures, never from whether the extent still exists
// canon:e1dcb1 — That the extent exists in the newer capture signals a candidate, never that the passage is the same
// canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
export type Survival =
  | { readonly grade: "A" }
  | { readonly grade: "B"; readonly at: AsData<Extent> }
  | { readonly grade: "C"; readonly at: AsData<Extent>; readonly likeness: number }
  | { readonly grade: "not_found" }
  | { readonly grade: "undetermined"; readonly why: SurvivalUntold };

/** What a grade means for whoever cites the passage: A and B leave it unaffected; C and not found affect it; and what
 *  is undetermined is said to be so. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export type Affected = "unaffected" | "affected" | "undetermined";

/** Takes a survival and returns what it means for whoever cites the passage. Pure. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export const affectedBy: (survival: Survival) => Affected = affectedByImpl;

/** The most newer documents one answer compares a passage with, the last served first. */
export const NEWER_COMPARED_MAX: 20 = NEWER_COMPARED_MAXImpl;

/** Whether a passage stands in the newer copies of its document: whether the address's history was read; each newer
 *  document the caller may see, the last served first, with how the passage stands in it; and whether there are more
 *  than were compared. Where the history was read and none is listed, no newer version is held that the caller may see,
 *  and the answer is of the history they see; where it was not read, nothing is said of there being none. Nothing of it
 *  is kept, and it moves no citation: to adopt or to keep is the member's act, where the citation is. */
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
export type NewerCopies = {
  readonly historyRead: boolean;
  readonly newer: readonly {
    readonly document: InformationId;
    readonly capture: Sha256Hex;
    readonly survives: Survival;
    readonly affected: Affected;
  }[];
  readonly more: boolean;
};

/** Takes a piece and answers whether it stands in the newer copies of its document. It is asked by a member at a
 *  citation, never as a page is drawn. An observation has no other copy, and answers none with its history read.
 *  Admitted to a member's session. */
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export const newerCopiesOf: Op<
  PieceAsked,
  NewerCopies,
  ArgumentsMalformed | NotASession | ContentUnknown | DocumentNotInUse,
  "look"
> = newerCopiesOfImpl;

/** Takes the handle, the call's context, a piece and a document, and returns how the piece stands in that document's
 *  current reading; or refuses, `document_not_in_use` being of the piece's own. Its own document is compared as any
 *  other, which says what became of a stale piece. It is for the packages that hold references, which tell each holder
 *  once for each pairing and keep only that they did. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:rqrw41 — The grade is computed from the text held for both captures, never from whether the extent still exists
export const survivesIn: (
  contents: Contents,
  ctx: CallContext,
  piece: PieceNamed,
  document: Id<string>,
) => Promise<Outcome<Survival, ContentUnknown | DocumentNotInUse | DocumentUnknown>> = survivesInImpl;

// ---- a member's own account ----

/** The id kind of an observation: prefix `OBS`, opaque and with no slug, since one may be kept to a project. */
// canon:dcw5xt — An id carries no count and is never issued again
export const OBSERVATION_ID: IdKind<"OBS"> = OBSERVATION_IDImpl;
/** An observation's id. */
export type ObservationId = Id<"OBS">;

/** An observation as the record holds it: a bundle of the corpus, limited to its project where it has one. Its one
 *  state is `recorded`: that its author took it back is kept beside it, since what is cited is never retired. Its
 *  document states who wrote it in `produced_by`, as every bundle's does. Its words are a file of their own, inline,
 *  that opens with its id and when it was observed, a blank line, and names nobody: that file is its capture, its digest
 *  what a citation and a published case name, and two members' accounts in the same words are two. A paragraph of an
 *  account is what stands between blank lines, counted in its words from zero. Being no captured file, it
 *  waits for no scan. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const OBSERVATION: BundleType = OBSERVATIONImpl;

/** The longest account, in characters, counted as a typing's are (`TYPING_MAX`). */
export const OBSERVATION_MAX: 100_000 = OBSERVATION_MAXImpl;

/** Whose words an account relays, where the member tells what somebody said: a person they name; somebody who asked not
 *  to be named, of whom nothing more is kept here; or `null` where it is only what the member saw or did. */
// canon:tq89gf — A source who spoke off the record to stay anonymous is valid
export type Relays = { readonly named: string } | "unnamed" | null;

/** What a member records of what they saw or heard: their words, kept as they wrote them; when it was, to the precision
 *  they know; where, or `null`; how they know it, such as that they stood there; whose words it relays; the project it
 *  is kept to, `null` for the whole team; and the mark of a machine's draft their words began as, `null` for none. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:4vcan1 — Testimony
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type ObservationStated = {
  readonly words: string;
  readonly observedAt: JsonValue;
  readonly where: string | null;
  readonly basis: string;
  readonly relays: Relays;
  readonly project: string | null;
  readonly draft: DraftMark | null;
};

/** The account is blank or longer than `OBSERVATION_MAX`; it is never cut. */
export type AccountMalformed = "account_malformed";
/** The date is none that can be read. */
export type ObservedAtUnreadable = "observed_at_unreadable";
/** The date is later than now. */
export type ObservedAtAhead = "observed_at_ahead";

/** An observation as it is read: its id; its author; what they stated; when it was recorded, apart from when it was
 *  observed; whether it is kept to its project, `null` where the whole team sees it; its capture and the address of the
 *  whole of it, which a leg cites; and when and why its author took it back, `null` where they have not. Its grade is
 *  testimony's, D: it rests on one person's word, which says that it is harder to check and not that it is less
 *  true. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:9xnnhg — What a member saw or heard firsthand may be recorded as testimony
// canon:6dyrxm — Testimony is the lowest grade and no other
export type ObservationShown = {
  readonly observation: ObservationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly words: string;
  readonly observedAt: AsData<DateTime>;
  readonly where: string | null;
  readonly basis: string;
  readonly relays: Relays;
  readonly draft: DraftMark | null;
  readonly keptTo: Id<string> | null;
  readonly capture: Sha256Hex;
  readonly address: ContentAddress;
  readonly grade: "D";
  readonly withdrawn: Withdrawn | null;
};

/** Takes what a member saw or heard, and records it as their own account, answering it; nobody records another's. One
 *  recorded in a project is seen by whoever may see that project, as it is hidden or shown, and its author may open it
 *  to the team later. How the author is credited in a published case is chosen for that case, and is not asked here.
 *  Admitted to a session of a member who holds contribute, and has joined the project where one is named. It carries no
 *  rung, on the ground of an observation. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:t1nzme — Record a firsthand observation as testimony
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const recordObservation: Op<
  ObservationStated,
  ObservationShown,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProjectNotJoined
  | AccountMalformed
  | ObservedAtUnreadable
  | ObservedAtAhead
  | WordsMalformed,
  "authored"
> = recordObservationImpl;

/** No observation of that id is held, or the call may not see it; the two answer alike. */
export type ObservationUnknown = "observation_unknown";

/** Takes an observation's id and answers it. Admitted to a member's session and to the assistant. */
export const readObservation: Op<
  { readonly observation: string },
  ObservationShown,
  ArgumentsMalformed | ObservationUnknown,
  "look"
> = readObservationImpl;

/** Takes the handle, the call's context and at most `CONTENT_PAGE_MAX` observations, more being a defect that throws,
 *  and returns what `readObservation` answers of each but its words, in the order given, `null` for one it refuses. It
 *  is for a search, whose answer says what observation a piece is of. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
export const observationsNamed: (
  contents: Contents,
  ctx: CallContext,
  observations: readonly Id<string>[],
) => readonly (Omit<ObservationShown, "words"> | null)[] = observationsNamedImpl;

/** Takes a position (or `null`) and a limit, and answers the caller's own observations, newest first. Those of others
 *  are found by search. Admitted to a member's session. */
export const myObservations: Op<
  { readonly after: string | null; readonly limit: number },
  ContentPage<ObservationShown>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = myObservationsImpl;

/** The caller did not write the observation, and its author is a member still. */
export type NotTheAuthor = "not_the_author";
/** The observation's author has left the team, and the caller is no owner of its project. */
export type NotAnOwner = "not_an_owner";
/** The whole team sees the observation already. */
export type OpenAlready = "open_already";
/** The observation was withdrawn. */
export type WithdrawnAlready = "withdrawn_already";

/** Takes an observation kept to a project and a reason, and opens it to the team, which nothing undoes. Its author
 *  alone may; once they have left the team, an owner of the project. Admitted to a member's session, at the reasoned
 *  rung. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const openObservation: Op<
  { readonly observation: string; readonly reason: string },
  ObservationShown,
  ArgumentsMalformed | NotASession | ObservationUnknown | NotTheAuthor | NotAnOwner | OpenAlready | WordsMalformed,
  "authored"
> = openObservationImpl;

/** Takes an observation of the caller's own and a reason, and withdraws it. Its words stay and are never changed, and
 *  every answer that gives them or the piece says that it was withdrawn; it earns no letter from then on; and nothing
 *  cites it anew (`cite`). The same transaction sets off the record's `cascade` with the cause `source_status`, which
 *  flags what cites it already to be looked at again, in this scope and, through `cascadesSetOff`, in every other. One
 *  that was wrong is told again in a new one. Admitted to a member's session, at the reasoned rung. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:tnxf4b — The removal of cited material is never silent
// canon:aef3q8 — What sets off a cascade
export const withdrawObservation: Op<
  { readonly observation: string; readonly reason: string },
  ObservationShown,
  ArgumentsMalformed | NotASession | ObservationUnknown | NotTheAuthor | WithdrawnAlready | WordsMalformed,
  "authored"
> = withdrawObservationImpl;

/** What an expunging of an observation answers: its id; the ground; and whether a litigation hold covered it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type ObservationExpunged = {
  readonly expunged: ObservationId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
};

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes an observation, a ground and a reason, and removes it: its words, with where, when and how its author knew it,
 *  its history in the record, and every piece made of it, leaving that it was done, on what ground, by whom and when.
 *  What cites it is flagged first, as a gated deletion flags it. The reason is kept for good, so it never holds what
 *  was removed; past published editions stay. The litigation hold is asked as for a document (`intake/withholding`'s
 *  `expungeDocument`): under one, or where it cannot be asked, the confidential ground is refused and the other three
 *  proceed, recording it. Admitted to a session of a member who holds contribute and may see the observation, its
 *  author or not. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export const expungeObservation: Op<
  { readonly observation: string; readonly ground: ExpungeGround; readonly reason: string },
  ObservationExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ObservationUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeObservationImpl;

/** A position in the feed of observations expunged under a litigation hold. Positions only increase, and follow the
 *  clock, so that none tells how many there were. */
// canon:m3nb22 — A count is a disclosure
export type ExpungedPosition = Branded<number, "ExpungedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the observations expunged
 *  while a litigation hold covered them, or could not be asked, in order, for the package that keeps the holds, which
 *  alone can tell the hold's placer and the administrators. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const observationsExpungedUnderHold: (
  contents: Contents,
  after: ExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ExpungedPosition;
    readonly observation: ObservationId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ExpungedPosition | null;
} = observationsExpungedUnderHoldImpl;

/** Takes the handle, and returns the check `substrate/policies` is given (`registerTextOriginCheck`, `member_account`):
 *  it answers `member_account` for an observation, and for a document whose every receipt states it as a member's notes
 *  of an event (`witness_account`); and `null` for any other, or one the call may not see. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
export const memberAccounts: (contents: Contents) => TextOriginCheck = memberAccountsImpl;

// ---- photos: what a published copy covers ----

/** What a marked area shows: a person who is not part of a finding; a number plate; or city staff at work, who are part
 *  of what a case is about and are covered only with a reason. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type AreaShows = "person" | "plate" | "staff";

/** An area of a photo to be covered: `[x0, y0, x1, y1]`, half-open, in whole pixels of the photo as it is shown
 *  upright; what it shows; and the reason, required for staff and `null` for the others. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type MarkedArea = {
  readonly box: readonly [x0: number, y0: number, x1: number, y1: number];
  readonly shows: AreaShows;
  readonly reason: string | null;
};

/** A mark's id, opaque. */
export type MarkId = Branded<string, "MarkId">;

/** One member's mark on a photo: its id; whether it is the caller's own; the areas, none meaning that they looked and
 *  there is nothing to obscure; and, once withdrawn, by whom, when and why. Whose mark it is, and when it was made, is
 *  told to nobody else, since photos are marked as a case is prepared, and the case may be a hidden project's. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type PhotoMark = {
  readonly mark: MarkId;
  readonly mine: boolean;
  readonly areas: readonly MarkedArea[];
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** The most areas one mark holds. */
export const MARK_AREAS_MAX: 100 = MARK_AREAS_MAXImpl;

/** A photo as it would be published: whether anybody has checked it, `unchecked` where no mark stands, `marked` where
 *  one that stands has an area, else `nothing_to_obscure`; every mark, the withdrawn ones too, oldest first; and where
 *  its copy stands. What was marked, and why, stays inside the team. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type PhotoShown = {
  readonly document: InformationId;
  readonly checked: "unchecked" | "marked" | "nothing_to_obscure";
  readonly marks: readonly PhotoMark[];
  readonly copy: PhotoCopyStands;
};

/** Where a photo's copy stands: it is out of use, whatever its marks; no mark stands, so there is none; it is made,
 *  from all the marks that stand; it is still to be made from them, which the consumer does if the act was stopped or
 *  the files could not be reached; or none can be made, and why. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type PhotoCopyStands =
  | { readonly is: "held"; readonly heldFrom: HeldFrom }
  | { readonly is: "unmarked" }
  | { readonly is: "made"; readonly copy: PhotoCopy }
  | { readonly is: "waiting" }
  | { readonly is: "cannot"; readonly why: CopyUnmade };

/** The copy of a photo that a case carries: the digest and size of its file; its format; its width and height; whether
 *  an area of it is covered; and the digest of its picture, as `slice/case-facts`' `pixelsDigest` takes it, by
 *  which a reader verifies it. It is a file of its own that holds nothing of the photo's own details, is never a
 *  capture, and is never graded or cited. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type PhotoCopy = {
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly format: "jpeg" | "png";
  readonly width: number;
  readonly height: number;
  readonly covered: boolean;
  readonly pixels: Sha256Hex;
};

/** Why no copy can be made, and signing must wait: `found/images`' code. Of a photo whose format cannot be covered, the
 *  way on is another file of the same photo, or not to rely on it. */
// canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
export type CopyUnmade = CoverCode | CleanCode | StripCode | PixelsRefusal["code"];

/** The document is not a photo: no picture file. */
export type NotAPhoto = "not_a_photo";
/** An area is not four whole numbers in order, lies outside the photo, or shows none of `AreaShows`; or a mark holds
 *  more than `MARK_AREAS_MAX`. */
export type AreaMalformed = "area_malformed";
/** Staff at work are to be covered, and no reason is given. */
// canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
export type StaffReasonMissing = "staff_reason_missing";

/** Takes a photo, and answers its marks and its copy as they stand. The photo itself is shown as it was taken, to
 *  whoever may see it. Admitted to a member's session. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export const photoMarks: Op<
  { readonly document: string },
  PhotoShown,
  ArgumentsMalformed | NotASession | DocumentUnknown | NotAPhoto,
  "look"
> = photoMarksImpl;

/** Takes a photo and the areas to cover, none meaning that the member looked and there is nothing to obscure, records
 *  the mark, and makes the copy anew from every mark that stands before it answers. A mark adds to those before it and
 *  changes none. Refused, it records nothing: `files_unavailable` is that the photo could not be read to place the
 *  areas. Once recorded the mark stands, whatever becomes of the copy: where none can be made the answer says why, and
 *  where it could not be made now, that it waits. No AI is shown the photo. Any member who may see the photo may mark
 *  it. Admitted to a member's session, at the reversible rung. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const markPhoto: Op<
  { readonly document: string; readonly areas: readonly MarkedArea[] },
  PhotoShown,
  | ArgumentsMalformed
  | NotASession
  | DocumentUnknown
  | DocumentNotInUse
  | NotAPhoto
  | AreaMalformed
  | StaffReasonMissing
  | WordsMalformed
  | FilesUnavailable,
  "authored"
> = markPhotoImpl;

/** The photo has no mark of that id, or the call may not see the photo. */
export type MarkUnknown = "mark_unknown";
/** The mark was withdrawn already; `photoMarks` says by whom and when. */
export type MarkWithdrawn = "mark_withdrawn";

/** Takes a mark and a reason, and withdraws the mark, by whoever made it or any member who may see the photo; it stays
 *  readable, marked, and the copy is made anew from the marks that stand before it answers, or waits where the files
 *  cannot be reached, the withdrawal standing. With none left standing the photo is unchecked again. Admitted to a
 *  member's session, never to a machine, at the reasoned rung. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export const withdrawMark: Op<
  { readonly mark: string; readonly reason: string },
  PhotoShown,
  ArgumentsMalformed | NotASession | MarkUnknown | MarkWithdrawn | DocumentNotInUse | WordsMalformed,
  "authored"
> = withdrawMarkImpl;

// ---- how a document travels in a published case ----

/** Whether the archive a document was cut from travels with it: it does, by its digest; or the document travels without
 *  it, and why: this copy did not fetch the archive; a file in it is a picture, whose original never leaves the team; a
 *  file in it was not cut out, or an archive in it not opened, so that what it holds is not known; it, or a file in
 *  it, is out of use; a file in it was not looked through for this case for a person's home address or telephone number;
 *  or something is covered in one, whose original the archive holds. The last two are told where a case's covers are
 *  given (`carry`). */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type ContainerCarried =
  | { readonly travels: true; readonly capture: Sha256Hex }
  | {
      readonly travels: false;
      readonly why:
        | "not_fetched"
        | "holds_a_picture"
        | "contents_unknown"
        | "held"
        | "holds_unlooked_through"
        | "holds_covered";
    };

/** How a document would travel in a case now. `whole`: as it was captured, since this copy of Civicsmith fetched it, or
 *  it is an observation; `container` is `null` where it was cut from no archive. `photo_copy`: as its covered copy.
 *  `cleaned_copy`: as a copy of what a member supplied, without its hidden details; `same` says that it held none, so
 *  that the copy is the file itself. `covered_copy`: as a copy, of either, in which what a case's members decided to
 *  cover is gone. `waiting`: that copy is still being made. `unchecked`: a photo nobody has checked, or a document that
 *  nobody looked through for this case. `cannot`: no copy can be made, and why; or it is an archive cited as itself that
 *  may not travel, by what it holds. `register_extract`: it is a register's kept file, which never travels; each
 *  row a case cites travels as an extract of it (`slice/registers`' `extractOf`). A document that rows were taken from
 *  travels as any other. `held`: it is out of use. None of it says whether a case asked: a cleaned
 *  copy is made of every document that needs one once it is in use, which is when its `waiting` counts from.
 *
 *  What a member supplied is whatever no fetch of this copy's ever brought: given, taken in person, saved from their
 *  own browser, pulled from the inbox, or come in an imported case, though that case was published; a file cut from an
 *  archive, a part of a page and a redacted copy are as what they came from. A file so supplied and later fetched from
 *  its public source travels whole. Every picture file is a photo, however it came. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type Carried =
  | { readonly as: "whole"; readonly is: "document"; readonly container: ContainerCarried | null }
  | { readonly as: "whole"; readonly is: "observation" }
  | { readonly as: "photo_copy"; readonly copy: PhotoCopy }
  | {
      readonly as: "cleaned_copy";
      readonly copy: Sha256Hex;
      readonly bytes: number;
      readonly format: CleanFormat;
      readonly same: boolean;
    }
  | { readonly as: "covered_copy"; readonly copy: CoveredCopy }
  | { readonly as: "waiting"; readonly is: "photo" | "covered" }
  | { readonly as: "waiting"; readonly is: "member_document"; readonly since: Instant }
  | { readonly as: "unchecked"; readonly is: "photo" | "document" }
  | { readonly as: "cannot"; readonly is: "photo" | "member_document"; readonly why: CopyUnmade }
  | { readonly as: "cannot"; readonly is: "covered"; readonly why: CoverUnmade }
  | {
      readonly as: "cannot";
      readonly is: "archive";
      readonly why: Extract<ContainerCarried, { readonly travels: false }>["why"];
    }
  | { readonly as: "register_extract"; readonly useLimit: UseLimit | null }
  | { readonly as: "held"; readonly heldFrom: HeldFrom };

/** Takes a document or an observation, and answers how it would travel in a case, for a member preparing one or
 *  deciding what to rely on. The answer is the same whether or not any case relies on it: so it says nothing of what of
 *  a person each case has to cover in it, which is decided for each (`printedDetails`), and answers of a document as if
 *  there were nothing. Admitted to a member's session. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const howItTravels: Op<
  { readonly document: string },
  Carried,
  ArgumentsMalformed | NotASession | DocumentUnknown | NothingCaptured,
  "look"
> = howItTravelsImpl;

/** Takes the handle, the call's context, at most `CONTENT_PAGE_MAX` documents, and what the case covers in each, and
 *  returns how each travels, in the order asked, `null` for one the call may not see or that has no capture; more than
 *  that is a defect and throws. `covers` is asked of each document that is no photo, and of each file of an archive that
 *  one was cut from: it answers what is to be covered there, none where a member looked and there is nothing, and `null`
 *  where nobody looked. A covered copy that is not made yet is made. It
 *  is for the package that prepares a case, which asks again until none waits. What an archive holds is told only to a
 *  member's session and to the assistant (`archiveEntries`), so in any other call it reads `contents_unknown` until
 *  one of those was told it. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const carry: (
  contents: Contents,
  ctx: CallContext,
  documents: readonly Id<string>[],
  covers: (document: Id<string>) => readonly ToCover[] | null,
) => Promise<readonly (Carried | null)[]> = carryImpl;

/** One document as a prepared case states that it travels: the copy, `null` for one carried whole; and the archive that
 *  travels with it, `null` for none. */
export type CarriageStated = {
  readonly document: Id<string>;
  readonly copy: Sha256Hex | null;
  readonly container: Sha256Hex | null;
};

/** Takes the handle, what a prepared case states of its documents and the instant it was prepared, and returns those of
 *  which that no longer holds: whose copy now is another, or was at any time since, a mark having been made or
 *  withdrawn though the copy is again the one stated; whose archive is stated and may not travel now; that are out of
 *  use; or of which it cannot be told, as that of an archive nobody was told may travel (`carry`). Whether what a case
 *  covers was decided anew since is for whoever keeps those decisions. It is asked as a case is signed and again as it is published. Internal: it
 *  applies no sight. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const carriageLapsed: (
  contents: Contents,
  stated: readonly CarriageStated[],
  since: Instant,
) => readonly Id<string>[] = carriageLapsedImpl;

/** The document has no copy of that digest that stands. */
export type CopyUnknown = "copy_unknown";
/** Takes the handle, the call's context, a document, the digest of its copy and a range, and returns those bytes of the
 *  copy with its whole size, a range past the end cut there; or refuses. It is how a copy reaches the case file, and a
 *  member who looks at what would be published; an original is never given here. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const readCopy: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  copy: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    DocumentUnknown | DocumentNotInUse | CopyUnknown | RangeMalformed | FileAbsent | FilesUnavailable
  >
> = readCopyImpl;

// ---- what of a person stands in a document ----

/** Something in a document that reads as a person's home address or as a telephone number: what it is taken for; an
 *  opaque key, the same for the same address or number of that document each time it is looked through; its words; and
 *  each place it stands, with what takes it out there, as a redaction names it. `places` is empty where it is shown and
 *  nothing here can take it out by itself: it was read by a machine in a picture, whose words have no place there, or
 *  stands in a web page's menus or footer. A member then marks the area, or relies on other material.
 *
 *  It goes by shape (`found/jurisdictions`' `contactFinder`) and says nothing of whose it is: an office's is found as a
 *  person's is, and only a member can tell. A number written with neither a mark nor an area code, or its digits run
 *  together, is not taken for one, since a table is full of such figures. So some are missed, and a member looks. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export type PrintedDetail = {
  readonly key: string;
  readonly what: HomeDetail;
  readonly words: string;
  readonly stands: readonly { readonly at: Extent; readonly places: readonly RemovalPlace[] }[];
};

/** What was found in a document; whether streets could be looked for, which takes the words of the place's language; and
 *  where the document shows something that could not be looked through: a page with a picture, or a picture, and whether
 *  a machine has read its words, in which case they were looked through too. Somebody must look there before the
 *  document is published. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type PrintedDetails = {
  readonly details: readonly PrintedDetail[];
  readonly readsStreets: boolean;
  readonly unread: readonly { readonly at: Extent; readonly machineRead: boolean }[];
};
/** The document can't be looked through: no copy can be made of a file of its kind, or it could not be read; the detail is
 *  `found/redaction`'s. Whether it may travel is then a member's to judge by opening it. */
export type NotLookedThrough = "not_looked_through";
/** Takes the handle, the call's context and a document, and looks through its file for what reads as a person's home
 *  address or telephone number, wherever a reader is shown it, answering all of it, or refuses. Nothing is kept. Of a
 *  photo it finds nothing and answers it unread: what is covered there is its marks'. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const printedDetails: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
) => Promise<
  Outcome<
    PrintedDetails,
    DocumentUnknown | DocumentNotInUse | NothingCaptured | FilesUnavailable | NotLookedThrough,
    { readonly why?: RedactRefusal["detail"] }
  >
> = printedDetailsImpl;

/** One place to be covered, and what of a person stands there. */
export type ToCover = { readonly what: HomeDetail; readonly place: RemovalPlace };
/** The copy of a document in which something is covered: the digest and size of its file; its format; what is covered,
 *  each kind once; what it leaves out besides, that nobody marked; the places covered of which some words were not looked
 *  for in the rest of it; and where it may show words that could not be read, so that a member must look. It is a file of
 *  its own, never a capture, never graded or cited, and of a document a member supplied it is cleaned too. The document
 *  itself stays as it is. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type CoveredCopy = {
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly format: RedactableFormat;
  readonly covered: readonly HomeDetail[];
  readonly leftOut: readonly LeftOutOfCopy[];
  readonly unsought: readonly ToCover[];
  readonly unread: readonly AsData<Extent>[];
};
/** Why no covered copy can be made: `found/redaction`'s refusal, with the place it concerns, and where what was to be
 *  covered still stands, which a member marks too; or why the copy can't be cleaned; or that, read again once cleaned, it
 *  still showed something covered. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type CoverUnmade =
  | {
      readonly by: "redaction";
      readonly code: RedactRefusal["code"];
      readonly rests: RedactRefusal["detail"];
      readonly place: ToCover | null;
      readonly shownAt: readonly AsData<Extent>[];
    }
  | { readonly by: "cleaning"; readonly code: CleanCode | "still_shown" };
/** No covered copy can be made; the detail says why. */
export type CoverRefused = "cover_refused";
/** Takes the handle, the call's context, a document that is no photo and the places to cover, at least one, and makes the
 *  copy in which they are covered, or finds the one made of the same places, and returns it; or refuses. What is covered
 *  is gone from the copy, not laid over: it is made by `found/redaction` and read back before it is kept. The document is
 *  not changed. No place, or a photo, is a defect and throws. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const coverDocument: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  cover: readonly ToCover[],
) => Promise<
  Outcome<
    CoveredCopy,
    DocumentUnknown | DocumentNotInUse | NothingCaptured | FilesUnavailable | CoverRefused,
    { readonly why?: CoverUnmade }
  >
> = coverDocumentImpl;

/** Takes the handle, the call's context, a document and the digest of its covered copy, and returns the text a case
 *  carries with that copy, in the units of the document's current reading and at their places, so that a passage quoted
 *  is found where it is cited: `slice/case-facts`' `COVERED_MARK` stands where something is covered. A unit of which
 *  it can't be told that nothing covered is left in it is not among them, and `leftOut` gives its place: one in which a
 *  member covered an area or a page by hand, since no reading says which of its words stood there. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const coveredText: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  copy: Sha256Hex,
) => Outcome<
  { readonly units: readonly ExtractedUnit[]; readonly leftOut: readonly Extent[] },
  DocumentUnknown | DocumentNotInUse | CopyUnknown | TextWaiting
> = coveredTextImpl;

/** Takes the handle, the covered copies a case states, each by its document and digest, and texts of that case, and
 *  returns of each text whether it holds an address or a number that one of the copies covers, however it is spaced or
 *  marked. What a member covered by hand as an area has no words here, so of that it tells nothing. Internal: it applies
 *  no sight. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const tellsCovered: (
  contents: Contents,
  stated: readonly { readonly document: Id<string>; readonly copy: Sha256Hex }[],
  texts: readonly string[],
) => readonly boolean[] = tellsCoveredImpl;

/** What a case states in the place of an original's own fingerprint, where it carries a copy: the sealed one, and the
 *  secret it is made with. */
export type OriginalSeal = { readonly fingerprint: Sha256Hex; readonly secret: OriginalSecret };
/** Takes the handle, the call's context and a document, and returns its seal, drawing its secret the first time. One
 *  document has one for good, exported with the team's record, so every case states the same; expunged with the document,
 *  after which nobody can show the original. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const originalSeal: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<OriginalSeal, DocumentUnknown | NothingCaptured> = originalSealImpl;
/** Nothing of the document was ever sealed. */
export type NeverSealed = "never_sealed";
/** Takes a document, and answers what shows that its original is the one a published case stated: the original's digest,
 *  the secret, and the sealed fingerprint they give (`slice/case-facts`' `sealedOriginal`), for a member to give with
 *  the original to whomever they choose. Whoever has them can also find what the copy covers. Admitted to a member's
 *  session. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
export const originalShown: Op<
  { readonly document: string },
  OriginalSeal & { readonly original: Sha256Hex },
  ArgumentsMalformed | NotASession | DocumentUnknown | NeverSealed,
  "look"
> = originalShownImpl;

// ---- for the packages that cite ----

/** A piece as the packages that cite it are given it: its address, what holds it and that one's capture; its place;
 *  the chain's canonical form, `null` where none applies or is held; its words as kept, with which of them are the
 *  envelope's, `null` with why where there are none; whether more stands there than was read, or may, and whether the
 *  words are of more than its place, both as `ContentShown` has it; whether it is stale, and whether it is the current
 *  reading's all the same (`ContentShown`); whether it is of an observation its author withdrew; and the limit on the
 *  use of what stands in its document, as `ContentShown` has it. With these anyone can make the address again. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type Content = {
  readonly address: ContentAddress;
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly place: Extent;
  readonly canonical: CanonicalExtent;
  readonly chain: CanonicalChain | null;
  readonly text: ContentWords;
  readonly readInPart: boolean;
  readonly wordsWider: boolean;
  readonly stale: boolean;
  readonly current: boolean;
  readonly withdrawn: boolean;
  readonly unchecked: BoundUntold | null;
  readonly useLimit: UseLimit | null;
};

/** The observation was withdrawn by its author, and nothing cites it anew. */
export type ObservationWithdrawn = "observation_withdrawn";

/** Takes the handle, the call's context, a document or an observation, and a place in it (`null` for the whole), and
 *  returns the piece there under the document's current reading, made if it was not; or refuses. A piece it makes is
 *  marked as made by the call's own, a member or the assistant, just as `markCitable` and `proposeCitable` mark theirs,
 *  so that nothing says that a citation needed it; in any other call it only finds one, and to need one made there is a
 *  defect and throws. It waits for nothing but the cells of a register's kept file (`RowPlaces`). It is asked first, and the reference, by document and address, is written after, in whatever
 *  scope that lives: asked again it gives the same address, and a piece nothing came to cite is counted nowhere. */
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:hf5a4g — Every reference points at content, in one target vocabulary
// canon:1zq178 — A retired object is not citable by any path
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const cite: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue | null,
) => Promise<Outcome<Content, DocumentUnknown | NotCitableNow | PlaceRefused | ObservationWithdrawn, PlaceFinding>> =
  citeImpl;

/** Takes the handle, the call's context and at most `CONTENT_PAGE_MAX` pieces, and returns each in the order asked, or
 *  `null` for one not held, of another document, or that the call may not see; more than that is a defect and throws. A
 *  stale piece is answered like any other. It says what a reference already written points at, and allows no new one:
 *  whoever writes a new reference to a piece it knows by address asks `cite` for its place first, and writes none where
 *  that refuses or the piece here is `withdrawn` or its words are held. */
// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
// canon:1zq178 — A retired object is not citable by any path
export const contentNamed: (
  contents: Contents,
  ctx: CallContext,
  asked: readonly PieceNamed[],
) => readonly (Content | null)[] = contentNamedImpl;

/** What the grading method reads of a leg on a piece: the bounds of its letter on the capture axis, in `slice/basis`'
 *  kinds, which are the document's capture grade, and its text's derivation or, where an attestation covers it, the
 *  attested text; none for an observation, of which `testimony` is true; whether that observation was withdrawn, and
 *  then it earns nothing, whatever else is said; whether it relays somebody who asked not to be named; and who wrote
 *  it, for whoever judges whether two legs share an origin, never to be shown in an answer of strength. */
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
// canon:2kj320 — An anonymous account is corroborated before a finding rests on it
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type Earned = {
  readonly capture: readonly Bound[];
  readonly testimony: boolean;
  readonly withdrawn: boolean;
  readonly relaysUnnamed: boolean;
  readonly author: Actor | null;
};

/** Takes the handle, the call's context and at most `CONTENT_PAGE_MAX` pieces, and returns what each earns a leg as
 *  things stand, in the order asked, `null` for one not held or that the call may not see; more than that is a defect
 *  and throws. It is worked out at each asking and kept nowhere. */
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
// canon:6k9gjx — Nothing outside an attested extent inherits the attestation
export const earnedBy: (
  contents: Contents,
  ctx: CallContext,
  pieces: readonly PieceNamed[],
) => readonly (Earned | null)[] = earnedByImpl;

/** What a connection earns a leg that cites one portion of a document. `within`: the mention that counts on that end is
 *  inside the portion, with whose mention it is, the member's choice standing in place of the machine's; the grade is
 *  the weaker of that mention's and the other end's. `outside`: a mention that a member chose, or the only one the
 *  record holds, is elsewhere, so the portion earns nothing from it, and that is said. `undetermined`: the mention has
 *  no place the record can name, or the answer would rest on the machine's choice among several. It is never taken from
 *  the document as a whole. */
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
export type PortionEarns =
  | {
      readonly state: "within";
      readonly mention: "chosen" | "machine";
      readonly place: AsData<Extent>;
      readonly grade: Connection["grade"];
    }
  | { readonly state: "outside"; readonly mention: "chosen" | "only" }
  | { readonly state: "undetermined"; readonly why: "mention_unplaced" | "several_mentions" };

/** The connection is not held, is not one of that document, or the call may not see it. */
export type ConnectionUnknown = "connection_unknown";
/** Takes the handle, the call's context, a piece and a connection of its document, by its id, and returns what the
 *  connection earns a leg on that piece. The whole document contains every mention. Choosing a mention is
 *  `substrate/ties`'. */
// canon:t8dwf6 — A portion means only that portion
// canon:zgzxbd — A connection points at the specific mention in each document that established it
export const portionEarns: (
  contents: Contents,
  ctx: CallContext,
  piece: PieceNamed,
  connection: string,
) => Promise<Outcome<PortionEarns, ContentUnknown | ConnectionUnknown>> = portionEarnsImpl;

/** A position in the feed of pieces gone stale. Positions only increase, and follow the clock, so that none tells how
 *  many there were. */
// canon:m3nb22 — A count is a disclosure
export type StalePosition = Branded<number, "StalePosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the pieces marked stale
 *  since, in order, with the position to read on from; one the document came back to is there again when its reading is
 *  replaced again. It is for the packages that cite, in their own scopes, to tell whoever holds the reference;
 *  `survivesIn` with the piece's own document says what became of its words. No piece is moved. Internal: it applies no
 *  sight. */
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
export const staleAfter: (
  contents: Contents,
  after: StalePosition | null,
  limit: number,
) => {
  readonly stale: readonly {
    readonly position: StalePosition;
    readonly document: Id<string>;
    readonly address: ContentAddress;
    readonly at: Instant;
  }[];
  readonly next: StalePosition | null;
} = staleAfterImpl;

// ---- for a search of content itself ----

/** Answers, for each piece, whether a leg that the call may see cites it, in the order asked; or `null` when that
 *  cannot be told. A piece that only something hidden from the caller cites is answered as cited by nothing. */
// canon:m3nb22 — A count is a disclosure
// canon:fycvfs — A project's interest in material is a property of the project
export type CitedReader = (ctx: CallContext, pieces: readonly PieceNamed[]) => readonly boolean[] | null;
/** A reader of what is cited is already registered. */
export type CitedReaderRegistered = "cited_reader_registered";
/** Takes the handle and the reader the package that keeps findings' legs offers (`slice/inquiry`), and registers it;
 *  there is one. Until it is, whether a piece is cited cannot be told. */
// canon:w5j55g — Search at content grain
export const registerCited: (contents: Contents, reader: CitedReader) => Outcome<true, CitedReaderRegistered> =
  registerCitedImpl;

/** What a search of content asks, each `null` for any: the kind of place; whether it is stale; who had it made; its
 *  cap; how its place was read, `mixed` where parts of it differ; whether a leg cites it; one document; and words, which
 *  are matched (`found/query`'s `wordsMatch`) against what a member typed of a part and against nothing else, since every
 *  other word of a document is in the text index. A typing whose document is out of use matches no words. Of the cap,
 *  `is` finds one that is that letter, or is undetermined, or does not apply; `below` finds only caps that are a letter
 *  weaker than the one given, never an undetermined one, which is asked for by its own name. */
// canon:w5j55g — Search at content grain
export type ContentSought = {
  readonly place: ExtentKind | null;
  readonly stale: boolean | null;
  readonly madeBy: MadeBy | null;
  readonly cap: { readonly is: CapLetter | "undetermined" | "does_not_apply" } | { readonly below: CapLetter } | null;
  readonly how: ChainKind | null;
  readonly cited: boolean | null;
  readonly document: Id<string> | null;
  readonly words: Words | null;
};
/** Words of a typing around the first match: at most `AROUND_MAX` characters, line breaks kept; where in them the words
 *  asked for stand, by offset; and whether anything was left out before and after. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export type WordsAround = {
  readonly text: string;
  readonly matches: readonly { readonly from: number; readonly to: number }[];
  readonly cutBefore: boolean;
  readonly cutAfter: boolean;
};
/** The most characters of `WordsAround`. */
export const AROUND_MAX: 300 = AROUND_MAXImpl;
/** A piece found, and the words around the match, `null` where no words were asked. */
export type ContentFound = { readonly piece: ContentShown; readonly around: WordsAround | null };

/** `cited` was asked, and whether a piece is cited cannot be told. */
export type CitedUnreadable = "cited_unreadable";
/** Takes the handle, the call's context, what is sought, a position (or `null`) and a limit, and returns the pieces
 *  that meet all of it, by document and place, whatever the search asks: every machine-marked passage no leg cites,
 *  every stale piece, every region read below a cap. It makes nothing. It is for `slice/find`; what a document's text
 *  says is searched in the text index. */
// canon:w5j55g — Search at content grain
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export const contentWhere: (
  contents: Contents,
  ctx: CallContext,
  sought: ContentSought,
  after: string | null,
  limit: number,
) => Outcome<ContentPage<ContentFound>, PositionMalformed | CitedUnreadable> = contentWhereImpl;

/** What a search may know of an observation, for the composition root to register with `slice/find` as a text the team
 *  writes (`registerTeamText`): given an observation as the record holds it, its words and where it was made, the words
 *  marked as a machine's where the assistant drafted them. It has no title, no fields and no state that awaits a review,
 *  and concerns nobody by id. Who said what it relays, how its author knows it and that its author took it back are not
 *  in it: `readObservation` tells them. Whoever may see the observation may see all of it. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type ObservationText = {
  readonly type: ObjectTypeName;
  readonly fields: readonly [];
  readonly awaitsReview: readonly [];
  readonly read: (observation: BundleView) => {
    readonly title: null;
    readonly parts: readonly {
      readonly part: "words" | "where";
      readonly text: string;
      readonly machineWritten: boolean;
    }[];
    readonly about: readonly [];
    readonly values: Readonly<Record<never, never>>;
  } | null;
};
/** Takes the handle, and returns that. */
export const observationText: (contents: Contents) => ObservationText = observationTextImpl;

// ---- for the kernel, and for removal ----

/** Takes the handle, and returns the reader `kernel/passages` asks whether a passage lies within a document
 *  (`registerPassageReader`): the one check that an extent resolves. A captured document is judged by the facts its
 *  reading gave (`citedFacts`), and an observation by its own words. The whole of anything held is within it. Of a
 *  document whose first reading has not ended, nothing is citable yet, and of an observation withdrawn, nothing is
 *  citable (`NotCitable`). A part of a document whose reading was refused is undetermined, `not_held`; so is a part of a
 *  bundle that is neither. It is given no caller and applies no sight, which `kernel/passages` did before it asked. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export const passageReader: (contents: Contents) => PassageReader = passageReaderImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered, and removes all that is held here of it, leaving a tombstone for each table: its pieces with
 *  their words, typings, attestations with what was compared, marks, and the record of its copies, whose files the
 *  consumer then removes. It is given to withholding's `registerDocumentForgetter`, where a refusal is thrown, so that
 *  nothing is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetContent: (
  contents: Contents,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<true, GroundIncomplete> = forgetContentImpl;
