// The contract of `intake/text`: what was read of a document, as it is kept. Its readings, current and past; its units,
// pages, lines and pictures; what was not read, and why; what stands beside the text; the passages others cite; and the
// slots of what follows a reading, the text index among them.
//
// What the text means, and the work of reading, are `intake/interpretation`'s and `intake/acquisition`'s. For now this
// contract has its own declaration, start and handle, and passes the rest on from `intake/acquisition`: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.

import type { Acquiring } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { TEXT_PACKAGE as TEXT_PACKAGEImpl } from "./src/declare.ts";
import { TEXT_READINGS as TEXT_READINGSImpl } from "./src/readings.ts";
import { startText as startTextImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus and its dependencies. It has no table and
 *  no id kind yet: what the items below read is in `intake/acquisition`'s. */
export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = TEXT_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const TEXT_READINGS: OwnerReadings = TEXT_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read documents' text or follow it. For now
 *  it is acquisition's own. */
export type TextKeeping = Acquiring;

/** What this package is given at startup: its store handle; the handles of capture, of what is withheld, of file safety
 *  and of acquisition, by which the items below are served for now; whether the team's copy has an OCR worker; its holds
 *  on ops and the record; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type TextStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly acquiring: Acquiring;
  readonly ocr: boolean;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns its handle, which is acquisition's own, since every item passed on here
 *  reads what acquisition keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `startAcquisition` of `intake/acquisition` and before `startInterpretation` of
 *  `intake/interpretation`. */
export const startText: (start: TextStart) => Outcome<TextKeeping, never> = startTextImpl;

export type { AcquisitionPage, RegistrationRefused, TextLookBound } from "@civicsmith/intake-acquisition";
export { ACQUISITION_PAGE_MAX } from "@civicsmith/intake-acquisition";

// ---- where a document's text stands ----

export type {
  ChainShown,
  DocumentProfile,
  NoChain,
  ReadingAsked,
  ReadingHeld,
  ReadingId,
  TextComplete,
} from "@civicsmith/intake-acquisition";

// ---- what was not read ----

export type {
  NoText,
  PageShown,
  PictureShown,
  PictureTry,
  PictureUnread,
  ReadingPast,
  TextNotRead,
  TextWaiting,
  UnreadItem,
} from "@civicsmith/intake-acquisition";
export { pagesOf, picturesOf, pictureTriesOf, readingsOf, unreadOf } from "@civicsmith/intake-acquisition";

// ---- reading the text ----

export type {
  PlaceFinding,
  PlaceMalformed,
  PlaceOutside,
  PlaceRefused,
  ReadKind,
  UnitNumber,
  UnitShown,
} from "@civicsmith/intake-acquisition";
export { ASSISTANT_READS, linesOf, readText, unitsNamed } from "@civicsmith/intake-acquisition";

// ---- what a document holds beside its text ----

export type { BesideItem } from "@civicsmith/intake-acquisition";
export { besideText } from "@civicsmith/intake-acquisition";

// ---- reading again ----

export type { NoOcrWorker, PictureAbsent, PictureNotReadable, ReadingUnderWay } from "@civicsmith/intake-acquisition";

// ---- for what cites a document ----

export type { CitedFacts, PassageOver, PassagePart, PassageText, PlaceNotText } from "@civicsmith/intake-acquisition";
export { citedFacts, passageParts, passageText, textReader } from "@civicsmith/intake-acquisition";

// ---- the slots that follow a reading ----

export type {
  AcquisitionFeedPosition,
  ReadingChanged,
  ReadingListener,
  ReadingListenerRegistered,
  ReadingReplaced,
  RegisterFiles,
  RegisterFilesRegistered,
  TextIndex,
  TextIndexRegistered,
  UnitIndexed,
  UnitsHeld,
  UnitsPosition,
} from "@civicsmith/intake-acquisition";
export {
  captureAsked,
  forgetText,
  readingsAfter,
  registerReadingListener,
  registerRegisterFiles,
  registerTextIndex,
  unitsHeld,
} from "@civicsmith/intake-acquisition";
