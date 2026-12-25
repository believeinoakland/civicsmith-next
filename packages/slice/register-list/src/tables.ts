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
 *  that nothing is said of a file the register has no more. `hosts` are those a redirect led to, and `headings` the
 *  file's, by both of which a limit on use is known. */
export const MEASURED = table(
  "measured",
  (t) => [
    sql`CREATE TABLE ${t} (register TEXT NOT NULL, file TEXT NOT NULL, sizes TEXT NOT NULL, hosts TEXT NOT NULL, headings TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (register, file))`,
  ],
  { key: ["register", "file"], bundleColumn: "register" },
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

export const TABLES: readonly TableDeclaration[] = Object.freeze([NAMED, STATED, MEASURED, LISTED, KEPT]);
