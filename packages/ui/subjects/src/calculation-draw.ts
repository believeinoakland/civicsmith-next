// A random sample as the record holds it: what it was drawn from and by what question, each thing drawn with what
// members saw there, and the samples drawn from one table or set.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { DrawMade, DrawnThing, Table, Visit } from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  fold,
  grade,
  layout,
  link,
  look,
  moment,
  type Reading,
  row,
  said,
  state,
  strong,
  subsection,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { TableRead } from "./calculation-page.ts";
import { OPS } from "./ops.ts";
import {
  after,
  askHeld,
  type Bundle,
  bundled,
  dateShown,
  documentNamed,
  documentSaid,
  drawAt,
  gapless,
  inLine,
  moneyAt,
  type Names,
  namesFrom,
  note,
  pager,
  type Turned,
  timelineOf,
  UNTOLD,
} from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

/** How many of the things drawn, and of the samples drawn from one thing, stand on a page. */
const THINGS = 25;
const DRAWS = 25;
/** The most of a row's cells, or of a table's columns, that stand open. */
export const CELLS = 12;

type DrawRead = { readonly draw: DrawMade; readonly things: Page<DrawnThing> };
type Beside = HeldDocument | Event | TableRead;
/** A sample, with what its things are called: each document or event by its id, and the table its rows are of. */
export type DrawnRead = Bundle<DrawRead, Readonly<Record<string, Beside>>>;
const TABLE = "table";

// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
export const askDraw = (draw: string, turned: Turned): Ask<DrawnRead> =>
  bundled<DrawRead, Record<string, Beside>>(
    look(OPS.readDraw, { draw, after: after(turned), limit: THINGS }),
    ({ draw: { set }, things: { items } }) => ({
      ...askHeld(items.map(({ item }) => item)),
      ...(isOfRows(items) && { [TABLE]: look(OPS.readTable, { table: set, after: null, limit: 1 }) }),
    }),
  );
export const isOfRows = (items: readonly DrawnThing[]): boolean => items.some(({ row: one }) => one !== null);

export const askDrawsFrom = (set: string, turned: Turned): Ask<Page<DrawMade>> =>
  look(OPS.drawsFrom, { set, after: after(turned), limit: DRAWS });
/** Every sample, whatever it was drawn from, the last drawn first. */
export const askSamples = (turned: Turned): Ask<Page<DrawMade>> =>
  look(OPS.drawsHeld, { after: after(turned), limit: DRAWS });

// ---- what the things are called ----

type Row = NonNullable<DrawnThing["row"]>;
const rowSaid = ({ row: number }: Row): View =>
  said({ key: "screen.calculation.row-number", values: { row: String(number) } });
const eventNamed = (names: Names, id: string): View => {
  const event = names.event(id);
  return typeof event === "string"
    ? said(event === "unseen" ? "screen.explore.an-event" : UNTOLD[event])
    : eventSaid({ event, names: null });
};
/** A thing drawn, leading to where it can be seen. A row of a table goes by its number in the sheet. */
function itemNamed(names: Names, { item, row: one }: DrawnThing): View {
  if (one !== null) return rowSaid(one);
  if (item.startsWith("INFO-")) return documentNamed(names, item);
  if (item.startsWith("EVT-")) return link(timelineOf([item]), eventNamed(names, item));
  return item.startsWith("MNY-") ? link(moneyAt(item), called(item)) : called(item);
}
/** The same in plain words, for a list to choose from; a row with its first cells, which tell it from another. */
export function itemSaid({ more }: DrawnRead, { item, row: one }: DrawnThing): View {
  const names = namesFrom(more);
  if (one !== null)
    return inLine(
      rowSaid(one),
      ...one.cells.flatMap((cell) => (cell === null ? [] : [called(cell)])).slice(0, CELLS_TOLD),
    );
  if (item.startsWith("INFO-")) return documentSaid(names, item);
  return item.startsWith("EVT-") ? eventNamed(names, item) : called(item);
}
const CELLS_TOLD = 3;

/** A row's cells under the names of the table's columns, and why one that holds nothing could not be read. */
// canon:8ghvb1 — Undetermined is a first-class answer
function cellsOf(table: Table | null, { row: number, cells }: Row): readonly ViewPart[] {
  return cells.map((cell, nth): View => {
    const name = table?.header[nth];
    const is = cellSaid(table, number, name, cell);
    return name === undefined ? is : together(called(`${name}: `), is);
  });
}
/** One cell. The table lists only the first of its cells that could not be read, so one that holds nothing is said to
 *  be empty only where every such cell is listed. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function cellSaid(table: Table | null, row: number, column: string | undefined, cell: string | null): View {
  if (cell !== null) return called(cell);
  const untold = table?.undetermined.listed.find((one) => one.row === row && one.column === column);
  if (untold !== undefined) return undetermined(said(codeWord("analysis", untold.why)));
  return table !== null && table.undetermined.count <= table.undetermined.listed.length
    ? called("–")
    : undetermined(said("screen.calculation.cell-untold"));
}
export const moreColumns = (all: number) =>
  ({ key: "screen.calculation.more-columns", values: { count: all - CELLS } }) as const;

// ---- the sample ----

/** Who drew it, and when. */
const drawnBy = ({ by, at }: DrawMade): View =>
  together(said({ key: "screen.calculation.drawn-by", values: { member: by } }), gapless, moment(at));
export const questionOf = ({ question }: DrawMade): View =>
  question === null ? said("screen.calculation.question-none") : written(question);

/** One member's visit: what they found, their account of it, and whether there is a photo. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
const visitSaid = ({ finding, by, observedAt, testimony, exhibits }: Visit): View =>
  layout(
    "small",
    inLine(
      strong(said(codeWord("analysis", finding))),
      called(by),
      observedAt === null
        ? null
        : dateShown(observedAt.precision === "edtf" ? observedAt.value : observedAt.value.slice(0, 10)),
      thing({
        kind: testimony.startsWith("INFO-") ? "document" : "observation",
        id: testimony,
        name: said("screen.calculation.account"),
        card: [said("screen.calculation.account")],
      }),
      said(exhibits.length === 0 ? "screen.calculation.no-photo" : "screen.calculation.with-photo"),
      grade({ scale: "testimony", letter: "D", because: called(by) }),
    ),
  );

/** Whether members disagree on a thing: one found yes, and another no. */
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
export const isDisputed = ({ visits }: DrawnThing): boolean =>
  (["yes", "no"] as const).every((one) => visits.some(({ finding }) => finding === one));

/** Each thing drawn, in the order the draw ranked them, with every visit to it. */
export function thingsDrawn(read: DrawnRead, turned: Turned, turn: (turned: Turned) => void): View {
  const { things } = read.given;
  const names = namesFrom(read.more);
  const table = read.more[TABLE];
  const held = table?.is === "read" ? (table.value as TableRead).table : null;
  return subsection(
    "screen.calculation.things-drawn",
    isOfRows(things.items) && held === null
      ? note(
          table === undefined || table.is === "waiting" ? "screen.shell.loading" : "screen.calculation.columns-unread",
        )
      : null,
    layout(
      "sheet",
      ...things.items.map((one) => {
        const cells = one.row === null ? [] : cellsOf(held, one.row);
        return row({
          key: one.item,
          mark: withIcon(one.visits.length === 0 ? "todo" : "subject"),
          words: strong(itemNamed(names, one)),
          beneath: cells.slice(0, CELLS),
          says: layout(
            "stack",
            cells.length <= CELLS
              ? null
              : fold(`cells-${one.row?.row}`, moreColumns(cells.length), inLine(...cells.slice(CELLS))),
            ...(one.visits.length === 0 ? [said("screen.calculation.visits-none")] : one.visits.map(visitSaid)),
            isDisputed(one) ? said("screen.calculation.visits-disagree") : null,
          ),
        });
      }),
    ),
    pager("things", turned, things.next, turn),
  );
}

/** The samples drawn from one table or set, or all of them, each leading to its page. What the member may not see isn't told of, and the
 *  words are the same whether or not there is any. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const drawsListed = (
  reading: Reading<Page<DrawMade>>,
  key: string,
  turned: Turned,
  turn: (turned: Turned) => void,
  empty: "screen.calculation.draws-none" | "screen.calculation.samples-none" = "screen.calculation.draws-none",
): View =>
  state(
    reading,
    ({ items, next }) => [
      layout(
        "sheet",
        ...items.map((one) =>
          row({
            key: one.key,
            mark: withIcon("finding"),
            words: strong(link(drawAt(one.key), questionOf(one))),
            beneath: [
              said({ key: "screen.calculation.drawn", values: { count: one.n, size: one.frameSize } }),
              drawnBy(one),
            ],
          }),
        ),
      ),
      pager(`draws-${key}`, turned, next, turn),
    ],
    {
      none: ({ items, next }) => items.length === 0 && next === null && turned.length === 0,
      empty: note(empty),
    },
  );
