// Two versions of one dataset set against each other, row by row, by the key a row gives and never by its place. Only a
// number for each row's key and for what it says is held, and where there are too many of those, a part of them at a
// time, the files being read once for each part: so the size of a file bounds nothing but the time it takes. Pure but
// for the reading it is given.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { RowChanged, RowCounts } from "../../contract.ts";
import { keyOf, type Row, type Rows, steady, telling, textOf } from "./values.ts";

/** The most rows held at once, over both versions: some 25 MB of the 128 an object has. */
export const HELD_ROWS = 300_000;

/** One difference: what became of a row, by its place in the earlier version and in the later one. */
export type Difference = {
  readonly became: RowChanged["became"];
  readonly why: RowChanged["why"];
  readonly before: number | null;
  readonly now: number | null;
};

/** Numbers in order, in a list that grows. */
class Numbers {
  private held = new Float64Array(1024);
  length = 0;
  push(value: number): void {
    if (this.length === this.held.length) {
      const wider = new Float64Array(this.held.length * 2);
      wider.set(this.held);
      this.held = wider;
    }
    this.held[this.length] = value;
    this.length += 1;
  }
  at(index: number): number {
    return this.held[index] as number;
  }
}

/** The rows of one version that fall to one part: each row's place, its key's number and what it says as a number; and
 *  those that no key tells apart. */
class Part {
  readonly places = new Numbers();
  readonly said = new Numbers();
  readonly keys = new Numbers();
  /** Where each key's row is among those above, or -1 for a key that stands on several. */
  readonly byKey = new Map<number, number>();
  readonly keyless: { readonly place: number; readonly said: number }[] = [];
  rows = 0;

  take(place: number, key: number | null, said: number): void {
    this.rows += 1;
    if (key === null) {
      this.keyless.push({ place, said });
      return;
    }
    this.byKey.set(key, this.byKey.has(key) ? -1 : this.places.length);
    this.places.push(place);
    this.said.push(said);
    this.keys.push(key);
  }
}

/** Has each difference between two versions told, in an order that is the same each time. */
export async function eachDifference(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  tell: (difference: Difference) => void,
  held = HELD_ROWS,
): Promise<void> {
  const numberOf = telling(...files);
  const isKeyed = before.keyed && now.keyed;
  /** The rows of one version in one part of so many, or `null` where they are more than are held at once. */
  const gather = async (rows: Rows, part: number, of: number, most: number): Promise<Part | null> => {
    const gathered = new Part();
    let place = -1;
    await rows.each((row) => {
      place += 1;
      if (gathered.rows > most) return;
      const said = numberOf(textOf(row));
      const written = isKeyed ? keyOf(row, key) : null;
      const number = written === null ? null : numberOf(`key ${written}`);
      if ((number ?? said) % of === part) gathered.take(place, number, said);
    });
    return gathered.rows > most ? null : gathered;
  };
  // Rows fall to parts alike, so that where the first part fits the others do.
  for (let of = 1; ; of *= 2) {
    const earlier = await gather(before, 0, of, held);
    const later = earlier === null ? null : await gather(now, 0, of, held - earlier.rows);
    if (earlier === null || later === null) continue;
    for (const one of differencesOf(earlier, later, isKeyed)) tell(one);
    for (let part = 1; part < of; part += 1) {
      const [a, b] = [await gather(before, part, of, Infinity), await gather(now, part, of, Infinity)];
      for (const one of differencesOf(a as Part, b as Part, isKeyed)) tell(one);
    }
    return;
  }
}

function* differencesOf(before: Part, now: Part, isKeyed: boolean): Generator<Difference> {
  const [apart, together]: [{ place: number; said: number }[], { place: number; said: number }[]] = [
    [...before.keyless],
    [...now.keyless],
  ];
  /** Whether no row is told apart by this key: it stands on several rows of one version. */
  const isRepeated = (key: number) => before.byKey.get(key) === -1 || now.byKey.get(key) === -1;
  const repeated = new Set<number>();
  for (let at = 0; at < now.places.length; at += 1) {
    const key = now.keys.at(at);
    const one = { place: now.places.at(at), said: now.said.at(at) };
    if (isRepeated(key)) {
      repeated.add(one.place);
      together.push(one);
      continue;
    }
    const held = before.byKey.get(key);
    if (held === undefined) yield { became: "added", why: null, before: null, now: one.place };
    else if (before.said.at(held) !== one.said)
      yield { became: "changed", why: null, before: before.places.at(held), now: one.place };
  }
  const repeatedBefore = new Set<number>();
  for (let at = 0; at < before.places.length; at += 1) {
    const key = before.keys.at(at);
    const one = { place: before.places.at(at), said: before.said.at(at) };
    if (isRepeated(key)) {
      repeatedBefore.add(one.place);
      apart.push(one);
    } else if (!now.byKey.has(key)) yield { became: "removed", why: null, before: one.place, now: null };
  }
  // Rows that no key tells apart are the same where both versions say the same thing as often; the rest are told as
  // found in one version alone, and matched to none.
  const times = new Map<number, number>();
  for (const { said } of apart) times.set(said, (times.get(said) ?? 0) + 1);
  const left = (one: { said: number }): boolean => {
    const count = times.get(one.said) ?? 0;
    if (count > 0) times.set(one.said, count - 1);
    return count <= 0;
  };
  for (const one of together)
    if (left(one))
      yield isKeyed
        ? {
            became: "undetermined",
            why: repeated.has(one.place) ? "key_repeated" : "key_missing",
            before: null,
            now: one.place,
          }
        : { became: "added", why: null, before: null, now: one.place };
  for (const one of [...apart].reverse()) {
    const count = times.get(one.said) ?? 0;
    if (count <= 0) continue;
    times.set(one.said, count - 1);
    yield isKeyed
      ? {
          became: "undetermined",
          why: repeatedBefore.has(one.place) ? "key_repeated" : "key_missing",
          before: one.place,
          now: null,
        }
      : { became: "removed", why: null, before: one.place, now: null };
  }
}

export const noRows = (): { -readonly [K in keyof RowCounts]: number } => ({
  added: 0,
  removed: 0,
  changed: 0,
  undetermined: 0,
});

/** How many rows of two versions differ, and how. */
export async function countDifferences(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  held = HELD_ROWS,
): Promise<RowCounts> {
  const counts = noRows();
  await eachDifference(before, now, key, files, ({ became }) => void (counts[became] += 1), held);
  return counts;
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

/** A page of the differences between two versions, from the place given on, with the counts over all of them. */
export async function pageOfDifferences(
  before: Rows,
  now: Rows,
  key: string,
  files: readonly [string, string],
  from: number,
  most: number,
  held = HELD_ROWS,
): Promise<{ readonly rows: readonly RowChanged[]; readonly counts: RowCounts; readonly total: number }> {
  const counts = noRows();
  const page: Difference[] = [];
  let total = 0;
  await eachDifference(
    before,
    now,
    key,
    files,
    (one) => {
      counts[one.became] += 1;
      if (total >= from && page.length < most) page.push(one);
      total += 1;
    },
    held,
  );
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
