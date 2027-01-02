// The contract of `slice/content`: the unit everything cites. A piece of content is a part of one captured document, up
// to the whole, named by an address computed from the capture, the part and how its text was made. It comes into being
// when somebody first marks, types or cites it, is never rewritten, and keeps resolving after the document is read
// again. Here a member finds the passages of a document, what each says and how far it can be trusted, types what a
// machine could not read, attests a text against the page, and asks whether it still stands in a newer copy. Here too
// are a member's firsthand observations, which are content they wrote.
//
// What was read of a document, page by page, is `intake/text`'s; its files as they came, and the safe view of them, are
// `intake/file-safety`'s; a redacted copy is a document of its own, which `intake/withholding` makes. What is made from
// a document and is no evidence, as a picture of a part, a translation, or the copy a published case carries, is
// `slice/renditions`'. Legs, narrowing and the notices to whoever cites a passage are the citing package's. It lives in
// the corpus.
//
// The same bytes may be held as several documents, one open and others limited to a member's projects, and an address
// names bytes, not a document. So a piece is one of one document, named by both (`PieceNamed`), and what is known of it
// in one (who made it, its attestations, whether it is stale) shows in no other.
//
// A document the call may not see answers exactly as one that is not held, in every item that takes a context, and is
// left out of every list and count. A document held out of use gives no text, whatever was read before. No answer names
// a question, a project, a finding or a run that cites a passage or had it made.

import type { DateTime, Jurisdiction } from "@civicsmith/found-civil-time";
import type { UnitKind } from "@civicsmith/found-formats";
import type {
  CanonicalExtent,
  CitedAs,
  ContentAddress,
  Extent,
  ExtentBounds,
  ExtentKind,
} from "@civicsmith/found-passages";
import type { Words } from "@civicsmith/found-query";
import type { CanonicalChain, Cap, CapLetter, ChainKind } from "@civicsmith/found-text-chain";
import type { Acquiring } from "@civicsmith/intake-acquisition";
import type {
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
import type { WithholdingActs } from "@civicsmith/intake-withholding";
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
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RefusedWhy,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { PassageReader, RemovedNote } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, BundleView, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark, FreeWords, WorkHold } from "@civicsmith/kernel-work";
import type { Bound } from "@civicsmith/slice-basis";
import type { TextOriginCheck } from "@civicsmith/substrate-policies";
import type { Connection, Ties } from "@civicsmith/substrate-ties";
import {
  attestText as attestTextImpl,
  CONTENT_PACKAGE as CONTENT_PACKAGEImpl,
  contentOfDocument as contentOfDocumentImpl,
  expungeObservation as expungeObservationImpl,
  markCitable as markCitableImpl,
  myObservations as myObservationsImpl,
  newerCopiesOf as newerCopiesOfImpl,
  openObservation as openObservationImpl,
  proposeCitable as proposeCitableImpl,
  readContent as readContentImpl,
  readObservation as readObservationImpl,
  recordObservation as recordObservationImpl,
  typePart as typePartImpl,
  typingsOf as typingsOfImpl,
  withdrawAttestation as withdrawAttestationImpl,
  withdrawObservation as withdrawObservationImpl,
} from "./src/declare.ts";
import {
  observationsChangedAfter as observationsChangedAfterImpl,
  observationsExpungedUnderHold as observationsExpungedUnderHoldImpl,
  registerObservationForgetter as registerObservationForgetterImpl,
} from "./src/expunging.ts";
import { forgetContent as forgetContentImpl } from "./src/forget.ts";
import { OBSERVATION_ID as OBSERVATION_IDImpl, OBSERVATION as OBSERVATIONImpl } from "./src/ids.ts";
import { staleAfter as staleAfterImpl } from "./src/listening.ts";
import { materialHeld as materialHeldImpl, placeInDocument as placeInDocumentImpl } from "./src/made-from.ts";
import { cite as citeImpl } from "./src/making.ts";
import {
  observationFile as observationFileImpl,
  observationsNamed as observationsNamedImpl,
  observationText as observationTextImpl,
} from "./src/observing.ts";
import {
  memberAccounts as memberAccountsImpl,
  passageReader as passageReaderImpl,
  placeBounds as placeBoundsImpl,
} from "./src/passages.ts";
import { portionEarns as portionEarnsImpl } from "./src/portion.ts";
import { CITABLE_FREE_WORDS as CITABLE_FREE_WORDSImpl } from "./src/proposed.ts";
import { CONTENT_READINGS as CONTENT_READINGSImpl, contentRebuild as contentRebuildImpl } from "./src/readings.ts";
import {
  contentNamed as contentNamedImpl,
  contentWhere as contentWhereImpl,
  earnedBy as earnedByImpl,
} from "./src/reads.ts";
import { registerRowPlaces as registerRowPlacesImpl } from "./src/registers.ts";
import { registerCited as registerCitedImpl, startContent as startContentImpl } from "./src/start.ts";
import { affectedBy as affectedByImpl, survivesIn as survivesInImpl } from "./src/surviving.ts";
import {
  AROUND_MAX as AROUND_MAXImpl,
  CONTENT_PAGE_MAX as CONTENT_PAGE_MAXImpl,
  KEPT_WORDS_MAX as KEPT_WORDS_MAXImpl,
  NEWER_COMPARED_MAX as NEWER_COMPARED_MAXImpl,
  OBSERVATION_MAX as OBSERVATION_MAXImpl,
  SIMILAR_AT as SIMILAR_ATImpl,
  TYPING_MAX as TYPING_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What content declares to the store and to ops: its name, the corpus, its tables, its id kind and its dependencies.
 *  Every row about a document names it, so a purge of the document takes them all, and nothing else removes a row but
 *  an expunging. Passages with the words kept of them, typings, attestations and observations are exported; every
 *  expunging of an observation is too, with its ground, whose act it was and whether a litigation hold covered it, for
 *  administrators only. Of a passage that the assistant marked and no member has used yet it is kept, and exported, which
 *  runs did and when, so that a copy tells of it to no more than the team did. No table says what cites a passage, or for
 *  what it was made. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
export const CONTENT_PACKAGE: PackageDeclaration<CorpusScope> = CONTENT_PACKAGEImpl;

/** What content's exported rows name, for whoever checks an export: nothing a check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTENT_READINGS: OwnerReadings = CONTENT_READINGSImpl;

/** Content's handle, given by the composition root to the packages that depend on it. */
export type Contents = Branded<object, "Contents">;

/** What content is given at startup: its store handle; the handles of the team's review of captures, of what is
 *  withheld and removed, of file safety, text, acquisition, provenance and ties; its holds on ops, on work, with no kind
 *  of request, and on the record, bound with `OBSERVATION`; the readers of the contribute capability, of a member's place in a project, of active
 *  members and of a project's owners; the team's jurisdiction, in whose zone a member's dates are read; whether an
 *  active profile lists a kind of lawful demand; the packages that keep the ids of observations and must forget one
 *  that is expunged (`registerObservationForgetter`), none where that is left out; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContentStart = {
  readonly store: PackageStore;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly acquiring: Acquiring;
  readonly provenance: Provenance;
  readonly ops: PackageOps;
  readonly work: WorkHold;
  readonly record: RecordHold;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly owners: ProjectReader;
  readonly ties: Ties;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKnown: (kind: string) => boolean;
  readonly forgetters?: readonly PackageName[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries the code it gave
 *  (`packageCode`), apart from this one. */
export type RegistrationRefused = "registration_refused";

/** Takes what content is given; gives `intake/text` its reading listener (`registerReadingListener`), so that in the
 *  transaction that changes a document's reading, or clears its text, every piece whose text rested on the earlier
 *  chain is marked stale; gives `intake/withholding` `forgetContent` (`registerDocumentForgetter`); registers with the
 *  record who may open an observation to the team; provides every op below; and returns the handle, or refuses. Called
 *  once by the composition root, at startup, which then gives `passageReader` to `kernel/passages` and `memberAccounts`
 *  to `substrate/policies`, and fills the slots below. This package is among those that must forget a document
 *  (`WithholdingStart.forgetters`). It has no consumer: nothing here waits to be done.
 *
 *  It goes by the chains told (`ReadingChanged`), never by which reading it is, since one reading is told of again as
 *  more of its pages land. The pages told spare no piece: every address is of the document's whole chain. A new reading
 *  marks a piece stale, and the attestations of its text with it, only where its own chain is another now, so a reading
 *  that gave the same chain marks none, and one that gave none, having failed, marks none either. Where a text is
 *  cleared, or the words of a picture, every piece that rested on them is marked then. Stale is never undone. Where a
 *  document comes back to a chain it had before, once cleared too, its pieces of that chain are again those of its
 *  current reading (`current`), though they stay marked stale. A typing, an image cited as itself and an observation
 *  rest on no reading and are never stale. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export const startContent: (
  start: ContentStart,
) => Outcome<
  Contents,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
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
 *  feeds again past the last position they gave. No table of it is made from others. */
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
 *  is part of every address; while it is read again the reading held answers, and once its
 *  text was cleared nothing is until it is read anew. A source cited and never captured has no
 *  bytes, and content belongs to a capture. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:x25aa5 — Every piece of content belongs to exactly one capture
export type NotCitableNow = DocumentNotInUse | ReadingUnderWay | NothingCaptured | TextWaiting;

/** A piece as it is asked for: the document or observation it is in, and its address. A reference to a piece keeps
 *  both, since the same bytes held as two documents give one address in each. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
 *  reader reads one: whether it is one, from the commit that files it as one, as `RegisterFiles` of `intake/text` has
 *  it; how many rows and columns it has, the headings' row counted, `null` until that is known, and nothing of it is
 *  cited before; the cells of a stretch of rows, counted from 1 with the headings, from the first asked on, at least
 *  one, fewer than asked meaning only that the rest is to be asked for; and the limit on the use of what stands in a
 *  document, `null` for none, for a kept file and for a document rows were taken from. */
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
 *  of cells there. Its text is the source's own bytes, so its chain is that of a delimited file and no machine's
 *  reading lowers it. Until this is filled no document is known for one, and no limit on a use is told. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export const registerRowPlaces: (contents: Contents, places: RowPlaces) => Outcome<true, RowPlacesRegistered> =
  registerRowPlacesImpl;

// ---- a piece of content ----

// What a piece goes through, and one test walks it. No row of a piece is ever changed: that it is stale, and that its
// document or observation is out of use, withdrawn or gone, stands beside it; and whether it is of the current reading
// (`current`), and what it may claim, is worked out at each asking.
//
//   held              what happens                                    then held
//   nothing           its place is searched for, or looked at         nothing
//   nothing           it is marked, typed or cited                    current, with its words as they are now
//   any               the same place is marked or cited again, and    the same piece, as it was
//                       its document's chain is the piece's
//   current           its document is read to another chain           stale, and every attestation of its text with it
//   current           its text is cleared, or a picture's words are   the same
//   stale             its document comes back to the piece's chain    stale, and current; a stale attestation stays so
//   stale, current    another chain again, or its text is cleared     stale, and told again (`staleAfter`)
//   any               a reading gives the same chain, or is refused   as it was
//   any               an attestation of it is made or withdrawn       as it was; what it may claim is another at once
//   any               its document goes out of use, or comes back     as it was, its words withheld meanwhile
//   any               its observation is withdrawn                    as it was, earning nothing, and never cited anew
//   any               its document or observation is expunged         nothing, but that something was removed
//
// A typing, an image cited as itself, the rows of a register's kept file and a member's own account rest on no reading,
// and none makes them stale.

/** Who first had a piece made: a member or the assistant, whether by marking the place or by citing it, which are not
 *  told apart; or this program, which makes the whole of an observation and nothing else. Nothing more is told of it
 *  anywhere but in an export, of a proposal still (`CONTENT_PACKAGE`): not the member's name, not when, not for what, nor
 *  that a citation needed it. */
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
 *  that all of it shows; whether more stands at its place than was read, or may (`readInPart`): of a piece whose
 *  words the current reading gives, as it is now, of any other as it was when the piece was made, though what was
 *  missing was read since; whether its words are of more than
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
 *  `pictureOf` of `slice/renditions`; its document holds no text there, all that stands there having been read; nobody
 *  read what stands there, or it was not legible, so that nothing says whether it holds any; or its words were longer
 *  than are kept, and the reading that gave them has since been replaced. `held` is also said of words that are held
 *  back from the call alone, which `membersOnly` of `ContentWords` tells apart. */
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
 *  since one answer holds `KEPT_WORDS_MAX` characters and a longer piece is read on with `intake/text`'s
 *  `readText`. `digest` is of all the piece's words, whether or not all are given here; it is what an attestation
 *  names, and it stays where the words were not kept. `membersOnly` says that the document is in use and its words are
 *  there, but some lie in a text kept inside the team, whose words go to no caller but a member, signed in or away
 *  (`keptFrom` of `intake/text`): a member who opens the piece reads them. It is said too where that can't be told, since
 *  an earlier reading of a document with such a text gave the words. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type ContentWords =
  | {
      readonly words: string;
      readonly stretches: readonly WordStretch[];
      readonly digest: Sha256Hex;
      readonly whole: boolean;
    }
  | { readonly words: null; readonly why: "not_kept"; readonly digest: Sha256Hex }
  | { readonly words: null; readonly why: Exclude<WordsAbsent, "not_kept">; readonly membersOnly?: true };

/** Takes a piece and answers it: what it is, what it says, the attestations that bear on it, and the releases of its
 *  file's holds, which whoever shows its words shows beside them. It is asked when a member opens a citation. It does
 *  not say what cites it, or whether anything does. Admitted to a member's session and to the assistant, which is given
 *  30,000 characters of the words at most, and none of a text kept inside the team (`ContentWords`). */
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
 *  document's order and then by address. Every piece that a member marked, cited or attested is listed, and every one of
 *  before it was kept which runs proposed one: that a passage was marked is part of the shared record, and in whose work
 *  is told to nobody. One that runs of the assistant alone marked or cited is a proposal still, listed where the call may
 *  be told that one of them made it (`proposalsTold` of `kernel/work`), and is else left out as if it weren't there, a
 *  position at it refused; whoever has its address reads it all the same. The order says nothing of when. Admitted to a
 *  member's session and to the assistant. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const contentOfDocument: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  ContentPage<ContentShown>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = contentOfDocumentImpl;

// ---- marking a passage ----

/** The words given as the passage's own are not there, letter for letter but for its spacing; or not in the piece made
 *  of that place before, which keeps the words it was made with though the place reads otherwise now. Where the place,
 *  or that piece, was read only in part the refusal tells so as a fact (`reason`, `read_in_part`), since they may stand
 *  in what was not read. */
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
 *  assistant's for good, whoever cites it later, and is a proposal: nothing rests on it until a member's leg cites it,
 *  and until a member marks, cites or attests its place, it is listed and found as `contentOfDocument` says. A member who marks
 *  the same place unaware of it is given that piece, labeled so.
 *  A place in a text kept inside the team, or whose words are of a wider place that is, is refused as `not_a_session`,
 *  since whether some words stand there would tell what does: a member marks it. Admitted to the assistant alone. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:0hxwea — The machine may mark a passage as citable, an assistant on its own
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeCitable: Op<
  { readonly document: string; readonly place: JsonValue; readonly quote: string | null },
  ContentShown,
  ArgumentsMalformed | DocumentUnknown | NotCitableNow | PlaceRefused | QuoteAbsent | QuoteMissing | NotASession,
  "propose"
> = proposeCitableImpl;

/** Where the free words of a passage proposed stand, for the composition root to give with the op: nowhere, since its
 *  words are held to the document's. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export const CITABLE_FREE_WORDS: FreeWords = CITABLE_FREE_WORDSImpl;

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
 *  their words; whether it is stale, the text it was of having been read otherwise, or cleared, since, which is never
 *  undone; when and why its author withdrew it, `null` while they have not; and whether it covers the piece it is
 *  answered with. Only one that is neither stale nor withdrawn, and whose place covers the whole of the piece, raises
 *  what a leg may claim. */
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

/** There is no text to attest: an image cited as itself, a place with no text or whose text nobody read, or a member's
 *  own account. */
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
 *  text it covers every piece of the same reading that lies within the place, the pieces of a page being that as long
 *  as the page has the words it had, and no typing; of a typing it covers that typing alone. It raises what a leg may
 *  claim to B and no further, changes no text and no cap, and approves nothing. Where its words are of more than its
 *  place (`wordsWider`) it speaks for the words that stand in the place alone, and raises no piece outside it; and
 *  where the place was read only in part, for the words given and never that they are all. Admitted to a session of a
 *  member who holds contribute, at the reasoned rung, what they compared being the reason; a machine never attests. */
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
 *  nothing from then on; what rested on it reads lower at once. The reason can't be cut later, so one that begins with
 *  a web address is refused (`words_malformed`). Admitted to a member's session, at the reasoned rung. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const withdrawAttestation: Op<
  { readonly attestation: string; readonly reason: string },
  AttestationShown,
  ArgumentsMalformed | NotASession | AttestationUnknown | AttestationWithdrawn | WordsMalformed,
  "authored"
> = withdrawAttestationImpl;

// ---- whether a passage survives into another reading or a newer copy ----

/** Why it cannot be told whether a passage stands in another document or reading. Of the document: the place lies
 *  outside it, and its words were not looked for elsewhere, since its text is not whole (`outside_there`). Of the
 *  record: it is held out of use; nobody has read it, as a picture whose words no engine read, or it is still being
 *  read; its reading was refused whole; it was all read, and holds no text to look in; it was read only in part, and
 *  the words are not in that part; the passage has no words to compare, being cited as itself or its place holding none
 *  that was read, or they were not kept; or it is a member's typing, whose words another reading may miss by its own
 *  errors; or its words are of more than its place (`ContentShown.wordsWider`) and do not all stand there, so that what
 *  differs may be no part of it. */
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
 *  sign that the words do. Only what was read is
 *  compared: of what a place shows besides (`readInPart`) no grade says anything. These letters grade a likeness and no
 *  evidence. */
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

// What an observation goes through. Its words never change, and there is no way back from any of these.
//
//   held              what happens                                    then held
//   nothing           its author records it                           standing, seen by the team or kept to a project
//   kept              it is opened (`openObservation`)                seen by the team, standing or withdrawn as it was
//   standing          its author withdraws it                         withdrawn: read as before, marked; earns nothing
//   any               its author leaves the team                      as it was: nobody can withdraw it, and an owner
//                                                                       of its project may open it
//   any               it is expunged                                  nothing, but that it was removed, by whom, why;
//                                                                       whoever keeps its id is told in that commit

/** The id kind of an observation: prefix `OBS`, opaque and with no slug, since one may be kept to a project. */
// canon:dcw5xt — An id carries no count and is never issued again
export const OBSERVATION_ID: IdKind<"OBS"> = OBSERVATION_IDImpl;

/** An observation's id. */
export type ObservationId = Id<"OBS">;

/** An observation as the record holds it: a bundle of the corpus, limited to its project where it has one. Its one
 *  state is `recorded`: that its author took it back is kept beside it, since what is cited is never retired. Its
 *  document states who wrote it in `produced_by`, as every bundle's does. Its words are a file of their own, inline,
 *  that opens with its id and when it was observed, a blank line, and names nobody: that file is its capture, its
 *  digest what a citation and a published case name, and two members' accounts in the same words are two. A paragraph
 *  of an account is what stands between blank lines, counted in its words from zero. Being no captured file, it waits
 *  for no scan. */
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

/** The project is not one the caller has joined: one that does not exist and one they may not see answer alike. */
export type ProjectNotJoined = "project_not_joined";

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

/** Takes the handle, the call's context and an observation, and returns the text of the file its account is kept in, as
 *  it is held: the observation's id, the date it states and its words. Its digest is `capture` of `ObservationShown`. Or
 *  it refuses as `readObservation` does. It is for the package that carries an observation out in a case, so that a
 *  stranger can hold the file to its fingerprint. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export const observationFile: (
  contents: Contents,
  ctx: CallContext,
  observation: Id<string>,
) => Outcome<string, ObservationUnknown> = observationFileImpl;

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
 *  alone may; once they have left the team, an owner of the project. The reason can't be cut later, so one that begins
 *  with a web address is refused (`words_malformed`). Admitted to a member's session, at the reasoned rung. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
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
 *  that was wrong is told again in a new one. The reason can't be cut later, so one that begins with a web address is
 *  refused (`words_malformed`). Admitted to a member's session, at the reasoned rung. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:tnxf4b — The removal of cited material is never silent
// canon:aef3q8 — What sets off a cascade
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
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
 *  What cites it is flagged first, as a gated deletion flags it. The packages that `ContentStart.forgetters` names
 *  forget it in the same transaction, and a throw by any undoes it whole; the others are told by
 *  `observationsChangedAfter`. The reason is kept for good, so it never holds what was removed, nor begins with a web
 *  address (`words_malformed`); past published editions stay. The litigation hold is asked as for a document
 *  (`intake/withholding`'s `expungeDocument`): under one, or where it cannot be asked, the confidential ground is
 *  refused and the other three proceed, recording it. Admitted to a session of a member who holds contribute and may
 *  see the observation, its author or not. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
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

/** What a package does of an observation that is expunged: it removes all that it keeps of it, by its id. It is given
 *  the open transaction, which it joins, the observation, the ground, the member and what the litigation hold's check
 *  answered; it awaits nothing, and a throw undoes the expunging whole. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type ObservationForgetter = (
  tx: Transaction,
  observation: ObservationId,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => void;
/** The package registered one already. */
export type ObservationForgetterRegistered = "observation_forgetter_registered";
/** The package is not one of `ContentStart.forgetters`. */
export type ObservationForgetterUnexpected = "observation_forgetter_unexpected";
/** Takes the handle, the name of a package of the corpus that keeps the ids of observations, and what it does as one is
 *  expunged, and registers it; there is one for each package. While any that `ContentStart.forgetters` names has
 *  registered none, no observation is expunged: the act throws. A package of another scope cannot join the transaction,
 *  and reads `observationsChangedAfter`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerObservationForgetter: (
  contents: Contents,
  owner: PackageName,
  forget: ObservationForgetter,
) => Outcome<true, ObservationForgetterRegistered | ObservationForgetterUnexpected> = registerObservationForgetterImpl;

/** A position in the feed of observations withdrawn and expunged. Positions only increase, and follow the clock, so
 *  that none tells how many there were, and a team's copy put back goes on past every one read before. */
// canon:m3nb22 — A count is a disclosure
export type ObservationPosition = Branded<number, "ObservationPosition">;
/** That an observation was withdrawn, or expunged, and then on what ground and by whom; and when. */
export type ObservationChanged = {
  readonly position: ObservationPosition;
  readonly observation: ObservationId;
  readonly at: Instant;
} & ({ readonly did: "withdrawn" } | { readonly did: "expunged"; readonly ground: ExpungeGround; readonly by: Actor });
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns in order the observations
 *  withdrawn and expunged since, with the position to read on from. It is for the packages whose own rows rest on a
 *  piece and live in another scope than this one. A piece of a document stops being held only with its document, which
 *  `intake/capture` and `intake/withholding` tell of; that its text was read otherwise, `staleAfter` tells; and that a
 *  piece was made is told nowhere, since nothing rests on one that nobody cites. Internal: it applies no sight. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export const observationsChangedAfter: (
  contents: Contents,
  after: ObservationPosition | null,
  limit: number,
) => { readonly changes: readonly ObservationChanged[]; readonly next: ObservationPosition | null } =
  observationsChangedAfterImpl;

/** Takes the handle, and returns the check `substrate/policies` is given (`registerTextOriginCheck`, `member_account`):
 *  it answers `member_account` for an observation, and for a document whose every receipt states it as a member's notes
 *  of an event (`witness_account`); and `null` for any other, or one the call may not see. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
export const memberAccounts: (contents: Contents) => TextOriginCheck = memberAccountsImpl;

// ---- for the packages that cite ----

/** A piece as the packages that cite it are given it: its address, what holds it and that one's capture; its place; the
 *  chain's canonical form, `null` where none applies or is held; its words as kept, with which of them are the
 *  envelope's, `null` with why where there are none; whether more stands at its place than was read, or may, and
 *  whether those are of more than its place, as `ContentShown` has both; whether it is stale, and whether it is the
 *  current reading's all the same (`ContentShown`); since when it rests on an earlier reading, `null` where it does
 *  not; whether it is of an observation its author withdrew; and the limit on the use of what stands in its document,
 *  as `ContentShown` has it. With these anyone can make the address again. */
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
  readonly earlierSince: Instant | null;
  readonly withdrawn: boolean;
  readonly unchecked: BoundUntold | null;
  readonly useLimit: UseLimit | null;
};

/** The observation was withdrawn by its author, and nothing cites it anew. */
export type ObservationWithdrawn = "observation_withdrawn";

/** Takes the handle, the call's context, a document or an observation, and a place in it (`null` for the whole), and
 *  returns the piece there under the document's current reading, made if it was not; or refuses. A piece it makes is
 *  marked as made by the call's own, a member or the assistant, just as `markCitable` and `proposeCitable` mark theirs,
 *  so that nothing says that a citation needed it, and one the assistant has made so is proposed as those are; in any other
 *  call it only finds one, and to need one made there is a
 *  defect and throws. It waits for nothing but the cells of a register's kept file (`RowPlaces`). It is asked first,
 *  and the reference, by document and address, is written after, in whatever scope that lives: asked again it gives the
 *  same address, and a piece nothing came to cite is counted nowhere. */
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
 *  the document as a whole.
 *
 *  `removed`, in each: at either end, the mention that a member chose went with a passage removed from a letter since, or
 *  with its document, so that this is said by the machine's: which, and the day (`EndMentions` of `substrate/ties`). It is this call's
 *  alone, and empty where nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
export type PortionEarns = { readonly removed: readonly RemovedNote[] } & (
  | {
      readonly state: "within";
      readonly mention: "chosen" | "machine";
      readonly place: AsData<Extent>;
      readonly grade: Connection["grade"];
    }
  | { readonly state: "outside"; readonly mention: "chosen" | "only" }
  | { readonly state: "undetermined"; readonly why: "mention_unplaced" | "several_mentions" }
);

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
 *  since, by a new reading or a text cleared, in order, with the position to read on from; one the document came back
 *  to is there again when its reading is replaced again. It is for the packages that cite, in their own scopes, to tell
 *  whoever holds the reference; `survivesIn` with the piece's own document says what became of its words. No piece is
 *  moved. Internal: it applies no sight. */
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
 *  cap; how its place was read, `mixed` where parts of it differ; whether a leg cites it; one document; and words,
 *  which are matched (`found/query`'s `wordsMatch`) against what a member typed of a part and against nothing else,
 *  since every other word of a document is in the text index. A typing whose document is out of use, or whose words are
 *  kept from the call (`membersOnly` of `ContentWords`), matches no words.
 *  Of the cap, `is` finds one that is that letter, or is undetermined, or does not apply; `below` finds only caps that
 *  are a letter weaker than the one given, never an undetermined one, which is asked for by its own name. */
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
 *  every stale piece, every region read below a cap; but one that runs alone proposed only as `contentOfDocument` lists
 *  it, a position at it refused alike. It makes nothing. It is for `slice/find`; what a document's text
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
 *  marked as a machine's where the assistant drafted them. It has no title, no fields and no state that awaits a
 *  review, and concerns nobody by id. Who said what it relays, how its author knows it and that its author took it back
 *  are not in it: `readObservation` tells them. Whoever may see the observation may see all of it. */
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

// ---- for what is made from a document ----

/** Takes the handle, the call's context, a document and a place in it as it was given from outside, and returns the
 *  document's capture and that place, with the form a person reads, which is written here; or why it is no place there.
 *  It judges as `typePart` does, by what the current reading says of the document, and where nothing was read by the
 *  place's own form alone. It applies the call's sight, refuses a document out of use, reads no text and makes no
 *  piece. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const placeInDocument: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue,
) => Outcome<
  { readonly capture: Sha256Hex; readonly place: Extent },
  DocumentUnknown | DocumentNotInUse | NothingCaptured | PlaceMalformed | PlaceOutside,
  PlaceFinding
> = placeInDocumentImpl;

/** Takes the handle, a document and a place in it, and returns whether the place lies in it as it is read now, the names
 *  in the place among that, as `passageReader` judges it; or `null` where nothing can be said: it is no document that is
 *  held, was never captured or is not read yet, or is an observation withdrawn. Internal: it applies no sight, and who
 *  asks has seen that the call may see the document. It reads no text and makes no piece, and a document out of use is
 *  judged as any other. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export const placeBounds: (contents: Contents, document: Id<string>, extent: Extent) => ExtentBounds | null =
  placeBoundsImpl;

/** What is known, whoever asks, of what a case would carry: that it is a register's kept file, or any other document,
 *  with the limit on the use of what stands in it, `null` for none; or that it is an observation. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type MaterialHeld =
  { readonly is: "register_file" | "document"; readonly useLimit: UseLimit | null } | { readonly is: "observation" };
/** Takes the handle and the id of a document or an observation, and returns that; `null` for an observation that is not
 *  held, as one expunged is not. One withdrawn is held. Whether a document is held or in use it does not say, nor
 *  anything of a register until `registerRowPlaces` was called. Internal: it applies no sight, and whoever answers a
 *  member by it has seen first that the call may see the thing. */
export const materialHeld: (contents: Contents, material: Id<string>) => MaterialHeld | null = materialHeldImpl;

// ---- for the kernel, and for removal ----

/** Takes the handle, and returns the reader `kernel/passages` asks whether a passage lies within a document
 *  (`registerPassageReader`): the one check that an extent resolves. A captured document is judged by the facts its
 *  reading gave (`citedFacts`), and an observation by its own words; a part's element or an item's
 *  name that the reading doesn't have is outside (`nameOutside`). The whole of anything held is within it. Of a
 *  document whose first reading has not ended, or whose text was cleared since, nothing is citable yet, and of an
 *  observation withdrawn, nothing is citable (`NotCitable`). A part of a document whose reading was refused is
 *  undetermined, `not_held`; so is a part of a bundle that is neither. It is given no caller and applies no sight,
 *  which `kernel/passages` did before it asked. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export const passageReader: (contents: Contents) => PassageReader = passageReaderImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered, and removes all that is held here of it, leaving a
 *  tombstone for each table: its pieces with their words, its typings, and its attestations with what was compared. It
 *  is given to `registerDocumentForgetter` of `intake/withholding`, where a refusal is thrown, so that nothing is
 *  removed. */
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
