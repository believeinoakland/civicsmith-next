// The keys two assertions are put side by side by.
import type { PairingKey } from "@civicsmith/slice-contradiction";

// canon:8qveea — Six rules bring two assertions together to be compared
// canon:1b32rr — Pairing keys are added, never tuned
export const PAIRING_KEYS: readonly PairingKey[] = Object.freeze([
  "opposite_roles",
  "same_subject",
  "same_passage",
  "same_entity",
  "same_question",
  "same_payment",
] as const);
// canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
export const KEYS_AWAITING_TEST: readonly PairingKey[] = Object.freeze(["same_question", "same_payment"] as const);
