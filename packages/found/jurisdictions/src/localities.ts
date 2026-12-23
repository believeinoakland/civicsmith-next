// Where an address is, told from what a view holds and from nothing outside: its town, its postal code, and the
// neighborhood and council district its address point stands in. A point is found by its street and number, and an area
// by whether the point stands inside it. What cannot be told is undetermined, with why.
import type { AddressGiven, AreaRead, AreaUntold, Locality, View } from "../contract.ts";
import { compile, isObj, isStr, type Raw } from "./checks.ts";
import { languageWords } from "./languages/words.ts";

type Point = readonly [x: number, y: number];
type Area = { readonly name: string; readonly rings: readonly (readonly Point[])[] };
type Areas = { readonly areas: readonly Area[]; readonly basis: string };
type Numbers = ReadonlyMap<string, readonly Point[]>;

/** One town as it is read: a street's address points are read when one of its addresses is first asked for. */
type Town = {
  readonly name: string;
  readonly neighborhoods: Areas | null;
  readonly districts: Areas | null;
  readonly pointsBasis: string | null;
  readonly numbersOn: (street: string) => Numbers | null;
};

const pointRe = /^(-?\d{1,3}(?:\.\d+)?) (-?\d{1,2}(?:\.\d+)?)$/;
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

/** The words given of a kind of the view's language as one group, or one that never matches. */
export function wordPiece(view: View, kind: "street_words" | "address_unit_words" | "extension_words"): string {
  const r = languageWords(view);
  const sources = r.ok ? r.words.words[kind].map(({ pattern }) => `(?:${pattern.re})`) : [];
  return sources.length ? `(?:${sources.join("|")})` : "(?!)";
}

// ---- areas ----

const areasOf = (given: Raw): Areas | null =>
  isObj(given)
    ? {
        basis: String(given.basis ?? ""),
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

function areaAt(areas: Areas, pointsBasis: string, points: readonly Point[]): AreaRead {
  const names = new Set<string | null>();
  for (const point of points) {
    const here = areas.areas.filter((area) => isInside(point, area));
    if (here.length === 0) names.add(null);
    for (const { name } of here) names.add(name);
  }
  const [name] = names;
  if (names.size !== 1 || name === undefined) return { undetermined: "areas_disagree" };
  return name === null ? { undetermined: "outside_areas" } : { name, basis: [areas.basis, pointsBasis] };
}

// ---- an address read ----

type Written = { readonly street: string | null; readonly town: string | null; readonly postalCode: string | null };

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
  const atEnd = (p: unknown): RegExp | null => {
    const re = compile(p);
    return re && new RegExp(`(?:^|\\s)(?:${re.source})$`, re.flags);
  };
  const postal = atEnd(form?.postal_code);
  const region = atEnd(form?.region);
  const endsAsStreet = new RegExp(`(?:^|\\s)${wordPiece(view, "street_words")}\\.?$`, "i");
  const unit = new RegExp(`^(?:${wordPiece(view, "address_unit_words")}(?:\\W|\\d|$)|\\d)`, "i");

  /** A town as it may be kept: one held by the name the view gives it, any other as written; and none that holds a
   *  digit or ends as a street does, which may be a street written where a town goes. */
  const townKept = (written: string | null): string | null => {
    const said = written?.replace(/\s+/g, " ").trim() ?? "";
    if (said === "") return null;
    const held = towns.get(key(said));
    if (held) return held.name;
    return form === null || /\d/.test(said) || endsAsStreet.test(said) || !/\p{L}/u.test(said) ? null : said;
  };
  // Only what the form's group takes is kept: the rest of a longer code can tell one house.
  const postalKept = (written: string | null): string | null => postal?.exec(written?.trim() ?? "")?.[1] ?? null;

  function wholeRead(whole: string): Written {
    const pieces = whole
      .split(/[,;\n]/)
      .map((x) => x.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    let postalCode: string | null = null;
    let last = pieces.pop() ?? "";
    for (let taken = true; taken; ) {
      taken = false;
      for (const [re, isPostal] of [
        [postal, true],
        [region, false],
      ] as const) {
        const m = last === "" ? null : (re?.exec(last) ?? null);
        if (!m || (isPostal && postalCode !== null)) continue;
        if (isPostal) postalCode = m[1] ?? null;
        last = last.slice(0, m.index).trim();
        taken = true;
      }
      if (last === "" && pieces.length > 0) {
        last = pieces.pop() ?? "";
        taken = true;
      }
    }
    const from = pieces.findIndex((x) => /^\d/.test(x));
    if (from >= 0) return { street: pieces.slice(from).join(" "), town: last, postalCode };
    // With no mark between street and town, only a town the view holds can be told from the street before it.
    const words = last.split(" ");
    for (let at = 0; at < words.length; at++)
      if (towns.has(key(words.slice(at).join(" "))))
        return { street: words.slice(0, at).join(" ") || null, town: words.slice(at).join(" "), postalCode };
    return /^\d/.test(last) ? { street: last, town: null, postalCode } : { street: null, town: last, postalCode };
  }

  /** The points of the address on the street that its words begin with, where nothing but a unit follows. */
  function pointsAt(town: Town, street: string): readonly Point[] | "no_street" | "address_not_found" {
    const m = /^(\d{1,6})(?:-\d+)?([A-Za-z]?)(?:\s+1\/2)?\s+(\S.*)$/.exec(street.trim());
    if (!m?.[1] || !m[3]) return "no_street";
    const words = m[3].split(/[\s,]+/).filter(Boolean);
    for (let n = words.length; n > 0; n--) {
      const numbers = town.numbersOn(key(words.slice(0, n).join(" ")));
      const rest = words.slice(n).join(" ");
      if (numbers === null || (rest !== "" && !unit.test(rest))) continue;
      return numbers.get(`${m[1]}${m[2]}`.toLowerCase()) ?? numbers.get(m[1]) ?? "address_not_found";
    }
    return "address_not_found";
  }

  return (address) => {
    const said: Written = "whole" in address ? wholeRead(address.whole) : address;
    const town = townKept(said.town);
    const postalCode = "whole" in address ? said.postalCode : postalKept(said.postalCode);
    const untold = (undetermined: AreaUntold): Locality => ({
      town,
      postalCode,
      neighborhood: { undetermined },
      district: { undetermined },
    });
    if (town === null) return untold("town_unknown");
    const held = towns.get(key(town));
    if (held === undefined) return untold("not_held");
    const at =
      said.street === null ? "no_street" : held.pointsBasis === null ? "not_held" : pointsAt(held, said.street);
    if (typeof at === "string") return untold(at);
    const read = (areas: Areas | null): AreaRead =>
      areas === null ? { undetermined: "not_held" } : areaAt(areas, held.pointsBasis ?? "", at);
    return { town, postalCode, neighborhood: read(held.neighborhoods), district: read(held.districts) };
  };
}

function townOf(given: Raw, key: (written: string) => string): Town {
  const streets = new Map<string, unknown[]>();
  for (const s of listOf(given.points?.streets)) streets.set(key(s.name), [...(streets.get(key(s.name)) ?? []), s.at]);
  const read = new Map<string, Numbers>();
  return {
    name: String(given.town),
    neighborhoods: areasOf(given.neighborhoods),
    districts: areasOf(given.districts),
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
  if (f.region !== undefined && !compile(f.region)) fault("region");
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

/** A town's name as entries are compared by it. */
export const townKey = (e: Raw): string => String(e?.town).trim().toLowerCase();
