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
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, Unchecked } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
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
import { about, dateRefused, textRefused } from "./refusals.ts";
import {
  dateTimeOf,
  dayOfDateTime,
  idText,
  isObject,
  json,
  keysAre,
  memberReason,
  memberText,
  NAME_MAX,
  PROSE_MAX,
  text,
} from "./shapes.ts";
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
type Days = Pick<CivilPeriod, "start" | "end">;

type SaidCode = "arguments_malformed" | "vocabulary_unknown" | "text_malformed" | ContactInText | "date_malformed";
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
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function standingGiven(value: unknown, jurisdiction: Jurisdiction | null): Judged<StandingHeld | null> {
  if (!isObject(value)) return refuse("arguments_malformed");
  if (value.standing === "undetermined")
    return keysAre(value, ["standing"]) ? accept(null) : refuse("arguments_malformed");
  if (!oneOf(STATED, value.standing)) return about("vocabulary_unknown", "standings");
  if (!keysAre(value, ["standing", "words", "passage"]) || typeof value.words !== "string")
    return refuse("arguments_malformed");
  const words = memberText(value.words);
  if (words === null) return textRefused("words", value.words, PROSE_MAX);
  const [contact] = jurisdiction === null ? [] : contactFinder(jurisdiction.view).in(words);
  if (contact !== undefined) return about(`${contact.is}_in_text` as const, "words");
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
  if ("refused" in period) return dateRefused("whole_period", period.refused);
  const unit = (jurisdiction === null ? null : unitOf(period, jurisdiction)) ?? period.unit;
  return accept({ whole: { unit, start, end } });
}

function dateGiven(value: unknown): Judged<DateHeld | null> {
  if (value === "undetermined") return accept(null);
  if (!isObject(value) || !keysAre(value, ["date", "reason"]) || typeof value.reason !== "string")
    return refuse("arguments_malformed");
  const date = dateTimeOf(value.date);
  if (date === null) return dateRefused("source_date");
  const reason = memberReason(value.reason);
  return reason === null ? textRefused("reason", value.reason, PROSE_MAX) : accept({ date, reason });
}

/** What a member says of a table's data, from outside: each part of it, or the first refused. `null` says nothing. With no
 *  jurisdiction a period keeps no unit but its two days, and no telephone number or street address is looked for. */
export function saidGiven(value: unknown, jurisdiction: Jurisdiction | null): Judged<SaidHeld> {
  if (value === null) return accept({});
  if (!isObject(value) || !keysAre(value, ["standing", "resolution", "sourceDate"]))
    return refuse("arguments_malformed");
  const standing = value.standing === null ? null : standingGiven(value.standing, jurisdiction);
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
export const citedIn = (said: SaidHeld): CitedPassage["document"] | null => said.standing?.passage.document ?? null;

/** What is said, once the record was asked of the passage it cites; or why that can't be cited. Asked only where there is
 *  one, so nothing else waits. */
export async function saidCited(state: DatasetsState, ctx: CallContext, said: SaidHeld) {
  const { standing } = said;
  if (standing === undefined || standing === null) return accept(said);
  const judged = await judgePassage(state, ctx, standing.passage);
  return judged.ok ? accept({ ...said, standing: { ...standing, ...judged.value } }) : judged;
}

// ---- the period a table's rows are of ----

const DAY_MS = 86_400_000;
const daysIn = ({ start, end }: Days): number => (Date.parse(end) - Date.parse(start)) / DAY_MS + 1;

/** Which unit two days bound a period of, a fiscal year being that of every body; `named` where they bound none; and
 *  `null` where they may bound a week or a fiscal year, and the jurisdiction doesn't say when one begins. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
function unitOf(days: Days, jurisdiction: Jurisdiction): CivilPeriodUnit | null {
  const date = days.start;
  if (date === days.end) return "day";
  const bounds = (one: object): boolean => "start" in one && "end" in one && one.start === date && one.end === days.end;
  const held = (["month", "quarter", "year"] as const).find((unit) =>
    bounds(civilPeriod({ date, unit, jurisdiction })),
  );
  if (held !== undefined) return held;
  const week = civilPeriod({ date, unit: "week", jurisdiction });
  if (bounds(week)) return "week";
  const fiscal = fiscalPeriod({ date, body: "*", jurisdiction });
  if (bounds(fiscal)) return "fiscal_year";
  const long = daysIn(days);
  const isUnknown =
    ("undetermined" in week && long === 7) || ("undetermined" in fiscal && (long === 365 || long === 366));
  return isUnknown ? null : "named";
}

/** The first and last day of the period a cell states: a day, a date-time's day, or an EDTF string whose two days are
 *  exact; `null` for any other. */
// canon:8ghvb1 — Undetermined is a first-class answer
function daysOf(cell: string | null): Days | null {
  const given = cell?.trim() ?? "";
  const day = isCalendarDate(given) ? given : dayOfDateTime(given);
  if (day !== null) return { start: day, end: day };
  const band = parseEdtf(given);
  if ("refused" in band || band.earliest === null || band.latest === null) return null;
  const { uncertain, approximate, unspecified, season } = band.qualifiers;
  return uncertain || approximate || unspecified || season ? null : { start: band.earliest, end: band.latest };
}

/** What the column that holds each row's period tells of a table's natural resolution: the one unit of all its rows, or
 *  the one period all are of where that is of no unit; `undefined` where no column holds it, or there is no row. A
 *  column with a cell listed undetermined (`doubted`, by its place) tells none. */
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export function toldByCells(
  columns: readonly Column[],
  { rows, doubted }: { readonly rows: readonly TableRow[]; readonly doubted: ReadonlySet<number> },
  jurisdiction: Jurisdiction,
): CellsTold | undefined {
  const [at] = (["period", "roster_period"] as const)
    .map((role) => columns.findIndex((column) => column.role === role))
    .filter((place) => place >= 0);
  if (at === undefined || rows.length === 0) return undefined;
  if (doubted.has(at)) return { undetermined: "cell_unread" };
  const periods = new Map<string, Days & { readonly unit: CivilPeriodUnit | null }>();
  for (const cell of new Set(rows.map(({ cells }) => cells[at] ?? null))) {
    const days = daysOf(cell);
    if (days === null) return { undetermined: "cell_unread" };
    const key = `${days.start}/${days.end}`;
    if (!periods.has(key)) periods.set(key, { ...days, unit: unitOf(days, jurisdiction) });
  }
  const [first, ...others] = periods.values();
  if (first === undefined) return undefined;
  const units = new Set([first, ...others].map(({ unit }) => unit));
  if (others.length === 0 && (first.unit === null || first.unit === "named"))
    return { whole: { ...first, unit: "named" } };
  if (units.has(null) && [...units].every((unit) => unit === null || unit === "named"))
    return { undetermined: "unit_unknown" };
  if (units.size > 1 || first.unit === null) return { undetermined: "units_differ" };
  if (first.unit === "named") return { undetermined: "no_unit" };
  return { rows: first.unit === "fiscal_year" ? { unit: first.unit, body: "*" } : { unit: first.unit } };
}

// ---- holding it, and telling it ----

type Held = { readonly part: Part; readonly said: JsonValue; readonly by: string; readonly at: string };

const heldOn = (state: DatasetsState, declaration: number): readonly Row[] =>
  state.rows(
    sql`SELECT seq, part, said, author, made_at FROM ${TABLE_SAID} WHERE declaration = ${declaration} ORDER BY seq`,
  );

/** The last thing said of each part of a declaration's data, a standing's by a passage that `sees`, given when it was
 *  read, answers yes to. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function lastOf(rows: readonly Row[], sees: (passage: CitedPassage, at: Instant) => boolean): ReadonlyMap<Part, Held> {
  const last = new Map<Part, Held>();
  for (const row of rows) {
    const part = text(row.part) as Part;
    const said = json<JsonValue>(row.said);
    const at = text(row.made_at);
    if (part === "standing" && said !== null && !sees((said as unknown as StandingHeld).passage, at as Instant))
      continue;
    last.set(part, { part, said, by: text(row.author), at });
  }
  return last;
}

const toldTo = (state: DatasetsState, ctx: CallContext, declaration: number) =>
  lastOf(heldOn(state, declaration), (passage, at) => state.sees(ctx, passage.document) && state.stands(passage, at));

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
    return known === undefined || canonicalJson(known.said) !== canonicalJson(one.said);
  });
  holdSaid(tx, declaration, heldOn(state, declaration).length, news);
}

/** Everything said of a table's data that holds what was read of a document: each standing by a passage in it; and, of the
 *  declarations read from it, whatever tells of their data. */
export const saysOf = (
  state: DatasetsState,
  { document, declarations = [] }: { readonly document: string; readonly declarations?: readonly number[] },
): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${TABLE_SAID} WHERE (json_extract(said, '$.passage.document') = ${document} OR declaration IN (SELECT value FROM json_each(${canonicalJson(declarations)}))) AND CASE part WHEN 'standing' THEN json_type(said, '$.passage.extent') IS NOT NULL WHEN 'source_date' THEN json_type(said, '$.date') IS NOT NULL WHEN 'resolution' THEN coalesce(json_type(said, '$.rows.body'), json_type(said, '$.whole.start')) IS NOT NULL ELSE said <> '{}' END ORDER BY declaration, seq`,
  );

/** What is left of one of them once what was read is taken out: of a standing its code, and the document by which it stays
 *  untold; of a source's date the member's own reason; of a period a member stated its unit, a code; and nothing of what
 *  the cells told. None is `null`, which says that a member took it back. */
// canon:2fvj3r — Expunging
export function emptied(row: Row): JsonValue {
  const said = json<{ readonly [key: string]: JsonValue }>(row.said);
  if (row.part === "source_date") return { reason: said.reason ?? null };
  if (row.part === "resolution") {
    const [form, period] = Object.entries(said)[0] ?? [];
    return form === undefined ? {} : { [form]: { unit: (period as { readonly unit: string }).unit } };
  }
  if (row.part !== "standing") return {};
  const { document } = (said as unknown as StandingHeld).passage;
  return { standing: said.standing ?? null, words: "", passage: { document } };
}

/** The document of the passage that each standing said of a declaration rests on, whoever may see it, the last said first
 *  and `null` for one taken back: a call is told the first of them that it sees. One whose passage stands no more is
 *  told to nobody, and isn't among them. */
export const standsBy = (state: DatasetsState, declaration: number): readonly (string | null)[] =>
  heldOn(state, declaration)
    .filter(({ part }) => part === "standing")
    .map(({ said, made_at }) => ({ passage: json<StandingHeld | null>(said)?.passage, at: text(made_at) as Instant }))
    .filter(({ passage, at }) => passage === undefined || state.stands(passage, at))
    .map(({ passage }) => passage?.document ?? null)
    .toReversed();

/** Where each standing said of a declaration after the last that the call is told was read, and when: of those that are
 *  answered to it no more, and that nothing said since stands in for. */
// canon:tnxf4b — The removal of cited material is never silent
export function standingsGone(
  state: DatasetsState,
  ctx: CallContext,
  declaration: number,
): readonly { readonly document: string; readonly at: Instant }[] {
  const said = heldOn(state, declaration)
    .filter(({ part }) => part === "standing")
    .map((row) => ({ passage: json<StandingHeld | null>(row.said)?.passage, at: text(row.made_at) as Instant }));
  const last = said.findLastIndex(
    ({ passage, at }) => passage === undefined || (state.sees(ctx, passage.document) && state.stands(passage, at)),
  );
  return said.slice(last + 1).flatMap(({ passage, at }) => (passage ? [{ document: passage.document, at }] : []));
}

/** The date a member gave the source of a declaration, or `null`: seen by whoever sees the declaration. */
export function givenDate(state: DatasetsState, declaration: number): SourceDate["date"] | null {
  const last = lastOf(heldOn(state, declaration), () => false).get("source_date");
  return last === undefined || last.said === null ? null : (last.said as unknown as DateHeld).date;
}

const saidBy = (held: Held | undefined): Said | null =>
  held === undefined ? null : { by: held.by as Said["by"], at: held.at as Instant };

/** A standing with its words, whoever may read them. */
type StandingWhole = Exclude<TableStanding, { readonly membersOnly: true }>;
/** The same as a call is told it: its words, and where they stand, only where they are not kept from it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function standingTold(state: DatasetsState, ctx: CallContext, standing: StandingWhole): TableStanding {
  if (standing.standing === "undetermined") return standing;
  const { document, extent } = standing.passage;
  if (state.keptFrom(ctx)(document)?.(extent as unknown as Extent) !== true) return standing;
  return { standing: standing.standing, words: null, passage: null, said: standing.said, membersOnly: true };
}

/** What a declaration's data is told by, its words whole for money's facts (`standingTold` for a call): a member's word, and where they said none, what the table's cells tell. So a
 *  member can set right what was misread there, as a year that is a fiscal one. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export function dataOf(
  state: DatasetsState,
  ctx: CallContext,
  declaration: number,
  columns: readonly Column[],
): Pick<Table, "resolution" | "sourceDate"> & { readonly standing: StandingWhole } {
  const told = toldTo(state, ctx, declaration);
  const standing = told.get("standing");
  const isByRow = columns.some(({ role }) => role === "standing");
  const stands: StandingWhole =
    standing === undefined || standing.said === null
      ? { standing: "undetermined", why: isByRow ? "by_row" : "not_stated", said: saidBy(standing) }
      : { ...(standing.said as unknown as StandingHeld), said: saidBy(standing) as Said };
  const cells = told.get("cells")?.said as unknown as CellsTold | undefined;
  const resolution = told.get("resolution");
  const date = told.get("source_date");
  return {
    standing: stands,
    resolution:
      resolution !== undefined && resolution.said !== null
        ? { ...(resolution.said as unknown as ResolutionHeld), said: saidBy(resolution) as Said }
        : cells === undefined || "undetermined" in cells
          ? { undetermined: cells?.undetermined ?? "not_stated", said: saidBy(resolution) }
          : resolution === undefined
            ? { ...cells, said: null }
            : { undetermined: "not_stated", said: saidBy(resolution) },
    sourceDate:
      date === undefined || date.said === null
        ? null
        : ({ ...(date.said as unknown as DateHeld), said: saidBy(date) } as SourceDate),
  };
}
