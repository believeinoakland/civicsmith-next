// Instants as this package counts them.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";

export const DAY_MS = 86_400_000;

export const instantOf = (ms: number): Instant => instantAt(ms, "millisecond");
