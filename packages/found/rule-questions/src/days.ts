// Which day a day is held against: the act's, one read for another question, or one counted from either; and how two days
// stand to each other. Where it may be several, each is given.
import { evaluateRule } from "@civicsmith/found-civil-time";
import type { Day, DayFrom, DayTest, NotReadCode, ReadBy } from "../contract.ts";

/** Every day it may be, sorted, or why none is known. */
export type Possible =
  { readonly ok: true; readonly days: readonly Day[] } | { readonly ok: false; readonly why: NotReadCode };

const pad = (n: number) => String(n).padStart(2, "0");
const dayOf = (t: number): Day => new Date(t).toISOString().slice(0, 10);
const timeOf = (day: Day): number => Date.parse(`${day}T00:00:00Z`);

/** The day after. */
export const nextDay = (day: Day): Day => dayOf(timeOf(day) + 86_400_000);
/** Whether stretches of days, joined, hold every day from one to another. */
export function reach(stretches: readonly { from: Day; to: Day }[], first: Day, last: Day): boolean {
  let next = first;
  for (const s of [...stretches].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0))) {
    if (s.from > next) return false;
    if (s.to >= last) return true;
    if (s.to >= next) next = nextDay(s.to);
  }
  return false;
}
/** How many days from one day to another. */
export const daysBetween = (from: Day, to: Day): number => Math.round((timeOf(to) - timeOf(from)) / 86_400_000);

/** The day so many days, months or years before one: the same day of the month, or its last where it has no such day. */
export function before(day: Day, count: number, unit: "days" | "months" | "years"): Day {
  if (unit === "days") return dayOf(timeOf(day) - count * 86_400_000);
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const months = y * 12 + (m - 1) - count * (unit === "years" ? 12 : 1);
  const year = Math.floor(months / 12);
  const month = months - year * 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return `${String(year).padStart(4, "0")}-${pad(month + 1)}-${pad(Math.min(d, last))}`;
}

const several = (days: readonly Day[]): Possible => ({ ok: true, days: [...new Set(days)].sort() });

function counted(rule: Extract<DayFrom, { the: "deadline" }>["rule"], from: Day, by: ReadBy): Possible {
  const zone = (by.place.view.time_zone as { readonly value?: string } | undefined)?.value ?? "UTC";
  const anchor = { value: from, precision: "day", zone } as const;
  const read = evaluateRule({ rule, anchor, jurisdiction: by.place, level: by.level });
  if (!("due" in read)) return { ok: false, why: "calendar_unsettled" };
  const dues = [read.due, ...(read.extension ? [read.extension.due] : [])];
  const days = dues.flatMap((d) => ("candidates" in d ? d.candidates : [d])).map((d) => d.value.slice(0, 10));
  // A count that read no closure is no matter of the calendar's, so a day of it corrected here changes nothing.
  if ((read.trace.calendar?.entries.length ?? 0) > 0) {
    const reach = [from, ...days].sort();
    const [first, last] = [reach[0] as Day, reach.at(-1) as Day];
    if (by.corrected.some((d) => d >= first && d <= last)) return { ok: false, why: "calendar_unsettled" };
  }
  return several(days);
}

/** Every day that is meant, `of` giving the days read for another question. */
export function possible(from: DayFrom, by: ReadBy, of: (question: string) => readonly Day[] | null): Possible {
  switch (from.the) {
    case "act":
      return by.act ? several([by.act.first, by.act.last]) : { ok: false, why: "act_undated" };
    case "question": {
      const days = of(from.question);
      return days ? several(days) : { ok: false, why: "against_unknown" };
    }
    case "either": {
      const all: Day[] = [];
      for (const one of from.of) {
        const read = possible(one, by, of);
        if (!read.ok) return read;
        all.push(...read.days);
      }
      return several(all);
    }
    default: {
      const base = possible(from.the === "deadline" ? from.from : from.of, by, of);
      if (!base.ok) return base;
      if (from.the === "before") return several(base.days.map((d) => before(d, from.count, from.unit)));
      const all: Day[] = [];
      for (const d of base.days) {
        const read = counted(from.rule, d, by);
        if (!read.ok) return read;
        all.push(...read.days);
      }
      return several(all);
    }
  }
}

/** The questions whose days a day is counted from. */
export const countsFrom = (from: DayFrom): readonly string[] =>
  from.the === "question"
    ? [from.question]
    : from.the === "either"
      ? from.of.flatMap(countsFrom)
      : from.the === "act"
        ? []
        : countsFrom(from.the === "deadline" ? from.from : from.of);

/** Whether a day stands so to another; `null` where they are one day and the rule asks which came first. */
export function stands(day: Day, how: DayTest["stands"], than: Day): boolean | null {
  if (day === than) return how === "on_or_before" || how === "on_or_after" ? true : null;
  return how === "before" || how === "on_or_before" ? day < than : day > than;
}
