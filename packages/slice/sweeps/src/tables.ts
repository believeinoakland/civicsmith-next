// Sweeps' tables, in the corpus: what a sweep adds to its act, of which where it stands is `slice/standing-acts`'; its
// runs, with their pages and links, and what it filed; and the proposals. Which words of a captured document they keep,
// and for how long, is said at `SWEEPS_PACKAGE`.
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

/** Since when each sweep is held at its ceiling, `null` while it is not. */
// canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
export const SWEEP = table(
  "sweep",
  "mutable",
  ["sweep"],
  "sweep",
  "exported",
  created((t) => [sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, sweep TEXT NOT NULL UNIQUE, held_since TEXT)`]),
);

/** Each run of a sweep. `turn` is whose turn of its sweep it is, as JSON; `check_ms`, when what waits in it is looked at
 *  again; and `fetch_ms`, from when it has something to fetch or to match, `null` where all it has waits. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export const RUN = table(
  "run",
  "mutable",
  ["sweep", "n"],
  "sweep",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (sweep TEXT NOT NULL, n INTEGER NOT NULL, began TEXT NOT NULL, as_member TEXT NOT NULL, version TEXT NOT NULL, turn TEXT NOT NULL, links INTEGER NOT NULL DEFAULT 0, cut_links INTEGER NOT NULL DEFAULT 0, matched INTEGER NOT NULL DEFAULT 0, asked INTEGER NOT NULL DEFAULT 0, ended TEXT, cut TEXT, anomaly TEXT, fetch_ms INTEGER, check_ms INTEGER, PRIMARY KEY (sweep, n))`,
    sql`CREATE INDEX ${t}_open ON ${t} (ended, fetch_ms)`,
  ]),
);

/** Each listing page of a run: what looking at it found and by which route, whether its links were read, and how many
 *  of them were matched so far, a long list being matched over several goes. */
export const RUN_PAGE = table(
  "run_page",
  "mutable",
  ["sweep", "n", "place"],
  "sweep",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (sweep TEXT NOT NULL, n INTEGER NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, moved_to TEXT, found TEXT, word TEXT, route TEXT, document TEXT, read TEXT NOT NULL, links INTEGER NOT NULL DEFAULT 0, matched INTEGER NOT NULL DEFAULT 0, asked_ms INTEGER, PRIMARY KEY (sweep, n, place))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Each link of a run that matched, by its `state`: `todo`, `asking`, `waiting` for its capture, `fetched` or `skipped`.
 *  `words` are the link's own, each with the listing page that has them, as JSON, until it is fetched or skipped; `later` is what the `document` that it was skipped for says
 *  of how settled its data is, as JSON (`SettledSo`). */
// canon:1g9bz7 — What a sweep's run does
export const RUN_LINK = table(
  "run_link",
  "mutable",
  ["sweep", "n", "place"],
  "sweep",
  "exported",
  created(
    (t) => [
      sql`CREATE TABLE ${t} (sweep TEXT NOT NULL, n INTEGER NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, page TEXT NOT NULL, state TEXT NOT NULL, why TEXT, moved_to TEXT, found TEXT, route TEXT, filed INTEGER NOT NULL DEFAULT 0, document TEXT, asked_ms INTEGER, PRIMARY KEY (sweep, n, place), UNIQUE (sweep, n, address_key))`,
      sql`CREATE INDEX ${t}_by_state ON ${t} (sweep, n, state)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN words TEXT`, sql`ALTER TABLE ${t} ADD COLUMN later TEXT`],
  ),
);

/** What each sweep knows of every link that ever matched: the order it first met it (`seq`); when it last asked for it;
 *  whether it filed it, and the document while that is held; what the sweep said, as a digest, when its file was of a
 *  format it doesn't take; and how many times in a row it could not be had, since when, our own holds not counted. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const SWEPT = table(
  "swept",
  "mutable",
  ["sweep", "address_key"],
  "sweep",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, sweep TEXT NOT NULL, address_key TEXT NOT NULL, asked_ms INTEGER, filed INTEGER NOT NULL DEFAULT 0, document TEXT, refused_fields TEXT, failed INTEGER NOT NULL DEFAULT 0, failed_ms INTEGER, UNIQUE (sweep, address_key))`,
    sql`CREATE INDEX ${t}_filed ON ${t} (sweep, filed)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** The captures of a run that go on by themselves, each for the page or the link it was asked for: a page's place is told
 *  apart by being below zero. `served` is how the copy came, once its end told it, as JSON. */
export const OPEN = table(
  "open",
  "mutable",
  ["request"],
  "sweep",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, sweep TEXT NOT NULL, n INTEGER NOT NULL, place INTEGER NOT NULL, check_ms INTEGER NOT NULL, served TEXT)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_ms)`,
  ]),
);

/** Each proposal, apart from the acts: by whom, in which run, and how it was decided: taken up, set aside, or both of
 *  one taken up after it was set aside. `theirs` says which of its words whoever took it up left as they were, as JSON
 *  (`theirsIn`), so that those are theirs. */
// canon:3c03sk — Proposal
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["id"],
  "project",
  "never",
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, project TEXT, document TEXT, body TEXT NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, act TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN theirs TEXT`],
  ),
);

/** Each time that an AI's words went, once something it had read was expunged, while a litigation hold stood or could not
 *  be asked, for the package that keeps the holds. A position is the clock's millisecond, or one past the last where that
 *  is later, so that it goes on past every one given before in a copy put back, where this table is empty. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  "mutable",
  ["position"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
);

/** How far sweeps has read the feeds of the packages below, and when it last went over those in force; and by each
 *  document expunged (`expungedMark`), from when the hold on the whole team is asked of an AI's words about it. */
export const REACHED = table(
  "reached",
  "mutable",
  ["name"],
  null,
  "never",
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SWEEP,
  RUN,
  RUN_PAGE,
  RUN_LINK,
  SWEPT,
  OPEN,
  PROPOSAL,
  UNDER_HOLD,
  REACHED,
]);
