// This package's tables, in the corpus scope: the views asked for, and the files derived for them. Neither holds a
// member, or when one asked, and no row leaves with a team's copy.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  readonly purge: TableDeclaration["purge"];
  readonly bundleColumn: string | null;
};

// canon:h6t7f0 — Every change to a package's tables ships with its migration
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      ...kept,
      exportClass: "never",
      derivedFrom: [],
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** The view asked for of a file of a document, or of one that waits with an inbox item. `state` is `asked` until it is
 *  made; `doubted` while file safety is still to say whether the bytes read were the file's, `doubted_from` being when
 *  that reading began; `made`; or `none`. `due` is when it is next taken up, and while a run has it, when that run's
 *  `claim` ends. `digest` is the file of its bytes, from before that is put. It says neither who asked nor when. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const VIEW = table("view", { key: ["subject"], purge: "clear", bundleColumn: "document" }, (t) => [
  sql`CREATE TABLE ${t} (view_no INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT NOT NULL UNIQUE, document TEXT, item TEXT, file TEXT NOT NULL, bytes INTEGER NOT NULL, media_type TEXT, state TEXT NOT NULL, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, doubted_from INTEGER, failed TEXT, why TEXT, cause TEXT, shown TEXT, digest TEXT, size INTEGER)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);

/** Every derived file put and not yet removed, from when one that no view names may be removed, and until when one being
 *  put may still arrive, so that one removed meanwhile is removed again (`derived.ts`). A purge leaves it, so that the
 *  bytes a purge orphans are still found. */
export const DERIVED = table("derived_file", { key: ["digest"], purge: "exempt", bundleColumn: null }, (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, loose_from INTEGER NOT NULL, put_until INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([VIEW, DERIVED]);
