// The content types whose readers are `found/readers-civic`'s: rosters, organization charts, registers of proceedings,
// a legislative system's records, budgets and financial reports. Each is a recognizer with its reader and its judgment
// of a change, as the built-in types are, over the text a reading gives; none names a place, since every word they read
// by comes from the view.
import type { View } from "@civicsmith/found-jurisdictions";
import * as civic from "@civicsmith/found-readers-civic";
import {
  type Assessment,
  type Change,
  type ClassifyContext,
  type ContentType,
  change,
  type Detection,
  type Entity,
  type ReadContext,
  type Reading,
  type SourceRef,
  worstSignificance,
} from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";

/** What a reading hands these types beside the text: a web page's or a data file's whole text with its markup, where
 *  its bytes were read for it; the kind its file is; and whether a member fetched it in their own browser, without which
 *  a register that a fee or an account stands before is not read. */
interface Beside {
  readonly markup?: string | null;
  readonly contentType?: string | null;
  readonly memberCapture?: boolean;
}
/** The view as those readers take it. Where the active profiles disagree the view itself holds no value. */
const of = (view: View): Parameters<typeof civic.detectStaffRoster>[1] => ({ view, conflicts: [] });

type Asked = ClassifyContext & Beside;
type Read = ReadContext & Beside;

const NO: Detection = { match: false, confidence: "none" };

/** A page's or a system's answer as it was served, with its markup. */
const markupOf = (ctx: Asked): string => ctx.markup ?? ctx.text;

type Given = { readonly kind: string; readonly key: string; readonly label: string | null; readonly facts: object };

const entity = (one: Given, source: civic.Position | null | undefined): Entity => {
  const held = one as Entity;
  return source === null || source === undefined ? held : { ...held, source: source as unknown as SourceRef };
};

/** Whether a key is one its source gave. A roster's line or a printed table has none, and the key by which this program
 *  tells two of them apart begins with `~`. */
// canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
export const isSourceKey = (key: string): boolean => key !== "" && !key.startsWith("~");

/** What a reader gave, kept whole beside its entities so that two readings are compared by it. */
const read = (
  whole: object,
  entities: readonly Entity[],
  facts: Readonly<Record<string, JsonValue>> = {},
): Reading => ({
  entities,
  ...facts,
  [WHOLE]: whole,
});
/** The name a reading keeps its reader's own answer under. It is no fact of the document. */
export const WHOLE = "whole_reading";

const lacking = (code: string): Reading => ({ entities: [], why: code }) as unknown as Reading;

/** The words a refusal of a reader is, or `null` where it read. */
const refused = (answer: object): string | null =>
  "ok" in answer && answer.ok === false && "code" in answer ? String(answer.code) : null;

const CHANGES = {
  delisted: "delisted",
  possibly_delisted: "possibly_delisted",
  item_added: "item_added",
  item_changed: "item_changed",
  outcome_changed: "outcome_changed",
  status_changed: "status_changed",
  cancelled: "cancelled",
  rescheduled: "rescheduled",
  scheduled: "scheduled",
  agenda_published: "agenda_published",
  minutes_published: "minutes_published",
  renamed: "renamed",
} as const satisfies Readonly<Record<civic.ChangeCode, Change["type"]>>;

/** Judges two readings by the reader's own comparison. */
const assessedBy =
  <R>(compare: (before: R, after: R) => civic.Comparison) =>
  (before: Reading, after: Reading): Assessment => {
    const [a, b] = [before[WHOLE], after[WHOLE]] as [R | undefined, R | undefined];
    const compared = a === undefined || b === undefined ? null : compare(a, b);
    if (compared === null || !compared.ok)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "rows_unread" };
    const changes = compared.changes.map(({ change: code, ...detail }) => change(CHANGES[code], detail));
    // canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
    const confirmed = { entries: compared.rows, intact: compared.unchanged };
    if (changes.length === 0)
      return { meaningful: false, significance: null, changes, confirmed, why: "rows_unchanged" };
    const significance = worstSignificance(changes);
    // canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
    return { meaningful: significance === "significant", significance, changes, confirmed, why: "rows_changes" };
  };

const civicText = (ctx: Read): civic.CivicText => ({
  text: ctx.text,
  locate: (offset) => ctx.locate(offset) as unknown as civic.Position | null,
  at: ctx.at,
});

const rosterMatch = (found: civic.RosterDetection): Detection =>
  found.match
    ? {
        match: true,
        confidence: found.confidence,
        signals: found.selfNamed === null ? [] : [{ code: "self_titled", text: found.selfNamed }],
      }
    : NO;

const heading = (given: civic.StaffRosterReading | civic.OrgChartReading): Readonly<Record<string, JsonValue>> => ({
  as_of: given.asOf?.date ?? null,
  as_of_as_written: given.asOf?.text ?? null,
  organization: given.organization?.text ?? null,
});

const staffRoster: ContentType = {
  key: "staff_roster",
  version: 1,
  watching: "membership",
  detect: (ctx) => rosterMatch(civic.detectStaffRoster({ text: ctx.text }, of(ctx.view))),
  parse(ctx) {
    const given = civic.readStaffRoster(civicText(ctx), of(ctx.view));
    if (!("rows" in given)) return lacking(given.code);
    const entities = given.rows.flatMap((row, n) =>
      "name" in row
        ? [
            entity(
              {
                kind: "person",
                key: `~row:${row.name}`,
                label: row.name,
                facts: { title: row.title ?? null, unit: row.unit ?? null },
              },
              row.source,
            ),
          ]
        : [entity({ kind: "roster_line", key: `~line:${n}`, label: row.line, facts: { why: row.why } }, row.source)],
    );
    return read(given, entities, { ...heading(given), divided: given.divided, whole: given.whole });
  },
  assess: assessedBy(civic.compareStaffRosters),
};

const orgChart: ContentType = {
  key: "org_chart",
  version: 1,
  watching: "membership",
  detect: (ctx) => rosterMatch(civic.detectOrgChart({ text: ctx.text }, of(ctx.view))),
  parse(ctx) {
    const given = civic.readOrgChart(civicText(ctx), of(ctx.view));
    if (!("units" in given)) return lacking(given.code);
    const box = (kind: string) => (one: civic.ChartBox) =>
      entity({ kind, key: `~${kind}:${one.label}`, label: one.label, facts: { name: one.name ?? null } }, one.source);
    return read(given, [...given.units.map(box("unit")), ...given.posts.map(box("post"))], heading(given));
  },
  assess: assessedBy(civic.compareOrgCharts),
};

const register = (kind: civic.RegisterKind): ContentType => {
  const page = (ctx: Asked): civic.RegisterPage => ({
    locator: ctx.locator ?? null,
    text: markupOf(ctx),
    memberCapture: ctx.memberCapture === true,
  });
  return {
    key: kind,
    version: 1,
    watching: "membership",
    detect(ctx) {
      const found = civic.detectRegister(kind, page(ctx), of(ctx.view));
      return found.match ? { match: true, confidence: found.confidence } : NO;
    },
    parse(ctx) {
      const given = civic.readRegister(kind, { ...page(ctx), at: ctx.at }, of(ctx.view));
      if (!("rows" in given)) return lacking(given.code);
      // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
      if (given.failed !== null) return lacking(given.failed);
      const { proceeding, parties, rows } = given;
      // canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
      const entities = [
        ...parties.map((party) =>
          entity(
            { kind: "party", key: `~party:${party.name}`, label: party.name, facts: { role: party.roleAsWritten } },
            party.source,
          ),
        ),
        ...rows.map((row) =>
          entity(
            {
              kind: "register_row",
              key: row.key,
              label: row.text,
              facts: { date: row.date, filer: row.filer, kind: row.kindAsWritten, links: row.links.map((l) => l.href) },
            },
            row.source,
          ),
        ),
      ];
      return read(given, entities, {
        number: proceeding.numberAsWritten,
        caption: proceeding.caption,
        forum: proceeding.forumAsWritten,
        status: proceeding.statusAsWritten,
        filed: proceeding.filed,
        complete: given.complete,
      });
    },
    assess: assessedBy(civic.compareRegisters),
  };
};

const capture = (ctx: Asked): civic.LegistarCapture => ({ locator: ctx.locator ?? "", text: markupOf(ctx) });

const legislativeRecords: ContentType = {
  key: "legislative_records",
  version: 2,
  watching: "membership",
  detect: (ctx) => (civic.detectLegistar(capture(ctx)).match ? { match: true, confidence: "certain" } : NO),
  parse(ctx) {
    const given = civic.readLegistar({ ...capture(ctx), at: ctx.at }, of(ctx.view));
    if (!given.ok) return lacking(given.code);
    const entities = given.rows.map((row) =>
      entity(
        {
          kind: row.kind,
          key: row.key,
          label: row.label,
          facts: { ...row.ids, ...row.facts, ...(row.localities ? { localities: row.localities } : {}) },
        },
        null,
      ),
    );
    return read(given, entities, { client: given.client, endpoint: given.endpoint, record: given.record });
  },
  assess: assessedBy(civic.compareLegistar),
};

const financial = (ctx: Asked): civic.FinancialDocument => ({
  text: ctx.text,
  contentType: ctx.contentType ?? null,
  locator: ctx.locator ?? null,
});

const located = (ctx: Read): civic.FinancialDocument => ({
  ...financial(ctx),
  locate: (offset) => ctx.locate(offset) as unknown as civic.Position | null,
  ...(ctx.supplied === null ? {} : { supplied: ctx.supplied as civic.SuppliedText }),
});

const titled = (found: civic.FinancialDetection): Detection =>
  found.match
    ? {
        match: true,
        confidence: "certain",
        signals: found.title === null ? [] : [{ code: "self_titled", text: found.title }],
      }
    : NO;

// canon:r41vrc — A budget and a financial report are two types of content, each with its reader
const tables = (kind: civic.FinancialKind): ContentType => ({
  key: kind,
  version: 1,
  watching: "substance",
  detect: (ctx) => titled(civic.detectFinancialDocument(kind, financial(ctx), of(ctx.view))),
  parse(ctx) {
    const given = civic.readFinancialTables(kind, located(ctx), of(ctx.view));
    if (!("tables" in given)) return lacking(given.code);
    const entities = given.tables.map((one, n) =>
      entity(
        {
          kind: "financial_table",
          key: `~table:${one.page ?? ""}:${one.title ?? n}`,
          label: one.title,
          facts: {
            period: one.periodAsWritten,
            scale: one.scale,
            columns: [...one.columns],
            usable: one.usable,
            why: one.why,
            method: one.method,
            rows: one.rows.map((row) => ({ label: row.label, figures: row.cells.map((cell) => cell.asRead) })),
          },
        },
        one.rows[0]?.source,
      ),
    );
    return read(given, entities, { pages_unread: [...given.pagesUnread], tables_unread: given.unread.length });
  },
  assess: assessedBy(civic.compareFinancialTables),
});

const written = (code: civic.BudgetCode | null): string | null => code?.asWritten ?? null;

const budgetTable: ContentType = {
  key: "budget_table",
  version: 1,
  watching: "substance",
  detect: (ctx) =>
    titled(
      civic.detectBudgetTable(
        {
          ...financial(ctx),
          ...(ctx.sheets === undefined ? {} : { supplied: { sheets: ctx.sheets } as civic.SuppliedText }),
        },
        of(ctx.view),
      ),
    ),
  parse(ctx) {
    const given = civic.readBudgetLines(located(ctx), of(ctx.view));
    if (!("rows" in given)) return lacking(given.code);
    const entities = given.rows.map((line) =>
      entity(
        {
          kind: "budget_line",
          key: line.key,
          label: line.department,
          facts: {
            fund: written(line.fund),
            org: written(line.org),
            program: written(line.program),
            project: written(line.project),
            account: written(line.account),
            period: line.periodAsWritten,
            phase: line.phaseAsWritten,
            amount: line.amount.value,
          },
        },
        line.source as civic.Position | null,
      ),
    );
    return read(given, entities, { codes: given.codes.map((code) => code.asWritten), unread: given.unread.length });
  },
  assess: assessedBy(civic.compareBudgetLines),
};

/** The types, in the order they are registered, after the built-in ones. */
export const civicTypes: readonly ContentType[] = Object.freeze([
  staffRoster,
  orgChart,
  register("courtlistener_docket"),
  register("cpuc_proceeding"),
  register("ecourt_roa"),
  legislativeRecords,
  tables("financial_report"),
  tables("budget_book"),
  budgetTable,
]);
