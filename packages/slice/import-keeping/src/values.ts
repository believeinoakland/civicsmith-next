// Readers of values from rows, and the one text a value has. Pure.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { IMPORT_PAGE_MAX } from "./limits.ts";

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, IMPORT_PAGE_MAX) : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
/** A value of a contract's shape as the one text it has. */
export const written = (value: unknown): string => canonicalJson(value as JsonValue);
export const bit = (value: unknown): boolean => Number(value) === 1;
