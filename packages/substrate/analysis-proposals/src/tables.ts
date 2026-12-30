// The tables of what is proposed in analysis, in the meaning scope, under no project. Every row is team data a
// whole-store purge clears.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, key: string, statements: Migration["statements"]) =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [key],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Every proposal received from the work route, held apart under its own id until a member decides it: the request it
 *  answers (`null` for none), the capture it names (`null` where it is of no table's structure), who proposed it,
 *  whether as machine work, for whom (`null` where the call names no member) and in a run over which project (`null`
 *  for none), to those who see which alone it is told, when; and by whom it was taken up, when, why and what it made, a
 *  table by its stand-in; or its setting aside (as JSON: by whom, when and why). One taken up after it was set aside
 *  has both. The proposal, and how it was taken up, are in `HELD_JSON`. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table("proposal", "id", (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, capture TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, member TEXT, project TEXT, made_at TEXT NOT NULL, taken_by TEXT, taken_at TEXT, taken_reason TEXT, made TEXT, set_aside TEXT)`,
]);

/** By name, what stands behind a proposal, and behind what a member took up in one's place (`${id} uptake`), kept as each
 *  is written, since what it rests on can't be asked once a document is deleted: a document, a table by its stand-in,
 *  and whatever else `substrate/analysis` names as standing behind a recipe. And an id that is answered to nobody any
 *  more, with the documents that were deleted, or whose file gave way, as it went. */
export const BEHIND = table("behind", "holder", (t) => [
  sql`CREATE TABLE ${t} (holder TEXT NOT NULL, ref TEXT NOT NULL, PRIMARY KEY (holder, ref))`,
]);

/** What was proposed, and how it was taken up, which may be too long for one value of a row, which the store refuses past
 *  about 2 MB: each a JSON text in runs, by whose it is (`held.ts` says), the run's place in the text, and the run. */
export const HELD_JSON = table("held_json", "holder", (t) => [
  sql`CREATE TABLE ${t} (holder TEXT NOT NULL, seq INTEGER NOT NULL, run TEXT NOT NULL, PRIMARY KEY (holder, seq))`,
]);

/** How far this package has read the record's feed of what is expunged, and each expunged document, and each file of one
 *  that gave way, that it holds something of. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PROPOSAL,
  BEHIND,
  HELD_JSON,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
]);
