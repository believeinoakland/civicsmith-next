// Makers of the shared result shapes, and a name as two are compared. Pure.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export const refuse = <K extends string>(code: K): Refused<K> => ({ ok: false, code });

export const nameCompared = (name: string): string => name.normalize("NFC").trim().replace(/\s+/gu, " ");
