// Starting this package. Its items are `intake/acquisition`'s, which reads its own state by the handle it is given: so
// the handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { TextKeeping, TextStart } from "../contract.ts";

export const startText = ({ acquiring }: TextStart): Outcome<TextKeeping, never> => ({
  ok: true,
  value: acquiring,
});
