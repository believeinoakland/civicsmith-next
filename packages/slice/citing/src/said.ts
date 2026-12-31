// What owners said of an AI's other answer, as rows: whether it speaks against the claim that their project's case makes.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type { HeldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { runIn, type State, seesProject } from "./state.ts";
import { SAID_AGAINST, UNDER_HOLD } from "./tables.ts";

export type Said = C.WhetherAgainst & { readonly proposal: string };

/** What was said on a question in the projects whose work the call may read, oldest first. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const saidOn = (state: State, ctx: CallContext, question: string): readonly Said[] =>
  state
    .rows(sql`SELECT * FROM ${SAID_AGAINST} WHERE question = ${question} ORDER BY n`)
    .map((row) => ({
      proposal: String(row.proposal),
      project: String(row.project) as Id<string>,
      version: String(row.version),
      against: row.against === 1,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
    }))
    .filter(({ project }) => seesProject(ctx, project));

/** The names of the versions of a question that state the claim of one of them: itself, and each that says the same word
 *  for word. */
export function claiming({ versions }: HeldQuestion, name: string): ReadonlySet<string> {
  const claim = versions.find((one) => one.name === name)?.claim ?? null;
  const alike = claim === null ? [] : versions.filter((one) => one.claim === claim);
  return new Set([name, ...alike.map((one) => one.name)]);
}

export const keepSaid = (tx: Transaction, question: string, one: Said): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${SAID_AGAINST} (question, proposal, project, version, against, by_actor, at) VALUES (${question}, ${one.proposal}, ${one.project}, ${one.version}, ${one.against ? 1 : 0}, ${one.by}, ${one.at})`,
  );
/** Lets go what was said of an answer that goes, and of the claim of a version that does. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetSaidOf = (tx: Transaction, proposal: string): void =>
  void runIn(tx, sql`DELETE FROM ${SAID_AGAINST} WHERE proposal = ${proposal}`);
export const forgetSaidOn = (tx: Transaction, question: string, version: string): void =>
  void runIn(tx, sql`DELETE FROM ${SAID_AGAINST} WHERE question = ${question} AND version = ${version}`);

/** Keeps that something was expunged from a question while a hold stood, or could not be asked: over the question; or, of
 *  what rested on what an AI's run had read, anywhere in the team. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function keepUnderHold(
  tx: Transaction,
  at: Instant,
  question: string,
  of: { readonly ground: ExpungeGround; readonly by: Actor; readonly hold: HoldAnswer; readonly isOfRuns: boolean },
): void {
  const { ground, by, hold, isOfRuns } = of;
  if (hold.stands === false) return;
  const answered = hold.stands === null ? "unknown" : "in_place";
  const whole = isOfRuns && hold.over.form === "whole" ? 1 : 0;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (question, ground, by_actor, at, hold, whole) VALUES (${question}, ${ground.ground}, ${by}, ${at}, ${answered}, ${whole})`,
  );
}
