// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D): Refused<C, D> =>
  ({ ok: false, code, ...detail }) as Refused<C, D>;
