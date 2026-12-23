// What is kept of a cell as it arrives: telephone numbers and street addresses are left out of it before anything is
// stored, and of an address its town, postal code, neighborhood and council district stand in its place. Pure.
import {
  type AreaRead,
  type ContactFinder,
  contactFinder,
  type Locality,
  localityReader,
  type View,
} from "@civicsmith/found-jurisdictions";
import type { AddressKept, ColumnRole } from "../contract.ts";
import { placeKey } from "./cells.ts";

export const PHONE_LEFT_OUT = "[telephone number left out]" as const;
export const ADDRESS_LEFT_OUT = "[street address left out]" as const;
const UNTOLD = "undetermined";

/** What a named area was told by, which its name in a cell does not say: of each town's neighborhoods and districts,
 *  whatever the profiles gave beside the name. */
export type AreaBases = { [town: string]: { neighborhood?: object; district?: object } };

const isNamed = (area: AreaRead): area is Extract<AreaRead, { readonly name: string }> => "name" in area;
const areaWritten = (area: AreaRead): string => (isNamed(area) ? area.name : `${UNTOLD} (${area.undetermined})`);
/** A part as it stands between two marks: one that held the mark itself would read as two. */
const part = (text: string | null): string => (text === null ? UNTOLD : text.replaceAll(";", ","));

/** What stands in place of a cell that was an address and nothing else. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
const addressWritten = ({ town, postalCode, neighborhood, district }: Locality): string =>
  `${ADDRESS_LEFT_OUT} ${[part(town), part(postalCode), part(areaWritten(neighborhood)), part(areaWritten(district))].join("; ")}`;

function areaIn(text: string, bases: object | undefined): AreaRead {
  const [, why] = /^undetermined \(([a-z_]+)\)$/.exec(text) ?? [];
  if (why !== undefined) return { undetermined: why } as AreaRead;
  return { basis: [], ...bases, name: text } as unknown as AreaRead;
}

/** What a kept cell says of an address that stood in it and nothing else, or `null` where none did. */
export function addressIn(written: string, bases: AreaBases): AddressKept | null {
  if (!written.startsWith(`${ADDRESS_LEFT_OUT} `)) return null;
  const parts = written.slice(ADDRESS_LEFT_OUT.length + 1).split("; ");
  const [town, postalCode, neighborhood, district] = parts;
  if (parts.length !== 4 || !town || !postalCode || !neighborhood || !district) return null;
  const known = bases[town];
  return {
    town: town === UNTOLD ? null : town,
    postalCode: postalCode === UNTOLD ? null : postalCode,
    neighborhood: areaIn(neighborhood, known?.neighborhood),
    district: areaIn(district, known?.district),
  };
}

/** A kept cell without the neighborhood and the district worked out here for an address that stood in it. */
export function asServed(written: string): string {
  if (!written.startsWith(`${ADDRESS_LEFT_OUT} `)) return written;
  const parts = written.split("; ");
  return parts.length === 4 ? parts.slice(0, 2).join("; ") : written;
}

/** The names of what was kept of an address, by which a place is asked. */
export const placesOf = ({ town, postalCode, neighborhood, district }: AddressKept): readonly string[] =>
  [town, postalCode, isNamed(neighborhood) ? neighborhood.name : null, isNamed(district) ? district.name : null].filter(
    (one) => one !== null,
  );

/** The columns whose cells are never looked through for a contact: a number of ten digits there is what it says. */
const isFigure = ({ holds }: ColumnRole): boolean => holds === "identifier" || holds === "amount" || holds === "day";

const DIGIT = /\d/;
/** What may follow a street where a cell holds an address and nothing else: a unit, a town, a state, a postal code. */
const UNIT = /^[\s,.;-]*(?:(?:apt|apartment|unit|suite|ste|no|floor|fl|rm|room|#)\.?\s*[#\w-]{0,6})?[\s,.;-]*/i;

/** A postal code of nine digits where the words before it say that it is one: a state in two letters, or its name. */
const CODE = /(\b(?:(?!N[OR]\b)[A-Z]{2}|(?:[Zz][Ii][Pp]|[Pp]ostal)(?:\s*[Cc]ode)?)[\s.,:#]*\d{5})[-\s]\d{4}(?!\d)/g;
/** Words with each such code cut to its first five, which tell no house. */
const codesCut = (words: string): string => words.replace(CODE, "$1");

/** What is made of one row: its cells as they are kept, and which held a contact. */
export type Cleaned = { readonly cells: readonly string[]; readonly emptied: readonly number[] };

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export class Cleaner {
  readonly #finder: ContactFinder;
  readonly #locate: ReturnType<typeof localityReader>;
  readonly #roles: readonly ColumnRole[];
  readonly #town: number;
  readonly #region: number;
  readonly #postal: number;
  /** What each area named in the rows so far was told by. */
  readonly bases: AreaBases;

  constructor(view: View, roles: readonly ColumnRole[], bases: AreaBases = {}) {
    this.#finder = contactFinder(view);
    this.#locate = localityReader(view);
    this.#roles = roles;
    const place = (is: string) => roles.findIndex((role) => role.holds === "place" && role.is === is);
    this.#town = place("town");
    this.#region = place("region");
    this.#postal = place("postal_code");
    this.bases = bases;
  }

  clean(cells: readonly string[]): Cleaned {
    const emptied: number[] = [];
    const kept = cells.map((cell, n) => {
      const role = this.#roles[n];
      if (cell === "" || role === undefined) return cell;
      if (role.holds === "address") {
        if (cell.trim() === "") return cell;
        emptied.push(n);
        return this.#address(cell, cells);
      }
      if (isFigure(role) || !DIGIT.test(cell)) return cell;
      const found = this.#finder.in(cell);
      const [first] = found;
      if (first === undefined)
        return role.holds === "place" && role.is === "postal_code" ? this.#postalCode(cell) : codesCut(cell);
      emptied.push(n);
      if (found.length === 1 && first.is === "street_address" && this.#isAddressAlone(cell, first.from, first.to))
        return this.#address(cell, cells);
      let out = "";
      let at = 0;
      for (const { is, from, to } of found) {
        out += cell.slice(at, from) + (is === "phone" ? PHONE_LEFT_OUT : ADDRESS_LEFT_OUT);
        at = to;
      }
      return codesCut(out + cell.slice(at));
    });
    return { cells: kept, emptied };
  }

  /** Whether a cell is a street with, at most, the rest of its address after it. */
  #isAddressAlone(cell: string, from: number, to: number): boolean {
    if (cell.slice(0, from).trim() !== "") return false;
    const rest = cell.slice(to).replace(UNIT, "");
    if (rest === "") return true;
    if (rest.split(/\s+/).length > 6) return false;
    const { town, postalCode } = this.#locate({ whole: cell });
    if (town === null && postalCode === null) return false;
    // The town, the state and the code are all that may be left; a word beside them is another matter.
    const left = placeKey(rest).replace(town === null ? "" : placeKey(town), "");
    return /^[\s,.-]*(?:[a-z]{2,}\.?)?[\s,.-]*(?:\d{5}(?:-?\d{4})?)?[\s,.-]*(?:usa?)?$/.test(left);
  }

  #address(cell: string, cells: readonly string[]): string {
    const at = (column: number): string | null => {
      const value = column === -1 ? "" : (cells[column] ?? "").trim();
      return value === "" ? null : value;
    };
    const whole = this.#locate({ whole: cell });
    const column = { town: at(this.#town), region: at(this.#region), postalCode: at(this.#postal) };
    // Where the cell names another town than its row does, the row's state and postal code are of that other place.
    const isOther = whole.town !== null && column.town !== null && this.#townOf(column.town) !== placeKey(whole.town);
    const read = isOther
      ? whole
      : this.#locate({
          street: cell,
          town: whole.town ?? column.town,
          region: column.region,
          postalCode: whole.postalCode ?? column.postalCode,
        });
    this.#noteBases(read);
    return addressWritten(read);
  }

  /** The name of a town given apart, as addresses in it are told. */
  #townOf(town: string): string {
    const read = this.#locate({ street: null, town, region: null, postalCode: null });
    return placeKey(read.town ?? town);
  }

  #noteBases({ town, neighborhood, district }: Locality): void {
    if (town === null) return;
    const known = (this.bases[part(town)] ??= {});
    for (const [of, area] of [
      ["neighborhood", neighborhood],
      ["district", district],
    ] as const) {
      if (!isNamed(area) || known[of] !== undefined) continue;
      const { name: _, ...told } = area;
      known[of] = told;
    }
  }

  /** A postal code only as far as it can tell no house. Where the profiles say how one is written they decide; a code
   *  of nine digits is cut to its first five in any case. */
  #postalCode(cell: string): string {
    const { postalCode } = this.#locate({ street: null, town: null, region: null, postalCode: cell });
    if (postalCode !== null) return postalCode;
    const [, first] = /^\s*(\d{5})[-\s]*\d{4}\s*$/.exec(cell) ?? [];
    return first ?? codesCut(cell);
  }
}

/** Whether street addresses can be looked for by the active profiles at all. */
export const readsStreets = (view: View): boolean => contactFinder(view).readsStreets;
/** Whether a cell reads as a contact, for a member who says what a column holds. */
export function cellReads(finder: ContactFinder, cell: string): "address" | "phone" | null {
  if (!DIGIT.test(cell)) return null;
  const [first] = finder.in(cell);
  return first === undefined ? null : first.is === "phone" ? "phone" : "address";
}
