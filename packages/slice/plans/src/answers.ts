// What the part of matters and the part of scenarios answer for every other: one function each, by the types here, and
// nobody works the same out again. Each takes the door it reads by, a call's own or the whole record's (`wholeDoor`), so
// what is shown and what is compared never mix. Whatever can't be told, or turns on what is withheld from the door,
// reads `undetermined`, and never as not so.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CureShown } from "@civicsmith/slice-determinations";
import type { EscalationId, EscalationListed, EscalationState, Stage } from "@civicsmith/slice-escalation";
import type { SourceEnded } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { JudgmentHeld, MatterHeld, Named, PhaseHeld, ScenarioHeld } from "./rows.ts";
import type { Door } from "./sight.ts";

// ---- matters ----

/** Whether a matter that the door sees is one to plan for (the contract's rule "one matter"). */
export type LiveOf = (door: Door, matter: MatterHeld) => boolean;

/** How well a matter is borne out, and whether it may be an infraction. It waits, since how strong a finding is does. */
export type GroundOf = (
  door: Door,
  matter: MatterHeld,
) => Promise<{ readonly support: C.MatterSupport; readonly infraction: boolean }>;

/** Something done about a matter, with when it was recorded, `null` for a draft, of which nobody says when; and what it
 *  turned on: the door sees all of it. */
export type Done = {
  readonly did: "drafted" | "approved" | "chance_to_fix" | "sent_else" | "cured";
  readonly at: Instant | null;
  readonly by: Named;
};
/** A stage that an escalation came to, or a state. */
export type EscalationMove = {
  readonly escalation: EscalationId;
  readonly is: Stage | EscalationState;
  readonly at: Instant;
};
/** What was done about a matter (the contract's rule), as far as the door sees: each thing done; the cures among it, as they
 *  are read; its escalation, by the rule's choice; every move of each that pursued it, in the order
 *  made; and what that could turn a word on it is withheld: an action, an escalation, how its norm reads (`reads`), or, where
 *  no cure is told to stand, whether one does whose event was withdrawn for the call, or whose papers went (`cure`). A cure that is withheld is as none, and is told by none of these. */
export type DoneAbout = {
  readonly done: readonly Done[];
  readonly cures: readonly CureShown[];
  readonly escalation: EscalationListed | null;
  readonly moves: readonly EscalationMove[];
  readonly untold: {
    readonly action: boolean;
    readonly escalation: boolean;
    readonly reads: boolean;
    readonly cure: boolean;
  };
};
export type DoneFor = (door: Pick<Door, "rows" | "eyes">, matter: MatterHeld) => DoneAbout;
/** What a word on a matter turns on: what was done, how its escalation stands, and what is kept from the door. */
export type StandsBy = Pick<DoneAbout, "done" | "untold"> & {
  readonly escalation: Pick<EscalationListed, "state"> | null;
};
/** Where a matter stands. */
export type StandsOf = (about: StandsBy) => C.MatterStands;
/** The first instant at which a matter stood so or its escalation was at that stage, with what that turned on beside the
 *  matter; `null` where it never did, and `undetermined` where that can't be told. */
export type FirstReached = (
  about: DoneAbout,
  reaches: Extract<C.PhaseStart, { readonly on: "matter" }>["reaches"],
) => { readonly at: Instant; readonly by: readonly Named[] } | "undetermined" | null;

// ---- scenarios ----

/** A phase as it stands (the contract's rule "how a phase starts"): whether it has started; when, and the team's day of
 *  that, each `null` where it hasn't or that can't be told; what that turned on; its checkpoint's day, `null` for none,
 *  before the start and while the scenario is set aside; the judgment that counts, or `null`; of one not started, the
 *  first day on which it still may, `null` where no day is known; whether its start hangs on something the door doesn't
 *  see; and whether something withheld is why that can't be told, here or in a phase before it. */
export type PhaseStood = {
  readonly phase: PhaseHeld;
  readonly started: boolean | "undetermined";
  readonly at: Instant | null;
  readonly on: string | null;
  readonly turnedOn: readonly Named[];
  readonly due: string | null;
  readonly judged: JudgmentHeld | null;
  readonly opens: string | null;
  readonly unseen: boolean;
  readonly untold: boolean;
  /** Of one not started, that the source of the duty it waits on ended before the occurrence was due, or before there was any, else
   *  `null`; and the change of state that was recorded by it, by which it is told who sees that end, `null` for none. */
  readonly ended: SourceEnded | null;
  readonly endedBy: Named | null;
};
/** Every phase of a scenario as it stands, in the order laid out. One call works out all of them, since each may hang on
 *  another. */
export type PhasesOf = (door: Door, scenario: ScenarioHeld) => Promise<readonly PhaseStood[]>;
