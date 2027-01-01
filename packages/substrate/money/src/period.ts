// The accounting period a figure belongs to, read from outside: a date-time with its precision and zone, or a fiscal
// year's label placed by the fiscal year of the body it names, or, naming none, the team's own or its jurisdiction's;
// where no year can be read, held with its period undetermined, stating why, and read afresh at every read.
// The period is never the date the money moved, which is the event's.
import {
  bounds,
  type DateTime,
  type FiscalPeriod,
  fiscalPeriod,
  type Jurisdiction,
  type Validity,
  validAt,
} from "@civicsmith/found-civil-time";
import type { Instant, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type { AccountingPeriod, FiscalYearUnread } from "../contract.ts";
import { refuse } from "./outcome.ts";
import { idText, isObject, json, keysAre, memberText, NAME_MAX, text } from "./shapes.ts";
import type { MoneyState } from "./state.ts";
import { fault, field, tells, textTold, timeFault } from "./told.ts";

/** A period as held: as answered, with the first instant it covers and the first after it (`null` at an open end). */
export type HeldPeriod = {
  readonly period: AccountingPeriod;
  readonly start: string | null;
  readonly end: string | null;
};

type Refusal = Refused<"period_malformed" | "entity_unknown" | "arguments_malformed", OffendingItems>;

const malformed = (...why: readonly RefusalFact[]) => refuse("period_malformed", tells(...why));

const PRECISIONS: ReadonlySet<string> = new Set(["day", "minute", "second", "edtf"]);

/** The first instant a date-time covers and the first after it, each `null` at an open end. */
type Span = { readonly start: string | null; readonly end: string | null };

type TimeFault = Extract<ReturnType<typeof bounds>, { readonly refused: unknown }>["refused"];

/** The instants a date-time covers, or `null` where `found/civil-time` refuses it. */
export function spanOf(dt: DateTime): Span | null {
  const span = bounds(dt);
  if ("refused" in span) return null;
  return { start: span.earliest, end: span.latest };
}

/** A date-time from outside with the instants it covers, or `found/civil-time`'s code for what is wrong with it. */
function dateTime(value: unknown): { readonly dt: DateTime; readonly given: Span } | TimeFault {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return "date_invalid";
  const { value: v, precision, zone } = value;
  if (typeof zone !== "string") return "zone_invalid";
  if (typeof v !== "string" || typeof precision !== "string") return "date_invalid";
  if (!PRECISIONS.has(precision) || v.length === 0 || v.length > 64) return "date_invalid";
  const dt: DateTime = { value: v, precision: precision as DateTime["precision"], zone };
  const span = bounds(dt);
  if ("refused" in span) return span.refused;
  return { dt, given: { start: span.earliest, end: span.latest } };
}

/** A fiscal year as `found/civil-time` reads it: its first day and how a year is named, with the label's template. */
type FiscalYear = {
  readonly body: string;
  readonly start: string;
  readonly named_by: string;
  readonly label?: string;
  readonly bases?: readonly { readonly profile?: unknown }[];
};

/** A fiscal year as an undetermined period cites it: its body, or the level whose every body has it, its first day, how a
 *  year is named, and the profiles giving it (none for the team's own statement). */
const cited = (f: FiscalYear | LevelYear): FiscalYearUnread["years"][number] => ({
  ...("body" in f ? { body: f.body } : { body: "*", level: f.level }),
  start: f.start,
  namedBy: f.named_by,
  profiles: [...new Set((f.bases ?? []).flatMap((b) => (typeof b.profile === "string" ? [b.profile] : [])))],
});

/** A profile's fiscal year for every body of a level, which names no body. */
type LevelYear = Omit<FiscalYear, "body"> & { readonly level: string };

const heldYears = (j: Jurisdiction): readonly unknown[] =>
  Array.isArray(j.view.fiscal_year) ? (j.view.fiscal_year as unknown[]) : [];

/** The fiscal years a profile holds for the bodies it names, and for where nobody is named (`*`). */
const yearsOf = (j: Jurisdiction): readonly FiscalYear[] =>
  heldYears(j).filter((f): f is FiscalYear => isObject(f) && typeof f.body === "string" && typeof f.start === "string");

/** Whether the profiles disagree on the fiscal year of one of those bodies, by its name (`*`: where nobody is named). */
const isWithheld = (j: Jurisdiction, bodies: readonly string[]): boolean =>
  j.conflicts.some(({ at }) => at === "fiscal_year" || bodies.some((body) => at === `fiscal_year[${body}]`));

const isYear = (f: unknown): f is FiscalYear | LevelYear =>
  isObject(f) && typeof f.start === "string" && (typeof f.body === "string" || typeof f.level === "string");

/** Every fiscal year the profiles give, cited: those they agree on, and each one's own where they disagree. */
const everyYear = (j: Jurisdiction): FiscalYearUnread["years"] => [
  ...heldYears(j).filter(isYear).map(cited),
  ...j.conflicts
    .filter(({ code }) => code === "fiscal_year")
    .flatMap(({ values }) => values)
    .flatMap(({ profile, value }) => {
      const year: unknown = value;
      return isYear(year) ? [cited({ ...year, bases: [{ profile }] })] : [];
    }),
];

const yearForm = (f: FiscalYear): string => `${f.start}|${f.named_by}|${f.label ?? "FY{year}"}`;

/** Any day does: what is asked is by which year a body goes. */
const ANY_DAY = "2001-01-01";

/** The profiles' fiscal year for a body, by its label or an alias: the one they give it by name, else that of the
 *  bodies of its level, as `found/civil-time` finds it; or, where they give none, disagree on it by any of its names, or
 *  put its names at different levels, why, citing each year they do give. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:8ghvb1 — Undetermined is a first-class answer
function profileYear(j: Jurisdiction, names: readonly string[]): FiscalYear | FiscalYearUnread {
  const years = yearsOf(j);
  const unread: FiscalYearUnread = { why: "body_year_unstated", years: everyYear(j) };
  if (isWithheld(j, names)) return unread;
  const [own, ...others] = years.filter((f) => f.body !== "*" && names.includes(f.body));
  if (own !== undefined) return others.every((f) => yearForm(f) === yearForm(own)) ? own : unread;
  const asked = names.map((body) => ({ body, found: fiscalPeriod({ date: ANY_DAY, body, jurisdiction: j }) }));
  if (asked.some(({ found }) => "code" in found && found.code === "fact_withheld")) return unread;
  const read = asked.flatMap(({ body, found }) =>
    "trace" in found && found.trace !== undefined ? [{ body, trace: found.trace }] : [],
  );
  const [first] = read;
  if (first === undefined || new Set(read.map(({ trace }) => trace.level)).size > 1) return unread;
  const { body, trace } = first;
  if (trace.body === "*") return years.find((f) => f.body === "*") ?? unread;
  const ofLevel = heldYears(j).find(
    (f): f is LevelYear =>
      isObject(f) && typeof f.start === "string" && typeof f.level === "string" && f.level === (trace.level ?? f.level),
  );
  return ofLevel === undefined ? unread : { ...ofLevel, body };
}

/** The fiscal year the team's profiles give, for a label that names no body: every body's (`*`), else the one
 *  year its profiles hold, or that all the years they hold agree on; where they hold none or years that differ, why,
 *  citing each, so a label is never placed by a guess between bodies. */
// canon:8ghvb1 — Undetermined is a first-class answer
function jurisdictionYear(j: Jurisdiction): FiscalYear | FiscalYearUnread {
  if (isWithheld(j, ["*"])) return { why: "years_differ", years: everyYear(j) };
  const years = yearsOf(j);
  const every = years.find((f) => f.body === "*");
  if (every !== undefined) return every;
  const [first] = years;
  if (first === undefined) return { why: "year_unstated", years: [] };
  return years.every((f) => yearForm(f) === yearForm(first)) ? first : { why: "years_differ", years: years.map(cited) };
}

/** The fiscal year a label is placed by, read afresh: the named body's in the profiles (by its label or an alias),
 *  whatever the team states; naming no body, the team's own statement, else the profiles'; or why none can be read. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
function yearFor(state: MoneyState, names: readonly string[] | null): FiscalYear | FiscalYearUnread {
  if (names !== null) return profileYear(state.jurisdiction(), names);
  const team = state.fiscalYear();
  return team !== null
    ? { body: "*", start: team.start, named_by: team.namedBy }
    : jurisdictionYear(state.jurisdiction());
}

const isUnread = (year: FiscalYear | FiscalYearUnread): year is FiscalYearUnread => "why" in year;

/** Who wrote a fiscal label: whoever names a fiscal year by it, or a table, in whose cell nobody has said that it is
 *  one. */
type LabelFrom = "named" | "cell";

/** Whose label a fact's is, by how the fact was read. */
const labelFrom = (method: unknown): LabelFrom => (method === "table_binding" ? "cell" : "named");

/** The fiscal years that a label's four-digit numbers may name, each beginning in one or in the year before it, with the
 *  name the body gives each. */
function yearsNear(label: string, year: FiscalYear, zone: string): readonly FiscalPeriod[] {
  const near = new Set([...label.matchAll(/\d{4}/g)].flatMap((m) => [Number(m[0]) - 1, Number(m[0])]));
  const view = { fiscal_year: [{ ...year, body: "*", label: year.label ?? "FY{year}" }] };
  return [...near].flatMap((y) => {
    const found = fiscalPeriod({
      date: { value: `${String(y).padStart(4, "0")}-${year.start}`, precision: "day", zone },
      body: "*",
      jurisdiction: { view: view as never, conflicts: [] as never },
    });
    return "label" in found ? [{ label: found.label, start: found.start, end: found.end }] : [];
  });
}

/** How a label writes its year: the one, or the two, that it names, the second as a year of four digits; and the rest of
 *  its words, but for case and spacing. `null` where it writes none, or two that don't follow one another. */
function yearWritten(
  label: string,
): { readonly first: number; readonly second: number | null; readonly rest: string } | null {
  const found = /(?<!\d)(\d{4})(?:\s*[-/\u2010-\u2015\u2212]\s*(\d{4}|\d{2}))?(?!\d)/.exec(label);
  if (found === null) return null;
  const first = Number(found[1]);
  const written = found[2];
  const isNext = written === undefined || Number(written) === (written.length === 2 ? (first + 1) % 100 : first + 1);
  if (!isNext) return null;
  const rest = `${label.slice(0, found.index)} ${label.slice(found.index + found[0].length)}`;
  return {
    first,
    second: written === undefined ? null : first + 1,
    rest: rest.toLowerCase().replace(/\s+/g, ""),
  };
}

/** Whether a label, whole, is one of the forms in which the place's papers write a fiscal year. */
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
function isFormThere(j: Jurisdiction, label: string): boolean {
  const { vocabulary } = j.view;
  const forms: unknown = isObject(vocabulary) ? vocabulary.fiscal_year_forms : null;
  return (Array.isArray(forms) ? (forms as readonly unknown[]) : []).some((form) => {
    const pattern = isObject(form) && isObject(form.pattern) ? form.pattern : {};
    const { re, flags } = pattern;
    if (typeof re !== "string") return false;
    return new RegExp(`^(?:${re})$`, typeof flags === "string" ? flags.replace(/[gy]/g, "") : "").test(label);
  });
}

/** Whether a label of digits and marks alone may as well be a month of a year: `2011/12`. */
function mayBeMonth(label: string): boolean {
  const [, second, ...more] = label.match(/\d+/g) ?? [];
  return (
    second !== undefined && more.length === 0 && !/\p{L}/u.test(label) && Number(second) >= 1 && Number(second) <= 12
  );
}

/** The fiscal period a label names under a fiscal year, or `null` where it names none: the one that the body calls so,
 *  letter for letter; else the one whose years the label writes, where the rest of it is nothing, or the rest of the
 *  body's own name for the year, or the whole is a form that the place's papers write a fiscal year in. Two years name
 *  the period that begins in the one and ends in the other; one year alone names a period only where the body's own name
 *  writes one, and the same, since it could else be either of two. A cell of a table that may as well be a month is
 *  read letter for letter alone. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:hqqbnv — A fiscal year is read as its source prints it, and a label that names no year there is refused
function placeLabel(
  j: Jurisdiction,
  label: string,
  from: LabelFrom,
  years: readonly FiscalPeriod[],
): { start: string; end: string } | null {
  const own = years.find((one) => one.label === label);
  if (own !== undefined) return own;
  const written = yearWritten(label);
  if (written === null || (from === "cell" && mayBeMonth(label))) return null;
  const isYearAlone = written.rest === "" || isFormThere(j, label);
  const fits = years.filter((one) => {
    const named = yearWritten(one.label);
    if (!isYearAlone && named?.rest !== written.rest) return false;
    return written.second === null
      ? named !== null && named.second === null && named.first === written.first
      : Number(one.start.slice(0, 4)) === written.first && Number(one.end.slice(0, 4)) === written.second;
  });
  return fits.length === 1 ? (fits[0] ?? null) : null;
}

/** Reads a period from outside: `{ period, fiscal }`, at least one stated. A fiscal year's label naming a body is
 *  placed by that body's fiscal year in the profiles, whatever the team states; one naming no body by the team's own
 *  statement where it states one, else by the fiscal year the team's profiles agree on; where no year can be read, it
 *  is held undetermined, stating why. Its period is the band of its days in the period's zone, else the
 *  jurisdiction's. Where both are stated and the label is placed they must name the same span. A refusal tells which of
 *  the date, the zone and the label is wrong, and how; and of a label that names no year, how the years near it are
 *  named there. `method` is how the fact was read, where it is a fact's. */
// canon:cypkr2 — Period, of an amount
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export function readPeriod(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
  method: string | null = null,
): HeldPeriod | Refusal {
  if (!isObject(value) || !keysAre(value, [], ["period", "fiscal"])) return refuse("arguments_malformed");
  const givenPeriod = value.period ?? null;
  const givenFiscal = value.fiscal ?? null;
  if (givenPeriod === null && givenFiscal === null) return malformed(fault("period_unstated"));
  const read = givenPeriod === null ? null : dateTime(givenPeriod);
  if (typeof read === "string") return malformed(timeFault(read));
  if (givenFiscal === null && read !== null)
    return { period: { period: read.dt, fiscal: null } as AccountingPeriod, ...read.given };
  return readFiscal(state, ctx, read?.dt ?? null, read?.given ?? null, givenFiscal, labelFrom(method));
}

/** A fiscal label placed under the year read for it now, with the span it covers in the zone; or why its year cannot
 *  be read; or `null` where a year is read but the label names no period in it. */
function placeFiscal(
  state: MoneyState,
  names: readonly string[] | null,
  label: string,
  from: LabelFrom,
  zone: string,
): { readonly period: DateTime; readonly start: string | null; readonly end: string | null } | FiscalYearUnread | null {
  const year = yearFor(state, names);
  if (isUnread(year)) return year;
  const placed = placeLabel(state.jurisdiction(), label, from, yearsNear(label, year, zone));
  if (placed === null) return null;
  const period: DateTime = { value: `${placed.start}/${placed.end}`, precision: "edtf", zone };
  const span = spanOf(period);
  return span === null ? null : { period, ...span };
}

/** Of a label that names no year, how the years near those it writes are named there: at most four. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function yearsThere(
  state: MoneyState,
  names: readonly string[] | null,
  label: string,
  zone: string,
): readonly RefusalFact[] {
  const year = yearFor(state, names);
  const near = isUnread(year) ? [] : yearsNear(label, year, zone).map((one) => one.label);
  return near.length === 0 ? [] : [{ name: "years_there", value: near.slice(0, 4).join(", ") }];
}

/** A fiscal year's label placed, and checked against the period given beside it; where its year cannot be read, held
 *  with its period undetermined (the date-time given beside it, if any, standing as the period), stating why. A label
 *  with no four-digit year is malformed whatever year is read. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
// canon:8ghvb1 — Undetermined is a first-class answer
function readFiscal(
  state: MoneyState,
  ctx: CallContext,
  dt: DateTime | null,
  given: Span | null,
  givenFiscal: unknown,
  from: LabelFrom,
): HeldPeriod | Refusal {
  if (!isObject(givenFiscal) || !keysAre(givenFiscal, ["label", "body"])) return refuse("arguments_malformed");
  const label = memberText(givenFiscal.label, NAME_MAX);
  const bodyId = givenFiscal.body === null ? null : idText(givenFiscal.body);
  if (label === null) return refuse("period_malformed", textTold("fiscal_label", givenFiscal.label, NAME_MAX));
  if (givenFiscal.body !== null && bodyId === null) return malformed(field("fiscal_body"));
  if (!/\d{4}/.test(label)) return malformed(fault("label_yearless"));
  const body = bodyId === null ? null : entityOf(state.entities, ctx, bodyId);
  if (body !== null && !body.ok) return refuse("entity_unknown");
  const zone = dt?.zone ?? state.zone();
  if (zone === null) return malformed(fault("team_zone_unstated"));
  const fiscal = { label, body: body === null ? null : (body.value.id as EntityId) };
  const names = body === null ? null : [body.value.label, ...body.value.aliases];
  const placed = placeFiscal(state, names, label, from, zone);
  if (placed === null) return malformed(fault("label_outside_year"), ...yearsThere(state, names, label, zone));
  if ("why" in placed)
    return dt !== null && given !== null
      ? { period: { period: dt, fiscal, undetermined: placed } as AccountingPeriod, ...given }
      : { period: { period: null, fiscal, undetermined: placed } as AccountingPeriod, start: null, end: null };
  if (given !== null && (given.start !== placed.start || given.end !== placed.end))
    return malformed(fault("label_other_time"));
  return { period: { period: dt ?? placed.period, fiscal } as AccountingPeriod, start: placed.start, end: placed.end };
}

/** Whether a held period is undetermined: a fiscal label whose year could not be read, with no date-time beside it. */
export const isUndetermined = (period: AccountingPeriod): boolean => "undetermined" in period && period.period === null;

/** A held period read afresh: one held undetermined is placed again under the year read now (the named body's, the
 *  team's statement, or the profiles'), in the team's zone now, so a fact is placed from the read after its body's
 *  profile or the team states the year; still undetermined, with why as read now, where none can be. A placed period
 *  is answered as held. `method` is how the fact was read. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
// canon:8ghvb1 — Undetermined is a first-class answer
export function periodNow(state: MoneyState, ctx: CallContext, held: HeldPeriod, method: string): HeldPeriod {
  const period = held.period;
  if (!isUndetermined(period) || period.fiscal === null) return held;
  const zone = state.zone();
  const body = period.fiscal.body === null ? null : entityOf(state.entities, ctx, period.fiscal.body);
  if (zone === null || (body !== null && !body.ok)) return held;
  const names = body === null ? null : [body.value.label, ...body.value.aliases];
  const placed = placeFiscal(state, names, period.fiscal.label, labelFrom(method), zone);
  if (placed === null) {
    const year = yearFor(state, names);
    const years = isUnread(year) ? year.years : [cited(year)];
    return { ...held, period: { ...period, undetermined: { why: "label_outside_year", years } } };
  }
  if ("why" in placed) return { ...held, period: { ...period, undetermined: placed } };
  return {
    period: { period: placed.period, fiscal: period.fiscal } as AccountingPeriod,
    start: placed.start,
    end: placed.end,
  };
}

/** A fact's row with its period read afresh (`periodNow`): every read of a fact's period goes through it, so none
 *  reads a period held undetermined as placed, nor misses one placed since. */
export function rowNow(state: MoneyState, ctx: CallContext, row: Row): Row {
  const period = json<AccountingPeriod>(row.period);
  if (!isUndetermined(period)) return row;
  const now = periodNow(state, ctx, { period, start: null, end: null }, text(row.method));
  return { ...row, period: JSON.stringify(now.period), period_start: now.start, period_end: now.end };
}

/** Whether a fact's row, as read afresh, holds its period undetermined. */
export const rowUndetermined = (row: Row): boolean => isUndetermined(json<AccountingPeriod>(row.period));

/** How a flow over an accounting period stands at a moment (or at any), or `null` where its period begins only after it.
 *  A flow whose period lies before the moment is followed from its first day on, with no end stated: what its period says
 *  of the money doesn't say that nothing holds of it since. Its validity is undetermined then; and so is that of a period
 *  that isn't known, or can't be read, which states no bound. A moment is read to its second, as civil time reads one. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export function heldAt(
  period: DateTime | null,
  at: Instant | null,
): { readonly valid: Validity; readonly undetermined: boolean } | null {
  const valid = validityOf(period !== null && spanOf(period) !== null ? period : null);
  if (at === null) return { valid, undetermined: false };
  const moment = at.replace(/\.\d+Z$/, "Z");
  const stands = validAt(valid, moment);
  if (stands !== "out") return { valid, undetermined: stands !== "in" };
  const begun: Validity = { valid: { ...valid.valid, to: null } };
  return validAt(begun, moment) === "out" ? null : { valid: begun, undetermined: true };
}

/** A fact holds over its accounting period; one whose period is undetermined states no bound. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const validityOf = (period: DateTime | null): Validity =>
  period === null
    ? { valid: { from: null, to: null } }
    : { valid: { from: period.value, to: period.value, precision: period.precision, zone: period.zone } };
