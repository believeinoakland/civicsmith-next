// What calendar does over its own tables once a team's copy is put back: nothing at once. Which stages are settled is
// judged by the overdue scan, which begins each day by forgetting them all, so that table is left to the next one.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import type { Calendar } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { CalendarState } from "./state.ts";
import { SETTLED } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function calendarRebuild(calendar: Calendar): OwnerRebuild {
  CalendarState.of(calendar);
  return Object.freeze({ owner: PACKAGE_NAME, tables: Object.freeze([SETTLED.name]), rebuild: () => null });
}
