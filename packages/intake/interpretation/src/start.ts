// Starting this package. Its items are `intake/acquisition`'s, which reads its own state by the handle it is given: so
// the handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { InterpretationStart, Interpreting } from "../contract.ts";

export const startInterpretation = ({ acquiring }: InterpretationStart): Outcome<Interpreting, never> => ({
  ok: true,
  value: acquiring,
});
