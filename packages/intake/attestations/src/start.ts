// Starting this package. Its items are `intake/fetch`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { AttestationsStart, Attesting } from "../contract.ts";

export const startAttestations = ({ fetching }: AttestationsStart): Outcome<Attesting, never> => ({
  ok: true,
  value: fetching,
});
