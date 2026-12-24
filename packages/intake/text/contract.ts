// The contract of `intake/text`: what was read of a document, as it is kept. Its readings, current and past; its units,
// pages, lines and pictures; what was not read, and why; what stands beside the text; the passages others cite; and the
// slots of what follows a reading, the text index among them.
//
// What the text means, and the work of reading, are `intake/interpretation`'s and `intake/acquisition`'s. For now this
// contract only passes items on from `intake/acquisition`: each is declared, explained, bound and started in that
// package, and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Acquiring as TextKeeping } from "@civicsmith/intake-acquisition";

// ---- binding ----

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
