// Starting this package. Its items are `slice/contradiction`'s, which reads its own state by the handle it is given: so
// the handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ContradictionActs, ContradictionActsStart } from "../contract.ts";

export const startContradictionActs = ({
  contradictions,
}: ContradictionActsStart): Outcome<ContradictionActs, never> => ({ ok: true, value: contradictions });
