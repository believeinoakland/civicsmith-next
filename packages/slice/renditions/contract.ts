// The contract of `slice/renditions`: what is made from a document and is never evidence. A picture of a part, and a
// translation, both made and not kept; members' marks on photos; the copies that travel in a published case and what
// they cover; what of a person stands in a document; and the seal of an original's fingerprint.
//
// The pieces themselves, how far each can be trusted, and members' own accounts are `slice/content`'s. For now this
// contract only passes items on from `slice/content`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Contents as Renditions } from "@civicsmith/slice-content";

// ---- a part as a picture ----

export type { NotPictured, PictureShown, PictureUnmade } from "@civicsmith/slice-content";
export { pictureOf } from "@civicsmith/slice-content";

// ---- reading a passage in a member's language ----

export type {
  LanguageMalformed,
  NoTranslator,
  NothingToTranslate,
  Translated,
  TranslationAsk,
  TranslationOver,
  Translator,
  TranslatorRegistered,
  WordsNotKept,
} from "@civicsmith/slice-content";
export { registerTranslator, TRANSLATED_MAX, translateContent } from "@civicsmith/slice-content";

// ---- photos: what a published copy covers ----

export type {
  AreaMalformed,
  AreaShows,
  CopyUnmade,
  MarkedArea,
  MarkId,
  MarkUnknown,
  MarkWithdrawn,
  NotAPhoto,
  PhotoCopy,
  PhotoCopyStands,
  PhotoMark,
  PhotoShown,
  StaffReasonMissing,
} from "@civicsmith/slice-content";
export { MARK_AREAS_MAX, markPhoto, photoMarks, withdrawMark } from "@civicsmith/slice-content";

// ---- how a document travels in a published case ----

export type { CarriageStated, Carried, ContainerCarried, CopyUnknown } from "@civicsmith/slice-content";
export { carriageLapsed, carry, howItTravels, readCopy } from "@civicsmith/slice-content";

// ---- what of a person stands in a document ----

export type {
  CoveredCopy,
  CoverRefused,
  CoverUnmade,
  NeverSealed,
  NotLookedThrough,
  OriginalSeal,
  PrintedDetail,
  PrintedDetails,
  ToCover,
} from "@civicsmith/slice-content";
export {
  coverDocument,
  coveredText,
  originalSeal,
  originalShown,
  printedDetails,
  tellsCovered,
} from "@civicsmith/slice-content";
