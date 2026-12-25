// What calendar does over its own tables once a team's copy is put back: nothing at once. Which stages are settled is
// judged by the overdue scan, which begins each day by forgetting them all, so that table is left to the next one.
import { SETTLED } from "./tables.ts";

/** The tables whose rows are derived again. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REBUILT: readonly string[] = Object.freeze([SETTLED.name]);
