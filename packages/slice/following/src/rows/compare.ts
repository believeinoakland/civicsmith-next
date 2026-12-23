// Two versions of one dataset set against each other, row by row, by the key a row gives and never by its place. Each
// file is read once, and of each of its rows three numbers are kept: its place, its key and what it says. They fall into
// parts by their key, and are put away a chunk at a time where they are many; each part is then compared holding no more
// than so many keys at once. So the work grows as the files do, and their size bounds nothing. Pure but for the reading
// it is given and the shelf it puts numbers away on.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { RowChanged, RowCounts } from "../../contract.ts";
import { keyOf, type Row, type Rows, steady, telling, textOf } from "./values.ts";

/** The most keys, or things said, told apart at once, over both versions: some 10 MB of the 128 an object has. */
export const HELD_KEYS = 100_000;

/** One difference: what became of a row, by its place in the earlier version and in the later one. */
export type Difference = {
  readonly became: RowChanged["became"];
  readonly why: RowChanged["why"];
  readonly before: number | null;
  readonly now: number | null;
};

/** Why two versions' rows are not set against each other: neither holds any, or one alone does, or is written with
 *  fields where the other is not, as a source's outage is served in its data's place. */
export type NoRows = "no_rows" | "rows_in_one";

type Side = "before" | "now";
/** Where the numbers of rows are put away, chunk by chunk, each under its version, its part and its place there. */
export type Shelf = {
  readonly put: (side: Side, part: number, chunk: number, numbers: Float64Array) => void;
  readonly take: (side: Side, part: number, chunk: number) => Float64Array;
  /** Lets whatever else waits be done, between two parts. */
  readonly rest: () => Promise<void>;
};
/** A shelf in memory. */
export function heldShelf(): Shelf {
  const held = new Map<string, Float64Array>();
  return {
    put: (side, part, chunk, numbers) => void held.set(`${side} ${part} ${chunk}`, numbers),
    take: (side, part, chunk) => held.get(`${side} ${part} ${chunk}`) as Float64Array,
    rest: async () => undefined,
  };
}

const PARTS = 64;
/** The numbers kept of each row: its place, its key's number or `NO_KEY`, and what it says as a number. */
const EACH = 3;
const NO_KEY = -1;
/** A chunk is 64 KB, so that of both versions no more than 8 MB wait to be put away. */
const CHUNK = EACH * 2730;

/** The numbers of one version's rows, by the part each falls to. */
class Numbers {
  rows = 0;
  /** How many rows have a key. */
  keyed = 0;
  readonly sizes = new Array<number>(PARTS).fill(0);
  private readonly waiting = Array.from({ length: PARTS }, () => new Float64Array(EACH * 8));
  private readonly side: Side;
  private readonly shelf: Shelf;

  constructor(side: Side, shelf: Shelf) {
    this.side = side;
    this.shelf = shelf;
  }

  take(key: number | null, said: number): void {
    const part = (key ?? said) % PARTS;
    const size = this.sizes[part] as number;
    const from = (size * EACH) % CHUNK;
    let waiting = this.waiting[part] as Float64Array;
    if (from === 0 && size > 0) this.shelf.put(this.side, part, (size * EACH) / CHUNK - 1, waiting.slice());
    if (from === waiting.length) {
      const wider = new Float64Array(Math.min(waiting.length * 2, CHUNK));
      wider.set(waiting);
      this.waiting[part] = wider;
      waiting = wider;
    }
    waiting[from] = this.rows;
    waiting[from + 1] = key ?? NO_KEY;
    waiting[from + 2] = said;
    this.sizes[part] = size + 1;
    this.rows += 1;
    if (key !== null) this.keyed += 1;
  }

  /** Has the rows of a part told, in the order written. */
  each(part: number, tell: (place: number, key: number, said: number) => void): void {
    const all = (this.sizes[part] as number) * EACH;
    for (let from = 0; from < all; from += CHUNK) {
      const isLast = all - from <= CHUNK;
      const numbers = isLast ? (this.waiting[part] as Float64Array) : this.shelf.take(this.side, part, from / CHUNK);
      const end = isLast ? all - from : CHUNK;
      for (let at = 0; at < end; at += EACH)
        tell(numbers[at] as number, numbers[at + 1] as number, numbers[at + 2] as number);
    }
  }
}

/** Has each difference between two versions told, in an order that is the same each time; or answers why they have
 *  none. `isTold` is `false` where neither version has the key in any row, and nothing they say differs: the rows read
 *  may then not be those meant. */
export async function eachDifference(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  shelf: Shelf,
  tell: (difference: Difference) => void,
  held = HELD_KEYS,
): Promise<NoRows | { readonly isTold: boolean }> {
  if (before.keyed !== now.keyed) return "rows_in_one";
  const numberOf = telling(...files);
  const isKeyed = before.keyed;
  const read = async (side: Side, rows: Rows): Promise<Numbers> => {
    const numbers = new Numbers(side, shelf);
    await rows.each((row) => {
      const written = isKeyed ? keyOf(row, key) : null;
      numbers.take(written === null ? null : numberOf(`key ${written}`), numberOf(textOf(row)));
    });
    return numbers;
  };
  const [earlier, later] = [await read("before", before), await read("now", now)];
  if (earlier.rows === 0 || later.rows === 0) return earlier.rows === later.rows ? "no_rows" : "rows_in_one";
  // Where one version has the key and the other has it in no row, no row of either is matched: none is told as gone.
  const isLost = isKeyed && (earlier.keyed === 0) !== (later.keyed === 0);
  let count = 0;
  const told = (one: Difference): void => {
    count += 1;
    tell(one);
  };
  for (let part = 0; part < PARTS; part += 1) {
    if (isLost) {
      later.each(part, (place) => told({ became: "undetermined", why: "key_missing", before: null, now: place }));
      earlier.each(part, (place) => told({ became: "undetermined", why: "key_missing", before: place, now: null }));
    } else differencesIn(part, earlier, later, isKeyed, held, told);
    if (earlier.rows + later.rows > held) await shelf.rest();
  }
  return { isTold: !isKeyed || earlier.keyed > 0 || later.keyed > 0 || count > 0 };
}

/** How the rows of one key stand: how many each version has, and the place of the last and what it says. */
type Tally = { before: number; now: number; was: number; is: number; said: number; says: number };
/** How often each version says one thing, and how many of those were passed. */
type Said = { before: number; now: number; seen: number };

/** Has the differences of one part told: so many keys at a time, in as many turns as the part's rows may need. */
function differencesIn(
  part: number,
  before: Numbers,
  now: Numbers,
  isKeyed: boolean,
  held: number,
  tell: (difference: Difference) => void,
): void {
  const rows = (before.sizes[part] as number) + (now.sizes[part] as number);
  const turns = Math.ceil(rows / held);
  for (let turn = 0; turn < turns; turn += 1) {
    const isOf = (number: number): boolean => Math.floor(number / PARTS) % turns === turn;
    const tallies = new Map<number, Tally>();
    /** How many rows no key tells apart. */
    let left = 0;
    const count = (side: Side) => (place: number, key: number, said: number) => {
      if (!isOf(key === NO_KEY ? said : key)) return;
      if (key === NO_KEY) {
        left += 1;
        return;
      }
      const tally = tallies.get(key) ?? { before: 0, now: 0, was: 0, is: 0, said: 0, says: 0 };
      if (side === "before") [tally.before, tally.was, tally.said] = [tally.before + 1, place, said];
      else [tally.now, tally.is, tally.says] = [tally.now + 1, place, said];
      tallies.set(key, tally);
    };
    before.each(part, count("before"));
    now.each(part, count("now"));
    const isRepeated = (key: number): boolean => {
      const tally = tallies.get(key);
      return tally !== undefined && (tally.before > 1 || tally.now > 1);
    };
    for (const [key, tally] of tallies) {
      if (isRepeated(key)) left += tally.before + tally.now;
      else if (tally.before === 0) tell({ became: "added", why: null, before: null, now: tally.is });
      else if (tally.now === 0) tell({ became: "removed", why: null, before: tally.was, now: null });
      else if (tally.said !== tally.says) tell({ became: "changed", why: null, before: tally.was, now: tally.is });
    }
    // Rows that no key tells apart are the same where both versions say the same thing as often; the rest are told as
    // found in one version alone, and matched to none.
    const rounds = Math.ceil(left / held);
    for (let round = 0; round < rounds; round += 1) {
      const said = new Map<number, Said>();
      const each = (of: Numbers, take: (place: number, key: number, one: Said, number: number) => void): void =>
        of.each(part, (place, key, number) => {
          if (!isOf(key === NO_KEY ? number : key) || (key !== NO_KEY && !isRepeated(key))) return;
          if (Math.floor(number / PARTS / turns) % rounds !== round) return;
          take(place, key, said.get(number) ?? { before: 0, now: 0, seen: 0 }, number);
        });
      each(before, (_, __, one, number) => void said.set(number, Object.assign(one, { before: one.before + 1 })));
      each(now, (_, __, one, number) => void said.set(number, Object.assign(one, { now: one.now + 1 })));
      const toldOf = (side: Side) => (place: number, key: number, one: Said) => {
        one.seen += 1;
        if (one.seen <= (side === "now" ? one.before : one.now)) return;
        const at = side === "now" ? { before: null, now: place } : { before: place, now: null };
        if (isKeyed) tell({ became: "undetermined", why: key === NO_KEY ? "key_missing" : "key_repeated", ...at });
        else tell({ became: side === "now" ? "added" : "removed", why: null, ...at });
      };
      each(now, toldOf("now"));
      for (const one of said.values()) one.seen = 0;
      each(before, toldOf("before"));
    }
  }
}

export const noRows = (): { -readonly [K in keyof RowCounts]: number } => ({
  added: 0,
  removed: 0,
  changed: 0,
  undetermined: 0,
});

/** How many rows of two versions differ, and how, and whether that tells of the rows meant; or why there are none. */
export async function countDifferences(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  shelf: Shelf = heldShelf(),
  held = HELD_KEYS,
): Promise<NoRows | { readonly counts: RowCounts; readonly isTold: boolean }> {
  const counts = noRows();
  const told = await eachDifference(before, now, key, files, shelf, ({ became }) => void (counts[became] += 1), held);
  return typeof told === "string" ? told : { counts, ...told };
}

/** The rows at the places given. */
async function rowsAt(rows: Rows, places: ReadonlySet<number>): Promise<ReadonlyMap<number, Row>> {
  const found = new Map<number, Row>();
  if (places.size === 0) return found;
  let place = -1;
  await rows.each((row) => {
    place += 1;
    if (places.has(place)) found.set(place, row);
  });
  return found;
}

/** The fields that read otherwise in two rows, `null` standing for a row that is not there. */
export function fieldsOf(before: Row | null, now: Row | null): RowChanged["fields"] {
  const names = new Set([...Object.keys(before ?? {}), ...Object.keys(now ?? {})]);
  const read = (row: Row | null, name: string): JsonValue =>
    row !== null && Object.hasOwn(row, name) ? (row[name] ?? null) : null;
  return [...names]
    .map((field) => ({ field, was: read(before, field), now: read(now, field) }))
    .filter(({ was, now: is }) => steady(was) !== steady(is));
}

/** A page of the differences between two versions, from the place given on, with the counts over all of them; or why
 *  there are none. */
export async function pageOfDifferences(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  from: number,
  most: number,
  shelf: Shelf = heldShelf(),
  held = HELD_KEYS,
): Promise<NoRows | { readonly rows: readonly RowChanged[]; readonly counts: RowCounts; readonly total: number }> {
  const counts = noRows();
  const page: Difference[] = [];
  let total = 0;
  const told = await eachDifference(
    before,
    now,
    key,
    files,
    shelf,
    (one) => {
      counts[one.became] += 1;
      if (total >= from && page.length < most) page.push(one);
      total += 1;
    },
    held,
  );
  if (typeof told === "string") return told;
  const placesOf = (side: "before" | "now") => new Set(page.map((one) => one[side]).filter((place) => place !== null));
  const [earlier, later] = [await rowsAt(before, placesOf("before")), await rowsAt(now, placesOf("now"))];
  const rows = page.map(({ became, why, ...at }): RowChanged => {
    const was = at.before === null ? null : (earlier.get(at.before) ?? null);
    const is = at.now === null ? null : (later.get(at.now) ?? null);
    const row = is ?? was;
    const isKeyed = before.keyed && now.keyed;
    return { key: isKeyed && row !== null ? keyOf(row, key) : null, became, why, fields: fieldsOf(was, is) };
  });
  return { rows, counts, total };
}
