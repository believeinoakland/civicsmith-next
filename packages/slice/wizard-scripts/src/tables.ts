// The tables. What happened stands in append-only tables, words apart from it, so that words can be removed for good
// and what was done stays. Every script is the whole team's, so no row of one belongs to a bundle and no read of one
// applies a sight. A proposal of a run over a project is that project's thinking: its rows are the project's, and a purge
// of the project takes them.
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
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** One row a version: where it came from (`how`, and the three after it), how its words began where a machine wrote
 *  them first (`began`, as JSON), who wrote it and when. */
export const VERSION = table(
  "version",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT NOT NULL, version INTEGER NOT NULL, how TEXT NOT NULL, of_name TEXT, of_version INTEGER, began TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (script, version))`,
  ],
  { key: ["script", "version"] },
);
/** What each version says, as canonical JSON. The digest of the script of Civicsmith's it was copied from stands
 *  here, since it is a digest of these words and goes with them. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const BODY = table(
  "body",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT NOT NULL, version INTEGER NOT NULL, body TEXT NOT NULL, of_digest TEXT, PRIMARY KEY (script, version))`,
  ],
  { key: ["script", "version"] },
);
/** One row an act, numbered from 1 in each script. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT NOT NULL, n INTEGER NOT NULL, did TEXT NOT NULL, version INTEGER, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (script, n))`,
  ],
  { key: ["script", "n"] },
);
export const REASON = table(
  "reason",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT NOT NULL, n INTEGER NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (script, n))`,
  ],
  { key: ["script", "n"] },
);
/** Where each script stands, worked out from its versions and the acts on it (`standing.ts`). `begun` is the order
 *  it was begun in, by which lists go; `used_by` put the version in use there. */
export const STANDING = table(
  "standing",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT PRIMARY KEY, begun INTEGER NOT NULL, newest INTEGER NOT NULL, in_use INTEGER, used_by TEXT, approved INTEGER NOT NULL, retired INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_begun ON ${t} (begun)`,
  ],
  { mode: "mutable", derivedFrom: ["version", "act"] },
);
/** How many times each wizard was finished, Civicsmith's among them: a number and nothing else. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export const FINISHED = table(
  "finished",
  (t) => [sql`CREATE TABLE ${t} (wizard TEXT PRIMARY KEY, times INTEGER NOT NULL)`],
  { mode: "mutable" },
);
/** The script each request started from, where it did: a proposal that answers the request was written from its words. A
 *  row is taken back where the request reached nobody. */
export const ASKED = table("asked", (t) => [sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, script TEXT NOT NULL)`], {
  mode: "mutable",
});
/** The scripts that a version taken up from a proposal may say the words of: the one it was proposed for and the one its
 *  request started from, where they are others. Kept beside the version, since the proposal goes with its project. */
export const SOURCE = table(
  "source",
  (t) => [
    sql`CREATE TABLE ${t} (script TEXT NOT NULL, version INTEGER NOT NULL, source TEXT NOT NULL, PRIMARY KEY (script, version, source))`,
  ],
  { key: ["script", "version", "source"] },
);
/** One row a proposed script: the request it answers, the script it would be a new version of, whether a machine
 *  proposed it, and the project of the run it came from, each `null` where there is none. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, request TEXT, script TEXT, project TEXT, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["proposal"], bundleColumn: "project" },
);
/** What each proposal would have a script say, as canonical JSON. */
export const PROPOSED = table(
  "proposed",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT, body TEXT NOT NULL)`],
  { key: ["proposal"], bundleColumn: "project" },
);
/** One row a proposal decided: the script it became, or `null` where it was set aside. One taken up after that has a
 *  row of `TAKEN` beside it. A proposal is open while it has
 *  its text and no row here. */
export const DECISION = table(
  "decision",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT, script TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["proposal"], bundleColumn: "project" },
);
/** One row a proposal taken up after it was set aside: the script it became, by whom and when. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const TAKEN = table(
  "taken_after",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT, script TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["proposal"], bundleColumn: "project" },
);
export const ASIDE_REASON = table(
  "aside_reason",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT, reason TEXT NOT NULL)`],
  { key: ["proposal"], bundleColumn: "project" },
);
/** The removals that went on under a litigation hold, or while none could be asked of, each once, and never of what. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { mode: "mutable" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze(
  [VERSION, BODY, ACT, REASON, STANDING, FINISHED].concat([
    ASKED,
    SOURCE,
    PROPOSAL,
    PROPOSED,
    DECISION,
    TAKEN,
    ASIDE_REASON,
    UNDER_HOLD,
  ]),
);
