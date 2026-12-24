// The contract of `substrate/datasets`: what is counted. Tables that members declare from captures, and their rows; the
// binding of a table's columns to money, and what was written from them; frozen sets of the record's ids, the draws
// from them, the visits to what was drawn and the estimate over them; and frozen tables of the uses of powers.
//
// What is computed (calculations, workbooks, the machine's patterns and what the assistant proposes) is
// `substrate/analysis`'s. For now this contract only passes items on from `substrate/analysis`: each is declared,
// explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs one of these items
// takes it from here.

// ---- the handle ----

export type { Analysis as Datasets } from "@civicsmith/substrate-analysis";

// ---- ids ----

export type { BindingKey, DrawKey, SetKey, TableKey } from "@civicsmith/substrate-analysis";

// ---- the ports the composition root binds ----

export type { CaptureOver, CaptureRead, CaptureReader, SourceExtent } from "@civicsmith/substrate-analysis";

// ---- the slots analysis declares ----

export type { HypothesisTest, SlotClosed } from "@civicsmith/substrate-analysis";

// ---- what analysis offers the slots of lower packages ----

export { bindingResolver, rosterSource } from "@civicsmith/substrate-analysis";

// ---- codes ----

export type {
  ArgumentsMalformed,
  CaptureUnknown,
  DateMalformed,
  DocumentNotInUse,
  EntityUnknown,
  FocusRefused,
  HypothesesUnreadable,
  HypothesisCited,
  NotAMember,
  PortRefused,
  TextMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-analysis";

// ---- tables ----

export type {
  CellUndetermined,
  CellWhy,
  Column,
  ColumnRole,
  FigureLocale,
  Resolves,
  SchemaRefused,
  Table,
  TableOver,
  TableRow,
  TableUnknown,
  ValidOn,
  Vintage,
} from "@civicsmith/substrate-analysis";
export { COLUMN_ROLES, declareTable, readTable, tableValidOn } from "@civicsmith/substrate-analysis";

// ---- money from tables ----

export type {
  BindingRolesRefused,
  BindingUnknown,
  IngestKey,
  IngestUnknown,
  MoneyBinding,
  MoneyIngest,
  ReasonMissing,
} from "@civicsmith/substrate-analysis";
export { adoptBinding, readMoneyIngest, writeMoneyFromTable } from "@civicsmith/substrate-analysis";

// ---- frozen sets, draws and visits ----

export type {
  DocumentUnknown,
  DrawRefused,
  Estimate,
  Finding,
  FrozenSet,
  FrozenUses,
  IdsOver,
  IdsRefused,
  ItemNotDrawn,
  NoneJudged,
  RecordedDraw,
  SetUnknown,
  TestimonyRefused,
  Visit,
} from "@civicsmith/substrate-analysis";
export { freezeSet, freezeUses, recordDraw, recordVisit, spotCheck } from "@civicsmith/substrate-analysis";
