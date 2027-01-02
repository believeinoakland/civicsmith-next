// The page of a table of the uses of powers: what it is of, what was left out of it, and its acts, each by name; and what the
// page of a duty's acts (`acts-duty.ts`) shares with it. It says what the table holds, and nothing of whether a rule was
// followed.

import { codeWord } from "@civicsmith/edge-words";
import type { FrozenOf, Table } from "@civicsmith/substrate-datasets";
import type { Obligation } from "@civicsmith/substrate-obligations";
import {
  type Ask,
  act,
  called,
  facts,
  gap,
  layout,
  link,
  look,
  type Reading,
  said,
  section,
  state,
  strong,
  table as tableShown,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { askCells, type CellAt, cellNamed, columnNamed, type WithCells } from "./acts-cells.ts";
import { cellSaid } from "./calculation-draw.ts";
import type { CalculationView } from "./calculation-page.ts";
import { daysSaid } from "./calculation-tables.ts";
import { focusSent, isOut } from "./joined.ts";
import { OPS } from "./ops.ts";
import {
  after,
  entityNamed,
  inLine,
  type Named,
  named,
  note,
  pager,
  powerAt,
  type Turned,
  tableAt,
  timelineOf,
  UNTOLD,
} from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

/** What a table was asked for, of the uses of powers. */
type OfUses = Extract<FrozenOf, { readonly of: "uses" }>;
/** A table of the uses of powers; `null` for any other table, one of a duty's acts too. */
export const usesIn = ({ frozen }: Table): OfUses | null => (frozen?.of === "uses" ? frozen : null);
/** What a table was asked for, of the acts that one duty covers. */
export type OfDuty = Extract<FrozenOf, { readonly of: "occurrences" }>;
/** A table of the acts that one duty covers; `null` for any other table. */
export const dutyIn = ({ frozen }: Table): OfDuty | null => (frozen?.of === "occurrences" ? frozen : null);

type Answered<O> = O extends Ask<infer T> ? T : never;
const askNamesOf = (ids: readonly string[]) => look(OPS.namesOfObligations, { ids });
export const askStands = (table: string) => look(OPS.frozenStands, { table });
const askRows = (table: string, turned: Turned) =>
  look(OPS.readTable, { table, after: after(turned), limit: ACTS_SHOWN });
export type RowsAnswer = Answered<ReturnType<typeof askRows>>;
export type ActRow = RowsAnswer["rows"]["items"][number];
const ACTS_SHOWN = 50;

/** What is asked beside a table of acts: a page of its acts, what its powers and its office are called, or of a duty's acts
 *  the duty with every version of it, and whether it would read the same now. */
export type ActsMore = {
  readonly rows: WithCells<RowsAnswer>;
  readonly of: Named<Answered<ReturnType<typeof askNamesOf>>>;
  readonly duty: Named<Obligation>;
  readonly stands: Answered<ReturnType<typeof askStands>>;
};

export const cellIn = ({ columns }: Pick<Table, "columns">, { cells }: ActRow, column: string): string | null =>
  cells[columns.findIndex(({ name }) => name === column)] ?? null;
/** The cells of a table's rows, each with its column. */
const cellsIn = ({ table: { columns }, rows }: RowsAnswer): readonly CellAt[] =>
  rows.items.flatMap(({ cells }) =>
    columns.flatMap(({ name }, nth): readonly CellAt[] => {
      const value = cells[nth] ?? null;
      return value === null ? [] : [[name, value]];
    }),
  );

/** Asks for a page of a table's acts, each event with it, and what the cells of these columns name, of every column where
 *  none are given. */
export const askPage = (table: string, turned: Turned, shown: readonly string[] | null = null) =>
  askCells(
    askRows(table, turned),
    (read) => cellsIn(read).filter(([column]) => shown === null || shown.includes(column)),
    ({ table, rows }) => ({ events: rows.items.flatMap((one) => cellIn(table, one, "event") ?? []) }),
  );

/** What is asked of one, by what it was asked for. */
export const askActs = ({ key }: Table, { powers, office }: OfUses, turned: Turned) => ({
  rows: askPage(key, turned),
  of: named(askNamesOf(powers ?? []), () => ({ entities: office === null ? [] : [office] })),
  stands: askStands(key),
});

// ---- what it is of, and what it lacks ----

const CLASSED = {
  kind: "screen.calculation.acts-class-kind",
  sector: "screen.calculation.acts-class-sector",
  locality: "screen.calculation.acts-class-locality",
} as const;
/** The heading that the class has in the table it was read from, `null` for any other class. */
export const classHeading = ({ classBy }: Pick<FrozenOf, "classBy">): string | null =>
  classBy?.by === "table" ? classBy.column : null;
const classedBy = ({ classBy }: OfUses): View =>
  classBy === null
    ? said("screen.calculation.acts-class-none")
    : classBy.by === "table"
      ? inLine(called(classBy.column), link(tableAt(classBy.table), said("screen.calculation.a-table")))
      : said(CLASSED[classBy.by]);

function ofWhat(frozen: OfUses, of: Reading<ActsMore["of"]> | undefined): View {
  const { powers, office } = frozen;
  const waits = said(UNTOLD[of === undefined || of.is === "waiting" ? "waiting" : "unread"]);
  const isNamed = of?.is === "read";
  return facts([
    [
      "screen.calculation.acts-powers",
      powers === null
        ? said("screen.calculation.acts-powers-any")
        : inLine(
            ...powers.map((id, nth) => {
              const name = isNamed ? of.value.given[nth]?.name : undefined;
              return name === null
                ? said("screen.calculation.acts-power-unseen")
                : link(powerAt(id), name === undefined ? waits : called(name.act));
            }),
          ),
    ],
    [
      "screen.calculation.acts-office",
      office === null
        ? said("screen.calculation.acts-office-any")
        : isNamed
          ? entityNamed(of.value.names, office)
          : waits,
    ],
    ["screen.calculation.acts-days", daysSaid(frozen)],
    ["screen.calculation.acts-class", classedBy(frozen)],
  ]);
}

/** What the table itself leaves out, each number but none. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export const lacksSaid = (one: {
  readonly undated: number;
  readonly canceled: number;
  readonly unlinked: number | null;
}): readonly View[] =>
  (
    [
      ["screen.calculation.acts-undated", one.undated],
      ["screen.calculation.acts-canceled", one.canceled],
      ["screen.calculation.acts-unlinked", one.unlinked ?? 0],
    ] as const
  ).flatMap(([key, count]) => (count === 0 ? [] : [note({ key, values: { count } })]));

/** Whether it would read the same now, with the way to make it anew by the same asking. */
function standsSaid(
  view: CalculationView,
  { focus }: Table,
  { of: _, undated: __, canceled: ___, unlinked: ____, ...asked }: OfUses,
  stands: Reading<ActsMore["stands"]> | undefined,
): ViewPart {
  if (stands === undefined || stands.is === "waiting") return null;
  const now = stands.is === "read" ? stands.value.now : "untold";
  if (now === "same") return null;
  if (now === "untold") return note("screen.calculation.acts-untold");
  return together(
    note("screen.calculation.acts-differ"),
    isOut(view.readings.projects, focus) ? note("screen.calculation.acts-again-not-joined") : null,
    layout(
      "acts",
      act(OPS.freezeUses, {
        key: "again",
        label: "screen.calculation.acts-again",
        args: () => ({ ...asked, focus: focusSent(view.readings.projects, focus) }),
        then: ({ written: { table } }) => view.go(tableAt(table.key)),
      }),
    ),
  );
}

// ---- its acts ----

/** Why a cell is empty. The table lists only the first of them; of the others the cell beside it tells why. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
export function emptyWhy(table: Table, row: ActRow, column: string): View {
  if (column === "subject") return said("screen.calculation.acts-no-subject");
  const beside = column === "reason" || column === "decision" ? cellIn(table, row, `${column}_said`) : null;
  if (beside === "none_stated" || beside === "not_found" || beside === "not_checked")
    return said(codeWord("acts-table", beside));
  return beside === "not_looked_for" ? gap("nobody") : cellSaid(table, row.row, column, null);
}

/** An act by what it was and its day, or that it can't be shown. */
export function actSaid({ names }: WithCells<RowsAnswer>, table: Table, row: ActRow): View {
  const event = names.event(cellIn(table, row, "event") ?? "");
  return strong(
    event === "unseen"
      ? said("screen.power.cant-show")
      : typeof event === "string"
        ? said(UNTOLD[event])
        : eventSaid({ event, names: null }),
  );
}
/** The way to an act's own page. */
export const toAct = (table: Table, row: ActRow): View =>
  layout("links", link(timelineOf([cellIn(table, row, "event") ?? ""]), said("screen.power.to-event")));

function rowsOn(table: Table, frozen: OfUses, read: WithCells<RowsAnswer>): View {
  const { given } = read;
  const cell = (row: ActRow, column: string): View => {
    const value = cellIn(table, row, column);
    return value === null ? emptyWhy(table, row, column) : cellNamed(read, column, value);
  };
  const column = (name: (typeof SHOWN)[number]) => ({
    heading: codeWord("acts-table", name),
    cell: (row: ActRow) => cell(row, name),
  });
  const beneath = ["provision", "covered", "relationship", "reason_said", "decision_said"];
  return tableShown<ActRow>({
    name: "acts",
    rows: given.rows.items,
    key: (row) => String(row.row),
    columns: [
      { heading: codeWord("acts-table", "event"), cell: (row) => actSaid(read, table, row) },
      ...SHOWN.slice(0, 4).map(column),
      ...(frozen.classBy === null ? [] : [column("subject_class")]),
    ],
    panel: (row) =>
      together(
        toAct(table, row),
        ...beneath.map((name) => layout("small", columnNamed(name, null), called(": "), cell(row, name))),
      ),
    empty: note("screen.calculation.acts-rows-none"),
  });
}
/** What stands beside each act; the class only where one was picked. What it was read from calls it stands above the acts. */
const SHOWN = ["decision", "reason", "decider", "subject", "subject_class"] as const;

// ---- the page's parts ----

/** What a table of acts says before any row: what it is of, and what it lacks; and then its acts. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
export function actsOn(
  view: CalculationView,
  table: Table,
  frozen: OfUses,
  { rows, of, stands }: Partial<{ readonly [K in keyof ActsMore]: Reading<ActsMore[K]> }>,
): View {
  const { memory, remember } = view;
  const lacks = lacksSaid(frozen);
  return together(
    section("screen.calculation.acts-of", ofWhat(frozen, of)),
    section(
      "screen.calculation.acts-left-out",
      together(
        ...(lacks.length === 0 ? [note("screen.calculation.acts-none-left-out")] : lacks),
        note("screen.calculation.acts-linked-only"),
        standsSaid(view, table, frozen, stands),
      ),
    ),
    section(
      "screen.calculation.acts-rows",
      state(rows ?? { is: "waiting" }, (read) => [
        rowsOn(table, frozen, read),
        pager("acts", memory.turnedActs, read.given.rows.next, (turnedActs) => remember({ turnedActs })),
      ]),
    ),
  );
}
