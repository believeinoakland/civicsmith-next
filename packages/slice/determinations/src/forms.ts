// What "what it rests on" and "how it stands" answer to the sections after them. Each is one fact's only holder: an
// act, a read, the consumer and the items ask it, and none works the same out again. All answer at once but
// `JudgeFinding`, so that they may be asked within a transaction.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { NormUnknown, PortionUnknown } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { Eyes, Showing } from "./eyes.ts";
import type { ConsequenceKept, DeterminationKept, DeterminationStated, NormKept, Pinned } from "./kept.ts";
import type { Questions, UnderQuestions } from "./questions.ts";
import type { FindingNamed } from "./spelling.ts";
import type { State } from "./state.ts";

// ---- a finding (`findings.ts`) ----

/** A finding judged as one to rest on: what names it, what it is, and the pin to keep of it. */
export type FindingJudged = { readonly named: FindingNamed; readonly rests: C.RestsOn; readonly pin: C.FindingPin };
/** Judges a finding newly named. An act asks it before its transaction, and `FindingNow` of the pin within it. */
export type JudgeFinding = (
  state: State,
  ctx: CallContext,
  project: unknown,
  asked: C.FindingAsked,
) => Promise<Outcome<FindingJudged, C.FindingRefused, OffendingItems>>;
/** What became of a pinned finding, by the table of its states. `newerEdition` only stirs. */
export type FindingNow = (
  state: State,
  pin: C.FindingPin,
) => {
  readonly named: FindingNamed;
  readonly rests: C.RestsOnHeld;
  readonly because: readonly C.Unsettled[];
  readonly newerEdition: boolean;
};
/** The pin of a finding as it stands now, for a look that keeps it; `isSeen`, whether the member who looks sees it. */
export type PinAnew = (state: State, pin: C.FindingPin, isSeen: boolean) => C.FindingPin;

// ---- the day of the act, and what a norm said then (`norms.ts`) ----

/** The day of an act in the team's zone: both ends of what the event gives, which are equal for a day. */
export type ActDay = { readonly first: string; readonly last: string } | "undated";
export type ActDayOf = (state: State, event: string) => ActDay;
/** What a norm's two owners answer for the day of the act, joined over both ends of it; or why neither could be asked,
 *  the call not seeing the norm or the portion, or the portion being held no more. */
export type NormThen = {
  readonly inForce: NonNullable<C.NormShown["inForce"]>;
  readonly binds: NonNullable<C.NormShown["binds"]>;
};
export type NormThenOf = (
  state: State,
  ctx: CallContext,
  norm: { readonly norm: string; readonly portion: C.NormShown["portion"] },
  act: { readonly event: string; readonly office: string },
  day: ActDay,
) => Outcome<NormThen, NormUnknown | PortionUnknown>;
/** What a call is told of it, each `null` where it is withheld. */
export type NormTold = { readonly [K in keyof NormThen]: NormThen[K] | null };
export type NormToldOf = (
  state: State,
  ctx: CallContext,
  norm: Parameters<NormThenOf>[2],
  act: Parameters<NormThenOf>[3],
) => NormTold;
/** Why `determine` refuses a norm with an outcome, by what its owners answer, or `null`. A norm that stands in a
 *  determination has fallen where this refuses it. */
export type NormFallsBy = (
  norm: string,
  then: NormThen,
  outcome: C.NormOutcome,
) => C.NormNotInForce | C.NormNotBinding | C.NormBindingUndetermined | null;

// ---- how a determination stands (`standing.ts`) ----

/** What leaves a determination undetermined, with what each cause is about: a finding, or a norm by its place. */
export type Cause = { readonly because: C.Unsettled } & (
  | { readonly finding: FindingNamed }
  | { readonly norm: NormKept }
);
/** How it stands, whoever asks: worked out from what is held now, and stored nowhere. */
export type StandingOf = (
  state: State,
  kept: DeterminationKept,
) =>
  | { readonly is: "live" }
  | { readonly is: "undetermined"; readonly causes: readonly Cause[] }
  | {
      readonly is: "superseded";
      readonly by: C.DeterminationId;
    };
/** The same as a call is told it: every cause, but for one about a finding or a norm that the call may not see. */
export type StandingShown = (showing: Showing, kept: DeterminationKept) => C.Standing;
/** Of each norm by its place, the names of what was changed since the last look that bears on whether it applies, and
 *  that the eyes may be told of (`changed.ts`); none for a norm of which there is nothing. */
export type NormChanges = (eyes: Eyes, kept: DeterminationKept) => ReadonlyMap<number, readonly string[]>;
/** What stirred since the last look at it, or at a part of its harm, as a call is told it. What it is told of
 *  its questions is given (`underPins`), since that alone has to be waited for. */
export type StirredShown = (eyes: Eyes, kept: DeterminationKept, under: UnderQuestions) => readonly C.Stirred[];
/** How it reads now, as the stamp that an act judging it again gives back: how it is for everybody, and what of it these
 *  eyes are told moved, which alone their look settles. */
export type SeenOf = (eyes: Eyes, kept: DeterminationKept, under: UnderQuestions) => C.DeterminationSeen;
/** Whether a stamp given back still says how it reads: nothing moved but what is recorded of its harm and its cures. With
 *  `null` it isn't judged by what stands under its questions, which has to be waited for. */
export type SeenHolds = (eyes: Eyes, kept: DeterminationKept, seen: string, under: UnderQuestions | null) => boolean;
/** Everything but its findings themselves that a look pins, in the transaction that keeps the look: what each norm's
 *  answers turn on, the figures of its rows, and the question of each finding of ours, as `questions` took it. */
export type StoodNow = (
  eyes: Eyes,
  tx: Transaction,
  stated: Pick<DeterminationStated, "event" | "office" | "norms">,
  rests: readonly FindingNamed[],
  questions: Questions,
) => readonly Pinned[];
/** The last of a line that finds a breach of the norm, under which its harm and its cures are read; or `null`. */
export type BreachReadUnder = (
  line: readonly DeterminationKept[],
  norm: { readonly norm: string; readonly portion: string | null },
) => DeterminationKept | null;
/** The parts of harm read under a determination, the replaced ones left out: each recorded somewhere in its line, of a
 *  breach that is read under it. */
export type HarmReadUnder = (state: State, kept: DeterminationKept) => readonly ConsequenceKept[];
/** The cures shown on a determination's page: those of its breaches, and those of others' by it. */
export type CuresShown = (eyes: Eyes, kept: DeterminationKept) => Pick<C.DeterminationHeld, "curedBy" | "cures">;

// ---- a figure (`figures.ts`) ----

/** A figure as the call reads it, whether it moved since `stood`, and what stands of it now. */
export type FigureNow = (
  eyes: Eyes,
  from: C.FigureFrom,
  stood: C.FigurePin | null,
) => Outcome<{ readonly figure: C.FigureRead; readonly moved: boolean; readonly pin: C.FigurePin }, C.FigureRefused>;

// ---- as it is read (`reading.ts`) ----

export type HeldShown = (eyes: Eyes, kept: DeterminationKept) => C.DeterminationHeld;
/** `null` where the call came to see the project no more while this waited. */
export type WholeShown = (eyes: Eyes, kept: DeterminationKept) => Promise<C.DeterminationShown | null>;
