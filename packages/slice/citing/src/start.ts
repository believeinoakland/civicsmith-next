// Starting this package. Its items are `slice/inquiry`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Citing, CitingStart } from "../contract.ts";

export const startCiting = ({ inquiries }: CitingStart): Outcome<Citing, never> => ({ ok: true, value: inquiries });
