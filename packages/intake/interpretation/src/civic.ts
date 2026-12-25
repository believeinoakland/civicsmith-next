// The kinds of document that `found/readers-civic` reads, as content types beside those of `found/recognisers`: a roster,
// a chart, a legislative system's records, a proceeding's register, financial tables and budget lines. Each reader's
// own reading goes with what is made of it here (`READ`), by which two of them are compared.
import type { Conflict, View } from "@civicsmith/found-jurisdictions";
import * as V from "@civicsmith/found-readers-civic";
import {
  type Assessment,
  type ClassifyContext,
  type ContentType,
  change,
  type Detection,
  type Entity,
  entity,
  type Facts,
  isMeaningful,
  type ReadContext,
  type Reading,
  type Signal,
  type SourceRef,
  worstSignificance,
} from "@civicsmith/found-recognisers";
import { asJson } from "./values.ts";

/** What of a document its text doesn't say, for the readers that go by it. */
export type About = {
  readonly mediaType: string | null;
  readonly address: string | null;
  /** A web page's own markup, `null` for any other document and where the file could not be read. */
  readonly markup: string | null;
  /** Whether the text it is judged by is only the first of it. */
  readonly inPart: boolean;
  /** Whether the page came by a member's own act (`RegisterPage.memberCapture`). */
  readonly memberCapture: boolean;
  /** A budget's sheets, each with its cells, read from the file; `null` until they are asked for. */
  readonly sheets: readonly BudgetSheet[] | null;
  readonly at: string | null;
};
export type BudgetSheet = { readonly name: string | null; readonly cells: readonly V.SheetCell[] };

/** Where a reading of a civic reader's carries it whole. It is no fact, and is never kept. */
export const READ = "civicReading";

const NONE: Detection = { match: false, confidence: "none" };
const matched = (
  found: { readonly match: boolean; readonly confidence?: string },
  titled: string | null = null,
): Detection =>
  found.match
    ? {
        match: true,
        confidence: found.confidence as Detection["confidence"],
        signals: titled === null ? [] : [{ code: "self_titled", text: titled } satisfies Signal],
      }
    : NONE;

/** The active profiles as those readers take them. Which facts were withheld for a conflict changes only why a word is
 *  lacking, which nothing here tells. */
const placeOf = (view: View): V.Jurisdiction => ({ view, conflicts: [] as readonly Conflict[] });

/** The reader failed, and says why; a reader that failed is told from one that found nothing. */
function read<R extends object>(reading: R): Exclude<R, { readonly ok: false }> {
  if ("ok" in reading && reading.ok === false) {
    const { code } = reading as unknown as { readonly code: string };
    if (code !== "over_limit") throw new WordsLacking(code);
    throw new Error(`a civic reader refused the document (${code})`);
  }
  return reading as Exclude<R, { readonly ok: false }>;
}
/** The active profiles lack the words a kind is read by. */
export class WordsLacking extends Error {}

/** A thing its source gives no key: a name is no key, nor is a place in a list. */
const UNKEYED = "";
const thing = (
  kind: string,
  key: string | null,
  label: string | null,
  facts: Readonly<Record<string, unknown>>,
  source: V.Position | null | undefined,
): Entity => entity(key ?? UNKEYED, kind, label, asJson(facts) as Facts, (source ?? null) as SourceRef | null);

/** The rows of two readings of one list compared, as a content type judges two of its readings. */
function rowsAssessed(compared: V.Comparison): Assessment {
  if (!compared.ok) return { meaningful: null, significance: null, changes: [], confirmed: null, why: "rows_unread" };
  const changes = compared.changes.map(({ change: type, ...detail }) => change(type, { ...detail }));
  const confirmed = { entries: compared.rows, intact: compared.unchanged };
  const why = changes.length === 0 ? "rows_unchanged" : "rows_changes";
  return { meaningful: isMeaningful(changes), significance: worstSignificance(changes), changes, confirmed, why };
}

function civic<R>(
  key: string,
  detect: (ctx: ClassifyContext) => Detection,
  readsIt: (ctx: ReadContext) => R,
  made: (reading: R) => { readonly entities: readonly Entity[] } & Readonly<Record<string, unknown>>,
  compare: (before: R, after: R) => V.Comparison,
): ContentType {
  return {
    key,
    // It goes up whenever what this file makes of a reading, or the reader's own judgment, could change.
    // canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
    version: 1,
    watching: "membership",
    detect,
    parse(ctx): Reading {
      const reading = readsIt(ctx);
      return { ...made(reading), [READ]: reading };
    },
    assess: (before, after) => rowsAssessed(compare(before[READ] as R, after[READ] as R)),
  };
}

/** How many lines gave no row, so that nobody takes the rows for the whole document; one that is withheld, as it may be
 *  an address, counts like the others. */
const listFacts = (reading: V.StaffRosterReading | V.OrgChartReading) => ({
  unread: reading.unread.length,
  asOf: reading.asOf === null ? null : { text: reading.asOf.text, date: reading.asOf.date },
  organization: reading.organization?.text ?? null,
});

// canon:r41vrc — A budget and a financial report are two types of content, each with its reader
const tables = (kind: V.FinancialKind, about: About): ContentType => {
  const documentOf = (ctx: ClassifyContext, locate?: V.Locate): V.FinancialDocument => ({
    text: ctx.text,
    contentType: about.mediaType,
    locator: about.address,
    ...(locate === undefined ? {} : { locate }),
  });
  return civic(
    kind,
    (ctx) => {
      const found = V.detectFinancialDocument(kind, documentOf(ctx), placeOf(ctx.view));
      return matched(found, found.match ? found.title : null);
    },
    (ctx) => read(V.readFinancialTables(kind, documentOf(ctx, ctx.locate as V.Locate), placeOf(ctx.view))),
    // Which pages it could read, and whether from a picture, it judges by what its caller supplies, and is given the text
    // alone: `intake/text` says what is missing, and `machineRead` of the thing what a machine read.
    ({ tables, skipped }) => ({
      entities: tables.map(({ title, rows, page, method: _, engine: _e, ...table }) =>
        thing(
          "financial_table",
          null,
          title,
          {
            ...table,
            rows: rows.map(({ label, cells, span }) => ({ label, cells: cells.map((c) => c.asRead), span })),
          },
          rows.find((row) => row.source !== null)?.source,
        ),
      ),
      chartsSetAside: skipped.length,
    }),
    V.compareFinancialTables,
  );
};

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
const register = (kind: V.RegisterKind, about: About): ContentType => {
  const pageOf = (): V.RegisterPage => ({
    locator: about.address,
    text: about.markup ?? "",
    at: about.at,
    memberCapture: about.memberCapture,
  });
  return civic(
    kind,
    (ctx) => (about.markup === null ? NONE : matched(V.detectRegister(kind, pageOf(), placeOf(ctx.view)))),
    (ctx) => {
      if (about.markup === null) throw new Error("the page's own file could not be read");
      const reading = read(V.readRegister(kind, pageOf(), placeOf(ctx.view)));
      if (reading.failed !== null) throw new Error(`the register could not be read (${reading.failed})`);
      return reading;
    },
    ({ proceeding, parties, rows, complete, incomplete, page, provisional }) => ({
      entities: [
        ...parties.map(({ name, roleAsWritten, assignedAsWritten }) =>
          thing("party", null, name, { role: roleAsWritten, assigned: assignedAsWritten ?? null }, null),
        ),
        ...rows.map(({ key, text, source: _, ...row }) => thing("register_entry", key, text, row, null)),
      ],
      proceeding: asJson({ ...proceeding, source: undefined }),
      complete,
      incomplete,
      page,
      provisional,
    }),
    V.compareRegisters,
  );
};

const BUDGET_LINE_CODES = ["fund", "org", "departmentCode", "program", "project", "account"] as const;

export const civicTypes = (about: About): readonly ContentType[] => [
  civic(
    "staff_roster",
    (ctx) => {
      const found = V.detectStaffRoster({ text: ctx.text }, placeOf(ctx.view));
      return matched(found, found.match ? found.selfNamed : null);
    },
    (ctx) =>
      read(V.readStaffRoster({ text: ctx.text, locate: ctx.locate as V.Locate, at: about.at }, placeOf(ctx.view))),
    (reading) => ({
      entities: reading.rows.map((row) =>
        "name" in row
          ? thing("roster_entry", null, row.name, { title: row.title ?? null, unit: row.unit ?? null }, row.source)
          : thing("roster_entry", null, row.line, { why: row.why }, row.source),
      ),
      divided: reading.divided,
      whole: reading.whole,
      ...listFacts(reading),
    }),
    V.compareStaffRosters,
  ),
  civic(
    "org_chart",
    (ctx) => {
      const found = V.detectOrgChart({ text: ctx.text }, placeOf(ctx.view));
      return matched(found, found.match ? found.selfNamed : null);
    },
    (ctx) => read(V.readOrgChart({ text: ctx.text, locate: ctx.locate as V.Locate, at: about.at }, placeOf(ctx.view))),
    (reading) => ({
      entities: [
        ...reading.units.map((box) => thing("unit", null, box.label, {}, box.source)),
        ...reading.posts.map((box) => thing("post", null, box.label, { name: box.name ?? null }, box.source)),
      ],
      reportsTo: reading.reportsTo.map(({ from, to }) => ({ from, to })),
      ...listFacts(reading),
    }),
    V.compareOrgCharts,
  ),
  civic(
    "legislative_records",
    (ctx) => {
      if (about.address === null) return NONE;
      const whole = matched(V.detectLegistar({ locator: about.address, text: ctx.text, at: about.at }));
      if (whole.match) return whole;
      // The beginning of a long capture reads as no records of its own, and its address says whose they are.
      const { window } = ctx;
      const isBeginning = about.inPart || (window !== undefined && window.to - window.from < window.of);
      const isOfOne = isBeginning && /^\s*[[{]/.test(ctx.text) && V.readLegistarAddress(about.address).ok;
      return isOfOne ? { match: true, confidence: "certain", signals: [] } : NONE;
    },
    (ctx) => read(V.readLegistar({ locator: about.address ?? "", text: ctx.text, at: about.at }, placeOf(ctx.view))),
    ({ rows, client, endpoint, record, page }) => ({
      entities: rows.map(({ kind, key, label, facts, source: _, assertion: _a, ...more }) =>
        thing(kind, key, label, { ...facts, ...more }, null),
      ),
      client,
      endpoint,
      record,
      mayContinue: page?.mayContinue ?? false,
    }),
    V.compareLegistar,
  ),
  tables("financial_report", about),
  tables("budget_book", about),
  civic(
    "budget_table",
    (ctx) =>
      matched(
        V.detectBudgetTable(
          { text: ctx.text, contentType: about.mediaType, locator: about.address },
          placeOf(ctx.view),
        ),
      ),
    (ctx) => {
      if (about.sheets === null) throw new Error("the sheets' cells could not be read");
      const supplied = { sheets: about.sheets };
      return read(V.readBudgetLines({ text: ctx.text, contentType: about.mediaType, supplied }, placeOf(ctx.view)));
    },
    ({ rows, codes, groupings, unread }) => ({
      entities: rows.map((row) =>
        thing(
          "budget_line",
          row.key,
          row.department,
          {
            ...Object.fromEntries(BUDGET_LINE_CODES.map((name) => [name, row[name]?.asWritten ?? null])),
            period: row.periodAsWritten,
            phase: row.phaseAsWritten,
            amount: { value: row.amount.value, type: row.amount.type, declared: row.amount.declared },
          },
          row.source as V.Position | null,
        ),
      ),
      codes: codes.length,
      groupings,
      rowsUnread: unread.length,
    }),
    V.compareBudgetLines,
  ),
  register("courtlistener_docket", about),
  register("cpuc_proceeding", about),
  register("ecourt_roa", about),
];
