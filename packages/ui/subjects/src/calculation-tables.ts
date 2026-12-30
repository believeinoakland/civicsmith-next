// The tables that were read in: how one is told from another, their list, and choosing one of them.

import type { CapturePage } from "@civicsmith/intake-capture";
import type { AddressVersion } from "@civicsmith/intake-review";
import type { FrozenOf, Table } from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import {
  type Ask,
  called,
  layout,
  link,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { CELLS, moreColumns } from "./calculation-draw.ts";
import type { CalculationView } from "./calculation-page.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  type Bundle,
  bundled,
  dateShown,
  documentNamed,
  documentSaid,
  gapless,
  inLine,
  type Named,
  type Names,
  named,
  note,
  pager,
  period,
  removedSaid,
  type Turned,
  tableAt,
  UNTOLD,
} from "./parts.ts";

/** The document that holds the file a table was read from, with its name. */
export type FileRead = Named<CapturePage<AddressVersion>>;
export const askFile = (capture: string): Ask<FileRead> =>
  named(look(OPS.heldAt, { at: { capture }, after: null, limit: 1 }), ({ items }) => ({
    documents: items.map(({ document }) => document),
  }));

const TABLES = 25;
/** A page of the tables, with the file of each by its fingerprint. */
export type TablesRead = Bundle<Page<Table>, Readonly<Record<string, FileRead>>>;
export const askTables = (turned: Turned): Ask<TablesRead> =>
  bundled<Page<Table>, Record<string, FileRead>>(
    look(OPS.tablesHeld, { after: after(turned), limit: TABLES }),
    ({ items }) =>
      Object.fromEntries(items.flatMap(({ capture }) => (capture === null ? [] : [[capture, askFile(capture)]]))),
  );

/** What was read of the file a table is from; a list of uses has none. */
const fileOf = (more: TablesRead["more"], { capture }: Table) => (capture === null ? undefined : more[capture]);

/** Whether a table is a list of what an office did, which was read from no document. */
const isActs = ({ capture }: Table): boolean => capture === null;
/** Whether a table is known to have no document that the member can see. */
const hasNoFile = (table: Table, from: Reading<FileRead> | undefined): boolean =>
  isActs(table) || (from?.is === "read" && from.value.given.items.length === 0);

/** What a table was read from, by its document's name; or that it is a list of uses, or has no document to be seen, and
 *  never that one is hidden. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const fromFile = (
  table: Table,
  from: Reading<FileRead> | undefined,
  name: (names: Names, id: string) => View,
): View => {
  if (table.frozen?.of === "occurrences") return said("screen.calculation.of-duty");
  if (isActs(table)) return said("screen.calculation.of-uses");
  if (from?.is === "waiting") return said(UNTOLD.waiting);
  if (from?.is !== "read") return said(UNTOLD.unread);
  const [first] = from.value.given.items;
  return first === undefined ? said("screen.calculation.no-document") : name(from.value.names, first.document);
};
/** Where a table comes from, on its own page: its document, leading to it, and which part of the file. */
export const sourceOf = (table: Table, from: Reading<FileRead> | undefined): View => {
  const named_ = fromFile(table, from, documentNamed);
  return hasNoFile(table, from)
    ? named_
    : together(said("screen.calculation.read-from"), gapless, inLine(named_, extentSaid(table)));
};

export const extentSaid = ({ extent }: Pick<Table, "extent">): ViewPart =>
  extent === null
    ? null
    : "whole" in extent
      ? said("screen.calculation.whole-file")
      : extent.range === null
        ? said({ key: "screen.calculation.whole-sheet", values: { sheet: extent.sheet } })
        : called(`${extent.sheet}!${extent.range}`);

/** Who read a table in, or kept it, when, and how many rows it has. */
export const readInBy = (table: Table, from: Reading<FileRead> | undefined): View => {
  const key = hasNoFile(table, from) ? "screen.calculation.kept-by" : "screen.calculation.read-in-by";
  return inLine(
    said({ key: "screen.calculation.rows", values: { count: table.rows } }),
    together(said({ key, values: { member: table.by } }), gapless, moment(table.at)),
  );
};
/** For which dates this version of what it holds is the one that counts. */
export const vintageOf = ({ vintage }: Table): ViewPart =>
  vintage === null
    ? null
    : together(
        said({ key: "screen.calculation.version-of", values: { name: vintage.key } }),
        gapless,
        period(vintage.valid),
      );
export const newerOf = ({ supersededBy }: Table): ViewPart =>
  supersededBy === null
    ? null
    : together(
        said("screen.calculation.table-newer"),
        gapless,
        link(tableAt(supersededBy), said("screen.calculation.a-table")),
      );
/** That another version stands beside a table, where the files' own dates don't say which is the later: neither is
 *  called newer, final or right. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const unorderedOf = ({ unordered }: Table): ViewPart =>
  unordered === null
    ? null
    : together(
        said("screen.calculation.table-unordered"),
        gapless,
        link(tableAt(unordered), said("screen.calculation.a-table")),
      );

/** What was left out of a table's cells, by its columns, and how a column's own can be kept; and that street addresses
 *  could not be looked for, where that is so. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const leftOutOf = ({ leftOut }: Table): ViewPart =>
  leftOut === null
    ? null
    : together(
        ...leftOut.cells.map(({ column, count }) =>
          note({ key: "screen.calculation.cells-left-out", values: { column, count } }),
        ),
        leftOut.cells.length === 0 ? null : note("screen.calculation.cells-left-out-keep"),
        leftOut.streetsSought ? null : note("screen.calculation.streets-unsought"),
      );

/** The days that a table of acts was made of. */
export const daysSaid = ({ from, to }: Pick<FrozenOf, "from" | "to">): View =>
  from === null && to === null ? said("screen.calculation.acts-days-any") : dateShown(`${from ?? ".."}/${to ?? ".."}`);

/** One table, by all that tells it from another, since it has no name: its document, which part of the file, its columns,
 *  how many rows, for which dates, whether a newer one or one in no order stands beside it, and who read it in when. */
const tableRow = (table: Table, from: Reading<FileRead> | undefined, language: string, end: ViewPart = null): View =>
  row({
    key: table.key,
    mark: withIcon("document"),
    words: strong(link(tableAt(table.key), fromFile(table, from, documentSaid))),
    end,
    beneath: [
      hasNoFile(table, from) ? null : extentSaid(table),
      // The columns of a table of acts are the same of every one, and what tells it are its days.
      ...(isActs(table)
        ? [table.frozen === null ? null : daysSaid(table.frozen)]
        : [
            called(
              table.columns
                .slice(0, CELLS)
                .map(({ name }) => name)
                .join(", "),
            ),
            table.columns.length <= CELLS ? null : said(moreColumns(table.columns.length)),
          ]),
      vintageOf(table),
      newerOf(table),
      unorderedOf(table),
      removedSaid(table.editionsRemoved, language),
      readInBy(table, from),
    ],
  });

/** The tables as `asks` read them, a page at a time, the last read in first. */
const listed = (view: TableChoosing, end: (table: Table) => ViewPart): View => {
  const { readings, memory, remember } = view;
  return state(
    atTimes(readings.tables) ?? { is: "waiting" },
    ({ given: { items, next }, more }) => [
      layout("sheet", ...items.map((one) => tableRow(one, fileOf(more, one), view.liking.language, end(one)))),
      pager("tables", memory.turnedTables, next, (turnedTables) => remember({ turnedTables })),
    ],
    {
      none: ({ given: { items, next } }) => items.length === 0 && next === null && memory.turnedTables.length === 0,
      empty: note("screen.calculation.tables-none"),
    },
  );
};
export const tablesHeld = (view: CalculationView): View =>
  section(
    "screen.calculation.tables",
    listed(view, () => null),
  );

/** What choosing a table needs of the screen it stands on. */
export type TableChoosing = {
  readonly readings: { readonly tables?: Reading<TablesRead | undefined> | Reading<TablesRead> };
  readonly memory: { readonly table: Table | null; readonly turnedTables: Turned };
  readonly remember: (more: { readonly table?: Table | null; readonly turnedTables?: Turned }) => void;
  readonly liking: { readonly language: string };
};
/** Choosing one of them: each as a row with its way to choose it, but for one that can't be chosen there (`given`), and
 *  then the chosen one alone. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function chooseTable(
  view: TableChoosing,
  label: Phrase = "screen.calculation.table-which",
  given: (table: Table) => boolean = () => true,
): View {
  const { readings, memory, remember } = view;
  const { table } = memory;
  const choose = (one: Table, isChosen: boolean): View =>
    press({
      key: `table-${one.key}`,
      label: isChosen ? "screen.subject.choose-other" : "screen.subject.choose-this",
      means: isChosen ? "screen.subject.choose-other-means" : "screen.subject.choose-this-means",
      tone: "quiet",
      does: () => remember({ table: isChosen ? null : one }),
    });
  if (table === null)
    return together(
      strong(said(label)),
      listed(view, (one) => (given(one) ? choose(one, false) : null)),
    );
  const tables = atTimes(readings.tables);
  const from = tables?.is === "read" ? fileOf(tables.value.more, table) : tables?.is === "waiting" ? tables : undefined;
  return together(
    strong(said(label)),
    layout("sheet", tableRow(table, from, view.liking.language, choose(table, true))),
  );
}
