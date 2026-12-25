// Starting this package. Its items are `substrate/money`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { MoneySums, MoneySumsStart } from "../contract.ts";

export const startMoneySums = ({ money }: MoneySumsStart): Outcome<MoneySums, never> => ({ ok: true, value: money });
