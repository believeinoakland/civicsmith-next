// The accounting period a figure belongs to, read from outside: a date-time with its precision and zone, or a fiscal
// year's label placed under the team's own fiscal year where it states one, else the body's as the profiles hold it.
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

/** The profiles' fiscal year for a body (by its label or an alias), else every body's (`*`), or `null`. */
function profileYear(j: Jurisdiction, names: readonly string[]): FiscalYear | null {
  const list = Array.isArray(j.view.fiscal_year) ? (j.view.fiscal_year as unknown[]) : [];
  const years = list.filter(
    (f): f is FiscalYear => isObject(f) && typeof f.body === "string" && typeof f.start === "string",
  );
  return years.find((f) => names.includes(f.body)) ?? years.find((f) => f.body === "*") ?? null;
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

/** Reads a period from outside: `{ period, fiscal }`, at least one stated. A fiscal year is placed under the team's
 *  own statement where it states one, else the body's in the profiles; its period is the band of its days in the
 *  period's zone, else the jurisdiction's. Where both are stated they must name the same span. */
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
  const bodyId = idText(givenFiscal.body);
  if (label === null || bodyId === null) return "period_malformed";
  const body = entityOf(state.entities, ctx, bodyId);
  if (!body.ok) return "entity_unknown";
  const zone = dt?.zone ?? state.zone();
  if (zone === null) return "period_malformed";
  const team = state.fiscalYear();
  const year: FiscalYear | null =
    team === null
      ? profileYear(state.jurisdiction(), [body.value.label, ...body.value.aliases])
      : { body: "*", start: team.start, named_by: team.namedBy };
  const placed = year === null ? null : placeLabel(label, year, zone);
  if (placed === null) return "period_malformed";
  const period: DateTime = { value: `${placed.start}/${placed.end}`, precision: "edtf", zone };
  const span = spanOf(period);
  if (span === null) return "period_malformed";
  if (given !== null && (given.start !== span.start || given.end !== span.end)) return "period_malformed";
  return {
    period: { period: dt ?? period, fiscal: { label, body: body.value.id as EntityId } } as AccountingPeriod,
    ...span,
  };
}
