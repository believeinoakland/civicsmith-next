// The kind of id a step has, and the marks drawn for what stands on one.
import { declareIdKind, type IdKind, parseId } from "@civicsmith/kernel-grammar";
import type { Randomness } from "@civicsmith/kernel-store";
import type { StepId } from "../contract.ts";
import { must } from "./outcome.ts";

// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const STEP_ID: IdKind<"STEP"> = must(declareIdKind("STEP", "opaque", null, false), "the id kind of a step");

export const stepId = (value: unknown): StepId | null => {
  const read = parseId(STEP_ID, value);
  return read.ok ? read.value : null;
};

/** A mark no count can be read from. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn<T extends string>(randomness: Randomness, prefix: string): T {
  const bytes = new Uint8Array(16);
  randomness.fill(bytes);
  return `${prefix}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` as T;
}
