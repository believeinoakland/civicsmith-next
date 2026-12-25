// The contract of `substrate/datasets`: what is counted. Tables that members declare from captures, and their rows; the
// binding of a table's columns to money, and what was written from them; frozen sets of the record's ids, the draws
// from them, the visits to what was drawn and the estimate over them; and frozen tables of the uses of powers.
//
// What is computed is `substrate/analysis`'s: calculations, workbooks and what the assistant proposes; the machine's
// patterns are `substrate/patterns`'. For now this package declares itself, and has nothing of its own beyond that:
// every other item is passed on from `substrate/analysis`, where it is declared, explained, bound and started, and
// where what it holds is kept. Whoever needs one of these items takes it from here, by this package's own handle.

import type { MeaningScope, OwnerReadings, PackageDeclaration } from "@civicsmith/kernel-store";
import type { Analysis } from "@civicsmith/substrate-analysis";
import { DATASETS_PACKAGE as DATASETS_PACKAGEImpl } from "./src/declare.ts";
import { DATASETS_READINGS as DATASETS_READINGSImpl } from "./src/readings.ts";

// ---- ids ----

export type { BindingKey, DrawKey, SetKey, TableKey } from "@civicsmith/substrate-analysis";

// ---- the ports the composition root binds ----

export type { CaptureOver, CaptureRead, CaptureReader, SourceExtent } from "@civicsmith/substrate-analysis";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below hold is in `substrate/analysis`'. */
export const DATASETS_PACKAGE: PackageDeclaration<MeaningScope> = DATASETS_PACKAGEImpl;

/** What this package's rows name, for an export: no table yet, since it has none. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DATASETS_READINGS: OwnerReadings = DATASETS_READINGSImpl;

/** This package's handle: whoever asks for one of the items below gives it, and through it the slots below are filled.
 *  It has no start of its own yet: for now it is `substrate/analysis`' own handle, which `startAnalysis` answers. */
export type Datasets = Analysis;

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
