// The accounting period a figure belongs to, read from outside: a date-time with its precision and zone, or a fiscal
// year's label placed by the fiscal year of the body it names, or, naming none, the team's own or its jurisdiction's.
// The period is never the date the money moved, which is the event's.
import { bounds, type DateTime, fiscalPeriod, type Jurisdiction } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type { AccountingPeriod } from "../contract.ts";
import { idText, isObject, keysAre, memberText, NAME_MAX } from "./shapes.ts";
import type { MoneyState } from "./state.ts";

/** A period as held: as answered, with the first instant it covers and the first after it (`null` at an open end). */
export type HeldPeriod = {
  readonly period: AccountingPeriod;
  readonly start: string | null;
  readonly end: string | null;
};

type Refusal = "period_malformed" | "entity_unknown" | "arguments_malformed";

const PRECISIONS: ReadonlySet<string> = new Set(["day", "minute", "second", "edtf"]);

/** The instants a date-time covers, or `null` where `found/civil-time` refuses it. */
export function spanOf(dt: DateTime): { readonly start: string | null; readonly end: string | null } | null {
  const span = bounds(dt);
  if ("refused" in span) return null;
  return { start: span.earliest, end: span.latest };
}

/** A date-time from outside, or `null`. */
function dateTime(value: unknown): DateTime | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  const { value: v, precision, zone } = value;
  if (typeof v !== "string" || typeof precision !== "string" || typeof zone !== "string") return null;
  if (!PRECISIONS.has(precision) || v.length === 0 || v.length > 64) return null;
  return { value: v, precision: precision as DateTime["precision"], zone };
}

/** A fiscal year as `found/civil-time` reads it: its first day and how a year is named, with the label's template. */
type FiscalYear = { readonly body: string; readonly start: string; readonly named_by: string; readonly label?: string };

/** The fiscal years a profile holds. */
function yearsOf(j: Jurisdiction): readonly FiscalYear[] {
  const list = Array.isArray(j.view.fiscal_year) ? (j.view.fiscal_year as unknown[]) : [];
  return list.filter((f): f is FiscalYear => isObject(f) && typeof f.body === "string" && typeof f.start === "string");
}

/** The profiles' fiscal year for a body (by its label or an alias), else every body's (`*`), or `null`. */
function profileYear(j: Jurisdiction, names: readonly string[]): FiscalYear | null {
  const years = yearsOf(j);
  return years.find((f) => names.includes(f.body)) ?? years.find((f) => f.body === "*") ?? null;
}

/** The fiscal year of the team's own jurisdiction, for a label that names no body: every body's (`*`), else the one
 *  year its profiles hold, or that all the years they hold agree on; `null` where they hold none or years that differ,
 *  so a label is never placed by a guess between bodies. */
function jurisdictionYear(j: Jurisdiction): FiscalYear | null {
  const years = yearsOf(j);
  const every = years.find((f) => f.body === "*");
  if (every !== undefined) return every;
  const [first] = years;
  if (first === undefined) return null;
  const form = (f: FiscalYear) => `${f.start}|${f.named_by}|${f.label ?? "FY{year}"}`;
  return years.every((f) => form(f) === form(first)) ? first : null;
}

/** The fiscal period a label names under a fiscal year, tried in each year the label's four-digit numbers and the
 *  year before them name, or `null` where none carries the label. */
function placeLabel(label: string, year: FiscalYear, zone: string): { start: string; end: string } | null {
  const years = [...label.matchAll(/\d{4}/g)].flatMap((m) => [Number(m[0]) - 1, Number(m[0])]);
  const view = { fiscal_year: [{ ...year, body: "*", label: year.label ?? "FY{year}" }] };
  for (const y of years) {
    const found = fiscalPeriod({
      date: { value: `${String(y).padStart(4, "0")}-${year.start}`, precision: "day", zone },
      body: "*",
      jurisdiction: { view: view as never, conflicts: [] as never },
    });
    if ("label" in found && found.label === label) return { start: found.start, end: found.end };
  }
  return null;
}

/** Reads a period from outside: `{ period, fiscal }`, at least one stated. A fiscal year's label naming a body is placed
 *  by that body's fiscal year in the profiles, whatever the team states; one naming no body by the team's own
 *  statement where it states one, else by the fiscal year of the team's own jurisdiction. Its period is the band of
 *  its days in the period's zone, else the jurisdiction's. Where both are stated they must name the same span. */
// canon:cypkr2 — Period, of an amount
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export function readPeriod(state: MoneyState, ctx: CallContext, value: unknown): HeldPeriod | Refusal {
  if (!isObject(value) || !keysAre(value, [], ["period", "fiscal"])) return "arguments_malformed";
  const givenPeriod = value.period ?? null;
  const givenFiscal = value.fiscal ?? null;
  if (givenPeriod === null && givenFiscal === null) return "period_malformed";
  const dt = givenPeriod === null ? null : dateTime(givenPeriod);
  if (givenPeriod !== null && dt === null) return "period_malformed";
  const given = dt === null ? null : spanOf(dt);
  if (dt !== null && given === null) return "period_malformed";
  if (givenFiscal === null && dt !== null && given !== null)
    return { period: { period: dt, fiscal: null } as AccountingPeriod, start: given.start, end: given.end };
  return readFiscal(state, ctx, dt, given, givenFiscal);
}

/** A fiscal year's label placed, and checked against the period given beside it. */
function readFiscal(
  state: MoneyState,
  ctx: CallContext,
  dt: DateTime | null,
  given: { readonly start: string | null; readonly end: string | null } | null,
  givenFiscal: unknown,
): HeldPeriod | Refusal {
  if (!isObject(givenFiscal) || !keysAre(givenFiscal, ["label", "body"])) return "arguments_malformed";
  const label = memberText(givenFiscal.label, NAME_MAX);
  const bodyId = givenFiscal.body === null ? null : idText(givenFiscal.body);
  if (label === null || (givenFiscal.body !== null && bodyId === null)) return "period_malformed";
  const body = bodyId === null ? null : entityOf(state.entities, ctx, bodyId);
  if (body !== null && !body.ok) return "entity_unknown";
  const zone = dt?.zone ?? state.zone();
  if (zone === null) return "period_malformed";
  const team = state.fiscalYear();
  const year: FiscalYear | null =
    body !== null
      ? profileYear(state.jurisdiction(), [body.value.label, ...body.value.aliases])
      : team !== null
        ? { body: "*", start: team.start, named_by: team.namedBy }
        : jurisdictionYear(state.jurisdiction());
  const placed = year === null ? null : placeLabel(label, year, zone);
  if (placed === null) return "period_malformed";
  const period: DateTime = { value: `${placed.start}/${placed.end}`, precision: "edtf", zone };
  const span = spanOf(period);
  if (span === null) return "period_malformed";
  if (given !== null && (given.start !== span.start || given.end !== span.end)) return "period_malformed";
  return {
    period: {
      period: dt ?? period,
      fiscal: { label, body: body === null ? null : (body.value.id as EntityId) },
    } as AccountingPeriod,
    ...span,
  };
}
