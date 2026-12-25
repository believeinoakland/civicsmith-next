// The tables, in the corpus. A purge clears only the marks of the copies being taken, which ends them. Only that a
// copy was put back here travels; everything else says who chose, who opened, or what a part holds, sealed, and never
// leaves.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:xvmk0h — A source's records are exempt from purge and never leak
const tableOf = (
  purge: "clear" | "exempt",
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  steps: readonly Migration["statements"][],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge,
      exportClass,
      bundleColumn: null,
      migrations: steps.map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );
const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
): TableDeclaration => tableOf("exempt", name, exportClass, key, steps);

/** Each copy whose parts were asked for, and where they stand, but for a purge that ended it, which only `states.ts`
 *  tells. Of the making that stands: its number; how many pages each part has; the locks, in the order of the parts; how
 *  many rows each owner had ever expunged as it was made; which pages were given out, a byte for each; and whether it is
 *  made anew, `NULL` until that is settled. */
export const COPY = table("copy", "never", ["copy"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, copy TEXT NOT NULL UNIQUE, state TEXT NOT NULL, asked_at TEXT NOT NULL, until TEXT NOT NULL, making INTEGER NOT NULL DEFAULT 0, pages INTEGER, locks TEXT, expunged TEXT, given BLOB, anew INTEGER)`,
]);

/** A mark for each copy being taken, from the asking until `endParts`, which says nothing else. A purge of the whole store
 *  clears it, and so ends the copy in the purge's own transaction, whatever a clock says. */
export const UNDER_WAY = tableOf(
  "clear",
  "under_way",
  "never",
  ["copy"],
  [(t) => [sql`CREATE TABLE ${t} (copy TEXT PRIMARY KEY)`]],
);

/** The lock each member gave last for a copy. */
export const CHOICE = table("choice", "never", ["copy", "member"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, member TEXT NOT NULL, lock TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (copy, member))`,
]);

/** The pages made for a copy, sealed: those of the making that stands, and those of one that is going on. */
export const PAGE = table("page", "never", ["copy", "making", "part", "page"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, making INTEGER NOT NULL, part INTEGER NOT NULL, page INTEGER NOT NULL, sealed BLOB NOT NULL, PRIMARY KEY (copy, making, part, page))`,
]);

/** Each member who could see something that is in nobody's part of a copy, and since when that is known. */
export const STAYED_OUT = table("stayed_out", "never", ["copy", "member"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (copy, member))`,
]);

/** Each copy that was put back, here or in a Civicsmith this record has been through. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const PUT_BACK = table("put_back", "exported", ["copy"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, copy TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, taken TEXT NOT NULL, put_back TEXT NOT NULL)`,
]);

/** The pages of the parts put back, sealed, each with its part's lock, the making it is of, and how many parts and pages
 *  there are. A part's `state` tells one whose rows are back and whose pages still wait to be written over by chance;
 *  afterwards nothing tells it from one that is closed. */
export const PART_PAGE = table("part_page", "never", ["copy", "part", "page"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, part INTEGER NOT NULL, page INTEGER NOT NULL, making INTEGER NOT NULL, parts INTEGER NOT NULL, pages INTEGER NOT NULL, lock TEXT NOT NULL, state TEXT NOT NULL, sealed BLOB NOT NULL, PRIMARY KEY (copy, part, page))`,
  sql`CREATE INDEX ${t}_by_lock ON ${t} (copy, lock)`,
  sql`CREATE INDEX ${t}_by_state ON ${t} (state) WHERE state <> 'closed'`,
]);

/** Each member whose part of a copy put back is open, and since when: a part is open where a row here says so, and closed
 *  everywhere else. */
export const OPENED = table("opened", "never", ["copy", "member"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (copy, member))`,
]);

/** How many rows of a member's part couldn't be read here when they last opened it, of each that stays closed for that. */
export const UNREAD = table("unread", "never", ["copy", "member"], (t) => [
  sql`CREATE TABLE ${t} (copy TEXT NOT NULL, member TEXT NOT NULL, unread INTEGER NOT NULL, PRIMARY KEY (copy, member))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  COPY,
  UNDER_WAY,
  CHOICE,
  PAGE,
  STAYED_OUT,
  PUT_BACK,
  PART_PAGE,
  OPENED,
  UNREAD,
]);
