// The tables. No statement applies a call's sight, so every read does.
//
// What a project makes of a question, and the day on which a member asked to be reminded of a wait, never leave with a
// copy. Of the first the last position its feed gave alone does (`LAST`), so that a copy put back goes on from there.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: "question",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** What each project last told that it makes of each question. `told` is the project's own number of the change; a row
 *  stays, with `draws` 0, once the project draws on it no more, so that an earlier change that comes late is still
 *  known for one. `since` is when it began to draw, `null` while it doesn't. `begun` is when the question was asked or
 *  surfaced, by which a project's questions are listed newest first, `n` telling two of one instant apart. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export const DRAWING = table(
  "drawing",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, project TEXT NOT NULL, told INTEGER NOT NULL, draws INTEGER NOT NULL, since TEXT, begun TEXT NOT NULL, version TEXT, digest TEXT, concluded_by TEXT, concluded_at TEXT, claim TEXT, UNIQUE (question, project))`,
    sql`CREATE INDEX ${t}_project ON ${t} (project, draws, begun, n)`,
  ],
  { key: ["question", "project"] },
);
/** The feed of the questions of which some project came to make something else, each once, where it last did. It says
 *  of no project. */
export const MOVED = table(
  "moved",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL UNIQUE, at TEXT NOT NULL)`],
  { key: ["position"] },
);
/** The last position the feed gave. It leaves with a copy and no purge clears it, so none is ever given twice. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const LAST = table("last", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, position INTEGER NOT NULL)`], {
  key: ["name"],
  bundleColumn: null,
  exportClass: "exported",
  purge: "exempt",
});
/** The local day on which a member asked to be reminded of a wait. One whose wait has ended is nothing any more
 *  (`HeldWait.ended`). */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const REMINDER = table(
  "reminder",
  (t) => [
    sql`CREATE TABLE ${t} (wait TEXT NOT NULL, member TEXT NOT NULL, question TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (wait, member))`,
    sql`CREATE INDEX ${t}_member ON ${t} (member, day)`,
  ],
  { key: ["wait", "member"] },
);
/** The questions whose 30 days are over and which can't be deferred, each with the code of why, so that none is tried
 *  at every firing. */
export const PASSED_OVER = table(
  "passed_over",
  (t) => [sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, why TEXT NOT NULL)`],
  { key: ["question"] },
);
/** What this copy alone keeps of itself: that its drawings are to be told anew, and the secret that positions of a page
 *  are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  key: ["name"],
  bundleColumn: null,
  purge: "exempt",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([DRAWING, MOVED, LAST, REMINDER, PASSED_OVER, KEPT]);
