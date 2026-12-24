// The contract of `intake/interpretation`: what a document's text means. What the reader of its kind found, and which
// documents name something; the parts interpreted, and for whom; the readings a machine proposes and those members
// state; and what changed between two captures of one address.
//
// The text itself is `intake/text`'s, and the work of reading is `intake/acquisition`'s. For now this contract only
// passes items on from `intake/acquisition`: each is declared, explained, bound and started in that package, and this
// one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Acquiring as Interpreting } from "@civicsmith/intake-acquisition";

// ---- binding ----

export type { ViewReader } from "@civicsmith/intake-acquisition";

// ---- the choice: what is always read, and what only when asked ----

export type { AlwaysRead, InterpretKind } from "@civicsmith/intake-acquisition";
export { WHAT_IS_READ } from "@civicsmith/intake-acquisition";

// ---- where a document's text stands ----

export type { KindTold, KindUntold } from "@civicsmith/intake-acquisition";
export { kindsTold } from "@civicsmith/intake-acquisition";

// ---- what a document says ----

export type { ContentUnread, DocumentNaming, Named } from "@civicsmith/intake-acquisition";
export { contentOf, contentRead, documentsNaming } from "@civicsmith/intake-acquisition";

// ---- interpreting a part ----

export type {
  CellShown,
  CellsUnreadable,
  InterpretedFor,
  InterpretedPart,
  InterpretStands,
  NotCells,
  PartNotInterpreted,
  PartProposed,
  PurposeWordsReader,
  PurposeWordsRegistered,
  WordsUnreadable,
} from "@civicsmith/intake-acquisition";
export {
  cellsIn,
  interpretCited,
  interpretedParts,
  interpretPart,
  openPart,
  PART_ASK_ID,
  proposedParts,
  registerPurposeWords,
} from "@civicsmith/intake-acquisition";

// ---- readings a machine proposes, and readings members state ----

export type {
  ContentRefused,
  NameGrade,
  NameStated,
  NamesRefused,
  PartsToInterpret,
  ProgramMisstated,
  ProposalUnknown,
  ReadingContent,
  ReadingProposal,
  ReadingProposed,
  ReadingTaken,
  ReadingUptake,
  ReadingWork,
  Stands,
  StatedReading,
  StatedReadingId,
  StatedUnknown,
  StatedWithdrawn,
  TableCellStated,
} from "@civicsmith/intake-acquisition";
export {
  acceptReading,
  askForReading,
  CLEANED_MAX,
  declineReading,
  NAMES_MAX,
  openReadingProposals,
  PARTS_MAX,
  proposeReading,
  READING_WORK,
  statedReadings,
  stateReading,
  TABLE_CELLS_MAX,
  withdrawStated,
} from "@civicsmith/intake-acquisition";

// ---- two captures of one address ----

export type { AddressesDiffer, ChangeShown } from "@civicsmith/intake-acquisition";
export { compareCaptures } from "@civicsmith/intake-acquisition";
