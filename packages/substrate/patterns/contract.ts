// The contract of `substrate/patterns`: the machine's shipped patterns. A pattern is a computation shipped as data, a
// recipe in `found/calc`'s closed grammar with its denominator and its cited derivation, which the machine runs on its
// own over the held uses of powers. It holds the false-alarm rate each version was measured at, whether each is
// switched on for a project, and what a run found, apart from every fact; a result reaches members only as "Noticed",
// from a version whose rate is recorded and low enough. A member's own recipe over the same data is a calculation of
// `substrate/analysis`, of which this package takes one type alone. It offers no reader of what rests on a document
// about to be limited, since a result is made anew at each run and is shown only with all it rests on, and to who reads
// that as the run did. Team-wide, in the meaning scope; the switches are rows keyed by project.

import type { Recipe } from "@civicsmith/found-calc";
import type { PositionReader } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { Value } from "@civicsmith/substrate-analysis";
import type { ArgumentsMalformed } from "@civicsmith/substrate-datasets";
import type { AsJson, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type { ContributeReader } from "@civicsmith/substrate-money";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Time } from "@civicsmith/substrate-time";
import {
  PATTERNS_PACKAGE as PATTERNS_PACKAGEImpl,
  patternResults as patternResultsImpl,
  patterns as patternsImpl,
  recordPatternGate as recordPatternGateImpl,
  switchPattern as switchPatternImpl,
} from "./src/declare.ts";
import { patternNoticedBy as patternNoticedByImpl } from "./src/patterns.ts";
import { PATTERNS_READINGS as PATTERNS_READINGSImpl } from "./src/readings.ts";
import { startPatterns as startPatternsImpl } from "./src/start.ts";

// ---- ids ----

/** A pattern's id: lower-case words joined by underscores, as it ships. */
export type PatternId = Branded<string, "PatternId">;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
export const PATTERNS_PACKAGE: PackageDeclaration<MeaningScope> = PATTERNS_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table that travels: no file, text or history. Each
 *  does in both kinds of a team's copy, since none holds what a source gave of itself, the results marked for
 *  administrators alone; when the patterns last ran never leaves, and has no reading. The composition root registers it
 *  with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PATTERNS_READINGS: OwnerReadings = PATTERNS_READINGSImpl;

/** This package's handle: given by the composition root to the slice that reads what one pattern found. */
export type Patterns = Branded<object, "Patterns">;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of time and obligations, which hold the uses of powers; the contribute reader; the reader of a caller's position in
 *  a project, which alone says who has joined one; and the clock. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type PatternsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers one consumer with `kernel/scheduler`, `patterns` (it runs the shipped
 *  patterns within its budget into their own results, idempotently); provides every op below; and returns the handle,
 *  or refuses. A result has no id anything can cite. Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate
export const startPatterns: (
  start: PatternsStart,
) => Outcome<
  Patterns,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startPatternsImpl;

// ---- the machine's patterns ----

/** A shipped pattern: its id and version, its label, the population it gathers, its denominator (for a pattern about
 *  an office, defined by the registry: the office's held items it counts out of) and its cited derivation, its recipe
 *  in the closed grammar, and its gate (the false-alarm rate an administrator recorded on a
 *  named gold set), or `null` while unmeasured. Data-defined; its results are signals, never facts. */
// canon:kr6s0g — Pattern, the machine's
// canon:tm2vfh — A pattern the machine runs on its own is data-defined, with a denominator and a cited derivation
// canon:r6raqx — A pattern about an office carries a denominator defined by the registry
export type Pattern = {
  readonly id: PatternId;
  readonly version: number;
  readonly label: string;
  readonly population: string;
  readonly denominator: string;
  readonly derivation: string;
  readonly recipe: AsJson<Recipe>;
  readonly gate: { readonly goldSet: string; readonly falseAlarmRate: string; readonly by: Actor } | null;
};

/** One result of a pattern: the pattern and version; what it attaches to, a pattern over facts (`null`) or a
 *  transaction (an event, a money fact or an occurrence), never a person or an organisation; its value; its
 *  denominator, which says it is a sample when gathering stopped at its bound and gives the whole where the whole was
 *  counted; its derivation; the ids it rests on, a use of a power by its event and the power, in the order of the ids,
 *  which tells of no day; and `found`, when a run
 *  first raised it as it stands: one over other rows, one that answers otherwise, and one that comes back after a run
 *  that did not raise it, is found anew. Labeled the machine's and held apart from every fact, in this package's own
 *  rows: the hypothesis layer is `slice/understanding`'s, which lists what was noticed for a project by
 *  `patternResults`, reads one pattern's by `patternNoticedBy`, and places them there, since no substrate package
 *  imports a slice. The record's gate refuses any fact, claim or leg citing a result. It reaches members as "Noticed",
 *  a question with its derivation shown, never a violation. */
// canon:bxa6qk — Signal, a machine's judgment-like output
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
// canon:qeqmja — When a pattern's gathering stops at its bound, its denominator says it is a sample
// canon:ged3aq — A pattern's result is never a fact, never cited by a claim, and never moves a grade or a finding
// canon:30kbnz — A pattern is raised as a question with its derivation shown, never as a violation
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
export type PatternResult = {
  readonly pattern: PatternId;
  readonly version: number;
  readonly subject: Id<string> | null;
  readonly value: Value;
  readonly denominator: { readonly counted: number; readonly sample: boolean; readonly whole: number | null };
  readonly derivation: string;
  readonly restsOn: readonly Id<string>[];
  readonly found: Instant;
};

/** No shipped pattern has that id, or that version. */
export type PatternUnknown = "pattern_unknown";
/** The caller has not joined the project, though custody may show it to them, or does not hold contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type NotAContributor = "not_a_contributor";
/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";
/** The rate is not a share from 0 to 1, or the gold set is not named, or either is written in more than 200
 *  characters. */
export type GateMalformed = "gate_malformed";

/** Takes nothing, and answers every shipped pattern's current version, with its gate. */
export const patterns: Op<Record<never, never>, readonly Pattern[], never, "look"> = patternsImpl;

/** Takes a pattern, a named gold set and the false-alarm rate measured on it, and records the pattern's gate, as an
 *  administrator's act; a later measurement governs, the earlier kept. It carries no rung, on the ground of an
 *  observation. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export const recordPatternGate: Op<
  { readonly pattern: string; readonly goldSet: string; readonly falseAlarmRate: string },
  { readonly pattern: PatternId; readonly version: number; readonly open: boolean },
  ArgumentsMalformed | NotAnAdministrator | PatternUnknown | GateMalformed,
  "authored"
> = recordPatternGateImpl;

/** Takes a pattern, a project and on or off, and switches the pattern for that project, as the caller's act, kept as a
 *  row keyed by the project; the latest act governs, and with no act a pattern is on. Admitted to a joined participant
 *  holding contribute. Rung: reversible, by switching it again. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
export const switchPattern: Op<
  { readonly pattern: string; readonly project: string; readonly on: boolean },
  { readonly pattern: PatternId; readonly project: Id<string>; readonly on: boolean },
  ArgumentsMalformed | PatternUnknown | NotAContributor,
  "authored"
> = switchPatternImpl;

/** Takes a project, a pattern (or `null` for every one), a position and a limit (at most 500), and answers a page of
 *  results of the patterns switched on for it: only from a version whose recorded false-alarm rate is at most 20%, and
 *  only results resting on rows the call may see and reads as the run did (an act's kind may be stated by a document it
 *  may not see), every other withheld whole and not counted. A position is that of a
 *  result the call may see, telling nothing of any withheld; once a run has replaced that result it is refused, and the
 *  reader begins again. A member's own recipe
 *  over the same data is an ordinary calculation and is not gated. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
// canon:9wcqqv — A member's own recipe over the same data is an ordinary calculation and is not gated
export const patternResults: Op<
  { readonly project: string; readonly pattern: string | null; readonly after: string | null; readonly limit: number },
  Page<PatternResult>,
  ArgumentsMalformed | PatternUnknown | PositionMalformed,
  "look"
> = patternResultsImpl;

/** Takes the handle, the call's context, a project, one pattern at one version, a position and a limit (at most 500),
 *  and answers a page of that version's results, exactly those that `patternResults` answers the call for the project,
 *  the latest `found` first, and, of those found at one instant, in the order of their keys. The position tells nothing
 *  of those withheld; one naming a result not shown to the call, or no longer raised, is refused as one never made.
 *  Read by `slice/understanding` where it opens one finding, for all that the finding gathers; the findings of a
 *  project it lists by `patternResults`. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:m3nb22 — A count is a disclosure
export const patternNoticedBy: (
  patterns: Patterns,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly pattern: PatternId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
) => Outcome<Page<PatternResult>, ArgumentsMalformed | PatternUnknown | PositionMalformed> = patternNoticedByImpl;
