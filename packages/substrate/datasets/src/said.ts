// What is said of a table's data: how settled its source calls it, of which period its rows are, and the date a member
// states for a source. What a member says is read from outside here, held with the declaration it is said of, and told
// under the call's sight; and the period its rows are of is read from the cells of the column that holds it.
import { type FigureStanding, figureStandings } from "@civicsmith/found-calc";
import {
  type CivilPeriod,
  type CivilPeriodUnit,
  civilPeriod,
  civilPeriodUnits,
  type DateTime,
  fiscalPeriod,
  isCalendarDate,
  type Jurisdiction,
  namedPeriod,
  parseEdtf,
} from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, Unchecked } from "@civicsmith/substrate-entities";
import type {
  Column,
  ResolutionWhy,
  RowsPeriod,
  Said,
  SourceDate,
  Table,
  TableRow,
  TableSaid,
  TableStanding,
} from "../contract.ts";
import { judgePassage } from "./citations.ts";
import { oneOf } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { about, textRefused } from "./refusals.ts";
import { dateTimeOf, idText, isObject, json, keysAre, memberText, NAME_MAX, PROSE_MAX, text } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import { TABLE_SAID } from "./tables.ts";

type Stated = Exclude<FigureStanding, "undetermined">;
type StandingHeld = {
  readonly standing: Stated;
  readonly words: string;
  readonly passage: CitedPassage;
} & Unchecked;
type ResolutionHeld = { readonly rows: RowsPeriod } | { readonly whole: AsJson<CivilPeriod> };
type DateHeld = { readonly date: AsJson<DateTime>; readonly reason: string };

/** What is said, by its part, as it is held: `null` for a part taken back, and none for one not said. */
export type SaidHeld = {
  readonly standing?: StandingHeld | null;
  readonly resolution?: ResolutionHeld | null;
  readonly source_date?: DateHeld | null;
};
/** What the cells of a table tell of the period its rows are of, held beside what is said. */
export type CellsTold = ResolutionHeld | { readonly undetermined: Exclude<ResolutionWhy, "not_stated"> };
type Part = keyof SaidHeld | "cells";

type SaidCode = "arguments_malformed" | "vocabulary_unknown" | "text_malformed" | "date_malformed";
type Judged<T> = Outcome<T, SaidCode, OffendingItems>;

// ---- reading what a member says ----

const STATED: readonly Stated[] = figureStandings.filter((one): one is Stated => one !== "undetermined");

/** A passage from outside: a document's id and an extent of the grammar, or `null`. */
function passageOf(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = idText(value.document);
  const read = readExtent(value.extent);
  return document === null || !read.ok ? null : ({ document, extent: read.extent } as unknown as CitedPassage);
}

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingGiven(value: unknown): Judged<StandingHeld | null> {
  if (!isObject(value)) return refuse("arguments_malformed");
  if (value.standing === "undetermined")
    return keysAre(value, ["standing"]) ? accept(null) : refuse("arguments_malformed");
  if (!oneOf(STATED, value.standing)) return about("vocabulary_unknown", "standings");
  if (!keysAre(value, ["standing", "words", "passage"]) || typeof value.words !== "string")
    return refuse("arguments_malformed");
  const words = memberText(value.words);
  if (words === null) return textRefused("words", value.words, PROSE_MAX);
  const passage = passageOf(value.passage);
  return passage === null ? refuse("arguments_malformed") : accept({ standing: value.standing, words, passage });
}

function resolutionGiven(value: unknown, jurisdiction: Jurisdiction | null): Judged<ResolutionHeld | null> {
  if (value === "undetermined") return accept(null);
  if (!isObject(value)) return refuse("arguments_malformed");
  if (keysAre(value, ["rows"]) && isObject(value.rows)) {
    const { unit, body } = value.rows;
    if (!oneOf(civilPeriodUnits, unit)) return about("vocabulary_unknown", "period_units");
    if (unit !== "fiscal_year")
      return keysAre(value.rows, ["unit"]) ? accept({ rows: { unit } }) : refuse("arguments_malformed");
    const whose = typeof body === "string" ? memberText(body, NAME_MAX) : null;
    return whose === null || !keysAre(value.rows, ["unit", "body"])
      ? refuse("arguments_malformed")
      : accept({ rows: { unit, body: whose } });
  }
  if (!keysAre(value, ["whole"]) || !isObject(value.whole) || !keysAre(value.whole, ["start", "end"]))
    return refuse("arguments_malformed");
  const { start, end } = value.whole;
  if (typeof start !== "string" || typeof end !== "string") return refuse("arguments_malformed");
  const period = namedPeriod(start, end);
  if ("refused" in period) return refuse("date_malformed");
  const unit = jurisdiction === null ? period.unit : unitOf(period, jurisdiction);
  return accept({ whole: { unit, start, end } });
}

function dateGiven(value: unknown): Judged<DateHeld | null> {
  if (value === "undetermined") return accept(null);
  if (!isObject(value) || !keysAre(value, ["date", "reason"]) || typeof value.reason !== "string")
    return refuse("arguments_malformed");
  const date = dateTimeOf(value.date);
  if (date === null) return refuse("date_malformed");
  const reason = memberText(value.reason);
  return reason === null ? textRefused("reason", value.reason, PROSE_MAX) : accept({ date, reason });
}

/** What a member says of a table's data, from outside: each part of it, or the first refused. `null` says nothing. With no
 *  jurisdiction a period keeps no unit but its two days. */
export function saidGiven(value: unknown, jurisdiction: Jurisdiction | null): Judged<SaidHeld> {
  if (value === null) return accept({});
  if (!isObject(value) || !keysAre(value, ["standing", "resolution", "sourceDate"]))
    return refuse("arguments_malformed");
  const standing = value.standing === null ? null : standingGiven(value.standing);
  if (standing !== null && !standing.ok) return standing;
  const resolution = value.resolution === null ? null : resolutionGiven(value.resolution, jurisdiction);
  if (resolution !== null && !resolution.ok) return resolution;
  const date = value.sourceDate === null ? null : dateGiven(value.sourceDate);
  if (date !== null && !date.ok) return date;
  return accept({
    ...(standing !== null && { standing: standing.value }),
    ...(resolution !== null && { resolution: resolution.value }),
    ...(date !== null && { source_date: date.value }),
  });
}

export const isTableSaid = (value: unknown): value is TableSaid => value !== null && saidGiven(value, null).ok;

/** The document whose passage says how settled the data is, where one does. */
export const citedIn = (said: SaidHeld): string | null => said.standing?.passage.document ?? null;

/** What is said, once the record was asked of the passage it cites; or why that can't be cited. Asked only where there is
 *  one, so nothing else waits. */
export async function saidCited(state: DatasetsState, ctx: CallContext, said: SaidHeld) {
  const { standing } = said;
  if (standing === undefined || standing === null) return accept(said);
  const judged = await judgePassage(state, ctx, standing.passage);
  return judged.ok ? accept({ ...said, standing: { ...standing, ...judged.value } }) : judged;
}

// ---- the period a table's rows are of ----

/** Which unit two days bound a period of, a fiscal year being that of every body; `named` where they bound none. */
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
function unitOf({ start, end }: Pick<CivilPeriod, "start" | "end">, jurisdiction: Jurisdiction): CivilPeriodUnit {
  if (start === end) return "day";
  const held = (["week", "month", "quarter", "year"] as const).find((unit) => {
    const period = civilPeriod({ date: start, unit, jurisdiction });
    return "start" in period && period.start === start && period.end === end;
  });
  if (held !== undefined) return held;
  const fiscal = fiscalPeriod({ date: start, body: "*", jurisdiction });
  return "start" in fiscal && fiscal.start === start && fiscal.end === end ? "fiscal_year" : "named";
}

/** The first and last day of the period a cell states: a day, a date-time's day, or an EDTF string whose two days are
 *  exact; `null` for any other. */
// canon:8ghvb1 — Undetermined is a first-class answer
function daysOf(cell: string | null): Pick<CivilPeriod, "start" | "end"> | null {
  const given = cell?.trim() ?? "";
  const [day = "", clock] = given.split("T");
  if (isCalendarDate(day) && (clock === undefined || /^\d{2}:\d{2}(:\d{2})?Z?$/.test(clock)))
    return { start: day, end: day };
  const band = parseEdtf(given);
  if ("refused" in band || band.earliest === null || band.latest === null) return null;
  const { uncertain, approximate, unspecified, season } = band.qualifiers;
  return uncertain || approximate || unspecified || season ? null : { start: band.earliest, end: band.latest };
}

/** What the column that holds each row's period tells of a table's natural resolution: the one unit of all its rows, or
 *  the one period all are of where that is of no unit; `undefined` where no column holds it, or there is no row. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export function toldByCells(
  columns: readonly Column[],
  rows: readonly TableRow[],
  jurisdiction: Jurisdiction,
): CellsTold | undefined {
  const at = columns.findIndex(({ role }) => role === "period");
  if (at < 0 || rows.length === 0) return undefined;
  const periods = new Map<string, CivilPeriod>();
  for (const cell of new Set(rows.map(({ cells }) => cells[at] ?? null))) {
    const days = daysOf(cell);
    if (days === null) return { undetermined: "cell_unread" };
    const key = `${days.start}/${days.end}`;
    if (!periods.has(key)) periods.set(key, { ...days, unit: unitOf(days, jurisdiction) });
  }
  const [first, ...others] = periods.values();
  if (first === undefined || others.some(({ unit }) => unit !== first.unit)) return { undetermined: "units_differ" };
  if (first.unit === "named") return others.length === 0 ? { whole: { ...first } } : { undetermined: "no_unit" };
  return { rows: first.unit === "fiscal_year" ? { unit: first.unit, body: "*" } : { unit: first.unit } };
}

// ---- holding it, and telling it ----

type Held = { readonly part: Part; readonly said: JsonValue; readonly by: string; readonly at: string };

const heldOn = (state: DatasetsState, declaration: number): readonly Row[] =>
  state.rows(
    sql`SELECT seq, part, said, author, made_at FROM ${TABLE_SAID} WHERE declaration = ${declaration} ORDER BY seq`,
  );

/** The last thing said of each part of a declaration's data, a standing's by a passage that `sees` answers yes to. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function lastOf(rows: readonly Row[], sees: (document: string) => boolean): ReadonlyMap<Part, Held> {
  const last = new Map<Part, Held>();
  for (const row of rows) {
    const part = text(row.part) as Part;
    const said = json<JsonValue>(row.said);
    if (part === "standing" && said !== null && !sees((said as unknown as StandingHeld).passage.document)) continue;
    last.set(part, { part, said, by: text(row.author), at: text(row.made_at) });
  }
  return last;
}

const toldTo = (state: DatasetsState, ctx: CallContext, declaration: number) =>
  lastOf(heldOn(state, declaration), (document) => state.sees(ctx, document));

/** Holds what was said, after what is held of a declaration already. */
function holdSaid(tx: Transaction, declaration: number, held: number, said: readonly Held[]): void {
  for (const [i, one] of said.entries())
    must(
      append(tx, TABLE_SAID, {
        declaration,
        seq: held + i,
        part: one.part,
        said: JSON.stringify(one.said),
        author: one.by,
        made_at: one.at,
      }),
      "what was said of a table",
    );
}

const partsOf = (said: SaidHeld | { readonly cells: CellsTold }, by: string, at: string): readonly Held[] =>
  Object.entries(said).map(([part, one]) => ({ part: part as Part, said: one as unknown as JsonValue, by, at }));

/** Holds, with a new declaration, what its cells tell and what is said of it by whoever declares it. */
export function saidAsDeclared(
  tx: Transaction,
  declaration: number,
  {
    cells,
    said,
    carried,
  }: { readonly cells: CellsTold | undefined; readonly said: SaidHeld; readonly carried: readonly Held[] },
  { by, at }: Said,
): void {
  holdSaid(tx, declaration, 0, [
    ...(cells === undefined ? [] : partsOf({ cells }, by, at)),
    ...carried,
    ...partsOf(said, by, at),
  ]);
}

/** What was said of a declaration, as the call is told it, for another reading of the same place in its capture: each
 *  part as whoever said it. */
export const carriedFrom = (state: DatasetsState, ctx: CallContext, declaration: number): readonly Held[] =>
  [...toldTo(state, ctx, declaration).values()].filter(({ part }) => part !== "cells");

/** Holds what a member says of a declaration, but for a part that says what the call is told of it already. */
export function saidAfter(
  state: DatasetsState,
  ctx: CallContext,
  tx: Transaction,
  declaration: number,
  said: SaidHeld,
  { by, at }: Said,
): void {
  const told = toldTo(state, ctx, declaration);
  const news = partsOf(said, by, at).filter((one) => {
    const known = told.get(one.part);
    return known === undefined ? one.said !== null : canonicalJson(known.said) !== canonicalJson(one.said);
  });
  holdSaid(tx, declaration, heldOn(state, declaration).length, news);
}

/** The document of the passage that a declaration's standing rests on now, whoever may see it, or `null`. */
export function standsBy(state: DatasetsState, declaration: number): string | null {
  const last = lastOf(heldOn(state, declaration), () => true).get("standing");
  return last === undefined || last.said === null ? null : (last.said as unknown as StandingHeld).passage.document;
}

/** The date a member gave the source of a declaration, or `null`: seen by whoever sees the declaration. */
export function givenDate(state: DatasetsState, declaration: number): SourceDate["date"] | null {
  const last = lastOf(heldOn(state, declaration), () => false).get("source_date");
  return last === undefined || last.said === null ? null : (last.said as unknown as DateHeld).date;
}

const saidBy = (held: Held | undefined): Said | null =>
  held === undefined ? null : { by: held.by as Said["by"], at: held.at as Instant };

/** What a declaration's data is told by. Where the rows of the table say it themselves, that goes before a member's
 *  word: how settled each is, and which period each is of. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export function dataOf(
  state: DatasetsState,
  ctx: CallContext,
  declaration: number,
  columns: readonly Column[],
): Pick<Table, "standing" | "resolution" | "sourceDate"> {
  const told = toldTo(state, ctx, declaration);
  const standing = told.get("standing");
  const isByRow = columns.some(({ role }) => role === "standing");
  const stands: TableStanding =
    standing === undefined || standing.said === null || isByRow
      ? { standing: "undetermined", why: isByRow ? "by_row" : "not_stated", said: isByRow ? null : saidBy(standing) }
      : { ...(standing.said as unknown as StandingHeld), said: saidBy(standing) as Said };
  const cells = told.get("cells")?.said as unknown as CellsTold | undefined;
  const resolution = told.get("resolution");
  const date = told.get("source_date");
  return {
    standing: stands,
    resolution:
      cells !== undefined && !("undetermined" in cells)
        ? { ...cells, said: null }
        : resolution === undefined || resolution.said === null
          ? { undetermined: cells?.undetermined ?? "not_stated", said: saidBy(resolution) }
          : { ...(resolution.said as unknown as ResolutionHeld), said: saidBy(resolution) as Said },
    sourceDate:
      date === undefined || date.said === null
        ? null
        : ({ ...(date.said as unknown as DateHeld), said: saidBy(date) } as SourceDate),
  };
}
