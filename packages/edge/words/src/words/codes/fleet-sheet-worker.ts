// The words of `fleet/sheet-worker`'s codes, which a recompute of a member's spreadsheet carries (`Recompute` of
// `substrate/analysis`).

import type * as SheetWorker from "@civicsmith/fleet-sheet-worker";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** Why the worker refused a spreadsheet, or gave no answer, and why its engine could not compute a cell. */
type Met = Codes<
  | SheetWorker.RequestCode
  | At<SheetWorker.RequestMalformed, "code">
  | At<SheetWorker.RouteUnknown, "code">
  | At<SheetWorker.WorkbookRefusal, "code">
  | At<SheetWorker.Unanswered, "code">
  | SheetWorker.CellCause
>;

export const sheetWorker = vocabulary<Met>()({
  "not-enabled": "an administrator has not turned this program on",
  "store-not-bound": "the place where files are kept has not been joined to this program",
  "file-not-found": "the file is not where it should be",
  "file-unreadable": "the file could not be read just then",
  "digest-mismatch": "the file does not match its fingerprint",
  "request-malformed": "this program did not understand what it was asked",
  "route-unknown": "this program is of another version than the rest of your team's Civicsmith",
  "engine-absent": "the part of this program that does the working out did not start",
  "over-limit": "it is larger than this program takes",
  "not-a-workbook": "it is not a spreadsheet this program can read",
  "external-links": "it takes values from other files",
  "setting-unsupported": "it has a setting this program does not follow",
  "engine-failed": "the program failed on it",
  "time-limit": "it took too long",
  "worker-unreachable": "this program did not answer",
  "answer-unreadable": "this program's answer could not be read",
  circular: "it depends on itself",
  "implicit-intersection": "it takes one cell of several, and there is none there",
  "not-implemented": "this program does not do what its function is asked to",
  undetermined: "it gives an error, perhaps in every program",
  "unsupported-formula": "this program cannot read its formula",
  "unsupported-function": "it uses a function this program does not have",
  "unsupported-name": "it uses a name this program cannot follow",
});
