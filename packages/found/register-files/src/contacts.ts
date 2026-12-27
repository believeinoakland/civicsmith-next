// Street addresses and telephone numbers taken out of a register's rows, and what is kept of an address in its place.

import {
  ADDRESS_LEFT_OUT,
  type AddressGiven,
  type AreaRead,
  type AreaUntold,
  contactCutter,
  contactFinder,
  headingLabel,
  type Locality,
  localityReader,
  PHONE_LEFT_OUT,
  telephoneHeadings,
  type View,
} from "@civicsmith/found-jurisdictions";
import type { AddressKept, AddressSaid, CellCut, ColumnCut, RowCutter } from "../contract.ts";
import { isRecord } from "./headings.ts";

const UNTOLD = "undetermined";
const BETWEEN = "; ";
/** Every reason an area can't be told for, held to the type by being its keys. */
const REASONS: Readonly<Record<AreaUntold, true>> = {
  town_unknown: true,
  no_street: true,
  not_held: true,
  address_not_found: true,
  outside_areas: true,
  near_line: true,
  areas_disagree: true,
};

// ---- what is written in an address's place, and read back ----

/** A word of the address as it is written, or `undetermined`. One that would be read back as another thing, since it
 *  holds what stands between two, can't be told. */
const told = (word: string | null): string | null => (word === null || word.includes(BETWEEN.trim()) ? null : word);

const areaWritten = (area: AreaRead): string => ("name" in area ? area.name : `${UNTOLD} (${area.undetermined})`);

const addressWritten = (kept: AddressKept): string =>
  `${ADDRESS_LEFT_OUT} ${[kept.town ?? UNTOLD, kept.postalCode ?? UNTOLD, areaWritten(kept.neighborhood), areaWritten(kept.district)].join(BETWEEN)}`;

export function addressSaid(written: string): AddressSaid | null {
  if (!written.startsWith(`${ADDRESS_LEFT_OUT} `)) return null;
  const parts = written.slice(ADDRESS_LEFT_OUT.length + 1).split(BETWEEN);
  const [town = "", postalCode = "", neighborhood = "", district = ""] = parts;
  if (parts.length !== 4) return null;
  const word = (said: string): string | null => (said === UNTOLD ? null : said);
  return {
    town: word(town),
    postalCode: word(postalCode),
    neighborhood: areaSaid(neighborhood),
    district: areaSaid(district),
  };
}

function areaSaid(said: string): AddressSaid["neighborhood"] {
  const reason = /^undetermined \((\w+)\)$/.exec(said)?.[1];
  return reason !== undefined && reason in REASONS ? { undetermined: reason as AreaUntold } : { name: said };
}

// ---- where an address is ----

/** What the row's own columns say of where its addresses are. */
type Around = { readonly town: string | null; readonly region: string | null; readonly postalCode: string | null };

/** The patterns by which the view's profile tells what may follow a town: its own state and country, or another. */
function regionsOf(view: View): readonly RegExp[] {
  const form = view["address_form"];
  if (!isRecord(form)) return [];
  return ["region", "other_region"].flatMap((of) => {
    const pattern = form[of];
    if (!isRecord(pattern) || typeof pattern["re"] !== "string") return [];
    const flags = typeof pattern["flags"] === "string" ? pattern["flags"] : "";
    return [new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern["re"]})$`, flags.includes("u") ? flags : `${flags}u`)];
  });
}

/** The longest text that says where a street is, in characters, a run of blanks as one. */
const WHERE_MAX = 200;
const ENDS = /[\s,;.]+$/;
const BEGINS = /^[\s,;.]+/;

export function rowCutter(view: View, columns: readonly ColumnCut[], headings: readonly string[]): RowCutter {
  if (headings.length !== columns.length) throw new TypeError("register-files: each column has its heading");
  const find = contactFinder(view);
  const cutter = contactCutter(view);
  const localityOf = localityReader(view);
  const regions = regionsOf(view);
  const postalOf = (written: string): string | null =>
    localityOf({ street: null, town: null, region: null, postalCode: written }).postalCode;

  /** Whether what follows a street in a cell says where that is, and nothing else. */
  const isOnlyWhere = (after: string, town: string | null): boolean => {
    const where = after.replace(/\s+/g, " ");
    if (where.length > WHERE_MAX) return false;
    let rest = where.replace(ENDS, "");
    for (let before = ""; before !== rest; ) {
      before = rest;
      const last = /[^\s,;]+$/.exec(rest)?.[0] ?? "";
      if (last !== "" && postalOf(last) !== null) rest = rest.slice(0, -last.length).replace(ENDS, "");
      else
        for (const region of regions) {
          const [head = "", tail = rest] = cutAtComma(rest);
          const cut = region.test(tail) ? tail.replace(region, "") : null;
          if (cut !== null) rest = `${head}${cut}`.replace(ENDS, "");
        }
    }
    const left = rest.replace(BEGINS, "");
    if (left === "") return true;
    return town !== null && localityOf({ street: null, town: left, region: null, postalCode: null }).town === town;
  };

  /** What is kept of an address: by its own words, and by those of the row where it has none. */
  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  const keptOf = (cell: string, around: Around): AddressKept => {
    const own = localityOf({ whole: cell });
    const needs =
      (own.town === null && around.town !== null) || (own.postalCode === null && around.postalCode !== null);
    const given: AddressGiven = needs
      ? {
          street: cell,
          town: own.town === null ? around.town : null,
          region: own.town === null ? around.region : null,
          postalCode: own.postalCode === null ? around.postalCode : null,
        }
      : { whole: cell };
    const read: Locality = needs ? localityOf(given) : own;
    return {
      town: told(read.town),
      postalCode: told(read.postalCode),
      neighborhood: untoldIfUnwritable(read.neighborhood),
      district: untoldIfUnwritable(read.district),
    };
  };

  const addressCut = (cell: string, around: Around): CellCut => {
    const address = keptOf(cell, around);
    return { written: addressWritten(address), stated: ADDRESS_LEFT_OUT, address, emptied: true };
  };

  const labels = headings.map(headingLabel);
  const besideIn = telephoneHeadings(view).inRows(new Map(headings.entries()));

  const wordsCut = (cell: string, around: Around, leads: readonly string[]): CellCut => {
    const places = find.in(cell);
    const [first] = places;
    if (places.length === 1 && first?.is === "street_address") {
      const isFirst = cell.slice(0, first.from).trim() === "";
      if (isFirst && isOnlyWhere(cell.slice(first.to), localityOf({ whole: cell }).town))
        return addressCut(cell, around);
    }
    let written = places.length === 0 ? cell : cutter.cut(cell);
    // A number written just as a figure is, "612 345 678", is told by its heading alone, or by the cell that names its kind.
    for (const label of leads) {
      const under = label === "" ? "" : cutter.cut(label + written);
      if (label !== "" && under.startsWith(label)) written = under.slice(label.length);
    }
    // Of a cell that held a number and nothing else, no blanks are kept.
    if (written.trim() === PHONE_LEFT_OUT) written = PHONE_LEFT_OUT;
    return { written, stated: written, address: null, emptied: written !== cell };
  };

  const asWritten = (written: string, emptied = false): CellCut => ({
    written,
    stated: written,
    address: null,
    emptied,
  });

  const cellCut = (cell: string, as: ColumnCut, around: Around, leads: readonly string[]): CellCut => {
    if (cell.trim() === "" || as === "exact") return asWritten(cell);
    if (as === "address") return addressCut(cell, around);
    if (as !== "postal_code") return wordsCut(cell, around, leads);
    const kept = postalOf(cell.trim()) ?? "";
    return asWritten(kept, kept !== cell.trim());
  };

  const around = columns.map((_, at) => aroundOf(columns, at));
  return {
    readsStreets: find.readsStreets,
    cut: (cells) => {
      const cellAt = (at: number | null): string | null => {
        const cell = at === null ? "" : (cells[at] ?? "").trim();
        return cell === "" ? null : cell;
      };
      const row = besideIn === null ? null : new Map(cells.map((cell, at) => [at, cell ?? ""]));
      return columns.flatMap((as, at) => {
        if (as === "left_out") return [];
        const { town = null, region = null, postalCode = null } = around[at] ?? {};
        const beside = { town: cellAt(town), region: cellAt(region), postalCode: cellAt(postalCode) };
        return [
          cellCut(cells[at] ?? "", as, beside, [labels[at] ?? "", row === null ? "" : (besideIn?.(row, at) ?? "")]),
        ];
      });
    },
  };
}

const untoldIfUnwritable = (area: AreaRead): AreaRead =>
  "name" in area && (told(area.name) === null || area.name.startsWith(UNTOLD)) ? { undetermined: "not_held" } : area;

const cutAtComma = (text: string): readonly [string, string] => {
  const at = text.lastIndexOf(",") + 1;
  const blanks = /^\s*/.exec(text.slice(at))?.[0].length ?? 0;
  return [text.slice(0, at), text.slice(at + blanks)];
};

/** Which columns say where a column's addresses are. */
type Beside = { readonly [Of in keyof Around]: number | null };

/** The columns that say where the addresses of one are: the first of each kind after it and before the next column of
 *  addresses, as registers write a contributor's address and then an employer's; else the row's only one. */
function aroundOf(columns: readonly ColumnCut[], at: number): Beside {
  const next = columns.findIndex((as, one) => one > at && as === "address");
  const beside = (kind: ColumnCut): number | null => {
    const after = columns.findIndex((as, one) => as === kind && one > at && (next < 0 || one < next));
    if (after >= 0) return after;
    const first = columns.indexOf(kind);
    return first >= 0 && first === columns.lastIndexOf(kind) ? first : null;
  };
  return { town: beside("town"), region: beside("region"), postalCode: beside("postal_code") };
}
