// Starting this package.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { NormBindingStart, NormBindings } from "../contract.ts";

/** Answers norms' own handle, by which norms serves what this package passes on. */
export function startNormBinding({ norms }: NormBindingStart): Outcome<NormBindings, never> {
  return { ok: true, value: norms };
}
