// Reading a text document through the contract, whole or in pieces, for the tests of its readers.
import assert from "node:assert/strict";
import type { Source } from "@civicsmith/found-formats-container";
import * as C from "../../contract.ts";
import { enc } from "./zip.ts";

export type Reading = {
  readonly units: readonly C.Unit[];
  readonly pieces: readonly C.UnitsPiece[];
  readonly last: C.UnitsPiece;
  readonly totals: C.DocumentTotals;
};

/** Opens a document that must open. */
export async function open(
  source: Source | string,
  format: C.DocumentFormat,
  options?: C.DocumentOptions,
): Promise<C.OpenedDocument> {
  const doc = await C.openDocument(typeof source === "string" ? enc(source) : source, format, options);
  assert.ok(doc.ok, JSON.stringify(doc));
  return doc;
}

/** Every piece of a document under a budget. With `again`, the document is opened again for each piece. */
export async function read(
  source: Source | string,
  format: C.DocumentFormat,
  { budget, again, options }: { budget?: C.PieceBudget; again?: boolean; options?: C.DocumentOptions } = {},
): Promise<Reading> {
  let doc = await open(source, format, options);
  const pieces: C.UnitsPiece[] = [];
  let cursor: C.UnitsCursor | null = null;
  do {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor, budget);
    assert.ok(piece.ok, JSON.stringify(piece));
    pieces.push(piece);
    cursor = piece.next;
    if (again) doc = await open(source, format, options);
  } while (cursor !== null);
  const last = pieces.at(-1);
  assert.ok(last?.totals);
  return { units: pieces.flatMap((p) => p.units), pieces, last, totals: last.totals };
}

/** What an answer takes of the processor, in microseconds: not of the clock, which a busy machine moves. */
export async function spent(work: () => Promise<unknown>): Promise<number> {
  const since = process.cpuUsage();
  await work();
  const { user, system } = process.cpuUsage(since);
  return user + system;
}

/** The texts of a document's units. */
export const textsOf = async (source: Source | string, format: C.DocumentFormat): Promise<string[]> =>
  (await read(source, format)).units.map((u) => u.text);

/** The paragraph a unit is, and its run. */
export function paragraphOf({ place }: C.Unit): readonly [para: number, run: number | null] {
  assert.ok(place.kind === "doc-para");
  assert.equal(place.ref, `¶${place.para + 1}`);
  return [place.para, place.run ?? null];
}
