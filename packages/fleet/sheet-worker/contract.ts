// The contract of `fleet/sheet-worker`: the spreadsheet worker, a program beside the main program that recomputes every
// formula of a captured workbook with its own pinned engine. The main program names a captured file by its key and its
// digest; the worker reads the bytes from the file store itself, holds them to the digest, and answers each formula
// cell's value, or refuses with a code saying why the workbook is not recomputed here. It compares nothing with the
// values the file cached and judges nothing. This module is what the main program imports: the requests and answers,
// and a typed client over the binding it holds. It never reaches the engine; the worker's own entry is `src/worker.ts`,
// which only the bundler reads.

import type { BoundKey } from "@civicsmith/found-runtime-limits";
import { sheetWorkerClient as sheetWorkerClientImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";
import { pinnedEngine as pinnedEngineImpl } from "./src/pinned-engine.ts";

// ---- which build and which engine ----

/** An engine build: the engine's name, its version (the commit of its source it was built from), and the length and
 *  SHA-256 of its compiled bytes. */
export type EngineBuild = {
  readonly name: string;
  readonly version: string;
  readonly wasmBytes: number;
  readonly wasmSha256: string;
};

/** The engine this package's source carries. A worker already deployed may be another build: what it runs is what its
 *  answers say. */
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
export const pinnedEngine: EngineBuild = pinnedEngineImpl;

/** Who answered, as every answer of the worker's says it: the worker's own version as its running build was given it
 *  (`null` when it was given none), and the engine that build is pinned to. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
export type AnsweredBy = { readonly build: string | null; readonly engine: EngineBuild };

// ---- the request ----

/** What to recompute: a captured workbook by its key in the file store, as the caller composes it (the worker knows no
 *  layout of the store), and by its digest, the SHA-256 of its bytes as 64 lower-case hexadecimal characters. */
export type RecomputeRequest = { readonly key: string; readonly digest: string };

// ---- a workbook recomputed ----

/** Why the engine could not compute a cell, by the error it gave; each is of the cell's own formula or of the one its
 *  error came from. */
export type CellCause =
  /** The formula calls a function the engine does not hold; `function` names it. */
  | "unsupported-function"
  /** The formula uses a defined name that stands for something other than one cell, one range or a LAMBDA, such as a
   *  constant or a formula, or names a whole table; the engine takes neither. */
  | "unsupported-name"
  /** The engine cannot read the formula, or cannot evaluate it as it is written: an error no other program gives. */
  | "unsupported-formula"
  /** The formula takes one cell of a range by implicit intersection, and the engine found none there. */
  | "implicit-intersection"
  /** The formula depends on itself, as in a workbook built to iterate, or on a cell that does. */
  | "circular"
  /** The engine holds the function and does not implement what is asked of it. */
  | "not-implemented"
  /** Nothing marks the error as this engine's own: it may be the error every spreadsheet program gives. */
  | "undetermined";

/** A value the engine computed, as text: a number as the shortest decimal that reads back to the engine's own value,
 *  never rounded further; a boolean as `TRUE` or `FALSE`; text as it is. */
export type CellValue = { readonly kind: "number" | "text" | "boolean"; readonly value: string };

/** A cell the engine could not compute: the engine's own error (`#NAME?`, `#CIRC!` and the like, `non-finite` for a
 *  number with no decimal form, or `unevaluated`), its cause, the function that is not held (`null` for any other
 *  cause), the cell the error came from where that is another cell (`Sheet!A1`; always `null` where the cause is
 *  `circular` or `undetermined`), and the engine's own message, a diagnostic in its words (`null` for none). It is no
 *  disagreement with the file, except that an `undetermined` error may be one. */
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
export type CellError = {
  readonly kind: "error";
  readonly error: string;
  readonly cause: CellCause;
  readonly function: string | null;
  readonly via: string | null;
  readonly message: string | null;
};

/** Why a result may not be the workbook's own, though the engine gave it: the formula, or a cell it rests on, asks what
 *  the engine does not compute, and the result was reached past that, as `IFERROR` does. It names the cause, the
 *  function not held (`null` for any other cause), and the cell where it arose, where that is another. A doubted result
 *  that agrees with the file agrees; one that differs is no disagreement, but a cell the engine cannot compute. One case
 *  is not seen: a formula that passes over its own `not-implemented` error. */
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
export type CellDoubt = {
  readonly cause: Exclude<CellCause, "undetermined">;
  readonly function: string | null;
  readonly via: string | null;
};

/** One formula cell: its sheet's name and A1 address; its formula as the engine read it; whether it is volatile, which
 *  it is when it, a defined name it uses or a cell it rests on, however far, calls `NOW`, `TODAY`, `RAND`,
 *  `RANDBETWEEN`, `RANDARRAY`, `OFFSET`, `INDIRECT`, `CELL` or `INFO`; what the engine made of it; and why that is in
 *  doubt (`null` for no doubt, and for an error whose cause is determined). */
export type RecomputedCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly formula: string;
  readonly volatile: boolean;
  readonly result: CellValue | CellError;
  readonly doubt: CellDoubt | null;
};

/** How many formula cells there are, how many of them are errors, how many in doubt and how many volatile, and how many
 *  further cells hold an array formula's spilled values: those are not listed, their formula is, at its anchor. */
export type RecomputeCounts = {
  readonly formulaCells: number;
  readonly errors: number;
  readonly doubted: number;
  readonly volatile: number;
  readonly spillCells: number;
};

/** A workbook recomputed whole: every formula cell once, in the order of its sheet, then row, then column; the counts;
 *  and whether the workbook carries macros, which were not run. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export type Recomputed = AnsweredBy & {
  readonly ok: true;
  readonly macrosPresent: boolean;
  readonly counts: RecomputeCounts;
  readonly cells: readonly RecomputedCell[];
};

// ---- the worker's refusals ----

/** Why a request, sound or not, reached no workbook. */
export type RequestCode =
  /** Recomputing is off on this instance until an administrator turns it on. Nothing was read. */
  // canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
  | "not-enabled"
  /** The worker was installed without its binding to the file store. */
  | "store-not-bound"
  /** The file store holds no file under that key. */
  | "file-not-found"
  /** The file store failed while the file was read; the same request may succeed later. */
  | "file-unreadable"
  /** The bytes held under that key do not have the digest given: they are not the capture. Nothing was recomputed. */
  | "digest-mismatch";

/** The request is not one this contract describes: `field` names the first part found wrong, in the order listed. Nothing
 *  was read. */
export type RequestMalformed = { readonly code: "request-malformed"; readonly field: "body" | "key" | "digest" };

/** Why the engine of a running worker cannot be used. */
export type EngineFault =
  /** The worker was installed without its engine as a compiled module. */
  | "not-a-module"
  /** The module is not the pinned engine: its exports, its named build or its length differ. */
  | "other-build"
  /** The module is the pinned engine and did not start. */
  | "not-started";

/** Why bytes are not a workbook the engine reads. */
export type NotAWorkbook =
  /** Not a ZIP container; an encrypted workbook is not one either. */
  | "not-a-zip"
  /** A ZIP container that declares no XLSX workbook part, or does not hold the one it declares. */
  | "not-xlsx"
  /** A part of the container could not be read. */
  | "part-unreadable";

/** A workbook over a limit of `found/runtime-limits`: what was measured (the captured file's bytes, before they are
 *  read; then the unzipped bytes of its parts, the cells of its worksheets, or the memory, in bytes, that recomputing it
 *  is estimated to need, from its formulas, cells and parts), the limit's code and figure, and the
 *  size, which is a floor where measuring stopped at the limit. Nothing of it was recomputed. */
export type OverLimit = {
  readonly code: "over-limit";
  readonly measure: "file-bytes" | "unzipped-bytes" | "cells" | "memory";
  readonly key: BoundKey;
  readonly limit: number;
  readonly size: number;
  readonly sizeIsFloor: boolean;
};

/** A workbook's setting that changes what its formulas give, and that the engine does not follow. */
export type UnsupportedSetting =
  /** Its dates are counted from 1904, so every date function would be 1,462 days out. */
  | "date-1904"
  /** It calculates with each number as its cell displays it, rounded, not as it is. */
  | "precision-as-displayed";

/** Why a workbook is not recomputed here. The worker checks for an absent engine, the file's size, its digest, a
 *  workbook, its other sizes, its external links and its settings, in that order, before the engine loads it, and
 *  answers the first that applies. A refused workbook is never partly recomputed. */
// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
export type WorkbookRefusal =
  /** The engine did not load as the pinned build, so no workbook is recomputed. */
  | { readonly code: "engine-absent"; readonly fault: EngineFault }
  | OverLimit
  /** The bytes are not a workbook the engine reads. */
  | { readonly code: "not-a-workbook"; readonly detail: NotAWorkbook }
  /** The workbook refers to other workbooks, whose values are not here, by their index, file or path: how many
   *  external-link parts, formulas and defined names do. No link is followed. */
  // canon:m378h9 — No macro in a workbook is run, and no external link is followed
  | {
      readonly code: "external-links";
      readonly parts: number;
      readonly formulas: number;
      readonly definedNames: number;
    }
  /** The workbook is set to calculate as the engine does not, so its results would differ for that alone. */
  | { readonly code: "setting-unsupported"; readonly setting: UnsupportedSetting }
  /** The engine refused the workbook or failed on it, while reading it in or while evaluating it; `message` is
   *  the engine's own diagnostic. */
  | {
      readonly code: "engine-failed";
      readonly stage: "load" | "evaluate";
      readonly message: string;
    }
  /** Loading took longer than the limit, so evaluating was not started. */
  | { readonly code: "time-limit"; readonly key: BoundKey; readonly limitMs: number; readonly elapsedMs: number };

/** A refusal the worker answered, and who answered. */
export type RecomputeRefused = AnsweredBy & { readonly ok: false } & (
    | { readonly code: RequestCode }
    | RequestMalformed
    | WorkbookRefusal
  );

/** The worker answers no such method and path: it and the main program are of builds whose requests differ. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type RouteUnknown = AnsweredBy & { readonly ok: false; readonly code: "route-unknown" };

// ---- the worker's version ----

/** What a running worker says of itself: who answers; why its engine cannot be used, asked of the engine itself and
 *  never assumed (`null` when it loads); whether recomputing is turned on; and the limits it holds a workbook to. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type VersionAnswer = AnsweredBy & {
  readonly ok: true;
  readonly worker: "sheet-worker";
  readonly fault: EngineFault | null;
  readonly enabled: boolean;
  readonly limits: {
    readonly bytes: number;
    readonly cells: number;
    readonly memory: number;
    readonly loadMs: number;
  };
};

// ---- the client the main program uses ----

/** Why a call over the binding brought no answer of the worker's to give. */
export type Unanswered =
  /** No worker answered: the call failed before an answer came back whole (`status` null), or the platform answered in
   *  the worker's place, with that HTTP status, as when it ended the worker past its CPU limit, or its memory limit
   *  where formulas make long texts or several large workbooks come at once. Asking again may succeed. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract: a worker of another build, most likely. Nothing of it is given. */
  | { readonly ok: false; readonly code: "answer-unreadable" };

/** The main program's binding to the worker, as the platform gives a service binding; the caller passes it in. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type SheetWorkerBinding = {
  fetch(
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string },
  ): Promise<{ readonly status: number; json(): Promise<unknown> }>;
};

/** The worker as the main program calls it. Every failure is a returned code: neither call throws. */
export type SheetWorkerClient = {
  /** Asks the worker to recompute a captured workbook; answers it recomputed whole, or why it is not recomputed here.
   *  Each call computes afresh, and changes nothing. */
  readonly recompute: (request: RecomputeRequest) => Promise<Recomputed | RecomputeRefused | RouteUnknown | Unanswered>;
  /** Asks the worker which build and which engine answer, and what state they are in. */
  readonly version: () => Promise<VersionAnswer | RouteUnknown | Unanswered>;
};

/** Takes the main program's binding to the worker and returns the client over it. What comes back is checked against
 *  this contract before it is given on. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const sheetWorkerClient: (binding: SheetWorkerBinding) => SheetWorkerClient = sheetWorkerClientImpl;

// ---- what an installation gives the worker ----

/** What an installation of the worker sets: the name of its one binding, to the file store, which it only
 *  reads; the names of its two settings, its version and the switch, with the one value that turns recomputing on;
 *  the CPU limit its workbook limits rest on; its cron lines, of which it has none; and the date and flags of the
 *  platform's behavior it runs under. */
export type WorkerConfiguration = {
  readonly captures: string;
  readonly version: string;
  readonly enabled: { readonly setting: string; readonly on: string };
  readonly cpuMs: number;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The worker's configuration, for the programs that bundle and install it. It names no instance's resource: which file
 *  store the binding reaches is the installation's. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:qjapzr — A fleet member holds no record and writes nothing to it
// canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
