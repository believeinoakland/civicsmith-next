// The tables that were read in: how one is told from another, their list, and choosing one of them.

import type { CapturePage } from "@civicsmith/intake-capture";
import type { AddressVersion } from "@civicsmith/intake-review";
import type { Table } from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import {
  type Ask,
  called,
  layout,
  link,
  look,
  moment,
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
    ({ items }) => Object.fromEntries(items.map(({ capture }) => [capture, askFile(capture)])),
  );

const fromFile = (from: Reading<FileRead> | undefined, name: (names: Names, id: string) => View): View => {
  if (from?.is === "waiting") return said(UNTOLD.waiting);
  if (from?.is !== "read") return said(UNTOLD.unread);
  const [first] = from.value.given.items;
  return first === undefined ? said("screen.subject.document-unseen") : name(from.value.names, first.document);
};
/** The document a table was read from, leading to it. */
export const fileNamed = (from: Reading<FileRead>): View => fromFile(from, documentNamed);

export const extentSaid = (extent: Table["extent"]): View =>
  "whole" in extent
    ? said("screen.calculation.whole-file")
    : extent.range === null
      ? said({ key: "screen.calculation.whole-sheet", values: { sheet: extent.sheet } })
      : called(`${extent.sheet}!${extent.range}`);

/** Who read a table in, when, and how many rows it has. */
export const readInBy = ({ rows, by, at }: Table): View =>
  inLine(
    said({ key: "screen.calculation.rows", values: { count: rows } }),
    together(said({ key: "screen.calculation.read-in-by", values: { member: by } }), gapless, moment(at)),
  );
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

/** One table, by all that tells it from another, since it has no name: its document, which part of the file, its columns,
 *  how many rows, for which dates, whether a newer one stands, and who read it in when. */
const tableRow = (table: Table, from: Reading<FileRead> | undefined, end: ViewPart = null): View =>
  row({
    key: table.key,
    mark: withIcon("document"),
    words: strong(link(tableAt(table.key), fromFile(from, documentSaid))),
    end,
    beneath: [
      extentSaid(table.extent),
      called(
        table.columns
          .slice(0, CELLS)
          .map(({ name }) => name)
          .join(", "),
      ),
      table.columns.length <= CELLS ? null : moreColumns(table.columns.length),
      vintageOf(table),
      newerOf(table),
      readInBy(table),
    ],
  });

/** The tables as `asks` read them, a page at a time, the last read in first. */
const listed = (view: CalculationView, end: (table: Table) => ViewPart): View => {
  const { readings, memory, remember } = view;
  return state(
    atTimes(readings.tables) ?? { is: "waiting" },
    ({ given: { items, next }, more }) => [
      layout("sheet", ...items.map((one) => tableRow(one, more[one.capture], end(one)))),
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

/** Choosing one of them: each as a row with its way to choose it, and then the chosen one alone. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function chooseTable(view: CalculationView): View {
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
      strong(said("screen.calculation.table-which")),
      listed(view, (one) => choose(one, false)),
    );
  const tables = atTimes(readings.tables);
  const from = tables?.is === "read" ? tables.value.more[table.capture] : tables?.is === "waiting" ? tables : undefined;
  return together(
    strong(said("screen.calculation.table-which")),
    layout("sheet", tableRow(table, from, choose(table, true))),
  );
}
