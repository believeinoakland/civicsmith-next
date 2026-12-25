// Starting this package. Its items are `intake/capture`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Gathering, GatheringStart } from "../contract.ts";

export const startGathering = ({ capturing }: GatheringStart): Outcome<Gathering, never> => ({
  ok: true,
  value: capturing,
});
