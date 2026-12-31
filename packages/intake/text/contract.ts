// The contract of `intake/text`: what was read of a document, as it is kept. Its readings, current and past; its units,
// pages, lines and pictures; what was not read, and why; what stands beside the text; the passages others cite; and the
// slots of what follows a reading, the text index among them. It reads no file, asks no worker and does nothing by
// itself: `intake/acquisition` reads, and lands what it read here by a hold that no other package has (`TextLanding`).
// What a text means is `intake/interpretation`'s. It lives in the corpus.
//
// What text is missing, of a document or at a place in it, is judged here alone, from what the landing said of each page,
// part and picture: `unreadOf` lists it, `TextComplete` sums it up, `PassageText.read` says it of one place, and whoever
// needs to know asks one of the three.
//
// Everything is kept for a document, never for bytes alone: two documents of the same bytes are read apart, and no
// answer about the one tells that the other is held. A document the call may not see answers exactly as one that is not
// held, in every item that takes a context, and is left out of every list and count. A document held out of use gives
// no text and nothing drawn from it, whatever was read before: every item not marked internal asks `intake/file-safety`
// anew at each call. That package alone says whether stored bytes are those captured. What was read of a file before its
// bytes were last found to be those again (`soundSince`) came from nobody knows which bytes: no item here gives it,
// internal ones included, and the document answers as one of which nothing is read, whether or not the landing has
// cleared it yet.
//
// A call made for a member who is away reads here as that member would, and keeps nothing: no act of a member stands
// here, and what is kept is landed by `intake/acquisition` in the scheduler's own calls.

import type {
  DeclaredAgrees,
  DetectedBy,
  Dialect,
  DocumentProperties,
  DocumentTotals,
  FormatKey,
  ListNumber,
  TextEncodingRead,
  UnitKind,
  Unread,
  UnreadFormat,
} from "@civicsmith/found-formats";
import type { DocumentFacts, Extent, ExtentBounds, ExtentUnreadable } from "@civicsmith/found-passages";
import type {
  Completeness,
  Counters,
  FinishedReading,
  HeldReading,
  OcrLine,
  PageProducer,
  PageRecord,
  PageUnread,
  PictureRead,
  ProvenanceCompared,
  ReadingPiece,
  StatedWhy,
  Tier,
} from "@civicsmith/found-reading";
import type { ClassifyWhy, Confidence, ProfileRecord, Signal, Watching } from "@civicsmith/found-recognisers";
import type { Cap, Chain, Step } from "@civicsmith/found-text-chain";
import type {
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  NothingCaptured,
  PositionMalformed,
} from "@civicsmith/intake-capture";
import type { AsData, FileSafety, HoldRelease } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { CaptureSubject, SubjectAsked } from "@civicsmith/slice-looks";
import type { TextReader } from "@civicsmith/substrate-ties";
import { keptFrom as keptFromImpl } from "./src/asking.ts";
import { besideOf as besideOfImpl } from "./src/beside.ts";
import { citedFacts as citedFactsImpl } from "./src/cited.ts";
import * as clear from "./src/clearing.ts";
import {
  ACQUISITION_PAGE_MAX as ACQUISITION_PAGE_MAXImpl,
  ASSISTANT_READS as ASSISTANT_READSImpl,
  besideText as besideTextImpl,
  linesOf as linesOfImpl,
  pagesOf as pagesOfImpl,
  picturesOf as picturesOfImpl,
  pictureTriesOf as pictureTriesOfImpl,
  readingsOf as readingsOfImpl,
  readText as readTextImpl,
  TEXT_PACKAGE as TEXT_PACKAGEImpl,
  unreadOf as unreadOfImpl,
} from "./src/declare.ts";
import * as end from "./src/ending.ts";
import * as follow from "./src/follows.ts";
import * as land from "./src/landing.ts";
import { tiesKept as tiesKeptImpl } from "./src/line.ts";
import * as passage from "./src/passages.ts";
import * as picture from "./src/pictures.ts";
import * as reads from "./src/reading.ts";
import { TEXT_READINGS as TEXT_READINGSImpl, textRebuild as textRebuildImpl } from "./src/readings.ts";
import { textsHeld as textsHeldImpl } from "./src/stands.ts";
import * as start from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, no id kind, and its
 *  dependencies. Every row names its document, so a purge of the document takes them all. The reading held, the
 *  accounts of those past and what stands beside the text are exported, in either kind of a team's copy; what has
 *  landed of a first reading that has not ended, or waits beside the one held, never is. No table here says who a
 *  source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = TEXT_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: that they name nothing a check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const TEXT_READINGS: OwnerReadings = TEXT_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read documents' text or follow it. */
export type TextKeeping = Branded<object, "TextKeeping">;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back, first of
 *  the three (`interpretationRebuild` of `intake/interpretation`, `acquisitionRebuild` of `intake/acquisition`): a
 *  document whose first reading had not ended has nothing read; and pages that were being read again stand as they had
 *  come, under a landing that is still open and that `acquisitionRebuild` ends. The text index makes itself again from
 *  `unitsHeld`. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const textRebuild: (text: TextKeeping) => OwnerRebuild = textRebuildImpl;

/** What this package is given at startup: its store handle; the handles of capture, of what is withheld and of file
 *  safety; whether the team's copy has an OCR worker, by which a picture can be asked for or not; its holds on ops and
 *  the record; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type TextStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly ocr: boolean;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; gives `intake/withholding` `forgetText`, for what it must forget of a document
 *  that is removed; provides every op below; and returns the handle, with the hold by which a reading is landed, or
 *  refuses. Called once by the composition root, at startup, before `startInterpretation` of `intake/interpretation`.
 *  It registers no consumer and no item. */
export const startText: (
  start: TextStart,
) => Outcome<
  { readonly text: TextKeeping; readonly landing: TextLanding },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = start.startText;

/** How a document's text stands, as the look at it says: text over the whole, over part, or a document that holds no
 *  text, as `TextComplete` says of one read to its end; or no text possible. */
// canon:arfq6z — What each level's looks record
export type TextLookStands = "whole" | "part" | "holds_no_text" | "no_text_possible";

/** The code of the bound that stopped a look short: the document is over its kind's limit; a step was tried as often as
 *  `STEP_TRIES` of `intake/acquisition`, or was cut off and may not be tried again (`transcribePages` of
 *  `intake/acquisition`); or the kind's reader was given only so much of the text. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TextLookBound = "document_over_limit" | "step_tries" | "text_given_in_part";

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const ACQUISITION_PAGE_MAX: 200 = ACQUISITION_PAGE_MAXImpl;

/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows; `documentsNaming` of `intake/interpretation` alone may give one after which nothing does.
 *  It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type AcquisitionPage<T> = { readonly items: readonly T[]; readonly next: string | null };

// ---- where a document's text stands ----

/** How much of a document read to its end was read, judged from what `unreadOf` lists and from nothing else. `whole`:
 *  all its text, nothing being listed that says text may be missing (`textLost`). `partial`: pages or parts were
 *  skipped, are owed or were lost; a page was read only in part, too little of it legible or some of its characters not
 *  decoded; or it shows a picture whose words were not read, one beside a page's own text included. `none`: no text is
 *  missing and it holds none. The words are those of `found/reading`'s `Completeness`, whose `stated` is a state of its
 *  own (`refused` of `TextHeld`). */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextComplete = Exclude<Completeness, "stated">;

/** Who asked for a reading, when, and the reason they gave, which whoever sees the document may read. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type ReadingAsked = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A reading's id, opaque. A reading of some pages made again is another reading. */
export type ReadingId = Branded<string, "ReadingId">;

/** What the record believes a document is, on each axis, each judgment with its recognizer, version, confidence and
 *  signals: a dated opinion, never authoritative over the bytes. `stack`: how a web page was built, `null` for what
 *  is no page. `format`: what the bytes are, how that was told and whether the declared type agrees, `unread` naming
 *  a type with no reader; all `null` where what they are could not be told. `kind`: what kind of document it is, the others it also is, how it is watched for change,
 *  and why where nothing recognized it, or no text could be judged. */
// canon:hgs6js — Profile
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:1tgwkr — Derived values about a capture are dated opinions, never authoritative over the bytes
// canon:mt8rc1 — A classification is reversible: a judgment with a basis and a date, never a deletion
// canon:td0kr4 — Uncertainty is carried, not resolved
// canon:drc8qt — A document may be more than one kind at once, and a reader must be able to say so
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:cjsybp — The contracts are substance, membership and unmonitorable
export type DocumentProfile = {
  readonly at: Instant;
  readonly stack: AsData<ProfileRecord> | null;
  readonly format: {
    readonly format: FormatKey | null;
    readonly unread: UnreadFormat | null;
    readonly variant: string | null;
    readonly by: DetectedBy | null;
    readonly declared: DeclaredAgrees | null;
  };
  readonly kind: {
    readonly type: string | null;
    readonly version: number | string | null;
    readonly confidence: Confidence;
    readonly signals: readonly AsData<Signal>[];
    readonly also: readonly string[];
    readonly watching: Watching;
    readonly why: ClassifyWhy | "no_text" | "text_undetermined" | null;
  };
};

/** A chain's steps as an op answers them: each with the fields it states and, where it covers some pages, which. */
// canon:e9kdw0 — A chain, never a token
export type ChainShown = readonly (AsData<Omit<Step, "extent">> & { readonly extent?: JsonValue })[];

/** Why a document has no chain: its reading was refused, so how its text was made was never recorded; it was read and
 *  holds no text; or no text of it was read and some may be missing, as of a scan that no engine read. */
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:33jd38 — A document that never reached a text surface carries no chain
export type NoChain = "never_read" | "no_text" | "not_transcribed";

/** A document's reading as a whole: its id; when it ended, or, while it still lands, when its last batch did, and by
 *  which build of this program; what the document is; its title and pages where it has them; its chain, or why there is
 *  none; the cap the chain computes, `null` where the question does not apply; the highest tier that gave text, a floor
 *  that says nothing of any one page; whether a machine read or rewrote any of it, so that it is never shown as the
 *  publisher's; the counts of units given, skipped, owed and lost, and its words; `skipped` counts what the ladder was
 *  told was not read, text or not, so it may be above none where the text is `whole`: how whole it is, `TextComplete`
 *  alone says, and never these; how its text was decoded, with the parts whose own bytes say another encoding, and, for
 *  a delimited file, split; how it compares with the reading before it, `null` for a first and until it has ended; and
 *  who asked for it, when and why, `null` for one the system made. A reading of some pages in place is told so from its
 *  first words on, over the document as it then stands. Its chain, cap and tier are those of the document's own text:
 *  what was read of a picture beside that text has a chain of its own (`PictureShown`), and `machineRead` counts it, and what a copy
 *  without a passage says that a machine read (`MACHINE_BEGINS` of `intake/withholding`). */
// canon:wwq7da — Reading
// canon:h12s7h — The cap is computed; a caller never declares it
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export type ReadingHeld = {
  readonly reading: ReadingId;
  readonly at: Instant;
  readonly build: string | null;
  readonly profile: DocumentProfile;
  readonly title: string | null;
  readonly pages: number | null;
  readonly chain: ChainShown | null;
  readonly noChain: NoChain | null;
  readonly cap: AsData<Cap> | null;
  readonly tier: Tier | null;
  readonly machineRead: boolean;
  readonly counts: AsData<Counters>;
  readonly words: { readonly read: number; readonly total: number | null };
  readonly encoding: AsData<TextEncodingRead> | null;
  readonly dialect: AsData<Dialect> | null;
  readonly totals: Pick<DocumentTotals, "paragraphs" | "rows" | "setAside"> | null;
  readonly compared: AsData<ProvenanceCompared> | null;
  readonly asked: ReadingAsked | null;
};

/** What is held of a document's text. `landing`: its first reading is coming in, and what has landed is given. `read`:
 *  one was read to its end, or as far as it ever came, and is held, whether or not it is being read again. `refused`:
 *  its reading was refused whole, `why` says why, and `reading` says what its bytes were told to be. `complete` is
 *  `null` but for `read`; and of one `partial` alone the three that follow may be `true`, judged from what `unreadOf`
 *  lists: pictures nobody read are among what is missing; they are all of it; some of it is over a limit of its
 *  reader's. A picture here is one beside text that was read, or one that such a page may show and nobody could tell
 *  (`picturesUndetermined`); a page with no text read of it is a page and never a picture. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type TextHeld = {
  readonly stands: "landing" | "read" | "refused";
  readonly complete: TextComplete | null;
  readonly picturesUnread: boolean;
  readonly onlyPictures: boolean;
  readonly overLimit: boolean;
  readonly why: AsData<StatedWhy> | null;
  readonly reading: ReadingHeld;
};
/** Why nothing is held of a document's text: it is out of use; nothing of it is read; its rows are held as a public
 *  register's (`registerRegisterFiles`); or it is a source cited and not captured. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextUntold = "held" | "waiting" | "register_rows" | "no_capture";

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents, and returns what is held of each
 *  one's text, or why nothing is, in the order asked, or `null` for one the call may not see or that is not held; more
 *  than that is a defect and throws. It answers the scheduler's own call as it does a member's. What a document waits
 *  for is `intake/acquisition`'s to say (`textStatesOf`). */
export const textsHeld: (
  text: TextKeeping,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (TextHeld | TextUntold | null)[] = textsHeldImpl;

// ---- what was not read ----

/** Why something of a document that was read is not in its text, or is there in part: a page, with the ladder's code,
 *  its worker's own code for a refusal, and whether a later reading may read it (`owed`): a page that the file's
 *  storage did not give is owed (`file-unavailable`), as is one that the PDF worker was needed for and failed on
 *  (`pdf-worker-failed`), what text it has standing meanwhile; and so is one of whose words only some have landed
 *  (`reader-ended`, with no code of a refusal), also while the reading goes on, to the OCR worker or a model where
 *  either read it, and to a reading of the whole document where it is the file's own text; a page read in part, with
 *  how many of its pictures stand unread, whether its pictures could not be listed, so that nobody can tell whether it
 *  shows one (`picturesUndetermined`), and whether under four-fifths of its words, or of a picture's, were legible or
 *  some characters could not be decoded; a part, by its reader's code, a picture in a document without pages among them, whose place reads
 *  `picture-partly-legible` once all are read and one has under four-fifths of its words legible; or the rest of a
 *  document whose reader failed part way. Not every part listed means text missing: where `textLost` is `false` all its
 *  text was read, and what is told is something else: that a list's numbers, its properties, how its paragraphs are
 *  styled, a symbol's sign or its slides' order could not be read; that a web page's menus stand among its text, or
 *  may, a tag being too long to tell; that links may be missing; or that words the file hides stand among those that
 *  show, or may; or that words struck out, which are in the text, may be deleted ones. The part's reader says which it
 *  is, and one `code` may come with either, so nobody judges it by the code. Every other item means text missing, or
 *  that some may be; `rest` is told too of what a damaged file lost, which may stand anywhere in the document, and
 *  never of what follows where the reading had come to every page, each of which then says itself why it is unread.
 *  `passageText` says of one place whether any is missing there. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:66ax1y — What an OpenDocument reader does not open, stated
// canon:8ghvb1 — Undetermined is a first-class answer
export type UnreadItem =
  | {
      readonly of: "page";
      readonly page: number;
      readonly why: PageUnread | "no-pdf-worker";
      readonly refusal: ForeignCode | null;
      readonly owed: boolean;
    }
  | {
      readonly of: "page_in_part";
      readonly page: number;
      readonly unreadPictures: number;
      readonly picturesUndetermined: boolean;
      readonly partlyLegible: boolean;
      readonly undecoded: boolean;
    }
  | {
      readonly of: "part";
      readonly code: Unread["code"] | "picture-partly-legible";
      readonly part: string | null;
      readonly at: AsData<Extent> | null;
      readonly detail: Unread["detail"];
      readonly count: number | null;
      readonly textLost: boolean;
    }
  | { readonly of: "rest"; readonly code: "reader-ended" | ForeignCode };

/** The document has no text here: its reading was refused whole, or its rows are held as a public register's; `textOf`
 *  of `intake/acquisition` says which, and why. */
export type TextNotRead = "text_not_read";

/** Nothing of the document is read yet; it is asked for again once a reading has begun. `contentOf` of
 *  `intake/interpretation` answers it too until the first reading has ended, since the reader of a kind runs over the
 *  whole text, and while pages of the text are being read again. */
export type TextWaiting = "text_waiting";

/** Why a document in use has no text to answer from: refused whole, held as a public register's rows, still waiting, or
 *  a source never captured. */
export type NoText = TextNotRead | TextWaiting | NothingCaptured;

/** Takes a document, a position (or `null`) and a limit, and answers everything of it that was not read, and what else
 *  its reader states of it (`textLost`), in the document's order: every picture unread is here, with the page or the
 *  place that shows it, and `picturesOf` names each that can be asked for. An office file with several pictures doesn't
 *  say which of them stands where, so each place that shows one is listed until all of them are read. Of a document that
 *  is `whole`, or that holds no text, it lists only what is no text missing (`textLost`). Admitted to a member's session
 *  and to the assistant. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
export const unreadOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<UnreadItem>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = unreadOfImpl;

/** Why a picture beside a document's text is unread: nobody asked for it (`not-reached`); no OCR worker was installed;
 *  or it was asked for, and by the ladder's codes the worker failed, was not given the file, refused it, answered as
 *  another engine than the one the request began with, or found nothing legible, no text at all, or none above the
 *  floor. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export type PictureUnread = Extract<
  PageUnread,
  | "not-reached"
  | "no-ocr-worker"
  | "worker-failed"
  | "file-unavailable"
  | "refused"
  | "engine-differs"
  | "not-legible"
  | "nothing-read"
  | "below-floor"
>;

/** One picture that stands beside a document's text, whose words are not among it: its place, by which it is asked for
 *  (`RereadWhat` of `intake/acquisition`) and cited, being the page and rectangle it is painted at or the member of the
 *  container it is; where in the document it stands, `null` where the file ties it to no one place; and what is known
 *  of its words. `read`: they are a unit of the document's, `unit`, read by the engine named, with the chain of that
 *  unit alone, whose cap is undetermined, since an engine is measured on pages and nothing says how well it reads a
 *  picture among them; whether the file was held to its digest then; and who asked, when and why. `unread`: why, the
 *  worker's own code for a refusal, and whether asking again may read it (`owed`). One in which the engine found no
 *  text is unread for that reason, and so is a photograph that has none: that no engine found any is told, never that
 *  there is none. Words once read stand until an engine reads words there again: where it was asked for since and gave
 *  none, they are still `read`, and `triedSince` tells the last such try, `null` for none. `asked` is of the request
 *  that gave what is told beside it; every other is told by `pictureTriesOf`. `askable` says whether it can be asked
 *  for in this copy now, and why not. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:8ghvb1 — Undetermined is a first-class answer
export type PictureShown = {
  readonly picture: AsData<Extent>;
  readonly at: AsData<Extent> | null;
  readonly words:
    | {
        readonly are: "read";
        readonly unit: UnitNumber;
        readonly producer: AsData<PageProducer>;
        readonly chain: ChainShown;
        readonly cap: AsData<Cap>;
        readonly partlyLegible: boolean;
        readonly digestChecked: boolean;
        readonly asked: ReadingAsked;
        readonly triedSince: {
          readonly why: PictureUnread;
          readonly refusal: ForeignCode | null;
          readonly owed: boolean;
          readonly asked: ReadingAsked;
        } | null;
      }
    | {
        readonly are: "unread";
        readonly why: PictureUnread;
        readonly refusal: ForeignCode | null;
        readonly owed: boolean;
        readonly asked: ReadingAsked | null;
      };
  readonly askable: true | NoOcrWorker | PictureNotReadable;
};

/** Takes a document, a position (or `null`) and a limit, and answers the pictures that stand beside its text, read and
 *  unread, in the document's order. A picture that is a page's whole content is none of them, being a page (`pagesOf`);
 *  nor is one served beside a web page, which is a document of its own; and one whose bytes stand in a web page's own
 *  markup has no place it could be named by, so it is told by `unreadOf` alone. `undetermined` says that pages of the
 *  document may show pictures that are not listed, theirs having been unreadable or the page never opened. Admitted to
 *  a member's session and to the assistant. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export const picturesOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<PictureShown> & { readonly undetermined: boolean },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = picturesOfImpl;

/** One request for a picture beside a document's text that has ended: who asked, when and why; when it ended; the
 *  engine it was tried with, `null` where none was reached; and what it gave. `words`: their chain, the digest of
 *  their text, which is not kept once other words take its place, and whether they are the ones that stand now
 *  (`current`). `nothing`: why, and the worker's own code for a refusal; it took no words' place. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:7kjcr1 — Reading provenance
export type PictureTry = {
  readonly asked: ReadingAsked;
  readonly ended: Instant;
  readonly producer: AsData<PageProducer> | null;
  readonly gave:
    | { readonly gave: "words"; readonly chain: ChainShown; readonly digest: Sha256Hex; readonly current: boolean }
    | { readonly gave: "nothing"; readonly why: PictureUnread; readonly refusal: ForeignCode | null };
};

/** Takes a document, a picture beside its text by its place as `picturesOf` gives it, a position (or `null`) and a
 *  limit, and answers every request for that picture that has ended, newest first, those that gave nothing included.
 *  One the document's current reading no longer shows there is `picture_absent`. Admitted to a member's session and to
 *  the assistant. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:7kjcr1 — Reading provenance
export const pictureTriesOf: Op<
  {
    readonly document: string;
    readonly picture: JsonValue;
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<PictureTry>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PlaceMalformed | PictureAbsent | PositionMalformed,
  "look"
> = pictureTriesOfImpl;

/** One page's account, without its text: who produced it, its characters and glyphs, the digest of its text, what
 *  could not be decoded, and how legible it was; and, for a page an OCR engine read, whether the file it was cut from
 *  was held to its digest then, `null` for any other. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
// canon:w6j6ej — A reading names the version of the PDF worker that read it
export type PageShown = AsData<PageRecord> & { readonly digestChecked: boolean | null };

/** Takes a document, a position (or `null`) and a limit, and answers its pages' accounts, in order; none for a
 *  document without pages. Admitted to a member's session and to the assistant. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
// canon:7kjcr1 — Reading provenance
export const pagesOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<PageShown>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = pagesOfImpl;

/** One reading a document has had: its id, when it ended (`ReadingHeld`), its build, its chain, how whole it was
 *  (`stated`, refused whole), how it compares with the one before it, who asked for it and why, and the programs and
 *  engines it was made with; an attempt that ended in nothing is among them, with why and with those it was tried with,
 *  and took no reading's place. */
// canon:7kjcr1 — Reading provenance
export type ReadingPast = Pick<ReadingHeld, "reading" | "at" | "build" | "chain" | "counts" | "compared" | "asked"> & {
  readonly complete: TextComplete | "stated";
  readonly producers: readonly AsData<PageProducer>[];
  readonly why: AsData<StatedWhy> | null;
  readonly current: boolean;
};

/** Takes a document, a position (or `null`) and a limit, and answers every distinct reading it has had, newest first:
 *  each once it has ended, but one of some pages in place from its first words on, as the current. The text of a past
 *  reading is not kept: a digest of it, by page, says whether it was the same. A reading made before its provenance was
 *  recorded says that it is undetermined. One made of bytes that file safety since found altered stays among them, no
 *  longer current, and the next is compared with none. Reading pictures beside the text makes no reading of the
 *  document, which stays the one it was; who asked for each is told there (`picturesOf`, `pictureTriesOf`). Admitted to
 *  a member's session and to the assistant. */
// canon:7kjcr1 — Reading provenance
export const readingsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<ReadingPast>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed,
  "look"
> = readingsOfImpl;

// ---- reading the text ----

/** A unit's number in its document's current reading. It names no order across documents. */
export type UnitNumber = Branded<number, "UnitNumber">;

/** What a unit of text is: as the readers of files tell units apart; or `picture-words`, the words an engine read in a
 *  picture that stands beside the document's text. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type ReadKind = UnitKind | "picture-words";

/** One unit of a document's text as it is read: its number; what it is and whether its text is the document's own or
 *  what the file carries beside it, a picture's words being the document's; its place, which a citation names; its
 *  text, never cut; what stands before a seam and is not in it; the numbers its lists show its paragraphs with, which
 *  are not in it either, absent where it has none; whether the file hides it, by a hidden slide, one the deck's order
 *  leaves out, a hidden shape or sheet, or words formatted as hidden (a sheet's hidden rows and columns, which stand
 *  among others that show, are told by `BesideItem`), where `false` says only that the file was not seen to hide it,
 *  never that all its words show: `unreadOf` tells of hidden words among others, of a document of which it can't be
 *  told whether any are hidden (`Unit.hidden` of `found/formats`), of struck out words that may be deleted, and of a deck whose order was not read, and of
 *  a web page nobody looks; a heading's level; the table cell it stands in; where in the body a unit outside it
 *  hangs; the row numbers of a sheet's lines; who produced it, this program where it read text as text; and whether a
 *  machine read it from a picture, as it did too where the file says that an OCR program made its text layer.
 *
 *  A picture beside a page's text is a unit of its own and never part of the page's: its place is the picture's, cited
 *  as text, and stands after the page or the paragraph that shows it (`anchor`). It is hidden where the file hides that
 *  place. Where `anchor` is `null`, as of an office file with several pictures, it is so only where each place that shows
 *  one is hidden, and `false` leaves untold whether it is; `besideText` tells what the file hides. */
// canon:3qg8af — Indexed unit
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:rz3asb — A unit with no visible character is not a unit
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type UnitShown = {
  readonly unit: UnitNumber;
  readonly kind: ReadKind;
  readonly says: "document" | "envelope";
  readonly place: AsData<Extent>;
  readonly text: string;
  readonly lead: string;
  readonly numbers?: readonly ListNumber[];
  readonly hidden: boolean;
  readonly level: number | null;
  readonly cell: AsData<Extent> | null;
  readonly anchor: AsData<Extent> | null;
  readonly lineRows: readonly number[] | null;
  readonly producers: readonly AsData<PageProducer>[];
  readonly machineRead: boolean;
};

/** The most of a document one answer to the assistant holds, whatever it asks: of `readText`, the units of `pages`
 *  pages of a document with pages, and `units` of any other; of `cellsIn` of `intake/interpretation`, `cells`; of every
 *  other read here that is of one document and paged, `items`; and of any of them no more than `characters` of what the
 *  document says, one item at least, which of `cellsIn` is a row. An answer that ends early says where to read on, but
 *  for the facts of a document whole (`contentOf` of `intake/interpretation`). */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const ASSISTANT_READS: {
  readonly pages: 5;
  readonly units: 200;
  readonly cells: 2_000;
  readonly items: 50;
  readonly characters: 30_000;
} = ASSISTANT_READSImpl;

/** The place given is none that `found/passages` can read. An op tells the `field` at fault and the `reason` as
 *  facts, where it has them. */
export type PlaceMalformed = "place_malformed";

/** The place lies outside the document, or is of a kind this document does not have; the refusal says what it lies
 *  outside of, with the figure where there is one. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceOutside = "place_outside";

/** Why a place in a document is refused. */
export type PlaceRefused = PlaceMalformed | PlaceOutside;

/** What the detail of a `PlaceRefused` carries where a function here refuses. An op gives the bound of a
 *  `place_outside` as `kernel/ops` carries one, as `outside`. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceFinding = {
  readonly bounds: AsData<ExtentUnreadable | Exclude<ExtentBounds, { readonly ok: true }>>;
};

/** Takes a document, where to begin (the start, after a position, or at a place in it) and a limit, and answers its
 *  units in the document's order, with whether more of it is still to be read and the releases of its file's holds. An
 *  answer ends early rather than carry more text than one answer holds, and holds one unit at least. A unit that is
 *  kept from the call (`keptFrom`) is left out, and `membersOnly` says so; where that leaves none, it is refused as
 *  `not_a_session`. Admitted to a member's session and to the assistant. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:w68hrt — Document text is visible to members only, and the public checking surface never reads it
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const readText: Op<
  {
    readonly document: string;
    readonly from: null | { readonly after: string } | { readonly place: JsonValue };
    readonly limit: number;
  },
  AcquisitionPage<UnitShown> & {
    readonly stillReading: boolean;
    readonly releases: readonly AsData<HoldRelease>[];
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PlaceRefused | PositionMalformed | NotASession,
  "look"
> = readTextImpl;

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` units, each named by its document and
 *  number, and returns each in the order asked, or `null` for one whose document the call may not see, is out of use,
 *  or has been read again since, or that is kept from the call (`keptFrom`); more than that is a defect and throws. It
 *  is for a search, which holds addresses and no text. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export const unitsNamed: (
  text: TextKeeping,
  ctx: CallContext,
  units: readonly { readonly document: Id<string>; readonly unit: UnitNumber }[],
) => readonly (UnitShown | null)[] = reads.unitsNamed;

/** Takes a document, a page or a picture beside its text, by its place, and a position (or `null`) with a limit, and
 *  answers the lines an OCR engine read there, each with the engine's confidence or "none" and the rectangle it came
 *  from, of the page's image or of the picture's own; none where no engine read. The lines of a page are never those of
 *  a picture beside its text. Those of a page or a picture that is kept from the call (`keptFrom`) are refused as
 *  `not_a_session`. Admitted to a member's session and to the assistant. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
// canon:vvz646 — Text below the OCR floor is never indexed
export const linesOf: Op<
  {
    readonly document: string;
    readonly of: { readonly page: number } | { readonly picture: JsonValue };
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<AsData<OcrLine>>,
  | ArgumentsMalformed
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | PictureAbsent
  | PositionMalformed
  | NotASession,
  "look"
> = linesOfImpl;

// ---- what a document holds beside its text ----

/** One thing a document holds beside its text. `table`: a word-processing table, with its grid. `image`: a picture of
 *  the file, by its hash and part, or painted on a page. `name`: a workbook's defined name or table, and its range.
 *  `link`: a link the document makes, never followed; a web page's are given by `linksOf` of `intake/review` and are
 *  never listed here; a file attached to a PDF is one, told by its name, and of a PDF larger than is read inline it
 *  isn't said whether that file's data can be read. `envelope`: a tracked change, a comment, a hidden slide, which one
 *  the deck's order leaves out is too, a hidden shape, or a slide's notes, with its author and date as the file states
 *  them; or a workbook's hidden sheet, rows or columns, whose cells are read as any others and said to be hidden.
 *  `active`: a part that could act if the file were opened, found and never run. */
// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:vkfdk1 — What the envelope adds
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export type BesideItem =
  | {
      readonly of: "table";
      readonly place: AsData<Extent>;
      readonly rows: number | null;
      readonly columns: number | null;
    }
  | { readonly of: "image"; readonly place: AsData<Extent>; readonly digest: Sha256Hex | null }
  | { readonly of: "name"; readonly name: string; readonly place: AsData<Extent> }
  | {
      readonly of: "link";
      readonly from: AsData<Extent> | null;
      readonly partition: "anchor" | "intra" | "deferred" | "refused" | "undetermined";
      readonly target: string | null;
      readonly to: AsData<Extent> | null;
      readonly why: string | null;
    }
  | {
      readonly of: "envelope";
      readonly item:
        | "tracked-change"
        | "comment"
        | "speaker-note"
        | "hidden-slide"
        | "hidden-shape"
        | "hidden-sheet"
        | "hidden-rows"
        | "hidden-columns";
      readonly change: "insertion" | "deletion" | null;
      readonly place: AsData<Extent> | null;
      readonly at: AsData<Extent> | null;
      readonly author: string | null;
      readonly date: string | null;
      readonly text: string | null;
    }
  | { readonly of: "active"; readonly kind: string; readonly part: string | null; readonly unread: boolean };

/** Takes a document, which kind of thing to list, a position (or `null`) and a limit, and answers what the file says of
 *  itself, `null` where it says nothing or that was not looked at; whether things of that kind were looked for in all
 *  of it, `false` meaning not looked and never none present, as always of a web page's links, of every kind where a
 *  page of the document was never opened, or was lost, and of those kinds that its reader says may be missing for what
 *  `unreadOf` lists of its parts, which is every kind for a part that nobody opened; and the things, in the document's
 *  order. Where `unreadOf` says that hidden or deleted words could not be told, none listed here does not say that
 *  there are none. A name, a link or words beside the text at a place that is kept from the call (`keptFrom`), or at
 *  none that is known in a document with such a place, are left out, and `membersOnly` says so; where that leaves
 *  nothing, it is refused as `not_a_session`. Admitted to a member's session and to the assistant. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8k2bkb — The forms content takes
// canon:66ax1y — What an OpenDocument reader does not open, stated
// canon:2j973e — A container's extents have three states, and are never zero
export const besideText: Op<
  {
    readonly document: string;
    readonly what: BesideItem["of"];
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<BesideItem> & {
    readonly properties: AsData<DocumentProperties> | null;
    readonly lookedFor: boolean;
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed | NotASession,
  "look"
> = besideTextImpl;

/** Takes the handle, the call's context, a document and which kind of thing to list, and returns all of them at once,
 *  as `besideText` lists them to a member, with what the file says of itself and whether they were looked for in all of
 *  it, both as it tells them; or refuses as it does. It
 *  answers the scheduler's own call too, which reaches no such op, for `intake/interpretation`. What is kept from the
 *  call is among them: whoever answers the call by it asks `keptFrom`. */
export const besideOf: (
  text: TextKeeping,
  ctx: CallContext,
  document: Id<string>,
  what: BesideItem["of"],
) => Outcome<
  {
    readonly items: Iterable<BesideItem>;
    readonly properties: AsData<DocumentProperties> | null;
    readonly lookedFor: boolean;
  },
  DocumentUnknown | DocumentNotInUse | NoText
> = besideOfImpl;

// ---- why a reading again is refused ----

/** The copy has no OCR worker, and pages were asked for that only it reads. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export type NoOcrWorker = "no_ocr_worker";

/** A place asked for as a picture names none that stands beside the document's text. */
export type PictureAbsent = "picture_absent";

/** No engine here can be given the picture: it is of an encrypted document, of a kind that is not decoded, or one of
 *  several at one place, which are not told apart. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PictureNotReadable = "picture_not_readable";

/** The document is being read, for the first time or again; it is asked for once that ends. */
export type ReadingUnderWay = "reading_under_way";

// ---- for what cites a document ----

/** What a citation's place is judged against, and its content's address is taken from: the document's capture; its
 *  current reading; the facts of its container; its chain, `null` for one with no text; and each picture beside its
 *  text whose words were read, by its place, with the chain of those words. A place that is such a picture cited as
 *  text is judged by that chain and by no other, and every other place by the document's, which no picture's reading
 *  moves, since no other place gives a picture's words (`passageText`). A picture cited as text that is not among
 *  `pictures` has no chain, and is refused. The rule that refuses an embedded image cited as text rests on no chain
 *  covering one; here a picture whose words were read has a chain of its own, and is not refused. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
// canon:2j973e — A container's extents have three states, and are never zero
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export type CitedFacts = {
  readonly capture: Sha256Hex;
  readonly reading: ReadingId;
  readonly facts: DocumentFacts;
  readonly chain: Chain | null;
  readonly pictures: readonly { readonly place: Extent; readonly chain: Chain }[];
};

/** Takes the handle and a document, and returns what a citation of it is judged against, or refuses. Until a document's
 *  first reading has ended it refuses `ReadingUnderWay`, since the chain, and with it the address of every passage, is
 *  not yet the document's; while one is read again the reading held answers, and as pages of it land in place, with the
 *  chain its words then have (`landPiece`). Internal: it applies no sight and does not ask whether the document is in
 *  use, for `slice/content`, which answers the record's passage reader after the record applied both. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export const citedFacts: (text: TextKeeping, document: Id<string>) => Outcome<CitedFacts, NoText | ReadingUnderWay> =
  citedFactsImpl;

/** The passage holds more text than one answer carries; the detail says how many characters. */
export type PassageOver = "passage_over";

/** The place is cited as bytes, such as a picture, and has no text of its own; or it is a picture cited as text whose
 *  words were not read. */
// canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
export type PlaceNotText = "place_not_text";

/** The text of a passage, from the units it covers, in order; whether each is the document's own or the envelope's; how
 *  much of what stands at the place was read; the cap its chain computes there; and whether a machine read any of it.
 *
 *  `legibility` is that of the page of a part that a machine read, as `pagesOf` has it: of all that an engine found
 *  there, not of the part, and of no line it missed. It is `null` of any other part, and where it isn't known: no word
 *  was rated, or the part is of no one page, as in a picture.
 *
 *  `read` is judged as `TextComplete` is, for the place alone. `whole`: nothing that stands there is missing, so that where
 *  there are no `parts` the place holds no text. `in_part`: there is text, and more is missing there, or may be: some was
 *  over a limit, was not legible or not decoded; a picture shown there has words nobody read; or the document lost text
 *  that nobody can place. `not_read`: no text was read there, and some is missing or may be, as on a page nobody opened,
 *  so that nothing says whether it holds any. It says nothing against the words given, which are as they were read.
 *  While a document is read for the first time no place is `whole`. A picture that the file ties to no place is told of
 *  the document, and of a place without text, and of no other. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:8ghvb1 — Undetermined is a first-class answer
export type PassageText = {
  readonly reading: ReadingId;
  readonly parts: readonly (Omit<PassagePart, "hidden"> & {
    readonly legibility: { readonly legible: number; readonly partlyLegible: boolean } | null;
  })[];
  readonly read: "whole" | "in_part" | "not_read";
  readonly cap: Cap | null;
  readonly machineRead: boolean;
};

/** Takes the handle, the call's context, a document and a place in it, and returns the text there in the document's
 *  current reading, or refuses. A rectangle of a page gives the lines or words the reading places inside it, and where
 *  it places none, the whole page's text, which `parts` says by its place. The words an engine read in a picture
 *  beside the text are given at the picture's own place, cited as text, and at no other: not at a page or a rectangle
 *  of one, a slide, a paragraph or a cell that shows it, nor at the whole document. So reading a picture changes the
 *  words, the cap and `machineRead` of no place but its own; of a place that shows it, it may change `read` alone. Where
 *  no text stands there `parts` is empty, and `read` tells a place that holds none from one that was not read: whoever
 *  shows or keeps the passage says which. A place that is kept from the call (`keptFrom`), or whose text
 *  here is of a wider place that is, is refused as `not_a_session`. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
// canon:wmpx5f — A one-figure summary of a mixed document takes its weakest page, and is only a floor
export const passageText: (
  text: TextKeeping,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Outcome<
  PassageText,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText | PassageOver | NotASession,
  { readonly characters?: number } & Partial<PlaceFinding>
> = passage.passageText;

/** One piece of the text at a place, and whether the file hides it, as in `UnitShown`. */
export type PassagePart = Pick<UnitShown, "kind" | "says" | "place" | "text" | "machineRead" | "hidden">;

/** Takes what `passageText` takes, and returns the pieces of the text there, however long it is, read one after another
 *  as they are walked, with how much of what stands there was `read`, as `PassageText` says; or refuses. A picture whose
 *  words were not read has none, and is not refused, but `not_read`, as any other place where nothing was read is. They
 *  are walked at once, with no waiting between them, since a reading may be replaced meanwhile. It is for the package that
 *  keeps the words of a passage with it, and compares them with another document's, so it gives those too that are kept
 *  from the call: whoever answers the call with any asks `keptFrom` first. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const passageParts: (
  text: TextKeeping,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Outcome<
  Iterable<PassagePart> & Pick<PassageText, "read">,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText,
  Partial<PlaceFinding>
> = passage.passageParts;

/** Takes the handle, and returns the reader `substrate/ties` is given (`registerTextReader`) of whether a document's
 *  text holds a value exactly as written, the words an engine read in a picture beside it included: `null` where what
 *  is read does not hold it and the text is not read to its end, or some of it is missing (`textLost`), a picture
 *  included. So reading a picture may settle what was `null`, and unsettles nothing by itself. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const textReader: (text: TextKeeping) => TextReader = passage.textReader;

// ---- a text kept inside the team ----

/** Reads which texts are kept inside the team, as they stand at the asking, and returns what tells of a document: `null`
 *  where no such text was declared from it, and else a test of a place in it, `true` for one that lies in one or touches
 *  it. It returns `null` in its place where no text at all is kept so. */
export type KeptTexts = () => ((document: string) => ((place: Extent) => boolean) | null) | null;

/** Takes the handle and the reader of the texts that are kept inside the team (`keptTexts` of `substrate/norms`, which
 *  stands above), and registers it. There is one, and a second is a defect and throws. Until it is registered every
 *  text counts as kept. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const registerKeptTexts: (text: TextKeeping, kept: KeptTexts) => void = start.registerKeptTexts;

/** Takes the handle and the call's context, and returns what tells which words of a document are kept from that call,
 *  since they lie in a text kept inside the team: `null` for a document none of whose are, else a test of a place in
 *  it. Nothing is kept from a member's own session, from a member who is away, or from the scheduler's own call, which
 *  answers nobody: what it keeps is kept, in its turn, from whoever may not read it. It applies no sight, and is good
 *  for that call alone. What was declared from another document of the same bytes is kept in this one too, though the
 *  call may not see that other: it isn't told which of them it was declared from, nor that there is another.
 *
 *  A document is judged with those it was made from and those made from it, up and down the line however long that is
 *  (`tiesOf` of `intake/capture`). No place in one of these is told to be the same place in another, so where a text was
 *  declared from one, the others are kept whole.
 *  - A redacted copy goes by its original, it by the copy, and so do two copies by each other.
 *  - A page's part, an archive's file and the kept part of a register's file go by what they came out of, and that by
 *    them. Two that came out of one don't go by each other, each having its own text; but a file of an archive's
 *    redacted copy goes by each file of the original that isn't in the copy as it was, and that by it, as it may be the
 *    same file covered. So it is of a page. Two pages or archives with one file in common don't go by each other.
 *  - The kept part of a register's file goes too by each document that has that file, and that by it, wherever its rows
 *    were read from (`FilesRead`).
 *  With `above` a document is judged by itself and what it came out of alone. A `file` may be asked of by its digest,
 *  whether or not a document is held with it: it is judged so, by those that have it and what it came out of.
 *
 *  All this holds once any of them is expunged, for a text declared before that or after, and in a team's copy put
 *  back. What the one that went was tied to is kept until no document of its line is held and no text declared from
 *  one, or a day more (`tiesKept`): by ids; and by a digest that a secret of this copy keys, its own file and those it
 *  named, and what is kept of a register's file that was read from it. It is kept of every document expunged, since a text may be declared from it or from its line later. It
 *  travels sealed, with its key, for administrators alone: whoever opens that part can read which removed documents
 *  were copies of which or came out of which, those removed as confidential and those that never had to do with a
 *  standard among them, and test whether a file at hand was one or stood in one. No answer, search, screen, log or
 *  refusal tells anybody of it, or whether a digest matches, an administrator included; but whoever brings in such a
 *  file again finds its text kept, and so may tell. Without the key all is kept.
 *
 *  What can't be known: that another file has the same text, which came from no document held, as a second download
 *  with a watermark of its own. It is read like any other until the text is declared from it too.
 *
 *  What is kept in a document of the same bytes stays so once that other is expunged: in each copy of its file held
 *  then, and in one captured later, whatever was held in between. What of it is kept is still for what tells of
 *  kept texts (`KeptTexts`) to say, of the expunged document's id. Once an entry holds that id alone and no place in
 *  the document, each copy is kept whole, a place that a correction had opened too, until that says that nothing of
 *  the expunged document is kept. A document that is the same file, come again, stands in the line of the one expunged: what is
 *  declared from it is kept in what came of that one, and the other way. A purge of one document tells nothing here, so
 *  what was known by that one alone is known no more.
 *
 *  Every package that gives a call words of a document, by whatever read, asks it, and of the places those words are
 *  of: what is given for a place may be of a wider one (`PassagePart.place`), as a whole page's text for a part of the
 *  page.
 *
 *  Whoever writes what others read later without asking here, as the document that a search reads, asks with `anyone`,
 *  or without a call: then what is kept from any caller is kept. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const keptFrom: (
  text: TextKeeping,
  ctx: CallContext | null,
  readBy?: "anyone",
) => (of: string | { readonly file: Sha256Hex }, by?: "above") => ((place: Extent) => boolean) | null = keptFromImpl;

/** Takes the handle, and returns when what is kept of expunged documents' lines (`keptFrom`) is next to be looked
 *  through, a day after the last time, and what does so, in an open transaction of the caller's, which it joins: it
 *  takes away what is of a line of which no document is held and no text is declared from one. It is `null` where
 *  nothing is kept so. As a document is expunged its own line is looked at; this is for a norm that is withdrawn or
 *  corrected later and for a purge, of which nothing is told here. `intake/acquisition` has it done. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tiesKept: (
  text: TextKeeping,
) => { readonly next: Instant; readonly look: (tx: Transaction) => void } | null = tiesKeptImpl;

// ---- the slots that follow a reading ----

/** One unit as the text index is given it, with what a search may know it by that is not in its text: its `lead`, and
 *  the `numbers` its lists show its paragraphs with, each at its paragraph's place in the text; and whether a machine
 *  read it from a picture. `hidden` means what it does in `UnitShown`. */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type UnitIndexed = {
  readonly unit: UnitNumber;
  readonly kind: ReadKind;
  readonly says: "document" | "envelope";
  readonly place: Extent;
  readonly text: string;
  readonly lead: string;
  readonly numbers?: readonly ListNumber[];
  readonly hidden: boolean;
  readonly machineRead: boolean;
};

/** The text index as `slice/find` offers it. Each function joins the transaction given and awaits nothing; a throw
 *  undoes the batch, which is tried again. `take` is given units of a reading as they land, at most
 *  `limit.reading.batch_units` at once, the words of a picture under the reading they stand beside. `drop` is given
 *  units that are gone. `current` says which one reading of a document a search answers from this commit on, or `null`
 *  for none, as while it is out of use: units of any other are answered by no search. Where pages alone were read again
 *  it names a new reading of a document whose other units stand: what the index holds of these, under their numbers, is
 *  of that reading from then on. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:sp4px8 — The text index is kept inside the protected store
export type TextIndex = {
  readonly take: (tx: Transaction, document: Id<string>, reading: ReadingId, units: readonly UnitIndexed[]) => void;
  readonly drop: (tx: Transaction, document: Id<string>, units: readonly UnitNumber[]) => void;
  readonly current: (tx: Transaction, document: Id<string>, reading: ReadingId | null) => void;
};

/** A text index is already registered. */
export type TextIndexRegistered = "text_index_registered";

/** Takes the handle and the text index, and registers it; there is one. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
export const registerTextIndex: (text: TextKeeping, index: TextIndex) => Outcome<true, TextIndexRegistered> =
  start.registerTextIndex;

/** The document's current reading is no longer the one the position given is in: its units are asked for from the
 *  start. */
export type ReadingReplaced = "reading_replaced";

/** A position among a document's units, opaque: its reading, and a place in the document's order. It names no unit, so
 *  it holds where the unit last given is gone, as when a picture was read again. */
export type UnitsPosition = Branded<string, "UnitsPosition">;

/** One batch of a document's units as its index holds them: the reading they are of; whether more of it is still to
 *  land, which `take` will bring; how many units are held of it now in all; the units, in the document's order; and the
 *  position to read on after, or `null` when no more follow in this order. */
export type UnitsHeld = {
  readonly reading: ReadingId;
  readonly landing: boolean;
  readonly held: number;
  readonly units: readonly UnitIndexed[];
  readonly next: UnitsPosition | null;
};

/** Takes the handle, a document, the position to read on after (`null` for the start) and a limit, held to
 *  `limit.reading.batch_units`, and returns the units of the document's current reading, or refuses. Each unit that is
 *  held from the first batch to the last is given once. One that lands or goes meanwhile, before the position or after
 *  it, reaches the index by `take` or `drop` as at any other time; one taken so may be given here too, with the same
 *  number, and is one unit. It is for the text
 *  index alone, which makes itself again from what is held here, as after a restore: `readingsAfter`, from its start,
 *  names the documents; and an index told by `current` of a reading of which it has fewer units than `held` says asks
 *  for them here. Internal: it takes no context and applies no sight, which the index does. A document out of use gives
 *  none here either: the index holds nothing of it until `current` names its reading again, and then asks. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const unitsHeld: (
  text: TextKeeping,
  document: Id<string>,
  after: UnitsPosition | null,
  limit: number,
) => Outcome<UnitsHeld, DocumentUnknown | DocumentNotInUse | NoText | ReadingReplaced> = follow.unitsHeld;

/** Answers whether a document is a kept file of a public register, whose rows the package that brings registers in
 *  keeps. It answers `true` from the commit that files the document as one, though the registers' own commit comes
 *  later: it goes by the document's arrivals (`register_part` of `Arrived.came`, `intake/capture`) as well as by its
 *  own rows. */
export type RegisterFiles = (document: Id<string>) => boolean;
/** What the same package knows of the files its rows were read from. `of`: the documents a file was read from (`source`)
 *  and those that keep rows of it (`kept`), of each of the documents and digests given. `files`: the digest of each. A
 *  file whose digest it keeps no more, every document it was read from being expunged, is left out: which documents keep
 *  rows of it was written down here as each of those went (`keptFrom`).
 *  It applies no sight, and no call is told of it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type FilesRead = {
  readonly of: (
    documents: readonly string[],
    files: readonly Sha256Hex[],
  ) => readonly { readonly file: Sha256Hex; readonly document: string; readonly as: "source" | "kept" }[];
  readonly files: () => readonly Sha256Hex[];
};

/** Register files are already registered. */
export type RegisterFilesRegistered = "register_files_registered";

/** Takes the handle and the reader the package that brings public registers in offers, and registers it; there is one.
 *  A document it holds is never read into the text of the record, and its state says so (`register_rows`). It is asked
 *  at each call, so one that was read before it became such a file gives no text from then on. Until it is registered a
 *  kept file is read as any delimited file is. Without `read` it goes by what its arrival names alone (`keptFrom`). */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const registerRegisterFiles: (
  text: TextKeeping,
  holds: RegisterFiles,
  read?: FilesRead,
) => Outcome<true, RegisterFilesRegistered> = start.registerRegisterFiles;

/** That a document's current reading is another than it was: the one before, `null` for a first, and the one now, each
 *  with its chain; and the pages it differs on, `null` where the document has none or all may differ. Or that pictures
 *  beside its text were read while its reading stayed the one it was: `before` and `now` are then the same, `pages`
 *  names none, and `pictures` names each, with the chain of its words before, `null` where none had read it, and now.
 *  Or that more pages of a reading made in place landed, after the first of them: `before` and `now` are the one
 *  reading, each with the chain it had and has, and `pages` names those pages. Or that the text was cleared
 *  (`voidText`): `now` is `null`, `pictures` names each whose words went, and the next reading has `before` `null`, as
 *  a first. Of a whole reading made again, `pictures` names only those it no longer finds at their places, whose words
 *  went with them and whose chain is now `null`: the others keep their words and their chains. */
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export type ReadingChanged = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly before: { readonly reading: ReadingId; readonly chain: Chain | null } | null;
  readonly now: { readonly reading: ReadingId; readonly chain: Chain | null } | null;
  readonly pages: readonly number[] | null;
  readonly pictures: readonly { readonly place: Extent; readonly before: Chain | null; readonly now: Chain | null }[];
};

/** What `slice/content` does as a document's reading changes: it marks what rests on the earlier chain. It joins the
 *  transaction in which the change is made and awaits nothing; a throw undoes the change, which is tried again. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type ReadingListener = (tx: Transaction, changed: ReadingChanged) => void;

/** A reading listener is already registered. */
export type ReadingListenerRegistered = "reading_listener_registered";

/** Takes the handle and the listener, and registers it; there is one. Every other package follows `readingsAfter`. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const registerReadingListener: (
  text: TextKeeping,
  listener: ReadingListener,
) => Outcome<true, ReadingListenerRegistered> = start.registerReadingListener;

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type AcquisitionFeedPosition = Branded<number, "AcquisitionFeedPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the readings that ended
 *  since, and the texts cleared, in order, with the position to read on from: the document, its current reading, `null`
 *  where its reading was refused whole or its text cleared, and the one it took the place of, `null` for none. A
 *  request for pictures beside a document's text is among them once it ends, the reading being then the same before and
 *  after. It is for the packages that act on what a document says. Internal: it applies no sight, and a document in it
 *  may be out of use by the time it is read. */
export const readingsAfter: (
  text: TextKeeping,
  after: AcquisitionFeedPosition | null,
  limit: number,
) => {
  readonly readings: readonly {
    readonly position: AcquisitionFeedPosition;
    readonly document: Id<string>;
    readonly reading: ReadingId | null;
    readonly before: ReadingId | null;
    readonly at: Instant;
  }[];
  readonly next: AcquisitionFeedPosition | null;
} = follow.readingsAfter;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered of the document, and removes all that is held here
 *  of it, leaving a tombstone for each table: its text and that text's place in the index, and its readings past and
 *  present. Written down first is what only the document told of the line it stood in, sealed: what it was made
 *  from and who has its bytes, by ids and ways, and its file and those it named by their marks, so that `keptFrom`
 *  answers as before. The same goes where the document stays and its `file` gives way to a copy (`goes`, a document that
 *  goes unless it is given); it is then one of its line that is held.
 *  `startText` gives it to `registerDocumentForgetter` of `intake/withholding`, where a refusal is
 *  thrown, so that nothing is removed; `intake/interpretation` and `intake/acquisition` give their own, called in the
 *  same transaction. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetText: (
  text: TextKeeping,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
  goes?: "document" | "file",
) => Outcome<true, GroundIncomplete> = clear.forgetText;

/** Takes the handle, the call's context and at most `LOOKS_PAGE_MAX` captures, and returns each as the log's
 *  `textStates` asks for it, in the order given: the capture, when the record first held it so far as the call may
 *  see, and whether a reading of it is held, since every attempt at a text leaves one. */
// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export const captureAsked: (
  text: TextKeeping,
  ctx: CallContext,
  captures: readonly Sha256Hex[],
) => readonly SubjectAsked<CaptureSubject>[] = follow.captureAsked;

// ---- landing a reading, for `intake/acquisition` alone ----
//
// Each function here joins the open transaction given, waits for nothing, and calls the text index and the reading
// listener itself, inside it, so that nobody can land a text and forget them. A throw, theirs or its own, undoes the
// caller's whole transaction, their writes and the caller's own row with it, and the same is landed again. A refusal
// writes nothing. An argument that no reading here could give is a defect and throws.
//
// A document has at most one body of text that is told, and at most one beside it, still landing, of which nothing is
// told. What is held of a document, what moves it on, and what is then held:
//
//   held              what happens                                    then held
//   nothing           a first reading begins (`beginBody`)            nothing
//   nothing           its first batch lands                           landing: searched and read, not cited yet
//   nothing           it ends refused whole                           refused
//   landing           a batch lands                                   landing, further
//   landing           its call dies, or the document is out of use    landing, as the last batch left it
//   landing           it ends, or is given up                         read, what never landed being told as unread
//   landing           it ends refused whole                           refused; what had landed is gone
//   landing           its state is lost, and it is begun again        landing, and another beside it
//    and one beside   that one has come as far as the one told        landing: the one beside is told, the other gone
//    and one beside   that one ends, is refused or given up sooner    read: the one told, given up; the other is past
//   refused           a first reading begins again                    nothing; the refusal is among the past readings
//   read              a whole reading begins, and lands               read, and another beside it
//    and one beside   its state is lost, and it is begun again        read; what landed beside is gone
//    and one beside   it ends, and may take the place                 read: the one beside; the other is past
//    and one beside   it ends and may not, is refused, or given up    read, as it was; the attempt is past
//   read              some pages are read again, and words land       read, another reading, those pages alone changed
//   read              that ends, is given up, or its call dies        read, the pages it had not come to as they were
//   read              the same, and no page was given words           read, the same reading; the attempt is past
//   read              a picture's words land                          read, the same reading
//   any               the bytes are altered, then sound again         nothing, before anybody clears it (`soundSince`)
//   any               `voidText`                                      nothing; the past readings' accounts stay
//   any               it is expunged (`forgetText`)                   nothing at all, nor any account
//   any               a team's copy is put back                       what `textRebuild` says
//
// A body beside a first reading has come as far as that one when it has words on every page that one has words on, as
// many where the page is unread in it, or, without pages, has read as many bytes. One beside a reading held may take its place unless, where the one held has
// words, a page, a part or the rest is unread in it because the file, a reader or a worker failed, found nothing or is not there: a
// reading again never costs a document words. Of a page the ladder kept (`ReadingPiece.kept`) the body beside is given
// the words, lines, account and chain; and of a picture it shows at the same place, the words and every try.
//
// A page of the body told, what moves it on, and how it is then told (`unreadOf`, `pagesOf`, `PageStands`):
//
//   page              what happens                                    then
//   not come to       the reading goes on                             on no list and in no count
//   not come to       it lands whole                                  read, or read in part
//   not come to       the first of its words land, not the last       half landed
//   not come to       it is stated unread                             unread, owed or not as `unreadStands` says
//   not come to       the reading ends or is given up                 unread: the `rest`, one item
//   half landed       the last of its words land                      read, or read in part
//   half landed       the reading ends, is given up or stops          half landed
//   any but the first a batch of a reading in place has words of it   as if not come to: its old words went with the first
//   any but the first a reading in place gives no word of it          as it was, with its lines and account
//   half landed       a whole reading beside gives no word of it      half landed, with the words it had
//
// A page half landed is told as unread (`reader-ended`) and owed. What landed of it is searched and given, and no place
// on it is `whole`; nor is any place on a page not come to.

/** The hold by which a reading is landed. `startText` gives it once, and the composition root hands it to
 *  `intake/acquisition` alone: nobody else can begin, land, end or clear a text. */
export type TextLanding = Branded<object, "TextLanding">;

/** Why nothing of any document can be landed in this copy: no text index, or no reading listener, is registered. */
export type NothingReads = "text_index_absent" | "reading_listener_absent";
/** Takes the hold, and returns whether a text can be landed in this copy; while it cannot, whatever here would call
 *  either throws, which `beginBody` never does: what is begun waits. */
export const landingReady: (landing: TextLanding) => true | NothingReads = land.landingReady;

/** The reading is landing here no more: it ended, was given up or cleared, another began in its place, its document is
 *  held no longer or is a register's file, or its bytes were altered since it began. Whoever lands it stops, and begins
 *  anew where a reading is still wanted. */
export type LandingOver = "landing_over";

/** A reading as it begins. `first`: of a document of which none is held. `whole`: of all of one that is held, to wait
 *  beside it. `pages`: of some pages of one that is held, each to be replaced where it stands. `capture` is the digest of
 *  the document's own file; `build` this program's; `asked` who asked for it, `null` for the system. `again` names the
 *  landing whose saved state no longer reads and in whose place this one is read from the start, and is `null` for any
 *  other: one of `pages` then keeps its reading's id and what it landed. */
export type BodyBegun = {
  readonly reads: "first" | "whole" | "pages";
  readonly capture: Sha256Hex;
  readonly build: string | null;
  readonly asked: ReadingAsked | null;
  readonly again: ReadingId | null;
};
/** Takes the hold, the open transaction, the call's context, a document and what is begun, and returns the reading's
 *  id, under which it is landed; or refuses: `reading_under_way` where one is landing that `again` does not name, and
 *  `NoText` where `whole` or `pages` finds none held, or the document is a
 *  register's file. It changes nothing that is told, but of a document that was
 *  `refused`, of which nothing is read from then on. The caller keeps its own row and the ladder's state in the same
 *  transaction. */
export const beginBody: (
  landing: TextLanding,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  begun: BodyBegun,
) => Outcome<ReadingId, DocumentUnknown | DocumentNotInUse | NoText | ReadingUnderWay> = land.beginBody;

/** Takes the hold, the call's context, a document and a reading begun, and returns whether it may still land, or why
 *  not. It is asked before each step that costs something, and what lands asks it again in its own transaction. One
 *  refused `document_not_in_use` goes on when the document is in use again; one `landing_over` does not. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const mayLand: (
  landing: TextLanding,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingId,
) => Outcome<true, LandingOver | DocumentUnknown | DocumentNotInUse> = land.mayLand;

/** One piece of a reading as the ladder gives it to be stored; what the document was judged to be by it, whole, `null`
 *  where the piece changes nothing of that, which the first always does; and whether the file its pages were cut from
 *  was held to its digest. */
export type PieceGiven = {
  readonly piece: ReadingPiece;
  readonly profile: DocumentProfile | null;
  readonly digestChecked: boolean;
};
/** Takes the hold, the open transaction, the call's context, a document, a reading begun and a piece of it, and lands
 *  the next batch of the piece, `limit.reading.batch_units` units of it at most; or refuses. It answers whether the
 *  piece has now landed whole: where not, the caller commits and gives the same piece, which it kept, again in another
 *  transaction. A piece given again goes on from where it stood, and one that landed whole writes nothing and answers
 *  `whole`, so a call that died doubles nothing. Another piece than the next, by its number, is a defect.
 *
 *  A batch writes the units, each under a number never given again in the document, and with the first that has words
 *  of a page the page's earlier units go. The last writes the pages' accounts, the lines with their rectangles, what
 *  could not be read, the pictures and all else that stands beside the text, the counts, and the chain through this
 *  piece. Units that `ReadingPiece.kept` leaves keep their numbers. Of a reading of `pages`, the batch that takes a
 *  page's earlier units away gives the page the new chain as well, the held one staying over the others (`composeChain`
 *  of `found/reading`), and tells the listener (`ReadingChanged`): every place has at every moment the chain its words
 *  were read by, and nothing rests unmarked on words that are gone. Of any other reading the listener is told as it
 *  ends.
 *
 *  The index is given each batch and what went (`take`, `drop`), and told of the reading with the first batch of a body
 *  that is told, or as one beside becomes so (`current`). */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const landPiece: (
  landing: TextLanding,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingId,
  given: PieceGiven,
) => Outcome<{ readonly whole: boolean }, LandingOver | DocumentUnknown | DocumentNotInUse> = land.landPiece;

/** The text that would be the one read once a landing ended, all of whose pieces have landed: what the document is; its
 *  title and pages; its units, in the document's order, the envelope's and pictures' words among them; whether none of
 *  the document's own text is missing, a picture beside it being none; and whether it would be newly so (`takes`), as
 *  it is but where the text already read stands as it was. */
export type BodyText = {
  readonly profile: DocumentProfile;
  readonly title: string | null;
  readonly pages: number | null;
  readonly units: Iterable<UnitIndexed>;
  readonly whole: boolean;
  readonly takes: boolean;
};
/** Takes the hold, a document, a reading begun and what the ladder says of its end, `null` where it is to be given up,
 *  and returns the text that would then be read, `null` where the document would be refused whole, for what is made of
 *  a text before the transaction that ends it. Of a reading of `pages` it is the whole document's; and of a first one
 *  begun again that has not come as far as what had landed, it is that (`endBody`). Internal: it applies no sight; the
 *  units are walked at once, with no waiting between them. */
export const bodyText: (
  landing: TextLanding,
  document: Id<string>,
  reading: ReadingId,
  finished: FinishedReading | null,
) => Outcome<BodyText | null, LandingOver> = end.bodyText;

/** How a landing ended: whether the text read now is newly so; the pages whose words are then others, `null` for all;
 *  and the reading held, `null` where it was refused whole. */
export type BodyEnded = {
  readonly took: boolean;
  readonly pages: readonly number[] | null;
  readonly reading: ReadingId | null;
};
/** Takes the hold, the open transaction, the call's context, a document, a reading begun, what the ladder says of its
 *  end, and, of one refused before any piece landed, what the document was judged to be, `null` for any other; and ends
 *  it as the table says; or refuses. One that is `stated` refuses the document whole where no other body is told, and
 *  is else an attempt that changed nothing, as is one of `pages` that gave no page words. Where a first reading begun
 *  again ends before it has come as far as what had landed, it is such an attempt, and what had landed ends with it as
 *  the first reading: it `took`, and what it never came to is its `rest`, unread. It writes the account of each
 *  (`readingsOf`), an attempt's with why it took no place; how the reading compares with the one before; and its row in
 *  `readingsAfter`, where an attempt has none. Where a body gives way the index is told what went and which is current.
 *  The listener is told that a first reading ended, or which reading took which one's place. The caller writes with it
 *  what the kind's reader found (`landKind` of `intake/interpretation`), the digest and its own row. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const endBody: (
  landing: TextLanding,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingId,
  finished: FinishedReading,
  profile: DocumentProfile | null,
) => Outcome<BodyEnded, LandingOver | DocumentUnknown | DocumentNotInUse> = end.endBody;

/** Takes the hold, the open transaction, a document, a reading begun, why nobody goes on with it and a profile as
 *  `endBody` takes one, and gives it up as the table says; or refuses where it is landing no more. A first reading of
 *  which nothing had landed is refused with that why; one of `pages` ends with what it gave. It writes and calls what
 *  `endBody` does, and is allowed while the document is out of use. */
export const giveUpBody: (
  landing: TextLanding,
  tx: Transaction,
  document: Id<string>,
  reading: ReadingId,
  why: NonNullable<FinishedReading["cut"]>,
  profile: DocumentProfile | null,
) => Outcome<BodyEnded, LandingOver> = end.giveUpBody;

/** Takes the hold, and returns the landings of `pages` that a team's copy put back left open, for `acquisitionRebuild` of
 *  `intake/acquisition`, which gives each up, its kind read anew, once its document is in use. */
export const openLandings: (
  landing: TextLanding,
) => Iterable<{ readonly document: Id<string>; readonly reading: ReadingId }> = land.openLandings;

/** What a request for one picture beside a document's text gave: the picture, by its place; the reading it stood beside
 *  as the engine was asked; the request, by who asked; what the engine read, or why nothing was; and whether the file
 *  was held to its digest. */
export type PictureGave = {
  readonly picture: Extent;
  readonly reading: ReadingId;
  readonly asked: ReadingAsked;
  readonly read:
    | PictureRead
    | { readonly ok: false; readonly unread: PictureUnread; readonly refusal: string | null; readonly producer: null };
  readonly digestChecked: boolean;
};
/** Takes the hold, the open transaction, the call's context, a document and what one picture gave, and lands it: words
 *  become a unit of their own after what shows the picture, in place of any read there before; no words change nothing
 *  but what is said of the picture (`triedSince`); and either way the try is kept. It refuses while a reading of the
 *  document is landing, for a picture the text shows no more, and, by `landing_over`, where another reading is held
 *  than the one named or the request has ended. A second try of one request for one picture writes nothing. The index
 *  and the listener are told of it. */
export const landPicture: (
  landing: TextLanding,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  gave: PictureGave,
) => Outcome<true, LandingOver | DocumentUnknown | DocumentNotInUse | NoText | ReadingUnderWay | PictureAbsent> =
  picture.landPicture;
/** Takes the hold, the open transaction, a document and a request for pictures of it, and writes in `readingsAfter`
 *  that it ended, whatever it gave; told again of the same request it writes nothing. */
export const endPictures: (landing: TextLanding, tx: Transaction, document: Id<string>, asked: ReadingAsked) => void =
  picture.endPictures;

/** Takes the hold, a document and the pages asked for again, and returns the reading held, or what has landed of a
 *  first one, as the ladder begins from it, with the text of those of the pages that hold only a number of their own, a
 *  page half landed being unread in it; `null` where none is held. Internal: it applies no sight. */
export const heldForReading: (
  landing: TextLanding,
  document: Id<string>,
  pages: readonly number[],
) => HeldReading | null = land.heldForReading;

/** How a page of the reading held stands, for whoever judges what can be read again: what words of it are held; whether
 *  a later reading may read what it lacks, and how: `picture`, by the OCR worker or a model, from its picture; `whole`,
 *  by a reading of the whole document, being the file's own text; `null` where it lacks nothing that one may read;
 *  whether it is a picture, which an engine can be asked for though it was read; who read it; and why it is unread,
 *  `null` where it is not. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PageStands = {
  readonly page: number;
  readonly words: "all" | "some" | "half" | "none";
  readonly lacks: "picture" | "whole" | null;
  readonly isPicture: boolean;
  readonly producers: readonly PageProducer[];
  readonly why: PageUnread | "no-pdf-worker" | null;
};
/** Takes the hold and a document, and returns how each page of the reading held stands, in order; none for one without
 *  pages, or of which none is held. Internal: it applies no sight. */
export const pagesStand: (landing: TextLanding, document: Id<string>) => Iterable<PageStands> = land.pagesStand;

/** How a picture beside the text stands, for the same: its place; whether its words are held; whether asking may read
 *  what is not; and whether it can be asked for here now, as `PictureShown` says. */
export type PictureStands = {
  readonly picture: Extent;
  readonly read: boolean;
  readonly owed: boolean;
  readonly askable: PictureShown["askable"];
};
/** Takes the hold and a document, and returns how each picture beside the text of the reading held stands, in the
 *  document's order. Internal: it applies no sight. */
export const picturesStand: (landing: TextLanding, document: Id<string>) => Iterable<PictureStands> =
  picture.picturesStand;

/** Takes the hold, the open transaction, the call's context and a document that came into use or went out of it, and
 *  tells the index which reading a search answers from now (`current`), `null` where the document is out of use or
 *  holds no text. It is judged as it is called, so a change told late or twice does no harm. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const tellIndex: (landing: TextLanding, tx: Transaction, ctx: CallContext, document: Id<string>) => void =
  land.tellIndex;

/** Takes the hold, the open transaction and a document whose bytes were found altered, or which turned out to be a
 *  register's file, and clears what was read of it, any landing and what the index holds. Where it was read, the
 *  listener is told at once for what was cited from it, as the document may never be read again, and `readingsAfter`
 *  has a row. The accounts of its past readings stay. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const voidText: (landing: TextLanding, tx: Transaction, document: Id<string>) => void = clear.voidText;
