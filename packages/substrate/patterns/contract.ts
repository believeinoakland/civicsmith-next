// The contract of `substrate/patterns`: the machine's shipped patterns. A pattern is a computation shipped as data, which
// the machine runs on its own over the held uses of powers: the shipped patterns, the false-alarm rate each version was
// measured at, whether each is switched on for a project, and what a run found, which reaches members only as
// "Noticed", from a version whose rate is recorded and low enough.
//
// A member's own recipe over the same data is a calculation of `substrate/analysis`. For now this package declares
// itself, and has nothing of its own beyond that: every other item is passed on from `substrate/analysis`, where it is
// declared, explained, bound and started, and where what it holds is kept. Whoever needs one of these items takes it
// from here, by this package's own handle.

import type { MeaningScope, OwnerReadings, PackageDeclaration } from "@civicsmith/kernel-store";
import type { Analysis } from "@civicsmith/substrate-analysis";
import { PATTERNS_PACKAGE as PATTERNS_PACKAGEImpl } from "./src/declare.ts";
import { PATTERNS_READINGS as PATTERNS_READINGSImpl } from "./src/readings.ts";

// ---- ids ----

export type { PatternId } from "@civicsmith/substrate-analysis";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below hold is in `substrate/analysis`'. */
export const PATTERNS_PACKAGE: PackageDeclaration<MeaningScope> = PATTERNS_PACKAGEImpl;

/** What this package's rows name, for an export: no table yet, since it has none. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PATTERNS_READINGS: OwnerReadings = PATTERNS_READINGSImpl;

/** This package's handle. It has no start of its own yet: for now it is `substrate/analysis`' own handle, which
 *  `startAnalysis` answers, and nothing here takes it, since what is passed on is asked for by op. */
export type Patterns = Analysis;

// ---- the machine's patterns ----

export type {
  GateMalformed,
  NotAContributor,
  NotAnAdministrator,
  Pattern,
  PatternResult,
  PatternUnknown,
} from "@civicsmith/substrate-analysis";
export { patternResults, patterns, recordPatternGate, switchPattern } from "@civicsmith/substrate-analysis";
