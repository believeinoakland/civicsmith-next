// What the cases read of the rows and files held, and the rows they are about.
import assert from "node:assert/strict";
import { value, type World } from "@civicsmith/world";
import {
  filesOfRegister,
  type RegisterRead,
  type RegisterRow,
  rowsMovedAfter,
  rowsOfReading,
  type SourceFile,
} from "../../contract.ts";
import { type Reading, registersOf } from "./world.ts";

export const HEAD = "Contributor,Amount,Filing ID\n";
export const csv = (...rows: readonly string[]): string => `${HEAD}${rows.map((row) => `${row}\n`).join("")}`;
export const ADA = "Ada Lane,100.00,F-1";
export const BEN = "Ben Stone,50.00,F-2";
export const CID = "Cid Moor,75.00,F-3";

export const filesOf = async (w: World, read: RegisterRead, who = "bo"): Promise<readonly SourceFile[]> =>
  (await w.done(who, filesOfRegister, { register: read.register, part: null, after: null, limit: 50 })).items;
type Which = "added" | "changed" | "behind" | "gone" | "not_found";
export const did = async (w: World, { reading }: Reading, which: Which) =>
  value(await rowsOfReading(registersOf(w), await w.as("bo"), reading, which, null, 50)).items;
export const written = (row: RegisterRow["latest"] | null, at = 1): string | null | undefined =>
  row?.cells[at]?.written;
export const rowNamed = async (w: World, first: Reading, name: string): Promise<RegisterRow> => {
  const found = (await did(w, first, "added")).find(({ row }) => written(row.latest, 0) === name);
  return found?.row ?? assert.fail(`no row of ${name}`);
};
export const countsOf = ({ compared }: Reading) => compared.rows;
export const NONE = { added: 0, changed: 0, gone: 0, notFound: 0, held: 0, behind: 0, passedOver: 0 };
/** What the feed tells. */
export const told = (w: World): readonly string[] =>
  rowsMovedAfter(registersOf(w), null, 1000).moved.map(({ did }) => did);
