// One due date of several counts: of an office of which it isn't known for certain which body it was part of, counted for
// each whose calendar may govern (`ways.ts`). The same day by all stands; else it is one of several days, and says why.
import {
  bounds,
  type DateTime,
  type Due,
  type DueAnswer,
  type FactOf,
  type Jurisdiction,
  type Observed,
  type Office,
} from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { isObject } from "./shapes.ts";

type Counted = Extract<DueAnswer, { readonly due: Due }>;
/** What a rule, or one's own number of days, was counted as; a day stated is counted for no office. */
type CountedTrace = Exclude<Counted["trace"], { readonly date: unknown }>;
type Note = CountedTrace["notes"][number];
type Calendar = NonNullable<CountedTrace["calendar"]>;

const isCounted = (one: DueAnswer): one is Counted => "due" in one;
const daysIn = (due: Due): readonly DateTime[] => ("candidates" in due ? due.candidates : [due]);
const same = (a: unknown, b: unknown): boolean => canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);
const once = <T>(all: readonly T[]): readonly T[] => [
  ...new Map(all.map((one) => [canonicalJson(one as JsonValue), one])).values(),
];

/** Whose calendar a date is counted on: the role by which the profiles name an office, `null` for the jurisdiction's own;
 *  the jurisdiction as it counts for that office alone; and what reads each of its closed days' entries. */
export type CountedAt = {
  readonly office: Office | null;
  readonly jurisdiction: Jurisdiction;
  readonly factOf: FactOf;
};

/** A count for one office, and, where it gives no day, or none for a longer time, since the closed days of some year
 *  aren't known, the same as if none were in that year. */
export type CountedLeast = { readonly by: DueAnswer; readonly least: DueAnswer | null };

/** The most years that one count is made as if without closed days. */
const YEARS_MAX = 10;

/** The year, and the list if one is named, whose closed days a count, or its longer time, couldn't go by. */
function unknownYear(one: DueAnswer): { readonly year: number; readonly list: string | null } | null {
  const longer = "trace" in one && "extension" in one.trace ? one.trace.extension : undefined;
  const untold = "undetermined" in one ? one : longer !== undefined && "undetermined" in longer ? longer : null;
  const fills: { readonly year?: string; readonly list?: string } = untold?.why.fills ?? {};
  return fills.year === undefined ? null : { year: Number(fills.year), list: fills.list ?? null };
}

/** The date counted for an office, and beside it the first day that it may be where closed days aren't known: a year of
 *  which they aren't is counted by its weekends alone, since a day on which an office is closed only makes a time that runs
 *  forward end later. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function leastBy(at: CountedAt, count: (at: CountedAt) => DueAnswer): CountedLeast {
  const by = count(at);
  const open = new Set<unknown>();
  let [least, view] = [by, at.jurisdiction.view as unknown as { readonly holidays?: unknown }];
  for (let gap = unknownYear(by); gap !== null && open.size < YEARS_MAX; gap = unknownYear(least)) {
    const { year, list } = gap;
    const none = { year, ...(list === null ? {} : { list }), days: [] };
    const isOfYear = (held: unknown): boolean =>
      isObject(held) && Number(held.year) === year && (held.list ?? null) === list;
    const holidays = Array.isArray(view.holidays) ? view.holidays : [];
    open.add(none);
    view = { ...view, holidays: [...holidays.filter((held) => !isOfYear(held)), none] };
    const jurisdiction = { ...at.jurisdiction, view: view as unknown as Jurisdiction["view"] };
    const factOf: FactOf = (held) => (open.has(held) ? { status: "unconfirmed" } : at.factOf(held));
    least = count({ ...at, jurisdiction, factOf });
  }
  return { by, least: open.size === 0 ? null : least };
}

/** When a day begins and is over; one that has no end is over last of all. */
function edges(day: DateTime): readonly [begins: number, ends: number] {
  const span = bounds(day);
  if ("refused" in span) throw new TypeError("calendar: a day that was counted can't be read");
  const at = (edge: string | null, open: number) => (edge === null ? open : Date.parse(edge));
  return [at(span.earliest, Number.NEGATIVE_INFINITY), at(span.latest, Number.POSITIVE_INFINITY)];
}
const isEndless = (due: Due): boolean => daysIn(due).some((one) => edges(one)[1] === Number.POSITIVE_INFINITY);

/** What several counts of one date come to: the date where they agree; the day alone where they give one day and other
 *  hours, so that it is over only once the day is; else the one that begins first and the one that is over last. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
function together(first: Due, others: readonly Due[]): Due {
  if (others.every((one) => same(one, first))) return first;
  const days = [first, ...others].flatMap(daysIn).map((day) => ({ day, begins: edges(day)[0], ends: edges(day)[1] }));
  const [one, ...rest] = days;
  if (one === undefined) throw new TypeError("calendar: a date that was counted is of no day");
  const lo = rest.reduce((a, b) => (b.begins < a.begins ? b : a), one).day;
  const hi = rest.reduce((a, b) => (b.ends > a.ends ? b : a), one).day;
  if (same(lo, hi)) return lo;
  const [from, to] = [lo.value.slice(0, 10), hi.value.slice(0, 10)];
  const isOneDay = from === to && lo.zone === hi.zone && days.every(({ day }) => day.precision !== "edtf");
  return isOneDay ? { value: from, precision: "day", zone: lo.zone } : { candidates: [lo, hi] };
}

/** The same without an end, where one of the counts gives no day, since the closed days that it goes by aren't known: it
 *  may be due on the last of these days or, for all that is known, on any later one. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
function endless(due: Due): Due {
  const days = daysIn(due);
  const [lo, hi] = [days[0], days.at(-1)];
  if (lo === undefined || hi === undefined || isEndless(due)) return due;
  return { candidates: [lo, { value: `${hi.value.slice(0, 10)}/..`, precision: "edtf", zone: hi.zone }] };
}

/** What is noted of a date counted several ways: between which days it lies, where they give more than the first does, or
 *  that no last day is known; and no hour at which an office closes, where the day alone is told. */
function notesOf(notes: readonly Note[], was: Due, is: Due): readonly Note[] {
  if (same(was, is)) return notes;
  if (!("candidates" in is)) return notes.filter(({ code }) => code !== "close_of_business_at");
  if (isEndless(is)) return [...notes, { code: "office_lines_unknown", fills: {} }];
  const [lo, hi] = [is.candidates[0], is.candidates.at(-1)].map((one) => (one?.value ?? "").slice(0, 10));
  return [...notes, { code: "office_lines_open", fills: { from: lo ?? "", to: hi ?? "" } }];
}

/** A practice counted several ways: that of each count under the same list, without an end where one gives no day. */
function practiceOf(one: Observed, others: readonly (readonly Observed[])[], isUntold: boolean): Observed {
  if (!("due" in one)) return one;
  const its = others.map((all) =>
    all.flatMap((other) => (other.closures === one.closures && "due" in other ? [other.due] : [])),
  );
  const told = together(one.due, its.flat());
  const due = isUntold || its.some((days) => days.length === 0) ? endless(told) : told;
  return { ...one, due, trace: { ...one.trace, notes: notesOf(one.trace.notes, one.due, due) } };
}

/** The calendar that the first count read, with the entries that the others read too, each once. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
function readBy(
  first: Calendar | undefined,
  others: readonly (Calendar | undefined)[],
): { readonly calendar?: Calendar } {
  if (first === undefined) return {};
  const all = [first, ...others.filter((one) => one !== undefined)];
  const entries = once(all.flatMap((one) => one.entries));
  return { calendar: { ...first, entries, notes: once(all.flatMap((one) => one.notes)) } };
}

/** The due date by the counts for every office that may be the nearest, `nearest` those that are by all the lines and
 *  `others` those that are if some don't hold. Where one of the nearest gives no day, the whole has none, with its reason.
 *  Where one of the others gives none, its closed days not being known, it is told from the first day that it may be
 *  by any (`leastBy`), and without an end, so that nothing is overdue by it: that one is late can't be said by a line that
 *  may not hold. A time that runs back begins earlier by each closed day, so there no first day is known either, and it has
 *  none. How it was counted is told of the first of the nearest, but for the calendar entries, which are those that all of them read. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export function countedByAll(
  nearest: readonly [DueAnswer, ...DueAnswer[]],
  others: readonly CountedLeast[],
): DueAnswer {
  const [first, ...alike] = nearest;
  const untold = nearest.find((one) => !isCounted(one));
  if (untold !== undefined) return untold;
  if (!isCounted(first) || "date" in first.trace || (alike.length === 0 && others.length === 0)) return first;
  const rest = [...alike, ...others.map(({ by }) => by)].filter(isCounted);
  const open = others.find(({ by }) => !isCounted(by))?.by;
  if (open !== undefined && first.trace.direction === "backward") return open;
  const isUntold = open !== undefined;
  const least = others.flatMap((one) => (one.least !== null && isCounted(one.least) ? [one.least] : []));
  const told = together(
    first.due,
    [...rest, ...least].map((one) => one.due),
  );
  const due = isUntold ? endless(told) : told;
  const { trace } = first;
  const isLonger = (one: Counted): boolean => "extension" in one && one.extension !== undefined;
  const counted = {
    notes: notesOf(trace.notes, first.due, due),
    ...readBy(
      trace.calendar,
      rest.map((one) => ("date" in one.trace ? undefined : one.trace.calendar)),
    ),
  };
  if (!("extension" in first || "observed" in first))
    return { ...first, due, trace: { ...trace, ...counted } } as Counted;
  const { extension, observed } = first;
  const longerTold =
    extension &&
    together(
      extension.due,
      [...rest, ...least].flatMap((one) =>
        "extension" in one && one.extension !== undefined ? [one.extension.due] : [],
      ),
    );
  const longer = longerTold && (isUntold || !rest.every(isLonger) ? endless(longerTold) : longerTold);
  const extended = trace.extension;
  return {
    ...first,
    due,
    trace: {
      ...trace,
      ...counted,
      ...(extension && longer && extended && !("undetermined" in extended)
        ? { extension: { ...extended, notes: notesOf(extended.notes, extension.due, longer) } }
        : {}),
    },
    ...(extension && longer ? { extension: { ...extension, due: longer } } : {}),
    ...(observed && {
      observed: observed.map((one) =>
        practiceOf(
          one,
          rest.map((other) => ("observed" in other ? (other.observed ?? []) : [])),
          isUntold,
        ),
      ),
    }),
  } as Counted;
}
