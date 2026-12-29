// Where a day and a month begin and end for the team, placed when it is asked.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { instantAt } from "@civicsmith/kernel-grammar";
import { profiles, teamZone } from "@civicsmith/kernel-instance";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Day } from "@civicsmith/slice-ai-catalog";
import { DAY_MS } from "./instants.ts";
import type { UseState } from "./state.ts";

/** A stretch of time in milliseconds, its first instant included and its last not. */
export type Stretch = { readonly begins: number; readonly ends: number };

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
    if ("refused" in range) throw new TypeError(`ai-use: a day could not be placed (${range.refused})`);
    return { begins: Date.parse(range.start), ends: Date.parse(range.end) };
  }

  /** The day or the month an instant falls in. */
  around(ms: number, per: "day" | "month"): Stretch {
    const today = this.of(ms);
    if (per === "day") return this.between(today, today);
    return this.month(today.slice(0, 7));
  }

  /** The month so many before the one an instant falls in, by its text. */
  monthBefore(ms: number, back: number): string {
    const [year, of] = this.of(ms).split("-").map(Number) as [number, number];
    return new Date(Date.UTC(year, of - 1 - back, 1)).toISOString().slice(0, 7);
  }

  /** A whole month, by its text. */
  month(month: string): Stretch {
    const [year, of] = [Number(month.slice(0, 4)), Number(month.slice(5, 7))];
    const last = new Date(Date.UTC(year, of, 0)).getUTCDate();
    return this.between(`${month}-01` as Day, `${month}-${last}` as Day);
  }
}

function known(day: string | { readonly refused: string }): string {
  if (typeof day !== "string") throw new TypeError(`ai-use: a day could not be placed (${day.refused})`);
  return day;
}

/** The team's days now: in its governing zone, and in UTC while neither it nor its profiles give one. */
// canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
export async function daysFor(state: UseState, ctx: CallContext): Promise<Days> {
  const [stated, chosen] = [
    await call(state.given.ops, ctx, teamZone, {}),
    await call(state.given.ops, ctx, profiles, {}),
  ];
  // Taking UTC in place of a zone that could not be asked would move every limit's day unseen.
  if (!stated.ok || !chosen.ok) throw new TypeError("ai-use: the team's time zone could not be asked in this call");
  return new Days(governingZone(chosen.value.profiles, stated.value.zone) ?? "UTC");
}

/** The day in UTC, which counts sent to Civicsmith's service are placed by. */
export const utcDay = (ms: number): Day => second(ms).slice(0, 10) as Day;
/** Whole days from one calendar day to another. */
export const daysApart = (from: Day, to: Day): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
