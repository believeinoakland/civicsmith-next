// The tables. No statement applies a call's sight, so every read does. A row goes in a purge with the one bundle its
// table names, so what names two, as a setting aside names a project and what it is about, stands in a table for each,
// and is read only where both are held.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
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
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- a member's own, which nobody else reads and no export carries ----

export const MUTED_ITEM = table(
  "muted_item",
  (t) => [
    sql`CREATE TABLE ${t} (member TEXT NOT NULL, item TEXT NOT NULL, kind TEXT NOT NULL, subject_kind TEXT NOT NULL, subject TEXT NOT NULL, since TEXT NOT NULL, PRIMARY KEY (member, item))`,
  ],
  { bundleColumn: "subject", exportClass: "never" },
);
export const MUTED_KIND = table(
  "muted_kind",
  (t) => [
    sql`CREATE TABLE ${t} (member TEXT NOT NULL, case_id TEXT NOT NULL, kind TEXT NOT NULL, since TEXT NOT NULL, PRIMARY KEY (member, case_id, kind))`,
  ],
  { bundleColumn: "case_id", exportClass: "never" },
);
/** Every time a member put a case off, the latest of a case being the one in force until it is ended. */
export const SNOOZE = table(
  "snooze",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, member TEXT NOT NULL, case_id TEXT NOT NULL, until TEXT NOT NULL, at TEXT NOT NULL, ended INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, ended)`,
  ],
  { bundleColumn: "case_id", exportClass: "never" },
);
/** When a member last looked at a case; `''` for what has none. */
export const LOOKED = table(
  "looked",
  (t) => [
    sql`CREATE TABLE ${t} (member TEXT NOT NULL, case_id TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (member, case_id))`,
  ],
  { bundleColumn: "case_id", exportClass: "never" },
);

// ---- a project's settings aside ----

/** Each decision, whose latest for an item and a project stands: `did` is how it was set aside, or `taken_back`. */
export const ASIDE = table(
  "aside",
  (t) => [
    sql`CREATE TABLE ${t} (decision TEXT NOT NULL UNIQUE, project TEXT NOT NULL, did TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_actor ON ${t} (by_actor)`,
  ],
  { mode: "append-only", key: ["decision"], bundleColumn: "project" },
);
export const ASIDE_ITEM = table(
  "aside_item",
  (t) => [
    sql`CREATE TABLE ${t} (decision TEXT NOT NULL UNIQUE, item TEXT NOT NULL, kind TEXT NOT NULL, subject_kind TEXT NOT NULL, subject TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
  ],
  { mode: "append-only", key: ["decision"], bundleColumn: "subject" },
);
/** What an item held when it was decided: its instances, and what it rested on, such as the version of a flow. */
export const ASIDE_OVER = table(
  "aside_over",
  (t) => [
    sql`CREATE TABLE ${t} (decision TEXT NOT NULL, part TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, UNIQUE (decision, part, kind, id))`,
  ],
  { mode: "append-only", key: ["decision", "part", "kind", "id"], bundleColumn: "id" },
);

// ---- to-dos marked done ----

/** Each mark on a to-do that names no act of its own: `did` is `done`, or `taken_back`. */
export const DONE = table(
  "done",
  (t) => [
    sql`CREATE TABLE ${t} (mark TEXT NOT NULL UNIQUE, item TEXT NOT NULL, kind TEXT NOT NULL, subject_kind TEXT NOT NULL, subject TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
    sql`CREATE INDEX ${t}_by_actor ON ${t} (by_actor)`,
  ],
  { mode: "append-only", key: ["mark"], bundleColumn: "subject" },
);
/** The instances a to-do held for the member who marked it. */
export const DONE_OVER = table(
  "done_over",
  (t) => [sql`CREATE TABLE ${t} (mark TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, UNIQUE (mark, kind, id))`],
  { mode: "append-only", key: ["mark", "kind", "id"], bundleColumn: "id" },
);

// ---- tasks and checks ----

/** `capture` is the bytes whose issuer is asked of, the latest raised. `closed` is null, `resolved` or `aside`; of an
 *  authority task it is `resolved` only once the document came in again after a member decided it: until
 *  then, unless it was put aside, provenance alone says whether it is open. */
export const TASK = table(
  "task",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, task TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, subject_kind TEXT NOT NULL, subject TEXT NOT NULL, capture TEXT, assignee TEXT, made_at TEXT NOT NULL, closed TEXT, closed_by TEXT, closed_at TEXT)`,
    sql`CREATE INDEX ${t}_by_subject ON ${t} (subject, kind)`,
    sql`CREATE INDEX ${t}_by_closed ON ${t} (closed, closed_at)`,
  ],
  { key: ["task"], bundleColumn: "subject" },
);
export const TASK_PROJECT = table(
  "task_project",
  (t) => [sql`CREATE TABLE ${t} (task TEXT PRIMARY KEY, project TEXT NOT NULL)`],
  { key: ["task"], bundleColumn: "project" },
);
// canon:hrs5c3 — A task's history is append-only, and keeps who a task was taken from
export const TASK_LINE = table(
  "task_line",
  (t) => [
    sql`CREATE TABLE ${t} (task TEXT NOT NULL, line INTEGER NOT NULL, subject TEXT NOT NULL, at TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT, from_actor TEXT, to_actor TEXT, how TEXT, note TEXT, UNIQUE (task, line))`,
    sql`CREATE INDEX ${t}_by_actor ON ${t} (by_actor, did)`,
  ],
  { mode: "append-only", key: ["task", "line"], bundleColumn: "subject" },
);
/** The project that a line's task was routed by. */
export const LINE_PROJECT = table(
  "line_project",
  (t) => [
    sql`CREATE TABLE ${t} (task TEXT NOT NULL, line INTEGER NOT NULL, project TEXT NOT NULL, UNIQUE (task, line))`,
  ],
  { mode: "append-only", key: ["task", "line"], bundleColumn: "project" },
);
export const CHECK = table(
  "check_asked",
  (t) => [
    sql`CREATE TABLE ${t} (task TEXT PRIMARY KEY, subject TEXT NOT NULL, asked_by TEXT NOT NULL, at TEXT NOT NULL, expertise TEXT NOT NULL, note TEXT, reached INTEGER NOT NULL, says TEXT, words TEXT, said_at TEXT, said_expertise TEXT, said_confirmed INTEGER)`,
  ],
  { key: ["task"], bundleColumn: "subject" },
);
export const REACHED = table(
  "reached",
  (t) => [
    sql`CREATE TABLE ${t} (task TEXT NOT NULL, member TEXT NOT NULL, subject TEXT NOT NULL, PRIMARY KEY (task, member))`,
  ],
  { key: ["task", "member"], bundleColumn: "subject" },
);

// ---- work asked for ----

/** Each request for work, by who made it: its kind, the op that receives what comes of it, and how many things it names.
 *  How it ended is in `done`, as of any to-do that names no act of its own. One that was removed keeps this row alone,
 *  naming nothing, by which who asked is known for what came of it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const ASKED = table(
  "asked",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, request TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, receiver TEXT NOT NULL, asker TEXT NOT NULL, at TEXT NOT NULL, names INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_asker ON ${t} (asker, n)`,
  ],
  { key: ["request"] },
);
/** Each thing it names. A purge of one takes its row, and the request is then told to nobody. */
export const ASKED_OF = table(
  "asked_of",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (request, id))`,
    sql`CREATE INDEX ${t}_by_id ON ${t} (id)`,
  ],
  { key: ["request", "id"], bundleColumn: "id" },
);
/** What is asked, as its package said it, which may hold a member's words. */
export const ASKED_WHAT = table(
  "asked_what",
  (t) => [sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, ask TEXT NOT NULL, subject TEXT)`],
  { key: ["request"] },
);
/** Whose a request is: a line for each time somebody took it, let it go or passed it on, of which the last stands. One
 *  with no line, or let go, is its asker's until another takes it. */
export const ASKED_LINE = table(
  "asked_line",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT NOT NULL, line INTEGER NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, to_actor TEXT, at TEXT NOT NULL, PRIMARY KEY (request, line))`,
    sql`CREATE INDEX ${t}_by_actor ON ${t} (by_actor, did)`,
  ],
  { key: ["request", "line"] },
);
/** Each request that a member gave to the assistant, by their latest press: `mark` is that press's own, by which one that
 *  was refused takes back its own note alone. How the run stands is its owner's to say, and never here. */
export const ASKED_HANDED = table(
  "asked_handed",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, mark TEXT NOT NULL, PRIMARY KEY (request, by_actor))`,
  ],
  { key: ["request", "by_actor"] },
);
/** By which what is held of a document goes once it is expunged. */
export const EXPUNGED = declareExpungedTables();

// ---- how far provenance's queue was read ----

/** What was raised and dealt with, so that a queue read again from its start, as in a copy put back, doubles nothing. */
export const RAISED = table(
  "raised",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, capture TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (document, capture, at))`,
  ],
  { key: ["document", "capture", "at"], bundleColumn: "document" },
);
/** What was raised and could not be made a task yet, with how often it was tried and when it is tried next. */
export const UNMADE = table(
  "unmade",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, capture TEXT NOT NULL, at TEXT NOT NULL, project TEXT, tries INTEGER NOT NULL, next_at TEXT NOT NULL, PRIMARY KEY (document, capture, at))`,
  ],
  { bundleColumn: "document", exportClass: "never" },
);
/** The position in that queue, and the secret that positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  MUTED_ITEM,
  MUTED_KIND,
  SNOOZE,
  LOOKED,
  ASIDE,
  ASIDE_ITEM,
  ASIDE_OVER,
  DONE,
  DONE_OVER,
  TASK,
  TASK_PROJECT,
  TASK_LINE,
  LINE_PROJECT,
  CHECK,
  REACHED,
  ASKED,
  ASKED_OF,
  ASKED_WHAT,
  ASKED_LINE,
  ASKED_HANDED,
  EXPUNGED.read,
  EXPUNGED.gone,
  RAISED,
  UNMADE,
  KEPT,
]);
