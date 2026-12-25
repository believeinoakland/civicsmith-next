// How two versions of a list of rows differ. Each version is read once, and three numbers of each row are kept; the rows
// of one key are then judged together. Where a page is asked for, the versions are read once more as far as the rows
// it tells of, since numbers hold no words.

import type {
  RowChanged,
  RowCounts,
  RowOver,
  RowPlaceMalformed,
  RowShelf,
  RowsCompared,
  RowsGiven,
  SourceRow,
} from "../contract.ts";
import { ROW_CHARS_MAX } from "./limits.ts";
import { newSeed, numberOf, type Pair, Standing, toldApart, wordsOf } from "./numbers.ts";
import { areApart } from "./open.ts";
import { type Mark, Shelved } from "./shelved.ts";
import { spelling } from "./values.ts";

/** What a row that may differ comes to: each case, what it is told as, and why. `null`, that the row differs in
 *  nothing. This table is the one place that says so. */
// canon:8ghvb1 — Undetermined is a first-class answer
const CASES = {
  /** One row of the key in each version, and the same words. */
  same: null,
  /** One row of the key in each version, and other words. */
  otherwise: { became: "changed", why: null },
  /** One row of the key, in the later version alone, or in the earlier. */
  later_alone: { became: "added", why: null },
  earlier_alone: { became: "removed", why: null },
  /** The same, where the versions have no key in common, their lists are apart, or one of them lists nothing. */
  nothing_shared: { became: "undetermined", why: "key_missing" },
  /** No key, or a key that stands on several rows of one version, and both versions hold the same words as often. */
  as_often: null,
  /** The same, and one version holds the words oftener. */
  no_key: { became: "undetermined", why: "key_missing" },
  key_repeated: { became: "undetermined", why: "key_repeated" },
} as const satisfies Record<string, Pick<RowChanged, "became" | "why"> | null>;
type Differing = Exclude<keyof typeof CASES, "same" | "as_often">;

/** A row that differs, by where it stands: its place in the later version, or after all of those its place in the
 *  earlier. `partner` is where the row it changed from stands in the earlier. */
type Found = { readonly order: number; readonly of: Differing; readonly partner: number | null };

const sizeOf = (row: RowChanged): number =>
  row.fields.reduce((sum, { field, was, now }) => sum + field.length + spelling(was).length + spelling(now).length, 0);

// canon:v4vvtc — What is followed, and how each is read
// canon:k96jgc — Following watches and captures, and never says what a change means
export async function compareRows(
  before: RowsGiven,
  after: RowsGiven,
  shelf: RowShelf,
  page: { readonly after: string | null; readonly limit: number } | null,
): Promise<RowsCompared | RowOver | RowPlaceMalformed> {
  if (page !== null && !(Number.isInteger(page.limit) && page.limit > 0))
    throw new RangeError("a page is of one row or more");
  const asked = page === null || page.after === null ? null : placeRead(page.after);
  if (asked === "malformed") return { ok: false, code: "row_place_malformed" };

  const shelved = new Shelved(shelf);
  // A place carries the seed it was made with, so that the numbers it is judged by come to the same.
  const seed = asked?.seed ?? newSeed();
  const standing = new Standing();
  // Rows of lists apart have no key in common, so the keys of the earlier come to other numbers.
  const other = areApart(before, after) ? { high: seed.low, low: ~seed.high >>> 0 } : seed;
  const earlier = await numbered(before, false, shelved, standing, seed, other);
  if (typeof earlier !== "number") return earlier;
  const later = await numbered(after, true, shelved, standing, seed, seed);
  if (typeof later !== "number") return later;

  const start = asked === null ? -1 : asked.isLater ? asked.place : later + asked.place;
  if (asked !== null && asked.proof !== proofOf(standing, seed, asked.isLater, asked.place))
    return { ok: false, code: "row_place_malformed" };
  const orderOf = ({ isLater, place }: Mark): number => (isLater ? place : later + place);
  const judge = new Judge(() => new Chosen(start, page?.limit ?? 0), orderOf);
  for await (const marks of shelved.marks()) for (const mark of marks) judge.take(mark);
  judge.end();
  const { chosen, tallied, shares } = judge;
  // A place that no page could have ended at is none that was answered here.
  if (asked !== null && !chosen.holdsStart) return { ok: false, code: "row_place_malformed" };

  // Where no key is in both, an outage, a lost key and another list all look the same, so nothing is told as gone or new.
  const alone = tallied.later_alone + tallied.earlier_alone;
  const counts: RowCounts = {
    added: shares ? tallied.later_alone : 0,
    removed: shares ? tallied.earlier_alone : 0,
    changed: tallied.otherwise,
    undetermined: tallied.no_key + tallied.key_repeated + (shares ? 0 : alone),
  };
  if (page === null) return { ok: true, counts, rows: [], next: null };
  const { found, isAll } = chosen.taken();
  const told = found.map((one) =>
    shares || (one.of !== "later_alone" && one.of !== "earlier_alone")
      ? one
      : { ...one, of: "nothing_shared" as const },
  );
  const rows = await rowsTold(before, after, later, told);
  const last = found[rows.length - 1];
  const goesOn = !isAll || rows.length < found.length;
  return {
    ok: true,
    counts,
    rows,
    next: goesOn && last !== undefined ? placeOf(standing, seed, last.order, later) : null,
  };
}

/** Reads a version once, and puts its rows' numbers away. Answers how many rows it has. */
async function numbered(
  given: RowsGiven,
  isLater: boolean,
  shelved: Shelved,
  standing: Standing,
  seed: Pair,
  ofKeys: Pair,
): Promise<number | RowOver> {
  let place = 0;
  for await (const row of given.rows()) {
    if ("ok" in row) return row;
    const words = wordsOf(row, seed);
    const key = row.key === null ? words : numberOf(row.key, ofKeys);
    standing.take(key);
    standing.take(words);
    const full = shelved.add({ key, words, place: place++, isLater, hasKey: row.key !== null });
    if (full !== null) await full;
  }
  // Two versions divided elsewhere are other versions.
  standing.take(numberOf(String(place), seed));
  return place;
}

const isSame = (a: Pair, b: Pair): boolean => a.high === b.high && a.low === b.low;

/** Judges the rows as they come, those of one key together, and holds no more of them than a page has. */
class Judge {
  readonly chosen: Chosen;
  readonly tallied = { otherwise: 0, later_alone: 0, earlier_alone: 0, no_key: 0, key_repeated: 0 };
  /** Whether any key is in both versions. */
  shares = false;
  readonly #choose: () => Chosen;
  readonly #orderOf: (mark: Mark) => number;
  /** The rows of the key being read, while each version may have one alone. */
  #few: Mark[] = [];
  #first: Mark | null = null;
  #later = 0;
  #earlier = 0;
  /** Where the key tells no row from another: the first of the rows of the same words, how much oftener the later
   *  version holds them, how many they are, and those of the page. */
  #alike: { readonly first: Mark; oftener: number; count: number; readonly chosen: Chosen } | null = null;

  constructor(choose: () => Chosen, orderOf: (mark: Mark) => number) {
    this.#choose = choose;
    this.#orderOf = orderOf;
    this.chosen = choose();
  }

  take(mark: Mark): void {
    if (this.#first === null || !isSame(mark.key, this.#first.key) || mark.hasKey !== this.#first.hasKey) {
      this.end();
      this.#first = mark;
    }
    if (mark.isLater) this.#later++;
    else this.#earlier++;
    if (mark.hasKey && this.#later <= 1 && this.#earlier <= 1) {
      this.#few.push(mark);
      return;
    }
    for (const one of this.#few) this.#takeAlike(one);
    this.#few = [];
    this.#takeAlike(mark);
  }

  #takeAlike(mark: Mark): void {
    if (this.#alike === null || !isSame(mark.words, this.#alike.first.words)) {
      this.#endAlike();
      this.#alike = { first: mark, oftener: 0, count: 0, chosen: this.#choose() };
    }
    this.#alike.oftener += mark.isLater ? 1 : -1;
    this.#alike.count++;
    this.#alike.chosen.offer({
      order: this.#orderOf(mark),
      of: mark.hasKey ? "key_repeated" : "no_key",
      partner: null,
    });
  }

  #endAlike(): void {
    const alike = this.#alike;
    this.#alike = null;
    if (alike === null || alike.oftener === 0) return;
    this.tallied[alike.first.hasKey ? "key_repeated" : "no_key"] += alike.count;
    this.chosen.join(alike.chosen);
  }

  /** Ends the rows of a key. */
  end(): void {
    this.#endAlike();
    if (this.#first?.hasKey === true && this.#later > 0 && this.#earlier > 0) this.shares = true;
    const [one, other] = this.#few;
    if (one !== undefined && other === undefined) this.#differs(one.isLater ? "later_alone" : "earlier_alone", one);
    else if (one !== undefined && other !== undefined && !isSame(one.words, other.words))
      this.#differs("otherwise", one.isLater ? one : other, one.isLater ? other : one);
    this.#few = [];
    this.#first = null;
    this.#later = 0;
    this.#earlier = 0;
  }

  #differs(of: "otherwise" | "later_alone" | "earlier_alone", mark: Mark, partner: Mark | null = null): void {
    this.tallied[of]++;
    this.chosen.offer({ order: this.#orderOf(mark), of, partner: partner?.place ?? null });
  }
}

/** The rows of a page as they are found: the first of those that stand after its start, and no more held than twice
 *  that. */
class Chosen {
  holdsStart = false;
  readonly #start: number;
  readonly #limit: number;
  #found: Found[] = [];
  #passed = false;

  constructor(start: number, limit: number) {
    this.#start = start;
    this.#limit = limit;
  }

  offer(one: Found): void {
    if (one.order === this.#start) this.holdsStart = true;
    if (one.order <= this.#start || this.#limit === 0) return;
    this.#found.push(one);
    if (this.#found.length > this.#limit * 2 + 100) this.#sift();
  }

  /** Takes in what was found apart from these. */
  join(other: Chosen): void {
    if (other.holdsStart) this.holdsStart = true;
    if (other.#passed) this.#passed = true;
    for (const one of other.#found) this.offer(one);
  }

  #sift(): void {
    this.#found.sort((a, b) => a.order - b.order);
    if (this.#found.length > this.#limit) this.#passed = true;
    this.#found.length = Math.min(this.#found.length, this.#limit);
  }

  taken(): { readonly found: readonly Found[]; readonly isAll: boolean } {
    this.#sift();
    return { found: this.#found, isAll: !this.#passed };
  }
}

/** Reads the rows of a page out of the two versions, and tells what each was and is. Where they are longer together than
 *  one row may be, the page ends sooner, with one row at the least. */
async function rowsTold(
  before: RowsGiven,
  after: RowsGiven,
  later: number,
  found: readonly Found[],
): Promise<RowChanged[]> {
  const inLater = new Map<number, number>();
  const inEarlier = new Map<number, number>();
  for (const [at, { order, partner }] of found.entries()) {
    if (order < later) inLater.set(order, at);
    else inEarlier.set(order - later, at);
    if (partner !== null) inEarlier.set(partner, at);
  }
  const rows: (RowChanged | undefined)[] = [];
  const now = new Map<number, SourceRow>();
  const sizes: number[] = [];
  let size = 0;
  let upTo = found.length;
  const keep = (at: number, row: RowChanged): void => {
    size += sizeOf(row) - (sizes[at] ?? 0);
    sizes[at] = sizeOf(row);
    rows[at] = row;
    while (size > ROW_CHARS_MAX && upTo > 1) {
      upTo--;
      size -= sizes[upTo] ?? 0;
      delete sizes[upTo];
      delete rows[upTo];
      now.delete(upTo);
    }
  };
  await pick(after, inLater, (at, row) => {
    if (at >= upTo) return;
    const one = found[at] as Found;
    if (one.partner !== null) now.set(at, row);
    keep(at, toldOf(one, null, row));
  });
  await pick(before, inEarlier, (at, row) => {
    if (at >= upTo) return;
    keep(at, toldOf(found[at] as Found, row, now.get(at) ?? null));
    now.delete(at);
  });
  return Array.from({ length: upTo }, (_, at) => {
    const row = rows[at];
    if (row === undefined) throw new Error("the rows read otherwise than when they were compared");
    return row;
  });
}

/** Gives the rows at the places wanted, and reads no further than the last of them. */
async function pick(
  given: RowsGiven,
  wanted: ReadonlyMap<number, number>,
  take: (at: number, row: SourceRow) => void,
): Promise<void> {
  let left = wanted.size;
  if (left === 0) return;
  let place = 0;
  for await (const row of given.rows()) {
    if ("ok" in row) return;
    const at = wanted.get(place++);
    if (at === undefined) continue;
    take(at, row);
    if (--left === 0) return;
  }
}

/** One row as it is told: the fields that read otherwise, in the later version's order, then those it no longer has; and
 *  every field of a row that stands in one version alone. */
function toldOf({ of }: Found, was: SourceRow | null, now: SourceRow | null): RowChanged {
  const { became, why } = CASES[of];
  const isAlone = was === null || now === null;
  const before = new Map([...toldApart(was?.fields ?? [])].map(({ name, one }) => [name, one]));
  const fields: {
    field: string;
    was: SourceRow["fields"][number]["value"];
    now: SourceRow["fields"][number]["value"];
  }[] = [];
  for (const { name, one } of toldApart(now?.fields ?? [])) {
    const old = before.get(name)?.value ?? null;
    before.delete(name);
    if (isAlone || spelling(old) !== spelling(one.value)) fields.push({ field: one.field, was: old, now: one.value });
  }
  for (const one of before.values())
    if (isAlone || one.value !== null) fields.push({ field: one.field, was: one.value, now: null });
  return { key: (now ?? was)?.key ?? null, became, why, fields };
}

// ---- places ----

type PlaceRead = { readonly isLater: boolean; readonly place: number; readonly seed: Pair; readonly proof: string };

const written = ({ high, low }: Pair): string => `${high.toString(36)}.${low.toString(36)}`;

/** What only these two versions make of a place, so that one of others is told from theirs. */
const proofOf = (standing: Standing, seed: Pair, isLater: boolean, place: number): string =>
  written(numberOf(`${standing}/${isLater ? "n" : "w"}${place}`, seed));

function placeOf(standing: Standing, seed: Pair, order: number, later: number): string {
  const isLater = order < later;
  const place = isLater ? order : order - later;
  return `${isLater ? "n" : "w"}${place}-${written(seed)}-${proofOf(standing, seed, isLater, place)}`;
}

function placeRead(text: string): PlaceRead | "malformed" {
  const [, version, place, high, low, proof] =
    /^([nw])(0|[1-9]\d{0,9})-([0-9a-z]{1,7})\.([0-9a-z]{1,7})-([0-9a-z]{1,7}\.[0-9a-z]{1,7})$/.exec(text) ?? [];
  if (version === undefined || place === undefined || high === undefined || low === undefined || proof === undefined)
    return "malformed";
  const seed = { high: Number.parseInt(high, 36), low: Number.parseInt(low, 36) };
  return { isLater: version === "n", place: Number(place), seed, proof };
}
