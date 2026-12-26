// What a row of a register says: its cells as they read, and what the row is called by.

import {
  called,
  day,
  list,
  moment,
  said,
  strong,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { asText, joined, space } from "./parts.ts";
import type { Row } from "./registers-seen.ts";

const PARTS = ["title", "given", "middle", "family", "suffix"];

export type Cell = Row["latest"]["cells"][number];
type Kept = Extract<NonNullable<Cell["read"]>, { readonly address: unknown }>["address"];
/** The names a row holds: whole ones, and those written in parts, each put together. */
export function namesIn(cells: readonly Cell[]): readonly string[] {
  const whole = cells.flatMap(({ role, written: text }) =>
    text !== null && (role.holds === "organization" || (role.holds === "name" && role.part === null)) ? [text] : [],
  );
  const parted = new Map<string, readonly { readonly is: string; readonly text: string }[]>();
  for (const { role, written: text } of cells)
    if (text !== null && role.holds === "name" && role.part !== null)
      parted.set(role.part.of, [...(parted.get(role.part.of) ?? []), { is: role.part.is, text }]);
  return [
    ...whole,
    ...[...parted.values()].map((parts) =>
      [...parts]
        .sort((one, other) => PARTS.indexOf(one.is) - PARTS.indexOf(other.is))
        .map(({ text }) => text)
        .join(" "),
    ),
  ].filter((name) => name.trim() !== "");
}
/** What a cell reads as, beside what its source wrote. */
export const readAs = ({ read, written: text }: Cell): View =>
  read === null
    ? text === null
      ? said("screen.registers.left-empty")
      : written(text)
    : "undetermined" in read
      ? together(
          text === null ? null : together(written(text), space),
          undetermined(said("screen.registers.cell-untold")),
        )
      : "amount" in read
        ? called(`${read.amount} ${read.currency}`)
        : "day" in read
          ? day(read.day)
          : together(written(text ?? ""), read.since === null ? null : placeSince(read.address, read.since));

/** What was kept of an address, where a later reading told more of it than the source's file held here says: the town, the
 *  postal code, and the neighborhood and the district by whose map, with when that was told. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
const placeSince = ({ town, postalCode, neighborhood, district }: Kept, since: string): View =>
  together(
    space,
    joined([
      ...[town, postalCode].map((one) => (one === null ? null : called(one))),
      ...[neighborhood, district].map((one) =>
        "name" in one ? together(called(one.name), called(" ("), called(one.map.publisher), called(")")) : null,
      ),
    ]),
    space,
    said("screen.registers.place-told-on"),
    space,
    moment(asText(since)),
  );

/** What a row is called by, wherever one stands in a list: the names it holds, with its amounts and its days. */
export function rowNamed(cells: readonly Cell[]): View {
  const names = namesIn(cells);
  const shown = cells.filter(({ read }) => read !== null && ("amount" in read || "day" in read));
  return joined(
    [strong(names.length === 0 ? said("screen.registers.a-row") : called(names.join(", "))), ...shown.map(readAs)],
    " · ",
  );
}
/** Every cell of a row, under its column's heading. */
export const cellsListed = (cells: readonly Cell[]): View =>
  list(cells.map((cell) => together(strong(called(cell.heading)), called(": "), readAs(cell))));
