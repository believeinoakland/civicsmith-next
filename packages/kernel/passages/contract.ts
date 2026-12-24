// The contract of `kernel/passages`: whether a passage of a document can be cited. What a passage names, whether it is
// held and may be seen, and whether a newer document holds it; the two readers that answer it; and what rests on
// documents that are about to be limited to projects.
//
// The bundle, its versions, who cites it and every write are `kernel/record`'s. For now this contract only passes items
// on from `kernel/record`: each is declared, explained, bound and started in that package, and this one keeps and
// starts nothing. Whoever needs one of these items takes it from here.

// ---- the handles ----

export type { RecordHold as PassagesHold, RecordKernel as Passages } from "@civicsmith/kernel-record";

// ---- passages ----

export type {
  DocumentNotInUse,
  DocumentVersion,
  NewerDocument,
  NewerDocumentsReader,
  NewerDocumentsReaderRegistered,
  NotCitable,
  NotCitableYet,
  ObservationWithdrawn,
  PassageRead,
  PassageReader,
  PassageReaderRegistered,
  PassagesUnreadable,
  PassageUnknown,
} from "@civicsmith/kernel-record";
export { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-record";

// ---- what is kept beside the record, and rests on what is to be restricted ----

export type {
  KeptOnDocuments,
  LimitAsked,
  OutsideReader,
  RestingReader,
  StandsOutside,
} from "@civicsmith/kernel-record";
export { documentOutside, outsideTogether, restingOutside, standsOutside } from "@civicsmith/kernel-record";
