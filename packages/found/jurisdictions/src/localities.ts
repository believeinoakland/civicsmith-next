// Where an address is, told from what a view holds and from nothing outside: its town, its postal code, and the
// neighborhood and council district its address point stands in. A point is found by its street and number, and an area
// by whether the point stands inside it; or both are told already in a table of the town's addresses. What cannot be told
// is undetermined, with why.
import type { AddressGiven, AreaMap, AreaRead, AreaUntold, LanguageWordKind, Locality, View } from "../contract.ts";
import { compile, isObj, isStr, type Raw } from "./checks.ts";
import { languageWords } from "./languages/words.ts";
import { placesTogether, type TablePlace, tableNamed, tableReader } from "./places/table.ts";
import { DASHES } from "./signs.ts";

/** The most characters an address has: a longer text is none. */
const ADDRESS_MOST = 1000;

type Point = readonly [x: number, y: number];
type Area = { readonly name: string; readonly rings: readonly (readonly Point[])[] };
type Areas = { readonly areas: readonly Area[]; readonly map: AreaMap; readonly basis: string };
type Numbers = ReadonlyMap<string, readonly Point[]>;

/** One town as it is read: a street's addresses are read when one of them is first asked for. A town whose addresses
 *  stand in a table has no points, and its areas have no lines. */
type Town = {
  readonly name: string;
  readonly neighborhoods: Areas | null;
  readonly districts: Areas | null;
  readonly pointsBasis: string | null;
  readonly numbersOn: (street: string) => Numbers | null;
  readonly tableOn: ((street: string) => ReadonlyMap<string, TablePlace> | null) | null;
  /** The postal codes the addresses of its table have, or null with no table. */
  readonly postalCodes: ReadonlySet<string> | null;
};

const pointRe = /^(-?\d{1,3}(?:\.\d+)?) (-?\d{1,2}(?:\.\d+)?)$/;
/** A house number, the second one of a range, its letter, its fraction, and the street. */
const houseRe = new RegExp(
  `^(\\d{1,6})(?:\\s?[${DASHES}]\\s?(\\d{1,6}))?(?:[${DASHES}]?([A-Za-z]))?(\\s+\\d/\\d|\\s?[\u00bc-\u00be])?\\s+(\\S.*)$`,
);
const numberedRe = /^(\d{1,6}[A-Za-z]?) (\S+ \S+)$/;

function pointOf(written: string): Point | null {
  const m = pointRe.exec(written.trim());
  if (!m) return null;
  const [x, y] = [Number(m[1]), Number(m[2])];
  return Math.abs(x) <= 180 && Math.abs(y) <= 90 ? [x, y] : null;
}

/** A ring's corners, from `longitude latitude` pairs with commas between, or null where it is none. */
export function ringOf(written: unknown): readonly Point[] | null {
  if (typeof written !== "string") return null;
  const points = written.split(",").map(pointOf);
  const corners = points.filter((p): p is Point => p !== null);
  if (corners.length !== points.length) return null;
  return new Set(corners.map(([x, y]) => `${x} ${y}`)).size >= 3 ? corners : null;
}

/** A street's address points by house number, from `number longitude latitude` with semicolons between, or null. */
export function numbersOf(written: unknown): Numbers | null {
  if (typeof written !== "string") return null;
  const numbers = new Map<string, Point[]>();
  for (const one of written.split(";")) {
    const m = numberedRe.exec(one.trim());
    const point = m?.[2] === undefined ? null : pointOf(m[2]);
    if (!m?.[1] || point === null) return null;
    const number = m[1].toLowerCase();
    numbers.set(number, [...(numbers.get(number) ?? []), point]);
  }
  return numbers;
}

// ---- words as they are compared ----

const listOf = (v: unknown): Raw[] => (Array.isArray(v) ? v : []);

/** How two writings of one name are brought together: case, points and spaces aside, and each word written in several
 *  ways ("Street", "St") as the first of them. */
function wordsRead(form: Raw): (written: string) => readonly string[] {
  const one = new Map<string, string>();
  for (const same of listOf(form?.same_words)) for (const w of listOf(same)) one.set(String(w), String(same[0]));
  return (written) =>
    written
      .toLowerCase()
      .replace(/[.'’]/g, "")
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((w) => one.get(w) ?? w);
}

/** The patterns of the words of the kinds given of the view's language. `validate` passes only words that read alike with
 *  the flag `u` and without, so either may be composed of them. */
export function wordSources(view: View, ...kinds: readonly LanguageWordKind[]): readonly string[] {
  const r = languageWords(view);
  return r.ok ? kinds.flatMap((kind) => r.words.words[kind].map(({ pattern }) => `(?:${pattern.re})`)) : [];
}

/** Those words as one group, or one that never matches. */
export function wordPiece(view: View, ...kinds: readonly LanguageWordKind[]): string {
  const sources = wordSources(view, ...kinds);
  return sources.length ? `(?:${sources.join("|")})` : "(?!)";
}

// ---- areas ----

const areasOf = (given: Raw): Areas | null =>
  isObj(given)
    ? {
        basis: String(given.basis ?? ""),
        map: { title: String(given.title ?? ""), publisher: String(given.publisher ?? "") },
        areas: listOf(given.areas).map((a) => ({
          name: String(a.name),
          rings: listOf(a.rings).map((r) => ringOf(r) ?? []),
        })),
      }
    : null;

/** Whether a point stands inside an area, a ring within a ring being a hole. */
function isInside([x, y]: Point, { rings }: Area): boolean {
  let inside = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = [ring[i], ring[j]];
      if (a === undefined || b === undefined) continue;
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
  return inside;
}

const areaNamed = (name: string, { map, basis }: Areas, pointsBasis: string): AreaRead => ({
  name,
  map,
  basis: [basis, pointsBasis],
});

function areaAt(areas: Areas, pointsBasis: string, points: readonly Point[]): AreaRead {
  const names = new Set<string | null>();
  for (const point of points) {
    const here = areas.areas.filter((area) => isInside(point, area));
    if (here.length === 0) names.add(null);
    for (const { name } of here) names.add(name);
  }
  const [name] = names;
  if (names.size !== 1 || name === undefined) return { undetermined: "areas_disagree" };
  return name === null ? { undetermined: "outside_areas" } : areaNamed(name, areas, pointsBasis);
}

// ---- an address read ----

/** What is read of an address: its street as written; its town, where one can be told; its postal code; and whether it
 *  names another state or country than the place's own. */
type Written = {
  readonly street: string | null;
  readonly town: string | null;
  readonly postalCode: string | null;
  readonly isElsewhere: boolean;
};

/** The end of an address, read from its last words back: what stands before its postal code, state and country, whether
 *  it named one of them, and the pieces before that. */
type Tail = {
  readonly last: string;
  readonly before: readonly string[];
  readonly postalCode: string | null;
  readonly isElsewhere: boolean;
  readonly isMarked: boolean;
};

/** An address in its pieces, what is in parentheses left out: a note such as "(home)" is no part of it. */
const piecesOf = (written: string): readonly string[] =>
  written.length > ADDRESS_MOST
    ? []
    : written
        .replace(/\([^()]*\)/g, " ")
        .split(/[,;\n]/)
        .map((x) => x.replace(/\s+/g, " ").trim())
        .filter(Boolean);

export function localityReader(view: View): (address: AddressGiven) => Locality {
  const v = view as Raw;
  const form = isObj(v?.address_form) ? v.address_form : null;
  const wordsOf = wordsRead(form);
  const key = (written: string): string => wordsOf(written).join(" ");
  const towns = new Map<string, Town>();
  for (const given of listOf(v?.localities).filter(isObj)) {
    const town = townOf(given, key);
    for (const name of [given.town, ...listOf(given.also)]) towns.set(key(String(name)), town);
  }
  const longestTown = Math.max(0, ...[...towns.keys()].map((name) => name.split(" ").length));
  /** Where a town the view holds begins at the end of some words, or -1. An address that begins with its number has
   *  that and a street before any town. */
  const townFrom = (words: readonly string[]): number => {
    const least = /^\d/.test(words[0] ?? "") ? 2 : 0;
    for (let at = Math.max(least, words.length - longestTown); at < words.length; at++)
      if (towns.has(key(words.slice(at).join(" ")))) return at;
    return -1;
  };
  const atEnd = (p: unknown): RegExp | null => {
    const re = compile(p);
    return re && new RegExp(`(?:^|\\s)(?:${re.source})$`, re.flags);
  };
  const postal = atEnd(form?.postal_code);
  const region = atEnd(form?.region);
  const otherRegion = atEnd(form?.other_region);
  const readsWords = languageWords(view).ok;
  // A street word may be of several words.
  const streetWord = `(?:^|\\s)${wordPiece(view, "street_words")}\\.?`;
  const streetAtEnd = new RegExp(`${streetWord}$`, "i");
  const streetWithin = new RegExp(`${streetWord}(?!\\S)`, "i");
  const unitWord = wordPiece(view, "address_unit_words");
  const unit = new RegExp(`^(?:${unitWord}(?:\\W|\\d|$)|\\d)`, "i");
  const unitTaken = new RegExp(
    `^(?:${unitWord}(?![A-Za-z])\\s*[\\w-]+|\\d\\S*(?:\\s+${unitWord}(?![A-Za-z]))?)\\s*`,
    "i",
  );
  const noTown = new RegExp(`^(?:${wordPiece(view, "not_town_words", "address_unit_words")}\\s*)+$`, "i");
  /** Whether words end as a street does, or hold a street word, as the language writes it or as the form of the place
   *  shortens it. */
  const endsAsStreet = (written: string): boolean => streetAtEnd.test(written) || streetAtEnd.test(key(written));
  const holdsStreet = (written: string): boolean => streetWithin.test(written) || streetWithin.test(key(written));
  const beginsAsNumber = new RegExp(`^(?:\\d|${wordPiece(view, "numbers")}\\s)`, "i");
  const isOfStreet = (piece: string): boolean => beginsAsNumber.test(piece) || endsAsStreet(piece) || unit.test(piece);

  /** Whether words that are no town held may be kept as one: letters alone, that are no unit, no part of a building or
   *  a street, and do not end as a street does. */
  const mayBeTown = (said: string): boolean =>
    form !== null &&
    readsWords &&
    /^\p{L}[\p{L}\p{M} .'’-]{2,}$/u.test(said) &&
    !isOfStreet(said) &&
    !noTown.test(said);

  // Only what the form's group takes is kept: the rest of a longer code can tell one house.
  const postalKept = (written: string | null): string | null => postal?.exec(written?.trim() ?? "")?.[1] ?? null;

  /** Whether a state or country given apart is another than the place's own. */
  const isOther = (written: string | null): boolean => {
    const [said = "", ...more] = written === null ? [] : piecesOf(written);
    return said !== "" && (more.length > 0 || region?.exec(said)?.index !== 0);
  };

  function tailOf(pieces: readonly string[], isTownGiven: boolean): Tail {
    const before = [...pieces];
    let last = before.pop() ?? "";
    let postalCode: string | null = null;
    let isElsewhere = false;
    let isMarked = false;
    for (;;) {
      const previous = before.at(-1);
      const hasPlaceBefore = previous !== undefined && !isOfStreet(previous);
      if (last === "") {
        if (!hasPlaceBefore) break;
        last = before.pop() ?? "";
      }
      const code: RegExpExecArray | null | undefined = postalCode === null ? postal?.exec(last) : null;
      const own = code ? null : region?.exec(last);
      const other = code || own ? null : otherRegion?.exec(last);
      const m = code ?? own ?? other;
      if (!m) break;
      const rest = last.slice(0, m.index).trim();
      // The letters of a state that are a street's own word too ("12 Oak Ct"), where nothing before them is one, nor a
      // town the view holds.
      const words = rest.split(" ");
      if (
        other &&
        /^\d/.test(last) &&
        endsAsStreet(last) &&
        !holdsStreet(words.slice(2).join(" ")) &&
        townFrom(words) < 0
      )
        break;
      // A state's name that would leave no town is the town's own: "New York, NY".
      if (
        other &&
        rest === "" &&
        (before.length === 0 || isOfStreet(before.at(-1) ?? "")) &&
        (isElsewhere || isTownGiven || postalCode !== null) &&
        m[0].trim().length > 3
      )
        break;
      if (code) postalCode = code[1] ?? null;
      if (other) isElsewhere = true;
      isMarked = true;
      last = rest;
    }
    return { last, before, postalCode, isElsewhere, isMarked };
  }

  /** A town and the street before it, with no mark between them: a town the view holds, and otherwise what follows the
   *  last street word where a state or a postal code follows it in turn. */
  function parted(
    written: string,
    isMarked: boolean,
  ): { readonly street: string | null; readonly town: string | null } {
    const words = written.split(" ");
    const isNumbered = /^\d/.test(written);
    const from = townFrom(words);
    if (from >= 0) return { street: words.slice(0, from).join(" ") || null, town: words.slice(from).join(" ") };
    if (!isNumbered) return { street: null, town: isMarked ? written : null };
    const street = words.findLastIndex((_, at) => at > 1 && streetAtEnd.test(words.slice(2, at + 1).join(" ")));
    if (street < 0 || !isMarked) return { street: written, town: null };
    let rest = words.slice(street + 1).join(" ");
    while (rest !== "" && unitTaken.test(rest)) rest = rest.replace(unitTaken, "");
    return mayBeTown(rest)
      ? { street: words.slice(0, street + 1).join(" "), town: rest }
      : { street: written, town: null };
  }

  function readFrom(pieces: readonly string[]): Written {
    const { last, before, postalCode, isElsewhere, isMarked } = tailOf(pieces, false);
    const from = before.findIndex((x) => /^\d/.test(x));
    if (from >= 0 && last !== "") {
      const isTown = towns.has(key(last)) || (isMarked && mayBeTown(last));
      return { street: before.slice(from).join(" "), town: isTown ? last : null, postalCode, isElsewhere };
    }
    const { street, town } = parted(last || (before.at(-1) ?? ""), isMarked);
    return {
      street,
      town: town !== null && (towns.has(key(town)) || mayBeTown(town)) ? town : null,
      postalCode,
      isElsewhere,
    };
  }

  function wholeRead(whole: string): Written {
    const pieces = piecesOf(whole);
    const read = readFrom(pieces);
    // Words that are no part of an address may follow it ("attn Pat Lee"): before them, only a town held is told.
    for (let most = pieces.length - 1; read.town === null && most > Math.max(0, pieces.length - 4); most--) {
      const shorter = readFrom(pieces.slice(0, most));
      if (shorter.town !== null && towns.has(key(shorter.town)))
        return {
          ...shorter,
          postalCode: read.postalCode ?? shorter.postalCode,
          isElsewhere: read.isElsewhere || shorter.isElsewhere,
        };
    }
    return read;
  }

  function partsRead(given: Extract<AddressGiven, { readonly street: unknown }>): Written {
    const tail = tailOf(given.town === null ? [] : piecesOf(given.town), true);
    const written = tail.before.length === 0 ? tail.last : "";
    const town = towns.has(key(written)) || mayBeTown(written) ? written : null;
    // A source may write the whole address where its street goes.
    const inStreet = given.street === null ? null : wholeRead(given.street);
    const isWhole = inStreet?.town !== null && (town === null || key(inStreet?.town ?? "") === key(town));
    return {
      street: isWhole ? (inStreet?.street ?? null) : given.street,
      town: town ?? inStreet?.town ?? null,
      postalCode: postalKept(given.postalCode) ?? tail.postalCode ?? inStreet?.postalCode ?? null,
      isElsewhere: tail.isElsewhere || inStreet?.isElsewhere === true || isOther(given.region),
    };
  }

  /** What `on` holds for the address on the street that its words begin with, where nothing but a unit follows. An
   *  address of two numbers stands at both. A number is never read as another: neither its letter nor its fraction is
   *  passed over. */
  function heldAt<T>(
    on: (street: string) => ReadonlyMap<string, T> | null,
    street: string,
  ): readonly T[] | "no_street" | "address_not_found" {
    const m = houseRe.exec(street.trim());
    if (!m?.[1] || !m[5] || street.length > ADDRESS_MOST) return "no_street";
    const letter = m[3] ?? "";
    const asked = (m[2] === undefined ? [`${m[1]}${letter}`] : [m[1], `${m[2]}${letter}`]).map((x) => x.toLowerCase());
    if (m[4] !== undefined) return "address_not_found";
    const words = m[5].split(/[\s,]+/).filter(Boolean);
    for (let n = words.length; n > 0; n--) {
      const numbers = on(key(words.slice(0, n).join(" ")));
      const rest = words.slice(n).join(" ");
      if (numbers === null || (rest !== "" && !unit.test(rest))) continue;
      const found = asked.map((number) => numbers.get(number)).filter((one) => one !== undefined);
      return found.length === asked.length ? found : "address_not_found";
    }
    return "address_not_found";
  }

  return (address) => {
    const said = "whole" in address ? wholeRead(address.whole) : partsRead(address);
    const named = said.town === null ? undefined : towns.get(key(said.town));
    const held = said.isElsewhere ? undefined : named;
    const { postalCode } = said;
    const town = held?.name ?? said.town;
    const untold = (undetermined: AreaUntold): Locality => ({
      town,
      postalCode,
      neighborhood: { undetermined },
      district: { undetermined },
    });
    if (town === null) return untold("town_unknown");
    if (held === undefined) return untold("not_held");
    // A code no address of the town has is another town's of the same name, or a mistake that can't be told from one.
    if (postalCode !== null && held.postalCodes?.has(postalCode) === false) return untold("not_held");
    if (said.street === null) return untold("no_street");
    if (held.pointsBasis === null) return untold("not_held");
    const { neighborhoods, districts, pointsBasis } = held;
    if (held.tableOn !== null) {
      const places = heldAt(held.tableOn, said.street);
      if (typeof places === "string") return untold(places);
      const place = placesTogether(places);
      const told = (areas: Areas | null, one: TablePlace["district"]): AreaRead => {
        if (areas === null) return { undetermined: "not_held" };
        return "name" in one ? areaNamed(one.name, areas, pointsBasis) : one;
      };
      return {
        town,
        postalCode,
        neighborhood: told(neighborhoods, place.neighborhood),
        district: told(districts, place.district),
      };
    }
    const points = heldAt(held.numbersOn, said.street);
    if (typeof points === "string") return untold(points);
    const read = (areas: Areas | null): AreaRead =>
      areas === null ? { undetermined: "not_held" } : areaAt(areas, pointsBasis, points.flat());
    return { town, postalCode, neighborhood: read(neighborhoods), district: read(districts) };
  };
}

/** Whether a house number, with the second of a range, may stand on a street of a town that the view holds: the list of
 *  that town's addresses has it there, or numbers to both sides of it, since no list is whole. It tells an address whose
 *  street has no street word: "1423 Broadway". */
export function addressesHeld(view: View): (house: string, street: string) => boolean {
  const v = view as Raw;
  const wordsOf = wordsRead(isObj(v?.address_form) ? v.address_form : null);
  const key = (written: string): string => wordsOf(written).join(" ");
  const towns = listOf(v?.localities)
    .filter(isObj)
    .map((given) => townOf(given, key));
  return (house, street) => {
    const numbers = (house.replace(/\s+\d\/\d$/, "").match(/\d[\d,]*/g) ?? []).map((one) =>
      Number(one.replace(/,/g, "")),
    );
    const asked = key(street);
    return towns.some((town) => {
      const on = town.tableOn?.(asked) ?? town.numbersOn(asked);
      if (on === null) return false;
      const held = [...on.keys()].map((one) => Number.parseInt(one, 10));
      const [least, most] = [Math.min(...held), Math.max(...held)];
      return numbers.some((one) => one >= least && one <= most);
    });
  };
}

function townOf(given: Raw, key: (written: string) => string): Town {
  const streets = new Map<string, unknown[]>();
  for (const s of listOf(given.points?.streets)) streets.set(key(s.name), [...(streets.get(key(s.name)) ?? []), s.at]);
  const read = new Map<string, Numbers>();
  const table = tableNamed(given.table);
  let tableOn: ReturnType<typeof tableReader> | null = null;
  return {
    name: String(given.town),
    neighborhoods: areasOf(given.neighborhoods),
    districts: areasOf(given.districts),
    // A table is opened for the first address of its town alone: most views are asked of none.
    tableOn:
      table &&
      ((street) => {
        tableOn ??= tableReader(table, key);
        return tableOn(street);
      }),
    postalCodes: table && new Set(table.postalCodes),
    pointsBasis: isObj(given.points) ? String(given.points.basis ?? "") : null,
    numbersOn: (street) => {
      const kept = read.get(street);
      if (kept) return kept;
      const written = streets.get(street);
      if (written === undefined) return null;
      // Two streets whose names read alike give both their points, so that an area is told only where both agree.
      const numbers = new Map<string, readonly Point[]>();
      for (const one of written)
        for (const [number, points] of numbersOf(one) ?? [])
          numbers.set(number, [...(numbers.get(number) ?? []), ...points]);
      read.set(street, numbers);
      return numbers;
    },
  };
}

// ---- the two sections, judged ----

type Fault = (path: string) => void;

/** The faults of an `address_form`'s own fields, its basis and unknown fields aside. */
export function addressFormFaults(f: Raw, fault: Fault): void {
  const postal = compile(f.postal_code);
  // What is kept of a code is what its one group takes, so a form with none would keep nothing or too much.
  if (!postal || new RegExp(`${postal.source}|`, postal.flags).exec("")?.length !== 2) fault("postal_code");
  for (const field of ["region", "other_region"]) if (f[field] !== undefined && !compile(f[field])) fault(field);
  if (f.same_words === undefined) return;
  const seen = new Set<string>();
  if (!Array.isArray(f.same_words)) fault("same_words");
  else
    f.same_words.forEach((same: Raw, i: number) => {
      const ok =
        Array.isArray(same) &&
        same.length > 1 &&
        same.every((w) => typeof w === "string" && /^[^\s.,'’]+$/.test(w) && w === w.toLowerCase() && !seen.has(w));
      if (!ok) fault(`same_words[${i}]`);
      else for (const w of same) seen.add(w);
    });
}

/** The faults of what says whose map or list a town's areas or points are, and under what license, which is `null` where
 *  its publisher states none. */
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
export function sourceFaults(given: Raw, fault: Fault): void {
  for (const field of ["title", "publisher"]) if (!isStr(given[field])) fault(field);
  if (given.license !== null && !isStr(given.license)) fault("license");
}

/** The faults of a set of areas' own fields. */
export function areasFaults(given: Raw, fault: Fault): void {
  if (!Array.isArray(given.areas) || given.areas.length === 0) {
    fault("areas");
    return;
  }
  const seen = new Set<string>();
  given.areas.forEach((a: Raw, i: number) => {
    if (!isObj(a) || !isStr(a.name) || seen.has(a.name) || Object.keys(a).some((k) => k !== "name" && k !== "rings"))
      fault(`areas[${i}]`);
    else seen.add(a.name);
    if (!Array.isArray(a?.rings) || a.rings.length === 0 || !a.rings.every((r: Raw) => ringOf(r) !== null))
      fault(`areas[${i}].rings`);
  });
}

/** The faults of a town's address points. */
export function pointsFaults(given: Raw, fault: Fault): void {
  if (!Array.isArray(given.streets) || given.streets.length === 0) {
    fault("streets");
    return;
  }
  const seen = new Set<string>();
  given.streets.forEach((s: Raw, i: number) => {
    if (!isObj(s) || !isStr(s.name) || seen.has(s.name) || Object.keys(s).some((k) => k !== "name" && k !== "at"))
      fault(`streets[${i}]`);
    else seen.add(s.name);
    if (numbersOf(s?.at) === null) fault(`streets[${i}].at`);
  });
}

/** The parts of a town that are facts of their own, each with its basis. */
export const townFacts = Object.freeze(["neighborhoods", "districts", "points"] as const);

/** Every name a town is given by, as names are compared where addresses are written as the form says. */
export function townNames(form: Raw): (town: Raw) => readonly string[] {
  const wordsOf = wordsRead(isObj(form) ? form : null);
  return (town) => [
    ...new Set([town?.town, ...listOf(town?.also)].filter(isStr).map((name) => wordsOf(name).join(" "))),
  ];
}
