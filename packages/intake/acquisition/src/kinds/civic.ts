// The kinds that `found/readers-civic` reads, each as a type of the one registry: a legislative system's lists, the
// registers of proceedings, a government's financial documents, rosters and charts.
import { type FormatKey, readCells, readSheets, type SheetFormat } from "@civicsmith/found-formats";
import type { Jurisdiction } from "@civicsmith/found-readers-civic";
import * as civic from "@civicsmith/found-readers-civic";
import { change, type Detection, isMeaningful, type Signal, type Watching } from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { pageOf, readByMachine } from "../units.ts";
import { type Facts, factsOf, failed, type Judged, type Kind, kindOf, type Thing } from "./kind.ts";
import { type OwnText, type Source, undecodedOn, unitAt } from "./source.ts";

/** The version of every kind here, which its package states none of: it goes up with any change to those readers, or
 *  to how they are asked here. */
const VERSION = 1;
/** The most cells a table's lines are read from: each is an object of its own in 128 MB. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const CELLS_MOST = 200_000;

const NO_MATCH: Detection = { match: false, confidence: "none" };
type Told = { readonly match: true; readonly confidence: civic.Confidence };
const detected = (
  told: Told | { readonly match: false; readonly code: string },
  titled: string | null = null,
): Detection => {
  if (!told.match) return NO_MATCH;
  const signals: readonly Signal[] = titled === null ? [] : [{ code: "self_titled", text: titled }];
  return { match: true, confidence: told.confidence, signals };
};
const lacks = (refused: { readonly code: string }) =>
  refused.code === "over_limit" ? failed : ({ ok: false, why: "words_lacking" } as const);
/** Two readings as their package compares them; it grades nothing, and the one catalog does. */
function judgedBy(compared: civic.Comparison): Judged | null {
  if (!compared.ok) return null;
  const changes = compared.changes.map(({ change: type, ...detail }) => change(type, detail));
  return {
    meaningful: isMeaningful(changes),
    changes,
    confirmed: { entries: compared.rows, intact: compared.unchanged },
    why: changes.length === 0 ? "rows_unchanged" : "rows_changes",
    connections: () => [],
  };
}
const unitsOf = (source: civic.Position | null): readonly number[] | null =>
  typeof source?.unit === "number" ? [source.unit] : null;
/** Where an offset of a document's own words is: its unit, and the page that is on. */
const locateIn =
  (own: OwnText): civic.Locate =>
  (offset) => {
    const unit = unitAt(own, offset);
    const place = unit === null ? undefined : own.units[unit]?.place;
    return unit === null ? null : { unit, page: place === undefined ? null : pageOf(place) };
  };
/** What a position says, as facts: the page, and nothing of our own numbers. */
const without = <T extends { readonly source: unknown }>({ source: _, ...rest }: T): Omit<T, "source"> => rest;

// ---- a legislative system's lists ----

/** A list and one record of it are watched in two ways, and so are two kinds. */
const legistarKey = (endpoint: civic.LegistarEndpoint, isList: boolean): string =>
  `legistar_${isList ? endpoint : civic.LEGISTAR_ENDPOINTS[endpoint].kind}`;
const PERSONS: ReadonlySet<civic.LegistarEndpoint> = new Set(["persons", "officerecords", "votes"]);
function legistar(source: Source): readonly Kind[] {
  const { address } = source.origin;
  const named = civic.readLegistarAddress(address);
  if (address === null || !named.ok) return [];
  const { endpoint, record } = named;
  const captureOf = ({ origin, file }: Source): civic.LegistarCapture => ({
    ...{ locator: address, text: file?.bytes ?? "", at: origin.servedAt },
  });
  const detect = (): Detection => {
    // Of what is too long only the address is told by, and the reader then says that it failed.
    if (source.file?.isCut === true) return { match: true, confidence: "likely", signals: [] };
    return source.file === null ? NO_MATCH : detected(civic.detectLegistar(captureOf(source)));
  };
  const watching: Watching = record === null ? "membership" : "substance";
  const key = legistarKey(endpoint, record === null);
  const one = kindOf<civic.LegistarReading>({
    type: { key, version: VERSION, watching, detect },
    ...{ takes: "bytes", readsPart: false, mayName: PERSONS.has(endpoint) },
    read: (given, jurisdiction) => {
      const reading = civic.readLegistar(captureOf(given), jurisdiction);
      return reading.ok ? { ok: true, reading } : failed;
    },
    told: (reading) => ({
      things: reading.rows.map(({ kind, key: rowKey, label, ids, facts, source: _, assertion: __, ...more }): Thing => {
        return { kind, key: rowKey, label, facts: factsOf({ ...ids, ...facts, ...more }), units: null };
      }),
      // The query and the next page's address are the document's own, and are not kept.
      facts: factsOf({
        ...{ client: reading.client, endpoint: reading.endpoint, record: reading.record, rows: reading.rows.length },
        mayContinue: reading.page?.mayContinue ?? false,
      }),
    }),
    judged: (before, after) => judgedBy(civic.compareLegistar(before, after)),
  });
  return [one];
}

// ---- registers of proceedings ----

const registerPage = ({ origin, markup }: Source): civic.RegisterPage => ({
  ...{ locator: origin.address, text: markup ?? "", at: origin.servedAt, memberCapture: origin.memberCapture },
});
const register = (kind: civic.RegisterKind, source: Source, jurisdiction: Jurisdiction): Kind =>
  kindOf<civic.RegisterReading>({
    type: {
      ...{ key: kind, version: VERSION, watching: "membership" },
      detect: () =>
        source.markup === null ? NO_MATCH : detected(civic.detectRegister(kind, registerPage(source), jurisdiction)),
    },
    ...{ takes: "markup", readsPart: false, mayName: true },
    read: (given, by) => {
      const reading = civic.readRegister(kind, registerPage(given), by);
      if ("ok" in reading) return lacks(reading);
      // A failed read is told as one, and never as a register with no rows.
      return reading.failed === null ? { ok: true, reading } : failed;
    },
    told: (reading) => {
      const { proceeding, parties, rows } = reading;
      const { number, caption, ...rest } = without(proceeding);
      const things: readonly Thing[] = [
        {
          ...{ kind: "proceeding", key: number?.normal ?? null, label: caption, facts: factsOf(rest) },
          units: unitsOf(proceeding.source),
        },
        ...parties.map((one): Thing => {
          const { name, ...facts } = without(one);
          return { kind: "party", key: null, label: name, facts: factsOf(facts), units: unitsOf(one.source) };
        }),
        ...rows.map((one): Thing => {
          const { key, text, links, ...facts } = without(one);
          // A link of a paid page may hold the address that is cut back, so only what it is called and costs is kept.
          const named = links.map(({ href: _, ...link }) => link);
          return {
            ...{ kind: "register_entry", key, label: text, facts: factsOf({ ...facts, links: named }) },
            units: unitsOf(one.source),
          };
        }),
      ];
      const { keyBasis, complete, incomplete, page, provisional, register: hasRegister, unkeyed } = reading;
      const facts = { keyBasis, complete, incomplete, page, provisional, register: hasRegister };
      return { things, facts: factsOf({ ...facts, unkeyed: unkeyed.length }) };
    },
    judged: (before, after) => judgedBy(civic.compareRegisters(before, after)),
  });

// ---- financial documents ----

/** Which units are of pages that an engine or a model was given the picture of. A layer that an OCR program made is the
 *  file's own to a reader of it, whatever is told of who read it. */
function pictured({ own, pages }: Source): readonly boolean[] {
  const read = new Set(pages.filter(({ producers }) => readByMachine(producers)).map(({ page }) => page));
  return own.units.map(({ place }) => read.has(pageOf(place) ?? -1));
}
/** A document's own words but for those a machine read of a picture, which would else be told as the file's own. */
function ownLayer(source: Source): OwnText {
  const { own } = source;
  const isPictured = pictured(source);
  if (!isPictured.includes(true)) return own;
  const parts: string[] = [];
  const units: OwnText["units"][number][] = [];
  const from: number[] = [];
  const to: number[] = [];
  let length = 0;
  for (const [i, unit] of own.units.entries()) {
    // Pages read by a machine stay as units with no text, so that every number still names its unit.
    const text = isPictured[i] === true ? "" : own.text.slice(own.from[i], own.to[i]);
    const between = own.text.slice(own.to[i - 1] ?? 0, own.from[i]);
    parts.push(between, text);
    from.push(length + between.length);
    length += between.length + text.length;
    to.push(length);
    units.push(unit);
  }
  return { ...own, text: parts.join(""), units, from, to };
}
function financialDocument(kind: civic.FinancialKind, source: Source): civic.FinancialDocument {
  const own = ownLayer(source);
  const { pages, origin } = source;
  const pageUnits = new Map<number, number[]>();
  const isPictured = pictured(source);
  for (const [i, { place }] of source.own.units.entries()) {
    const page = pageOf(place);
    if (isPictured[i] === true && page !== null) pageUnits.set(page, [...(pageUnits.get(page) ?? []), i]);
  }
  // The lines an engine read of a page are given to the one reader that takes them, and named as the engine's.
  const ocr = [...pageUnits].map(([page, units]) => {
    const engine = pages.find((one) => one.page === page)?.producers.find((one) => one.engine !== null)?.engine ?? "";
    const regions = units.flatMap((unit) =>
      source.own.text
        .slice(source.own.from[unit], source.own.to[unit])
        .split("\n")
        .map((text) => ({ text, source: { unit, page } })),
    );
    return { page, engine, regions };
  });
  return {
    ...{ text: own.text, locate: locateIn(own), contentType: "application/pdf", locator: origin.address },
    supplied: {
      container: "pdf",
      pages: pages.map((record) => {
        const undetermined = record.marks.flatMap(({ page, reason }) => (page === null ? [] : [{ page, reason }]));
        return { page: record.page, undetermined: undecodedOn(record) === 0 ? [] : undetermined };
      }),
      images: pages.flatMap(({ page, pictures }) => (pictures ?? []).map((rect) => ({ page, rect: [...rect] }))),
      ...(kind === "budget_book" ? { ocr } : {}),
    },
  };
}
const financial = (kind: civic.FinancialKind, source: Source, jurisdiction: Jurisdiction): Kind =>
  kindOf<civic.FinancialReading>({
    type: {
      ...{ key: kind, version: VERSION, watching: "substance" },
      detect: () => {
        if (source.format !== "pdf") return NO_MATCH;
        const told = civic.detectFinancialDocument(kind, financialDocument(kind, source), jurisdiction);
        return detected(told, told.match ? told.title : null);
      },
    },
    ...{ takes: null, readsPart: true, mayName: false },
    read: (given, by) => {
      const reading = civic.readFinancialTables(kind, financialDocument(kind, given), by);
      return "ok" in reading ? lacks(reading) : { ok: true, reading };
    },
    told: (reading, given) => ({
      things: reading.tables.map((one): Thing => {
        const { title, rows, ...facts } = one;
        const units = [...new Set(rows.flatMap((row) => unitsOf(row.source) ?? []))];
        // A row's words and figures are kept; where each stands is in its page's own unit.
        const printed = rows.map(({ label, cells, span }) => ({
          label,
          cells: cells.map((cell) => cell.asRead),
          span,
        }));
        const onPage = given.own.units.findIndex(({ place }) => one.page !== null && pageOf(place) === one.page);
        return {
          ...{ kind: "financial_table", key: null, label: title, facts: factsOf({ ...facts, rows: printed }) },
          units: units.length > 0 ? units : onPage < 0 ? null : [onPage],
        };
      }),
      facts: factsOf({
        ...{ pagesRead: reading.pagesRead, pagesUnread: reading.pagesUnread, unread: reading.unread },
        skipped: reading.skipped.length,
      }),
    }),
    judged: (before, after) => judgedBy(civic.compareFinancialTables(before, after)),
  });

const SHEETS: ReadonlySet<FormatKey | null> = new Set<SheetFormat>(["delimited", "xlsx", "xls", "ods"]);
/** What the reader of lines tells a sheet by, whatever type the file was sent as. */
const sheetType = (format: FormatKey | null): string =>
  format === "delimited" ? "text/csv" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const sheetNames = ({ own }: Source): readonly string[] => [
  ...new Set(own.units.flatMap(({ place }) => (place.kind === "sheet-range" ? [place.sheet] : []))),
];
const letters = (column: number): string =>
  column <= 26
    ? String.fromCharCode(64 + column)
    : letters(Math.floor((column - 1) / 26)) + String.fromCharCode(65 + ((column - 1) % 26));
/** A table's cells, each at its place, from the file: a line of text doesn't tell which column a value stands in. `null`
 *  where they can't all be read. */
async function sheetsOf(source: Source): Promise<NonNullable<civic.SuppliedText["sheets"]> | null> {
  const { file, format, origin } = source;
  if (file === null || file.isCut) return null;
  const names = sheetNames(source);
  const read =
    format === "delimited"
      ? [await readCells(file.bytes, { whole: "delimited" }, { charset: origin.charset })]
      : await readSheets(
          file.bytes,
          names.map((sheet) => ({ sheet, range: null })),
        );
  const sheets: { name: string | null; cells: civic.SheetCell[] }[] = [];
  let count = 0;
  for (const [i, one] of read.entries()) {
    if (!one.ok) return null;
    const typed = new Map(one.typed.map((cell) => [`${letters(cell.column)}${cell.row}`, cell.kind]));
    const cells: civic.SheetCell[] = [];
    for (const [at, row] of one.rows.entries())
      for (const [column, value] of row.entries()) {
        if (value === null) continue;
        count += 1;
        if (count > CELLS_MOST) return null;
        const cell = `${letters(one.firstColumn + column)}${one.rowNumbers[at] ?? at + 1}`;
        cells.push({ source: { cell }, value, type: typed.get(cell) ?? null });
      }
    sheets.push({ name: format === "delimited" ? null : (names[i] ?? null), cells });
  }
  return sheets;
}
const budgetLines = (source: Source, jurisdiction: Jurisdiction): Kind => {
  const documentOf = ({ own, format }: Source): civic.FinancialDocument => ({
    ...{ text: own.text, contentType: sheetType(format) },
  });
  return kindOf<civic.BudgetLinesReading>({
    type: {
      ...{ key: "budget_lines", version: VERSION, watching: "membership" },
      detect: () =>
        SHEETS.has(source.format) ? detected(civic.detectBudgetTable(documentOf(source), jurisdiction)) : NO_MATCH,
    },
    ...{ takes: "cells", readsPart: false, mayName: false },
    read: async (given, by) => {
      const sheets = await sheetsOf(given);
      if (sheets === null) return failed;
      const reading = civic.readBudgetLines({ ...documentOf(given), supplied: { sheets } }, by);
      if ("ok" in reading) return lacks(reading);
      return reading.rows.length === 0 && reading.unread.length > 0 ? failed : { ok: true, reading };
    },
    // Not each line, of which there may be hundreds of thousands: they are read again when two are compared.
    told: (reading) => {
      const codes = reading.codes.map((one): Thing => {
        const { asWritten, ...facts } = one;
        return { kind: "budget_code", key: asWritten, label: null, facts: factsOf(facts), units: null };
      });
      const departments = reading.groupings.map((one): Thing => {
        const { department, departmentCode, ...facts } = one;
        const facts_ = factsOf(facts);
        return { kind: "budget_department", key: departmentCode, label: department, facts: facts_, units: null };
      });
      const unread: Record<string, number> = {};
      for (const { code } of reading.unread) unread[code] = (unread[code] ?? 0) + 1;
      return { things: [...codes, ...departments], facts: factsOf({ lines: reading.rows.length, unread }) };
    },
    judged: (before, after) => judgedBy(civic.compareBudgetLines(before, after)),
  });
};

// ---- rosters and charts ----

const textOf = ({ own, origin }: Source): civic.CivicText => ({
  ...{ text: own.text, locate: locateIn(own), at: origin.servedAt },
});
type Dated = Pick<civic.StaffRosterReading, "asOf" | "organization">;
const headingOf = ({ asOf, organization }: Dated): Facts =>
  factsOf({ asOf: asOf === null ? null : without(asOf), organization: organization?.text ?? null });
const staffRoster = (source: Source, jurisdiction: Jurisdiction): Kind =>
  kindOf<civic.StaffRosterReading>({
    type: {
      ...{ key: "staff_roster", version: VERSION, watching: "membership" },
      detect: () => {
        const told = civic.detectStaffRoster(textOf(source), jurisdiction);
        return detected(told, told.match ? told.selfNamed : null);
      },
    },
    ...{ takes: null, readsPart: true, mayName: true },
    read: (given, by) => {
      const reading = civic.readStaffRoster(textOf(given), by);
      return "ok" in reading ? lacks(reading) : { ok: true, reading };
    },
    told: (reading) => ({
      things: reading.rows.map((one): Thing => {
        const units = unitsOf(one.source);
        if ("line" in one) return { kind: "roster_row", key: null, label: one.line, facts: { why: one.why }, units };
        const { name, ...facts } = without(one);
        return { kind: "roster_row", key: null, label: name, facts: factsOf(facts), units };
      }),
      facts: { ...headingOf(reading), divided: reading.divided, whole: reading.whole },
    }),
    judged: (before, after) => judgedBy(civic.compareStaffRosters(before, after)),
  });
const orgChart = (source: Source, jurisdiction: Jurisdiction): Kind =>
  kindOf<civic.OrgChartReading>({
    type: {
      ...{ key: "org_chart", version: VERSION, watching: "membership" },
      detect: () => {
        const told = civic.detectOrgChart(textOf(source), jurisdiction);
        return detected(told, told.match ? told.selfNamed : null);
      },
    },
    ...{ takes: null, readsPart: true, mayName: true },
    read: (given, by) => {
      const reading = civic.readOrgChart(textOf(given), by);
      return "ok" in reading ? lacks(reading) : { ok: true, reading };
    },
    told: (reading) => {
      const boxes = (kind: string, some: readonly civic.ChartBox[]) =>
        some.map(
          ({ label, name, source: at }): Thing => ({
            ...{ kind, key: null, label, facts: name === undefined ? {} : { name }, units: unitsOf(at) },
          }),
        );
      const things = [...boxes("chart_unit", reading.units), ...boxes("chart_post", reading.posts)];
      const reports = reading.reportsTo.map(({ from, to }) => ({ from, to }));
      return { things, facts: { ...headingOf(reading), reportsTo: reports as unknown as JsonValue } };
    },
    judged: (before, after) => judgedBy(civic.compareOrgCharts(before, after)),
  });
/** A roster kept as a table: what its columns are, and none of its lines, which stay in the captured table. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
const rosterTable = (source: Source, jurisdiction: Jurisdiction): Kind => {
  const columnsOf = ({ own, format }: Source): Extract<civic.RosterColumns, { ok: true }> | null => {
    if (!SHEETS.has(format)) return null;
    const first = own.units.findIndex(({ kind }) => kind === "sheet-rows");
    const from = own.from[first] ?? 0;
    const end = own.text.indexOf("\n", from);
    const header = own.text.slice(from, end < 0 ? undefined : end).split("\t");
    const read = civic.rosterColumns(header, jurisdiction);
    return read.ok && read.roster ? read : null;
  };
  return kindOf<Extract<civic.RosterColumns, { ok: true }>>({
    type: {
      ...{ key: "roster_table", version: VERSION, watching: "substance" },
      detect: () => (columnsOf(source) === null ? NO_MATCH : { match: true, confidence: "likely", signals: [] }),
    },
    ...{ takes: null, readsPart: true, mayName: true },
    read: (given) => {
      const reading = columnsOf(given);
      return reading === null ? failed : { ok: true, reading };
    },
    told: ({ columns }) => ({ things: [], facts: factsOf({ columns }) }),
    judged: null,
  });
};

const REGISTERS: readonly civic.RegisterKind[] = ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"];
/** Every kind here with its version, whatever a document is. */
export const civicVersions: readonly { readonly key: string; readonly version: number }[] = [
  ...(Object.keys(civic.LEGISTAR_ENDPOINTS) as civic.LegistarEndpoint[]).flatMap((endpoint) => [
    legistarKey(endpoint, true),
    legistarKey(endpoint, false),
  ]),
  ...REGISTERS,
  ...["financial_report", "budget_book", "budget_lines", "staff_roster", "org_chart", "roster_table"],
].map((key) => ({ key, version: VERSION }));

/** The kinds told by an address or a page's own structure, which come before any told by a document's words; and those
 *  told by its words, which come after `found/recognisers`' own, so that a report that carries a budget is a report. */
export const byStructure = (source: Source, jurisdiction: Jurisdiction): readonly Kind[] => [
  ...legistar(source),
  ...REGISTERS.map((kind) => register(kind, source, jurisdiction)),
];
export const byWords = (source: Source, jurisdiction: Jurisdiction): readonly Kind[] => [
  financial("financial_report", source, jurisdiction),
  financial("budget_book", source, jurisdiction),
  budgetLines(source, jurisdiction),
  staffRoster(source, jurisdiction),
  orgChart(source, jurisdiction),
  rosterTable(source, jurisdiction),
];
