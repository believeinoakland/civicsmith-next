// What the tests make by hand: texts cut into small pieces, a shelf, and a comparison read page by page.

import {
  compareRows,
  openRows,
  type RowChanged,
  type RowCounts,
  type RowOver,
  type RowShelf,
  type RowsGiven,
  type RowsText,
  type SourceRow,
} from "../contract.ts";

const encoder = new TextEncoder();

/** A text whose pieces are of so many bytes, so that every kind of thing in it is cut somewhere. */
export const textOf = (text: string | Uint8Array, piece = 7): RowsText => {
  const bytes = typeof text === "string" ? encoder.encode(text) : text;
  return {
    read: async function* () {
      for (let at = 0; at < bytes.length; at += piece) yield bytes.subarray(at, at + piece);
    },
  };
};

export type KeptShelf = RowShelf & { readonly parts: Map<number, Uint8Array> };

export const shelfOf = (): KeptShelf => {
  const parts = new Map<number, Uint8Array>();
  return {
    parts,
    put: async (part, numbers) => {
      if (parts.has(part)) throw new Error("a part is written once");
      parts.set(part, numbers);
    },
    take: async (part) => {
      const found = parts.get(part);
      if (found === undefined) throw new Error("no such part");
      return found;
    },
  };
};

/** The rows of a text, which must have some form. */
export async function opened(text: string | Uint8Array, key: string | null, piece?: number) {
  const found = await openRows(textOf(text, piece), key);
  if (!found.ok) throw new Error(found.code);
  return found;
}

export async function rowsIn(given: RowsGiven) {
  const rows = [];
  for await (const row of given.rows()) rows.push(row);
  return rows;
}

/** A row as `[key, {field: value}]`; one over the bound as it is told. */
export const plainly = (row: SourceRow | RowOver) =>
  "ok" in row ? row : [row.key, Object.fromEntries(row.fields.map(({ field, value }) => [field, value]))];

/** Compares two versions, reading the differences in pages of so many, and answers the counts and all the rows. */
export async function compared(
  before: RowsGiven,
  after: RowsGiven,
  limit = 2,
  shelf: () => RowShelf = shelfOf,
): Promise<{ readonly counts: RowCounts; readonly rows: readonly RowChanged[] }> {
  const rows: RowChanged[] = [];
  let place: string | null = null;
  for (;;) {
    const page = await compareRows(before, after, shelf(), { after: place, limit });
    if (!page.ok) throw new Error(page.code);
    rows.push(...page.rows);
    if (page.next === null) return { counts: page.counts, rows };
    place = page.next;
  }
}
