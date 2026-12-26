// Over which period facts are added: the period a member asked for or accepted, and where a fact's own period lies in it;
// how the periods of several facts stand to one another; and the shortest longer period that would hold them all, which
// is only ever suggested. No period is divided, and what can't be told of one is never guessed.
import type { PeriodOver } from "@civicsmith/found-calc";
import {
  bounds,
  type CivilPeriodUnit,
  civilPeriod,
  civilPeriodUnits,
  comparePeriods,
  type DateTime,
  fiscalPeriod,
  type Jurisdiction,
  namedPeriod,
  type PeriodGiven,
} from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { entityOf } from "@civicsmith/substrate-entities";
import type { AccountingPeriod } from "@civicsmith/substrate-money";
import type { Suggested } from "../contract.ts";
import type { SumsState } from "./state.ts";

/** The period of a fact where it is placed. */
export type Placed = NonNullable<AccountingPeriod["period"]>;
/** A period by its first and its last day. */
type Days = { readonly start: string; readonly end: string };

/** Where a fact's period lies in the period asked for: in one such, or why it is left out, or it can't be told. */
export type Lies =
  | { readonly within: Days }
  | { readonly out: "period_crosses_edge" | "period_coarser" | "period_outside" }
  | "undetermined";

const DAY_MS = 86_400_000;
const dayAfter = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);
const daysIn = ({ start, end }: Days): number => (Date.parse(end) - Date.parse(start)) / DAY_MS + 1;
const daysOf = ({ start, end }: Days): Days => ({ start, end });

const isWithin = (a: PeriodGiven, b: PeriodGiven): boolean | null => {
  const compared = comparePeriods(a, b);
  if ("refused" in compared || typeof compared.within === "object") return null;
  return compared.within === "yes";
};

/** Whether a period's own beginning and end are known exactly. */
export const isSettled = (period: Placed): boolean => {
  const itself = comparePeriods(period, period);
  return !("refused" in itself) && itself.same === "yes";
};

type Held = ReturnType<typeof civilPeriod> | ReturnType<typeof fiscalPeriod>;

/** The one period that holds a date; the first and the last of them where it may lie in more; none where that can't be
 *  told. */
function held(found: Held): readonly Days[] {
  if ("start" in found) return [daysOf(found)];
  const candidates = "candidates" in found ? (found.candidates ?? []) : [];
  return candidates.map(daysOf).sort((a, b) => (a.start < b.start ? -1 : 1));
}

/** The periods of a unit that hold a date (`held`). */
function holding(over: Exclude<PeriodOver, { readonly unit: "named" }>, date: DateTime, jurisdiction: Jurisdiction) {
  return held(
    over.unit === "fiscal_year"
      ? fiscalPeriod({ date, body: over.body, jurisdiction })
      : civilPeriod({ date, unit: over.unit, jurisdiction }),
  );
}

/** A day that every calendar places, by which is told whether a unit's periods can be read at all. */
const ANY_DAY: DateTime = { value: "2001-01-01", precision: "day", zone: "UTC" };

/** What tells where a fact's period lies in the period asked for; or `null` where the jurisdiction doesn't say on which
 *  day a week begins, or gives no fiscal year for the body, so that no such period can be placed. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:8ghvb1 — Undetermined is a first-class answer
export function periodAsked(state: SumsState, over: PeriodOver): ((period: Placed) => Lies) | null {
  if (over.unit === "named") {
    const { start, end } = over;
    const asked = { start, end };
    return (period) => {
      const compared = comparePeriods(period, asked);
      if ("refused" in compared) return "undetermined";
      if (compared.within === "yes") return { within: asked };
      if (compared.within !== "no" || typeof compared.overlapping === "object") return "undetermined";
      if (compared.overlapping === "no") return { out: "period_outside" };
      const holds = isWithin(asked, period);
      return holds === null ? "undetermined" : { out: holds ? "period_coarser" : "period_crosses_edge" };
    };
  }
  const jurisdiction = state.jurisdiction();
  if (holding(over, ANY_DAY, jurisdiction).length === 0) return null;
  return (period) => {
    const found = holding(over, period, jurisdiction);
    const [first, last] = [found[0], found.at(-1)];
    if (first === undefined || last === undefined) return "undetermined";
    if (found.length === 1) return isWithin(period, first) === true ? { within: first } : "undetermined";
    // It begins in one such period and ends in another. One that lies whole between them is held whole too.
    if (!isSettled(period)) return "undetermined";
    const holds = isWithin(first, period) || isWithin(last, period) || dayAfter(first.end) < last.start;
    return { out: holds ? "period_coarser" : "period_crosses_edge" };
  };
}

/** How several periods stand to one another, each by its place in the list given. */
export type Beside = {
  /** One of each of those that are told to be different, in the order given; none where all are the same. */
  readonly different: readonly number[];
  /** Those that overlap another without being the same. */
  readonly overlapping: ReadonlySet<number>;
  /** Those that can't be told to be the same as another, or not. */
  readonly unsure: ReadonlySet<number>;
  /** Those that can't be told to overlap another, or not. */
  readonly mayOverlap: ReadonlySet<number>;
};

/** One period, with the places at which it stands, and the instants it covers where its bounds are known exactly. */
type One = { readonly period: Placed; readonly at: number[]; readonly span: readonly [number, number] | null };

/** Sets periods beside one another. Those whose bounds are known are compared by the instants they cover, since facts by
 *  the hundred may each have one of its own. */
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:8ghvb1 — Undetermined is a first-class answer
export function beside(periods: readonly Placed[]): Beside {
  const bySpan = new Map<string, One>();
  const byText = new Map<string, One>();
  for (const [at, period] of periods.entries()) {
    const written = JSON.stringify([period.value, period.precision, period.zone]);
    const known = byText.get(written);
    if (known !== undefined) {
      known.at.push(at);
      continue;
    }
    const covers = isSettled(period) ? bounds(period) : null;
    const span =
      covers !== null && !("refused" in covers) && covers.earliest !== null && covers.latest !== null
        ? ([Date.parse(covers.earliest), Date.parse(covers.latest)] as const)
        : null;
    const key = span === null ? written : span.join("/");
    const one = bySpan.get(key) ?? { period, at: [], span };
    one.at.push(at);
    bySpan.set(key, one);
    byText.set(written, one);
  }
  const all = [...bySpan.values()];
  const [different, overlapping, unsure, mayOverlap] = [
    new Set<number>(),
    new Set<number>(),
    new Set<number>(),
    new Set<number>(),
  ];
  const mark = (into: Set<number>, ...ones: readonly One[]) => {
    for (const one of ones) for (const at of one.at) into.add(at);
  };
  for (const [place, one] of all.entries()) {
    if (one.span === null && one.at.length > 1) {
      mark(unsure, one);
      mark(mayOverlap, one);
    }
    for (const other of all.slice(place + 1)) {
      if (one.span !== null && other.span !== null) {
        mark(different, one, other);
        if (one.span[0] < other.span[1] && other.span[0] < one.span[1]) mark(overlapping, one, other);
        continue;
      }
      const loose = [one, other].filter(({ span }) => span === null);
      const compared = comparePeriods(one.period, other.period);
      if ("refused" in compared || typeof compared.same === "object") mark(unsure, ...loose);
      else if (compared.same === "no") mark(different, one, other);
      if ("refused" in compared || typeof compared.overlapping === "object") mark(mayOverlap, ...loose);
      else if (compared.overlapping === "yes") mark(overlapping, one, other);
    }
  }
  return {
    different: all.flatMap(({ at: [first] }) => (first !== undefined && different.has(first) ? [first] : [])),
    overlapping,
    unsure,
    mayOverlap,
  };
}

/** The fiscal year that holds a period, as it is suggested: that of the body the facts' labels name; where they name
 *  none, the team's own, or else that of its profiles: every body's, or the one they agree on the first day of; by its
 *  two days. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
function fiscalYear(
  state: SumsState,
  ctx: CallContext,
  date: DateTime,
  labelled: readonly AccountingPeriod[],
): readonly Suggested[] {
  const jurisdiction = state.jurisdiction();
  const isWithheld = (bodies: readonly string[]): boolean =>
    jurisdiction.conflicts.some(
      ({ at }) => at === "fiscal_year" || bodies.some((body) => at === `fiscal_year[${body}]`),
    );
  const named = new Set(labelled.flatMap(({ fiscal }) => fiscal?.body ?? []));
  const [body] = named;
  if (named.size > 1) return [];
  if (body !== undefined) {
    const entity = entityOf(state.entities, ctx, body);
    if (!entity.ok) return [];
    // The profiles' own year of the body, by any name of its, before that of the bodies of its level.
    // One that they disagree on, by any of its names, is not passed over for the year another name gives.
    // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
    const names = [entity.value.label, ...entity.value.aliases];
    if (isWithheld(names)) return [];
    const asked = names.map((name) => ({ name, year: fiscalPeriod({ date, body: name, jurisdiction }) }));
    const found = asked.flatMap(({ name, year }) =>
      "start" in year && (year.trace.body === name || year.trace.body === "*") ? [year] : [],
    );
    const [its, ...others] = found.filter(({ trace }) => trace.level === undefined && trace.body !== "*");
    if (its && others.some(({ start, label }) => start !== its.start || label !== its.label)) return [];
    if (!its && asked.some(({ year }) => "code" in year && year.code === "fact_withheld")) return [];
    const isOneLevel = new Set(found.map(({ trace }) => trace.level)).size === 1;
    const year = its ?? (isOneLevel ? found[0] : undefined);
    return year === undefined ? [] : [{ over: { unit: "fiscal_year", body: year.trace.body }, ...daysOf(year) }];
  }
  const own = state.fiscalYear();
  if (own === null && isWithheld(["*"])) return [];
  const given = jurisdiction.view.fiscal_year;
  // The profiles' year for where nobody is named, else that of the bodies they name. The year of a whole level, as the
  // federal one, is of whoever is at that level, and nobody here is known to be.
  const stated = (Array.isArray(given) ? given : []).filter(
    (year): year is { readonly body: string; readonly start: string } =>
      typeof year === "object" &&
      year !== null &&
      "body" in year &&
      typeof year.body === "string" &&
      "start" in year &&
      typeof year.start === "string",
  );
  const every = stated.filter(({ body: of }) => of === "*");
  const begins = new Set(own !== null ? [own.start] : (every.length ? every : stated).map(({ start: day }) => day));
  const [start] = begins;
  if (start === undefined || begins.size > 1) return [];
  const view = { ...jurisdiction.view, fiscal_year: [{ body: "*", start, named_by: "start", label: "{year}" }] };
  const year = fiscalPeriod({ date, body: "*", jurisdiction: { view: view as never, conflicts: [] } });
  return "start" in year ? [{ over: { unit: "named", ...daysOf(year) }, ...daysOf(year) }] : [];
}

const PLAIN = civilPeriodUnits.filter(
  (unit): unit is Exclude<CivilPeriodUnit, "named" | "fiscal_year"> => unit !== "fiscal_year",
);

/** The shortest longer period over which each of the groups of facts given can be added: one that holds every fact
 *  whole, where no two of one group overlap without being the same; or `null` where none does. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
export function suggested(
  state: SumsState,
  ctx: CallContext,
  groups: readonly (readonly AccountingPeriod[])[],
): Suggested | null {
  const all = groups.flat();
  const placed = all.flatMap(({ period }) => period ?? []);
  const [first] = placed;
  if (first === undefined || placed.length < all.length) return null;
  for (const group of groups) {
    const stand = beside(group.flatMap(({ period }) => period ?? []));
    if (stand.overlapping.size > 0 || stand.mayOverlap.size > 0) return null;
  }
  const jurisdiction = state.jurisdiction();
  const candidates: readonly Suggested[] = [
    ...PLAIN.flatMap((unit) => {
      const found = holding({ unit }, first, jurisdiction);
      return found.length === 1 ? found.map((days) => ({ over: { unit }, ...days })) : [];
    }),
    ...fiscalYear(state, ctx, first, all),
  ];
  const [shortest] = candidates
    .filter((one) => placed.every((period) => isWithin(period, daysOf(one)) === true))
    .sort((a, b) => daysIn(a) - daysIn(b));
  return shortest ?? null;
}

/** Whether a period stated by its first and last day can be read, or why not. */
export function namedFault(start: string, end: string): string | null {
  const read = namedPeriod(start, end);
  return "refused" in read ? read.refused : null;
}
