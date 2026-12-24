// Giving things to another package, a batch a call. One thing it refuses doesn't keep the others from it.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { passTry } from "../queue.ts";
import { type GivenKind, giving, type Thing } from "./given.ts";
import { failed, land, leave, type Turn, tryStep } from "./job.ts";

/** What one op answers for what it was given: for each, by its digest, what is to be kept; or its refusal. */
export type Answer<T> =
  | { readonly ok: true; readonly value: ReadonlyMap<string, T> }
  | ({ readonly ok: false; readonly code: string } & OffendingItems);
/** The most things one call is given. No contract says how many dates or memberships one takes. */
export const AT_ONCE = 100;

export type Sending<T> = {
  readonly kind: GivenKind;
  readonly giver: string;
  /** The step's name, with whatever its call is made with besides the things. */
  readonly step: string;
  readonly call: (values: readonly JsonValue[], things: readonly Thing[]) => Promise<Answer<T>>;
  /** Refusals that are of one thing among those given, which is then given by itself. */
  readonly ofOne: readonly string[];
  readonly took: (tx: Transaction, thing: Thing, answered: T | null) => void;
  readonly refused: (tx: Transaction, thing: Thing, code: string) => void;
  /** Refusals of the whole call that settle it, whatever is left to give. */
  readonly settles?: (code: string) => ((tx: Transaction) => void) | null;
  /** States the end of a step that is spent. */
  readonly spent: (tx: Transaction, code: string) => void;
};
/** Gives things, each batch written before the call and what was answered after it. Answers `done` once all were given;
 *  `settled` where a refusal or a spent step ended it, which is written; and `stop` where the row was moved. */
export async function send<T>(
  turn: Turn,
  things: readonly Thing[],
  how: Sending<T>,
): Promise<"done" | "settled" | "stop"> {
  const { state, held, until } = turn;
  for (let from = 0; from < things.length; from += AT_ONCE) {
    // One batch is given at least, so that a turn always gets further.
    if (from > 0 && state.now() >= until) return leave(turn);
    const batch = things.slice(from, from + AT_ONCE);
    const go = tryStep(turn, how.step);
    if (go === "stop") return "stop";
    if (go !== "go") {
      const ended = land(turn, null, (tx) => {
        passTry(tx, held, how.step);
        how.spent(tx, go.spent);
      });
      return ended === "stop" ? "stop" : "settled";
    }
    if (land(turn, how.step, (tx) => giving(tx, turn.held, how.kind, how.giver, batch)) === "stop") return "stop";
    const refused = new Map<string, string>();
    const took = new Map<string, T>();
    const wrong = await give(batch, how, took, refused);
    if (wrong !== null) {
      const settles = how.settles?.(wrong) ?? null;
      if (settles !== null) {
        const ended = land(turn, how.step, (tx) => {
          passTry(tx, held, how.step);
          settles(tx);
        });
        return ended === "stop" ? "stop" : "settled";
      }
      return failed(turn, how.step, wrong, (tx) => how.spent(tx, wrong)) === "stop" ? "stop" : "settled";
    }
    const landed = land(turn, how.step, (tx) => {
      for (const thing of batch) {
        const code = refused.get(thing.digest);
        if (code === undefined) how.took(tx, thing, took.get(thing.digest) ?? null);
        else how.refused(tx, thing, code);
      }
      passTry(tx, held, how.step);
    });
    if (landed === "stop") return "stop";
  }
  return "done";
}
/** Gives a batch, or each of it alone where one was refused; answers why the call failed as a whole, `null` for no such. */
async function give<T>(
  batch: readonly Thing[],
  how: Sending<T>,
  took: Map<string, T>,
  refused: Map<string, string>,
): Promise<string | null> {
  const answer = await how.call(
    batch.map(({ value }) => value),
    batch,
  );
  if (answer.ok) {
    for (const [digest, value] of answer.value) took.set(digest, value);
    return null;
  }
  const [only] = batch;
  if (!how.ofOne.includes(answer.code) || only === undefined) return answer.code;
  if (batch.length === 1) {
    refused.set(only.digest, answer.code);
    return null;
  }
  for (const one of batch) {
    const wrong = await give([one], how, took, refused);
    if (wrong !== null) return wrong;
  }
  return null;
}
