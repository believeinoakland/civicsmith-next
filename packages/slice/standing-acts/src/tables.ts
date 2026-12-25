// The tables of standing acts, in the corpus. An act's bundle holds what a member asked, in every version; the row here
// holds where the act stands now, so that whatever is due is found without reading a document.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  exportClass: ExportClass,
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, derivedFrom: [], bundleColumn, migrations }),
    `the table ${name}`,
  );

/** Every act as it stands. `fields` is what its bundle says, as JSON; `recorded` is 0 while a stop the system made
 *  waits to be written to the bundle. `set_by` and `set_at`, who had it stand and since when, a sweep's last
 *  ratification, `null` while it doesn't stand; `standing`, how often it was set going; `set_ms`, when last, and
 *  `turned_ms`, its last turn since, from which the next is told; `hold_ms`, until when that is put off; `due`, its next
 *  turn, and `every_ms`, its interval; `untold`, that when it is due cannot be told; `never`, why it has none to come;
 *  `ended_ms`, the end of its last day; the five as its kind last answered. `blocked`, since when the browser of the
 *  member behind it is known to be unread. `taken_out`, how it was stopped. `counted_ms`, since when turns that pass are
 *  counted at the pace it has now; `missed`, those that passed before that, as JSON; `idle` gathers why, and `ask_ms` is
 *  when that is asked next. */
export const ACT = table(
  "act",
  "mutable",
  ["act"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, project TEXT, state TEXT NOT NULL, version TEXT NOT NULL, recorded INTEGER NOT NULL DEFAULT 1, fields TEXT NOT NULL, began TEXT, behind TEXT NOT NULL, behind_at TEXT NOT NULL, set_by TEXT, set_at TEXT, standing INTEGER NOT NULL DEFAULT 0, set_ms INTEGER NOT NULL, turned_ms INTEGER, hold_ms INTEGER, due INTEGER, every_ms INTEGER, untold INTEGER NOT NULL DEFAULT 0, never TEXT, ended_ms INTEGER, blocked INTEGER, taken_out TEXT, counted_ms INTEGER, missed TEXT, idle TEXT, ask_ms INTEGER)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (kind, due)`,
    sql`CREATE INDEX ${t}_by_ask ON ${t} (ask_ms)`,
    sql`CREATE INDEX ${t}_by_behind ON ${t} (behind)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ]),
);

/** What was done to each act, `n` counting those of the one act. `detail` is what goes with it, as JSON. An entry whose
 *  reason was expunged stands under the same number without it, written later. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ENTRY = table(
  "entry",
  "append-only",
  ["act", "n"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, n INTEGER NOT NULL, at TEXT NOT NULL, by TEXT, did TEXT NOT NULL, detail TEXT NOT NULL)`,
  ]),
);

/** Every pause of unattended fetching; the one with no `resumed_at` goes on. `expunged` is the ground its reason was
 *  expunged on. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export const PAUSE = table(
  "pause",
  "mutable",
  ["n"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT, resumed_by TEXT, resumed_at TEXT, expunged TEXT)`,
  ]),
);

/** The addresses at which a document the whole team could see was expunged, each as a digest alone, and when. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const CLOSED = table(
  "closed",
  "mutable",
  ["digest"],
  null,
  "administrators_only",
  created((t) => [sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, at TEXT NOT NULL)`]),
);

/** Each act that expunged words while a litigation hold stood, or could not be asked, and what that was asked of: never
 *  of what words. It is this copy's own, since who is told of it is. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  "mutable",
  ["position"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT, over TEXT, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
);

/** When every act was last gone over, and the last position given in the feed of what was expunged under a hold. */
export const REACHED = table(
  "reached",
  "mutable",
  ["name"],
  null,
  "never",
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([ACT, ENTRY, PAUSE, CLOSED, UNDER_HOLD, REACHED]);
