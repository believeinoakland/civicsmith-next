// Instants and days as this package counts them: in UTC, as a list and a test's result have them.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { Day } from "../contract.ts";

export const DAY_MS = 86_400_000;

export const instantOf = (ms: number): Instant => instantAt(ms, "millisecond");
export const utcDay = (ms: number): Day => instantOf(ms).slice(0, 10) as Day;
