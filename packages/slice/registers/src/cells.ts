// A row's cells: cut down as they arrive, compared, and read back. Pure.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
import {
  type AddressKept,
  addressSaid,
  type CellRead,
  type ColumnCut,
  PHONE_LEFT_OUT,
  REGISTER_LIMITS,
  type RowCutter,
  rowCutter,
} from "@civicsmith/found-register-files";
import type { ColumnRole, DayOrder, RegisterRead } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { type CellOf, decimalOf } from "./filter.ts";
import type { Older } from "./state.ts";
import { accept, digestOf, headingForm, refuse, there, utf8 } from "./values.ts";

/** A column kept, as a kept file has it: its heading, and what it holds. */
export type Column = { readonly heading: string; readonly role: ColumnRole };
export const keptColumns = (read: Pick<RegisterRead, "columns">): readonly Column[] =>
  read.columns.flatMap((column) => (column.keeps ? [{ heading: column.heading, role: column.role }] : []));
export const leftOut = (read: Pick<RegisterRead, "columns">): readonly string[] =>
  read.columns.filter(({ keeps }) => !keeps).map(({ heading }) => heading);

/** What becomes of a column's cells by what it holds. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function cutOf(role: ColumnRole): ColumnCut {
  switch (role.holds) {
    case "address":
      return "address";
    case "place":
      return role.is ?? "words";
    case "day":
    case "identifier":
    case "amount":
    case "amendment":
      return "exact";
    default:
      return "words";
  }
}

// ---- a row's cells as they are set aside ----

/** What is kept of the address in one cell: which cell; the cell without what was worked out of it; and what was kept. */
type Placed = readonly [cell: number, stated: string, address: AddressKept];
/** A row's kept cells, by the columns of `by`, with the view of the profiles its addresses were read by. */
export type Cells = {
  readonly by: readonly string[];
  readonly cells: readonly string[];
  readonly at: readonly Placed[];
  readonly view: string;
  /** What told such a row before, where its register was described otherwise once. */
  readonly older?: Older;
};
export const keptText = (cells: Cells): C.RowKept => JSON.stringify(cells) as C.RowKept;
export const cellsKept = (kept: C.RowKept): Cells => JSON.parse(kept) as Cells;

/** What two rows are compared by: the cells as their source wrote them, all of them and with what was worked out here;
 *  and of each address the town and the postal code. */
export type Compared = {
  readonly stated: string;
  readonly written: string;
  readonly view: string;
  readonly places: readonly (readonly [string | null, string | null])[];
};
/** The cells of a row by some headings, in their order, `null` where it hasn't one of them. */
function comparedBy(cells: Cells, by: readonly string[]): Compared | null {
  const at = by.map((heading) => cells.by.indexOf(heading));
  if (at.includes(-1)) return null;
  const placed = new Map(cells.at.map((one) => [one[0], one]));
  return {
    stated: digestOf(at.map((cell) => placed.get(cell)?.[1] ?? cells.cells[cell])),
    written: digestOf(at.map((cell) => cells.cells[cell])),
    view: cells.view,
    places: at.flatMap((cell) => {
      const address = placed.get(cell)?.[2];
      return address === undefined ? [] : [[address.town, address.postalCode] as const];
    }),
  };
}
export const comparedOf = (cells: Cells): Compared => there(comparedBy(cells, cells.by), "a row's own columns");

/** Whether two rows of the same columns read the same. Read by two views of the profiles, what each worked out of an
 *  address is no difference; a town or a postal code that both tell is compared still. */
export function isAlike(a: Compared, b: Compared): boolean {
  if (a.view === b.view) return a.written === b.written;
  return (
    a.stated === b.stated &&
    a.places.length === b.places.length &&
    a.places.every((place, at) =>
      place.every((one, part) => {
        const other = b.places[at]?.[part as 0 | 1] ?? null;
        return one === null || other === null || one === other;
      }),
    )
  );
}
/** Whether a row that came reads as one held that was kept by other columns: by those of the held one, where what came
 *  has them all, since a column described since is no change of the register's; `null` where it lacks one. */
export function isAlikeBy(came: Cells, held: Compared, by: readonly string[]): boolean | null {
  const compared = comparedBy(came, by);
  return compared === null ? null : isAlike(compared, held);
}

/** Whether a cell that was left out as a telephone number may read as it did: a number written just as a figure is was left
 *  out for the cell before it alone, which its source may have dropped since, so that nobody can tell. */
export const mayBeLeftOut = (was: string | undefined, now: string): boolean =>
  was === PHONE_LEFT_OUT && isBareNumber(now);
const isBareNumber = (cell: string): boolean => /^\+?[\d\s()./\p{Pd}]+$/u.test(cell) && /(?:\d\D*){7}/.test(cell);
export const hasBareNumber = ({ cells }: Cells): boolean => cells.some(isBareNumber);

// ---- what tells a row ----

/** What tells a row among those of its part: its key, or, of a register that has none, its cells. */
export const knownBy = (key: readonly string[] | null, stated: string): C.RowKnown =>
  digestOf(key === null ? ["cells", stated] : ["key", ...key]) as C.RowKnown;
export const keyCells = (columns: readonly string[], cells: readonly string[], key: readonly string[]) =>
  key.map((heading) => {
    const at = columns.indexOf(headingForm(heading));
    return at === -1 ? null : (cells[at] ?? "").trim();
  });
/** What tells the entry a row amends or is, by the column of amendments: `entry`, what tells it among those of its data,
 *  and `nth`, which of its amendments this is, 0 for the original, `null` where the row names the entry by its key. A
 *  row that says nothing of an amendment has no entry. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function amends(columns: readonly Column[], cells: readonly string[], key: readonly string[]) {
  const at = columns.findIndex(({ role }) => role.holds === "amendment");
  const role = columns[at]?.role;
  if (role?.holds !== "amendment") return null;
  const written = (cells[at] ?? "").trim();
  if (role.says === "of") return written === "" ? null : { entry: knownBy([written], ""), nth: null };
  const nth = written === "" ? 0 : Number(written);
  if (!Number.isSafeInteger(nth)) return null;
  const forms = columns.map(({ heading }) => headingForm(heading));
  const rest = key.filter((heading) => headingForm(heading) !== forms[at]);
  return { entry: digestOf(["entry", ...keyCells(forms, cells, rest)]), nth };
}

// ---- a row as it arrives ----

/** What takes the rows of one opened file: the cutter, which is given every cell of a row in the file's order, since a cell
 *  that isn't kept may name what the next one is, "Home phone" before a number; and which of its answers each kept column
 *  has. */
export type Taker = {
  readonly columns: readonly Column[];
  readonly by: readonly string[];
  readonly from: readonly number[];
  readonly cutter: RowCutter;
  readonly view: string;
};
/** `null` where the file lacks one of the columns. */
export function takerOf(
  columns: readonly Column[],
  headings: readonly string[],
  view: View,
  viewed: string,
): Taker | null {
  const forms = headings.map(headingForm);
  const by = columns.map(({ heading }) => headingForm(heading));
  const places = by.map((form) => forms.indexOf(form));
  if (places.includes(-1)) return null;
  const inFile = forms.map((_, at) => columns[places.indexOf(at)] ?? null);
  // It answers those kept, in the file's order.
  const kept = [...places].sort((a, b) => a - b);
  return {
    columns,
    by,
    from: places.map((at) => kept.indexOf(at)),
    cutter: rowCutter(
      view,
      inFile.map((column) => (column === null ? "left_out" : cutOf(column.role))),
      inFile.map((column, at) => column?.heading ?? (headings[at] as string)),
    ),
    view: viewed,
  };
}

function cutBy(taker: Taker, cells: readonly (string | null)[]) {
  const inFile = taker.cutter.cut(cells);
  const cut = taker.from.map((at) => there(inFile[at], "a kept column's cell"));
  const kept: Cells = {
    by: taker.by,
    cells: cut.map((cell) => cell.written),
    at: cut.flatMap((cell, at) => (cell.address === null ? [] : [[at, cell.stated, cell.address] as const])),
    view: taker.view,
  };
  return { cut, kept };
}
/** What tells a row by the keys its register had before, wherever its file has the cells of one still, though others may
 *  be gone or kept no longer; and by all its cells of the columns it had, where the file has every one (`hasAll`). */
export function toldBefore(
  takers: readonly { readonly taker: Taker; readonly hasAll: boolean }[],
  keys: readonly (readonly string[])[],
  cells: readonly (string | null)[],
) {
  const [known, stated] = [new Set<string>(), new Set<string>()];
  for (const { taker, hasAll } of takers) {
    const { kept } = cutBy(taker, cells);
    if (hasAll) stated.add(comparedOf(kept).stated);
    for (const key of keys) {
      const keyed = keyCells(taker.by, kept.cells, key);
      if (key.length > 0 && !keyed.includes(null)) known.add(knownBy(keyed as string[], ""));
    }
  }
  return { known: [...known], stated: [...stated] };
}
export function takeRow(taker: Taker, key: readonly string[], cells: readonly (string | null)[]) {
  const { cut, kept } = cutBy(taker, cells);
  const written = kept.cells;
  const keyed = keyCells(taker.by, written, key);
  // One blank among several may tell a row still, as the original's number of amendment is; a key all blank tells none.
  if (key.length > 0 && keyed.every((cell) => cell === "" || cell === null)) return refuse("key_missing");
  if (written.reduce((sum, cell) => sum + utf8(cell).length, 0) > REGISTER_LIMITS.rowBytes)
    return refuse("cells_too_long");
  return accept({
    kept,
    known: knownBy(key.length === 0 ? null : (keyed as string[]), comparedOf(kept).stated),
    emptied: cut.flatMap((cell, at) => (cell.emptied ? [(taker.columns[at] as Column).heading] : [])),
  });
}

// ---- what a cell reads as ----

/** An amount as its source writes it: digits, with commas between thousands, a sign, a currency's mark, or parentheses
 *  about one that is less than nothing. Anything that could be read two ways is none. */
function amountOf(written: string): string | null {
  const trimmed = written.trim();
  const inner = /^\((.*)\)$/.exec(trimmed)?.[1];
  const parts = /^([-+])?\s*\p{Sc}?\s*([-+])?(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?$/u.exec(inner ?? trimmed);
  if (parts === null || (parts[3] === undefined && parts[4] === undefined)) return null;
  if (parts[1] !== undefined && parts[2] !== undefined) return null;
  const isLess = inner !== undefined || parts[1] === "-" || parts[2] === "-";
  return decimalOf(`${isLess ? "-" : ""}${(parts[3] ?? "0").replaceAll(",", "")}${parts[4] ?? ""}`);
}
const ORDERS: Readonly<Record<DayOrder, readonly [year: number, month: number, day: number]>> = {
  year_month_day: [0, 1, 2],
  month_day_year: [2, 0, 1],
  day_month_year: [2, 1, 0],
};
/** A day as its source writes it, with or without marks and an hour after it; where nobody has said in which order,
 *  only one that is a day in one of them alone. */
function dayOf(written: string, order: DayOrder | null): string | null {
  const [day = ""] = written.trim().split(/[T\s]/);
  const readAs = (one: DayOrder): string | null => {
    const isFirst = one === "year_month_day";
    const marked = isFirst ? /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/ : /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4})$/;
    const bare = isFirst ? /^(\d{4})()(\d{2})(\d{2})$/ : /^(\d{2})()(\d{2})(\d{4})$/;
    const parts = marked.exec(day) ?? bare.exec(day);
    if (parts === null) return null;
    const figures = [parts[1], parts[3], parts[4]] as string[];
    const [year, month, dayIn] = ORDERS[one].map((at) => figures[at] as string) as [string, string, string];
    const read = `${year}-${month.padStart(2, "0")}-${dayIn.padStart(2, "0")}`;
    return isCalendarDate(read) ? read : null;
  };
  if (order !== null) return readAs(order);
  const read = new Set((Object.keys(ORDERS) as DayOrder[]).map(readAs).filter((one) => one !== null));
  return read.size === 1 ? ([...read][0] as string) : null;
}

/** What tells of an area by its name whose map it is of, and what it rests on, as the view that read it had it. */
export type AreaOf = (kind: "neighborhood" | "district", town: string | null) => Pick<Area, "map" | "basis"> | null;
export type Area = Extract<AddressKept["neighborhood"], { readonly name: string }>;

/** A cell as it is read: what its words say by its column's role, and in whatever column an address stood what was kept
 *  of it. `later` is what a later reading told of that address, and when. */
export function readCell(
  { role }: Column,
  written: string,
  areaOf: AreaOf,
  later: { readonly address: AddressKept; readonly since: string } | null,
): CellRead {
  if (later !== null) return later;
  const address = addressSaid(written);
  if (address !== null) {
    const whole = (kind: "neighborhood" | "district"): AddressKept["neighborhood"] => {
      const said = address[kind];
      if ("undetermined" in said) return said;
      return { name: said.name, ...(areaOf(kind, address.town) ?? { map: { title: "", publisher: "" }, basis: [] }) };
    };
    const { town, postalCode } = address;
    return {
      address: { town, postalCode, neighborhood: whole("neighborhood"), district: whole("district") },
      since: null,
    };
  }
  if (role.holds === "amount") {
    const amount = amountOf(written);
    return amount === null ? { undetermined: true } : { amount, currency: role.currency };
  }
  if (role.holds === "day") {
    const day = dayOf(written, role.order);
    return day === null ? { undetermined: true } : { day };
  }
  return null;
}
export const cellShown = ({ heading, role }: Column, { written, read }: Pick<CellOf, "written" | "read">): C.Cell => ({
  heading,
  role,
  written: written === PHONE_LEFT_OUT ? null : written,
  read,
});
