// Where a day and a month begin and end for the team, placed when it is asked.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { profiles, teamZone } from "@civicsmith/kernel-instance";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Day } from "@civicsmith/slice-ai-catalog";
import type { AiState } from "./state.ts";

/** A stretch of time in milliseconds, its first instant included and its last not. */
export type Stretch = { readonly begins: number; readonly ends: number };

export const DAY_MS = 86_400_000;

const second = (ms: number): string => instantAt(ms, "second");

export class Days {
  readonly #zone: string;

  constructor(zone: string) {
    this.#zone = zone;
  }

  of(ms: number): Day {
    return known(localDay(second(ms), this.#zone)) as Day;
  }

  between(from: Day, to: Day): Stretch {
    const range = dayRange(from, to, this.#zone, second(0));
    if ("refused" in range) throw new TypeError(`ai-accounts: a day could not be placed (${range.refused})`);
    return { begins: Date.parse(range.start), ends: Date.parse(range.end) };
  }

  /** The day or the month an instant falls in. */
  around(ms: number, per: "day" | "month"): Stretch {
    const today = this.of(ms);
    if (per === "day") return this.between(today, today);
    const [year, month] = [Number(today.slice(0, 4)), Number(today.slice(5, 7))];
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return this.between(`${today.slice(0, 7)}-01` as Day, `${today.slice(0, 7)}-${last}` as Day);
  }
}

function known(day: string | { readonly refused: string }): string {
  if (typeof day !== "string") throw new TypeError(`ai-accounts: a day could not be placed (${day.refused})`);
  return day;
}

/** The team's days now: in its governing zone, and in UTC while neither it nor its profiles give one. */
// canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
export async function daysFor(state: AiState, ctx: CallContext): Promise<Days> {
  const [stated, chosen] = [
    await call(state.given.ops, ctx, teamZone, {}),
    await call(state.given.ops, ctx, profiles, {}),
  ];
  // Taking UTC in place of a zone that could not be asked would move every limit's day unseen.
  if (!stated.ok || !chosen.ok)
    throw new TypeError("ai-accounts: the team's time zone could not be asked in this call");
  return new Days(governingZone(chosen.value.profiles, stated.value.zone) ?? "UTC");
}

/** The day in UTC, which counts sent to Civicsmith's service are placed by. */
export const utcDay = (ms: number): Day => second(ms).slice(0, 10) as Day;
export const instantOf = (ms: number): Instant => instantAt(ms, "millisecond");
/** Whole days from one calendar day to another. */
export const daysApart = (from: Day, to: Day): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
