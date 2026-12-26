// The tables. What the profiles say of a register is asked of them at each use, so only the last they said is kept, for
// the day they say it no more.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Declared = Parameters<typeof declareTable>[0];
type Creating = Parameters<Declared["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Declared> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Who named a register, and when. Apart from what they said, so that it stays when their older words are expunged. */
export const NAMED = table(
  "named",
  (t) => [sql`CREATE TABLE ${t} (register TEXT PRIMARY KEY, by_actor TEXT NOT NULL, at TEXT NOT NULL)`],
  { key: ["register"], bundleColumn: "register" },
);
/** Everything that was ever said of a named register, whole, a row for each time; the last of them stands. The
 *  register's bundle holds no word of it, so this is the one place an expunging takes them from. */
export const STATED = table(
  "stated",
  (t) => [
    sql`CREATE TABLE ${t} (write_order INTEGER PRIMARY KEY, register TEXT NOT NULL, n INTEGER NOT NULL, said TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (register, n))`,
  ],
  { mode: "append-only", key: ["register", "n"], bundleColumn: "register" },
);
/** What asking a register's source came to, for each of its files, known by a digest of its address and its form, so
 *  that nothing is said of a file the register has no more: when it was last asked, whatever came of that, and the sizes
 *  it last came to, `NULL` before any. */
export const MEASURED = table(
  "measured",
  (t) => [
    sql`CREATE TABLE ${t} (register TEXT NOT NULL, file TEXT NOT NULL, asked TEXT NOT NULL, sizes TEXT, PRIMARY KEY (register, file))`,
  ],
  { key: ["register", "file"], bundleColumn: "register" },
);
/** The hosts a register's files were led to and the headings they were found with, by which a limit on use is known: each
 *  once, and none is ever taken off, so that no later answer and no correction of how a file is written ends a limit.
 *  `place` is a digest of the address it was asked for at, so a file at another address begins anew; `inside`, of
 *  headings alone, one of the file within an archive that had them; `mark` one of the rest. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const MET = table(
  "met",
  (t) => [
    sql`CREATE TABLE ${t} (register TEXT NOT NULL, place TEXT NOT NULL, mark TEXT NOT NULL, inside TEXT, host TEXT, headings TEXT, PRIMARY KEY (register, place, mark))`,
  ],
  { key: ["register", "place", "mark"], bundleColumn: "register" },
);
/** What the profiles last said of each register they list or listed, whole, and since when it was found gone from
 *  them, `NULL` while it is listed. */
export const LISTED = table("listed", (t) => [
  sql`CREATE TABLE ${t} (register TEXT PRIMARY KEY, said TEXT NOT NULL, gone_since TEXT)`,
]);
/** The secret that positions are sealed under. It never leaves the team. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([NAMED, STATED, MEASURED, MET, LISTED, KEPT]);
