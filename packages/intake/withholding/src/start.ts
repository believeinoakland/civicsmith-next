// Starting this package. Its items are `intake/capture`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { WithholdingActs, WithholdingStart } from "../contract.ts";

export const startWithholding = ({ capturing }: WithholdingStart): Outcome<WithholdingActs, never> => ({
  ok: true,
  value: capturing,
});
