// The kinds of key offered, as `SIGNING_KEY_KINDS` of `kernel/credentials` has them. They are written again here because
// a value of that package would bring the program to the browser; its type, which states each fact, holds the two alike.

import type { SIGNING_KEY_KINDS } from "@civicsmith/kernel-credentials";

export const KEY_KINDS: typeof SIGNING_KEY_KINDS = Object.freeze([
  Object.freeze({ kind: "personal", canBeCopied: true, advised: false }),
  Object.freeze({ kind: "device", canBeCopied: false, advised: true }),
]);
