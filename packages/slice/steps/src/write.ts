// How an act on a step is kept: in its history, with the words it wrote, and in the feed the packages above read; and
// how a step nobody worked on goes whole.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { StepAct, StepActId, StepChanged } from "../contract.ts";
import { drawn } from "./ids.ts";
import { nextPosition, runIn, type StepsState } from "./state.ts";
import { type Step, servedBy, stepHeld, takenIn } from "./step.ts";
import {
  ACT,
  CHANGED,
  CHANGED_ON,
  OF_A_STEP,
  PROPOSAL,
  PROPOSAL_ON,
  PROPOSAL_WORDS,
  WAIT,
  WAIT_IN,
  WORDS,
} from "./tables.ts";
import { plain } from "./values.ts";

/** Who does an act: a member in a call of theirs, or the system. */
export type Doing = { readonly by: Actor | null; readonly byMember: boolean };
export const asMember = (ctx: CallContext): Doing => ({ by: ctx.caller, byMember: true });
export const ITS_OWN: Doing = Object.freeze({ by: null, byMember: false });

export const newAct = (state: StepsState): StepActId => drawn<StepActId>(state.given.randomness, "act");

type Kept = {
  readonly did: StepAct["did"];
  readonly doing: Doing;
  /** The act's id, where a row it writes names it already. */
  readonly act?: StepActId;
  readonly at?: Instant;
  readonly question?: Id<string> | null;
  readonly wrote?: string | null;
  /** What it said beside its words. */
  readonly said?: object | null;
};

/** Keeps an act on a step, once the step stands as the act leaves it, and returns the act's id. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(
  state: StepsState,
  tx: Transaction,
  step: { readonly id: string; readonly bundle: string | null },
  kept: Kept,
): StepActId {
  const { did, doing, act = newAct(state), at = state.instant(), question = null, wrote = null, said = null } = kept;
  // What is said about a question goes with the question.
  const bundle = step.bundle ?? question;
  const written = wrote === null ? 0 : 1;
  const beside = said === null ? null : canonicalJson(plain(said));
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, step, bundle, did, by_actor, at, question, wrote, said) VALUES (${act}, ${step.id}, ${bundle}, ${did}, ${doing.by}, ${at}, ${question}, ${written}, ${beside})`,
  );
  if (wrote !== null)
    runIn(tx, sql`INSERT INTO ${WORDS} (act, step, bundle, words) VALUES (${act}, ${step.id}, ${bundle}, ${wrote})`);
  tell(state, tx, step.id, did, doing, at);
  return act;
}

/** Says in the feed that something was done on a step, which stands as the feed is to say it does. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
function tell(
  state: StepsState,
  tx: Transaction,
  id: string,
  did: StepChanged["did"],
  doing: Doing,
  at: Instant,
): void {
  const step = stepNow(state, id);
  const position = nextPosition(state, tx, "changed");
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, step, bundle, did, by_actor, by_member, at, state) VALUES (${position}, ${id}, ${step.bundle}, ${did}, ${doing.by}, ${doing.byMember ? 1 : 0}, ${at}, ${step.state})`,
  );
  const project = takenIn(state, id);
  const names = [
    ...(project === null ? [] : [["project", project] as const]),
    ...servedBy(state, id).map((question) => ["question", question] as const),
  ];
  for (const [kind, named] of names)
    runIn(tx, sql`INSERT INTO ${CHANGED_ON} (position, kind, named) VALUES (${position}, ${kind}, ${named})`);
}

/** Removes a proposal whole. */
export function removeProposal(tx: Transaction, proposal: string): void {
  for (const table of [PROPOSAL_WORDS, PROPOSAL_ON, PROPOSAL])
    runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${proposal}`);
}

/** Removes a step with all that stands on it, each wait for it and each proposal to refer to it included; what is said
 *  of it last is that it went. */
// canon:tq4y33 — A step nobody started can be deleted; one that was worked on keeps its record
export function removeStep(state: StepsState, tx: Transaction, id: string, doing: Doing): void {
  tell(state, tx, id, "deleted", doing, state.instant());
  runIn(
    tx,
    sql`DELETE FROM ${WAIT_IN} WHERE wait IN (SELECT wait FROM ${WAIT} WHERE kind = 'step' AND awaited = ${id})`,
  );
  runIn(tx, sql`DELETE FROM ${WAIT} WHERE kind = 'step' AND awaited = ${id}`);
  for (const { proposal } of runIn(tx, sql`SELECT proposal FROM ${PROPOSAL} WHERE step = ${id}`))
    removeProposal(tx, String(proposal));
  runIn(tx, sql`UPDATE ${PROPOSAL} SET became = NULL WHERE became = ${id}`);
  for (const table of OF_A_STEP) runIn(tx, sql`DELETE FROM ${table} WHERE step = ${id}`);
}

/** The step as it stands after a write to it. */
export function stepNow(state: StepsState, id: string): Step {
  const step = stepHeld(state, id);
  if (step === null) throw new TypeError("steps: a step just written is not held");
  return step;
}
