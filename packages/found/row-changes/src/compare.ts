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
import { numberOf, Standing, toldApart, wordsOf } from "./numbers.ts";
import { Shelved, type Sorted } from "./shelved.ts";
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
  /** The same, where the versions have no key in common, or one of them lists nothing. */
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
  const standing = new Standing();
  const earlier = await numbered(before, false, shelved, standing);
  if (typeof earlier !== "number") return earlier;
  const later = await numbered(after, true, shelved, standing);
  if (typeof later !== "number") return later;

  const start = asked === null ? -1 : asked.isLater ? asked.place : later + asked.place;
  if (asked !== null && asked.proof !== proofOf(standing, asked.isLater, asked.place))
    return { ok: false, code: "row_place_malformed" };
  const chosen = new Chosen(start, page?.limit ?? 0);
  const tallied = { otherwise: 0, later_alone: 0, earlier_alone: 0, no_key: 0, key_repeated: 0 };
  let shares = false;
  const differs = (of: keyof typeof tallied, isLater: boolean, place: number, partner: number | null = null): void => {
    tallied[of]++;
    chosen.offer({ order: isLater ? place : later + place, of, partner });
  };
  for await (const bin of shelved.binsOf()) if (judge(bin, differs)) shares = true;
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
  return { ok: true, counts, rows, next: goesOn && last !== undefined ? placeOf(standing, last.order, later) : null };
}

/** Reads a version once, and puts its rows' numbers away. Answers how many rows it has. */
async function numbered(
  given: RowsGiven,
  isLater: boolean,
  shelved: Shelved,
  standing: Standing,
): Promise<number | RowOver> {
  let place = 0;
  for await (const row of given.rows()) {
    if ("ok" in row) return row;
    const words = wordsOf(row);
    const key = row.key === null ? words : numberOf(row.key);
    standing.take(key);
    standing.take(words);
    const full = shelved.add({ key, words, place: place++, isLater, hasKey: row.key !== null });
    if (full !== null) await full;
  }
  // Two versions divided elsewhere are other versions.
  standing.take(numberOf(String(place)));
  return place;
}

/** Judges the rows of a bin, those of one key together, and answers whether any key is in both versions. */
function judge(
  bin: Sorted,
  differs: (of: Exclude<Differing, "nothing_shared">, isLater: boolean, place: number, partner?: number) => void,
): boolean {
  let shares = false;
  for (let from = 0, to = 0; from < bin.rows; from = to) {
    let later = 0;
    for (to = from; to < bin.rows && bin.isSameKey(from, to); to++) if (bin.isLater(to)) later++;
    const earlier = to - from - later;
    const hasKey = bin.hasKey(from);
    if (hasKey && later > 0 && earlier > 0) shares = true;
    if (hasKey && later <= 1 && earlier <= 1) {
      if (to - from === 1) differs(later === 1 ? "later_alone" : "earlier_alone", later === 1, bin.place(from));
      else if (!bin.isSameWords(from, from + 1)) {
        const [mine, partner] = bin.isLater(from) ? [from, from + 1] : [from + 1, from];
        differs("otherwise", true, bin.place(mine), bin.place(partner));
      }
      continue;
    }
    for (let words = from, end = from; words < to; words = end) {
      let oftener = 0;
      for (end = words; end < to && bin.isSameWords(words, end); end++) oftener += bin.isLater(end) ? 1 : -1;
      if (oftener === 0) continue;
      for (let at = words; at < end; at++) differs(hasKey ? "key_repeated" : "no_key", bin.isLater(at), bin.place(at));
    }
  }
  return shares;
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

type PlaceRead = { readonly isLater: boolean; readonly place: number; readonly proof: string };

/** What only these two versions make of a place, so that one of others is told from theirs. */
const proofOf = (standing: Standing, isLater: boolean, place: number): string => {
  const { high, low } = numberOf(`${standing}/${isLater ? "n" : "w"}${place}`);
  return `${high.toString(36)}.${low.toString(36)}`;
};

function placeOf(standing: Standing, order: number, later: number): string {
  const isLater = order < later;
  const place = isLater ? order : order - later;
  return `${isLater ? "n" : "w"}${place}-${proofOf(standing, isLater, place)}`;
}

function placeRead(written: string): PlaceRead | "malformed" {
  const [, version, place, proof] = /^([nw])(0|[1-9]\d{0,9})-([0-9a-z]{1,7}\.[0-9a-z]{1,7})$/.exec(written) ?? [];
  if (version === undefined || place === undefined || proof === undefined) return "malformed";
  return { isLater: version === "n", place: Number(place), proof };
}
