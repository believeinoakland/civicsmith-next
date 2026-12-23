// The address points of a town kept apart from its profile, since a city's are too many to be copied with every view.
// A table holds no point: it holds of each address the areas it stands in, as told from the maps the profile names.
import type { AreaUntold } from "../../contract.ts";
import { oakland } from "./oakland.ts";

/** Whose map or list a table was made from, as its profile must name them. */
type Source = { readonly title: string; readonly publisher: string };

/** The addresses of `town` with their areas, the sources they were made from, and the postal codes the addresses have.
 *  `pairs` are the pairs of a neighborhood and a district that addresses stand in,
 *  each by its place among the names, or by a letter where it can't be told. `streets` has a line for each street: its
 *  name, `|`, then for each pair met on it the pair's place and its house numbers, each as what it adds to the last. */
export type PlaceTable = {
  readonly town: string;
  readonly sources: { readonly neighborhoods: Source; readonly districts: Source; readonly points: Source };
  readonly postalCodes: readonly string[];
  readonly neighborhoods: readonly string[];
  readonly districts: readonly string[];
  readonly pairs: string;
  readonly streets: string;
};

/** What a table says of one kind of area at an address: its name, or why it can't be told. */
export type Told = { readonly name: string } | { readonly undetermined: AreaUntold };
export type TablePlace = { readonly neighborhood: Told; readonly district: Told };

const tables: ReadonlyMap<string, PlaceTable> = new Map([["oakland", oakland]]);

/** The table a town of a profile names, or null where none is held by that name. */
export const tableNamed = (name: unknown): PlaceTable | null =>
  typeof name === "string" ? (tables.get(name) ?? null) : null;

const UNTOLD: ReadonlyMap<string, AreaUntold> = new Map([
  ["o", "outside_areas"],
  ["n", "near_line"],
  ["d", "areas_disagree"],
]);

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";

/** The numbers of a run: five bits in each character, those that others follow from the second half. */
function unpacked(run: string): readonly number[] {
  const numbers: number[] = [];
  let number = 0;
  let unit = 1;
  for (const one of run) {
    const digit = DIGITS.indexOf(one);
    number += (digit % 32) * unit;
    unit *= 32;
    if (digit >= 32) continue;
    numbers.push(number);
    number = 0;
    unit = 1;
  }
  return numbers;
}

/** Reads a table held: the house numbers of a street with their areas, or null where it holds no such street. Streets
 *  are looked for as `key` compares names. */
export function tableReader(
  table: PlaceTable,
  key: (written: string) => string,
): (street: string) => ReadonlyMap<string, TablePlace> | null {
  const streets = new Map<string, string[]>();
  const read = new Map<string, ReadonlyMap<string, TablePlace>>();
  for (const line of table.streets.split("\n")) {
    const [street = "", runs = ""] = line.split("|");
    if (runs !== "") streets.set(key(street), [...(streets.get(key(street)) ?? []), runs]);
  }
  const told = (names: readonly string[], at = ""): Told => {
    const untold = UNTOLD.get(at);
    return untold === undefined ? { name: names[Number(at)] ?? "" } : { undetermined: untold };
  };
  const pairs = table.pairs.split(",").map((pair): TablePlace => {
    const [neighborhood, district] = pair.split(" ");
    return { neighborhood: told(table.neighborhoods, neighborhood), district: told(table.districts, district) };
  });
  return (street) => {
    const kept = read.get(street);
    if (kept) return kept;
    const written = streets.get(street);
    if (written === undefined) return null;
    const numbers = new Map<string, TablePlace>();
    for (const run of written.flatMap((runs) => runs.split(" "))) {
      const [pair = -1, ...added] = unpacked(run);
      const place = pairs[pair];
      if (place === undefined) continue;
      let number = 0;
      for (const more of added) {
        number += more;
        const before = numbers.get(String(number));
        // Two streets whose names read alike give an address both their areas.
        numbers.set(String(number), before === undefined ? place : placesTogether([before, place]));
      }
    }
    read.set(street, numbers);
    return numbers;
  };
}

/** What several places of one address come to: an area only where all agree on it. */
export function placesTogether(places: readonly TablePlace[]): TablePlace {
  const one = (of: "neighborhood" | "district"): Told => {
    const [first, ...others] = places.map((place) => place[of]);
    if (first === undefined) return { undetermined: "address_not_found" };
    const said = (told: Told): string => ("name" in told ? `= ${told.name}` : told.undetermined);
    if (others.every((other) => said(other) === said(first))) return first;
    const isNear = places.some((place) => said(place[of]) === "near_line");
    return { undetermined: isNear ? "near_line" : "areas_disagree" };
  };
  return { neighborhood: one("neighborhood"), district: one("district") };
}
