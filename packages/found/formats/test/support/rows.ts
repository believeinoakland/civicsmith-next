// Documents of sheets read whole through the contract, whatever the pieces, for the tests of their readers.
import assert from "node:assert/strict";
import { checkExtentBounds } from "@civicsmith/found-passages";
import * as C from "../../contract.ts";

export type Input = Parameters<typeof C.openDocument>[0];
export type Whole = {
  readonly head: C.DocumentHead;
  readonly units: readonly C.Unit[];
  readonly unread: readonly C.Unread[];
  readonly totals: C.DocumentTotals;
  readonly pieces: number;
};

/** Opens a document that must open. */
export async function opened(
  source: Input,
  format: C.DocumentFormat,
  options?: C.DocumentOptions,
): Promise<C.OpenedDocument> {
  const doc = await C.openDocument(source, format, options);
  assert.ok(doc.ok, JSON.stringify(doc));
  return doc;
}

/** Every piece of a document that must be read to its end; with `again`, the file is opened anew for each. */
export async function whole(
  source: Input,
  format: C.DocumentFormat,
  how: { readonly options?: C.DocumentOptions; readonly budget?: C.PieceBudget; readonly again?: boolean } = {},
): Promise<Whole> {
  let doc = await opened(source, format, how.options);
  const { head } = doc;
  const units: C.Unit[] = [];
  const unread: C.Unread[] = [];
  let through = 0;
  let cursor: C.UnitsCursor | null = null;
  for (let pieces = 1; ; pieces++) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor, how.budget);
    assert.ok(piece.ok, JSON.stringify(piece));
    units.push(...piece.units);
    unread.push(...piece.unread);
    assert.ok(piece.through >= through && piece.through <= piece.total);
    through = piece.through;
    cursor = piece.next;
    if (cursor === null) {
      assert.ok(piece.totals);
      assert.equal(piece.through, piece.total);
      return { head, units, unread, totals: piece.totals, pieces };
    }
    assert.equal(piece.totals, null);
    assert.ok(cursor.length <= 2000);
    if (how.again === true) doc = await opened(source, format, how.options);
  }
}

/** What a document holds beside its text, which must be told. */
export async function structureOf(source: Input, format: C.DocumentFormat): Promise<C.DocumentStructure> {
  const structure = await (await opened(source, format)).structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  return structure;
}

/** That each unit has a place of its own inside its document, and that the words add up. */
export function placed(read: Whole, { facts }: C.DocumentStructure): void {
  const places = new Set<string>();
  for (const u of read.units) {
    for (const place of u.anchor === null ? [u.place] : [u.place, u.anchor])
      assert.equal(checkExtentBounds(place, facts).ok, true, JSON.stringify(place));
    const { ref: _, ...place } = u.place;
    assert.ok(!places.has(JSON.stringify(place)), JSON.stringify(place));
    places.add(JSON.stringify(place));
  }
  assert.equal(
    read.units.reduce((n, u) => n + u.words, 0),
    read.totals.words,
  );
}

/** Each line of a document's rows, with its row's number. */
export const linesOf = (read: Whole): [number, string][] =>
  read.units.flatMap((u) =>
    u.lineRows === null
      ? []
      : u.text.split("\n").map((line, i): [number, string] => [u.lineRows?.[i] ?? Number.NaN, line]),
  );

/** Each unit as its kind, its place as a person reads it, and its text. */
export const told = (read: Whole): [C.UnitKind, string, string][] =>
  read.units.map((u) => [u.kind, u.place.ref, u.text]);

export const unreadOf = (code: C.UnreadCode, more: Partial<C.Unread> = {}): C.Unread => ({
  code,
  textLost: true,
  part: null,
  at: null,
  detail: null,
  count: null,
  ...more,
});
export const cellAt = (sheet: string, cell: string) =>
  ({ kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell }) as const;
export const rangeAt = (sheet: string, range: string) =>
  ({ kind: "sheet-range", ref: `${sheet}!${range}`, sheet, range }) as const;
