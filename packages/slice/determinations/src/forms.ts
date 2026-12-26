// What "what it rests on" and "how it stands" answer to the sections after them. Each is one fact's only holder: an
// act, a read, the consumer and the items ask it, and none works the same out again. All answer at once but
// `JudgeFinding`, so that they may be asked within a transaction.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { Eyes, Showing } from "./eyes.ts";
import type { DeterminationKept, DeterminationStated, NormKept, Pinned } from "./kept.ts";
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
/** What became of a pinned finding, by the table of its states. `reopened` and `newerEdition` only stir. */
export type FindingNow = (
  state: State,
  pin: C.FindingPin,
) => {
  readonly named: FindingNamed;
  readonly rests: C.RestsOnHeld;
  readonly because: readonly C.Unsettled[];
  readonly newerEdition: boolean;
};
/** The pin of a finding as it stands now, for a look that keeps it. */
export type PinAnew = (state: State, pin: C.FindingPin) => C.FindingPin;

// ---- the day of the act, and what a norm said then (`norms.ts`) ----

/** The day of an act in the team's zone: both ends of what the event gives, which are equal for a day. */
export type ActDay = { readonly first: string; readonly last: string } | "undated";
export type ActDayOf = (state: State, event: string) => ActDay;
/** What a norm's two owners answer for the day of the act, joined over both ends of it. */
export type NormThen = Pick<C.NormShown, "inForce" | "binds">;
export type NormThenOf = (
  state: State,
  ctx: CallContext,
  norm: { readonly norm: string; readonly portion: C.NormShown["portion"] },
  office: string,
  day: ActDay,
) => NormThen;
/** Why `determine` refuses a norm with an outcome, by what its owners answer, or `null`. A norm that stands in a
 *  determination has fallen where this refuses it. */
export type NormFallsBy = (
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
/** The same as a call is told it: a cause about a thing the call may not see is left out, and said to be. */
export type StandingShown = (showing: Showing, kept: DeterminationKept) => C.Standing;
/** What stirred since the last look at it, or at a part of its harm, as a call is told it. */
export type StirredShown = (showing: Showing, kept: DeterminationKept) => readonly C.Stirred[];
/** How it reads now, as the stamp that an act judging it again gives back. It is one for every caller. */
export type SeenOf = (state: State, kept: DeterminationKept) => C.DeterminationSeen;
/** Everything but its findings that a look pins: each norm's force, binding and date, the event, the figures of its
 *  rows. */
export type StoodNow = (state: State, stated: DeterminationStated) => readonly Pinned[];
/** The last of a line that finds a breach of the norm, under which its harm and its cures are read; or `null`. */
export type BreachReadUnder = (
  line: readonly DeterminationKept[],
  norm: { readonly norm: string; readonly portion: string | null },
) => DeterminationKept | null;

// ---- a figure (`figures.ts`) ----

/** A figure as the call reads it, whether it moved since `stood`, and what stands of it now. */
export type FigureNow = (
  eyes: Eyes,
  from: C.FigureFrom,
  stood: C.FigurePin | null,
) => Outcome<{ readonly figure: C.FigureRead; readonly moved: boolean; readonly pin: C.FigurePin }, C.FigureRefused>;

// ---- as it is read (`reading.ts`) ----

export type HeldShown = (eyes: Eyes, kept: DeterminationKept) => C.DeterminationHeld;
export type WholeShown = (eyes: Eyes, kept: DeterminationKept) => Promise<C.DeterminationShown>;
