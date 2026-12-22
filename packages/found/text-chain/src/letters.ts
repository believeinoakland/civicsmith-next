// The cap letters in order of strength, A strongest.
import type { CapLetter } from "../contract.ts";

const order: readonly CapLetter[] = ["A", "B", "C"];

export const isCapLetter = (value: unknown): value is CapLetter =>
  typeof value === "string" && (order as readonly string[]).includes(value);

/** The weaker of two letters. */
export const weaker = (a: CapLetter, b: CapLetter): CapLetter => (order.indexOf(a) >= order.indexOf(b) ? a : b);

/** Whether `a` is strictly stronger than `b`. */
export const stronger = (a: CapLetter, b: CapLetter): boolean => order.indexOf(a) < order.indexOf(b);
