import type { Accepted, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export const refuse = <C extends string>(code: C): Refused<C> => ({ ok: false, code });
