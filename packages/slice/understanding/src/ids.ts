// The three kinds of id this package gives, and the marks drawn for acts, notes and names no count can be read from.
import { declareIdKind, type Id, type IdKind, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { allocateId, type Randomness, type Transaction } from "@civicsmith/kernel-store";
import type { ActId, AspirationId, GoalId, HypothesisId } from "../contract.ts";
import { must } from "./outcome.ts";
import type { UnderstandingState } from "./state.ts";

const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`) as IdKind<P>;

// canon:dcw5xt — An id carries no count and is never issued again
export const HYPOTHESIS_ID: IdKind<"HYP"> = opaque("HYP");
export const ASPIRATION_ID: IdKind<"ASP"> = opaque("ASP");
export const GOAL_ID: IdKind<"GOAL"> = opaque("GOAL");

const reader =
  <P extends string>(kind: IdKind<P>) =>
  (value: unknown): Id<P> | null => {
    const read = parseId(kind, value);
    return read.ok ? read.value : null;
  };
export const hypothesisId: (value: unknown) => HypothesisId | null = reader(HYPOTHESIS_ID);
export const aspirationId: (value: unknown) => AspirationId | null = reader(ASPIRATION_ID);
export const goalId: (value: unknown) => GoalId | null = reader(GOAL_ID);

// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
export const isHypothesis = (id: Id<string>): boolean => hypothesisId(id) !== null;

/** A new id for what the transaction creates. */
export const newId = <P extends string>(state: UnderstandingState, tx: Transaction, kind: IdKind<P>): Id<P> =>
  must(allocateId(tx, kind, Number(state.instant().slice(0, 4)), null), "a new id");

/** A mark no count can be read from, in the form of a digest. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn(randomness: Randomness): Sha256Hex {
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  return sha256(bytes);
}
export const newAct = (state: UnderstandingState): ActId => drawn(state.given.randomness) as string as ActId;
