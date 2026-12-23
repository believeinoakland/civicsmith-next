// A step as its row holds it, and the texts written on it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { StepActId, StepDoer, StepId, StepListed, StepPlace, StepState, Written } from "../contract.ts";
import type { StepsState } from "./state.ts";
import { REFERENCE, STEP, TAKEN_IN, WORDS } from "./tables.ts";
import { bit, idOf, textOrNull } from "./values.ts";

export type Step = {
  readonly n: number;
  readonly id: StepId;
  /** The project it was placed in, `null` for one on questions or for the team. */
  readonly bundle: Id<string> | null;
  readonly place: StepPlace["on"];
  readonly plannedBy: Actor;
  readonly at: Instant;
  readonly workAct: StepActId;
  readonly state: StepState;
  /** Whether somebody ever started it, and whether a cost was ever recorded on it. */
  readonly started: boolean;
  readonly costed: boolean;
  readonly doer: StepDoer | null;
  readonly closed: {
    readonly by: Actor | null;
    readonly at: Instant;
    readonly act: StepActId | null;
    readonly stopped: ForeignCode | null;
  } | null;
  readonly day: { readonly day: string; readonly act: StepActId; readonly why: boolean; readonly by: Actor } | null;
  readonly proposed: StepListed["proposed"];
};

export function stepRead(row: Row): Step {
  const doer = textOrNull<Actor>(row.doer);
  const day = textOrNull(row.day);
  return {
    n: Number(row.n),
    id: String(row.step) as StepId,
    bundle: textOrNull<Id<string>>(row.bundle),
    place: String(row.place) as Step["place"],
    plannedBy: String(row.planned_by) as Actor,
    at: String(row.at) as Instant,
    workAct: String(row.work_act) as StepActId,
    state: String(row.state) as StepState,
    started: bit(row.started),
    costed: bit(row.costed),
    doer:
      doer === null
        ? null
        : row.doer_by === "system"
          ? { by: "system", startedBy: doer }
          : { by: "member", member: doer },
    closed:
      row.closed_at === null
        ? null
        : {
            by: textOrNull<Actor>(row.closed_by),
            at: String(row.closed_at) as Instant,
            act: textOrNull<StepActId>(row.closed_act),
            stopped: textOrNull<ForeignCode>(row.stopped),
          },
    day:
      day === null
        ? null
        : { day, act: String(row.day_act) as StepActId, why: bit(row.day_why), by: String(row.day_by) as Actor },
    proposed:
      row.uptake === null
        ? null
        : { machine: bit(row.machine), taken: String(row.uptake) as NonNullable<StepListed["proposed"]>["taken"] },
  };
}

/** The step of an id, whoever may see it. */
export function stepHeld(state: StepsState, id: string): Step | null {
  const row = state.row(sql`SELECT * FROM ${STEP} WHERE step = ${id}`);
  return row === null ? null : stepRead(row);
}

/** Every question a step serves, in the order they came to. */
export const servedBy = (state: StepsState, step: string): readonly QuestionId[] =>
  state
    .rows(sql`SELECT question FROM ${REFERENCE} WHERE step = ${step} ORDER BY n`)
    .map((row) => String(row.question) as QuestionId);

/** The project a step was taken in, hidden or not. */
export function takenIn(state: StepsState, step: string): Id<string> | null {
  const row = state.row(sql`SELECT project FROM ${TAKEN_IN} WHERE step = ${step}`);
  return row === null ? null : idOf(row.project);
}

/** What an act wrote, its words `null` once they are gone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function written(state: StepsState, act: StepActId): Written {
  return { act, words: textOrNull(state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${act}`)?.words) };
}
