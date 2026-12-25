// Operations' tables, in the corpus: what a watch, a named request or a sweep adds to its act, of which where it stands
// is `slice/standing-acts`'; its looks and its runs; and the proposals. No table keeps a word of a captured document.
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

/** What a watch or a request asks of its source beside its fields. `against` is the document looks are judged against,
 *  `against_key` the address it came from, and `against_from` the last look before it was taken for that. `own`, a
 *  watch's own frequency; the four of `ended`, its last day, and when that ends; `watching` and `degraded`, what the
 *  document judged against is; `quiet`, how many quiet looks in a row; `resume`, the address a turn cut short goes on
 *  from. */
export const SOURCE = table(
  "source",
  "mutable",
  ["act"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, project TEXT, against TEXT, against_key TEXT, against_from INTEGER NOT NULL DEFAULT 0, own TEXT, ended_day TEXT, ended_by TEXT, ended_at TEXT, ended_ms INTEGER, watching TEXT, degraded INTEGER NOT NULL DEFAULT 0, quiet INTEGER NOT NULL DEFAULT 0, resume INTEGER)`,
    sql`CREATE INDEX ${t}_by_against ON ${t} (against)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ]),
);

/** The addresses of a watch or a request, in the order tried. `fallback` is from when its archive fallback is due by
 *  the act's own looks, and `fallback_asked` whether it was asked for in this run of failures. */
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
export const ADDRESS = table(
  "address",
  "mutable",
  ["act", "place"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, fallback INTEGER, fallback_asked INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (act, place))`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (address_key)`,
    sql`CREATE INDEX ${t}_by_fallback ON ${t} (fallback)`,
  ]),
);

/** Every look at one address for a watch or a request: `found` is what it found, as JSON, and `word` that finding's
 *  name. `standing` is which of its act's standings it was made in. `settled` is written last. A look that waits is asked
 *  about again from `check_ms`. `served_ms` is when the source served what it met, or an archive took its copy of it. */
// canon:sygewt — Every look is recorded, including one that found nothing
export const LOOK = table(
  "look",
  "mutable",
  ["look"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (look INTEGER PRIMARY KEY, act TEXT NOT NULL, standing INTEGER NOT NULL, at TEXT NOT NULL, at_ms INTEGER NOT NULL, as_member TEXT NOT NULL, because TEXT NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, moved_to TEXT, route TEXT, word TEXT NOT NULL, found TEXT NOT NULL, against TEXT, document TEXT, is_new INTEGER NOT NULL DEFAULT 0, rendered INTEGER NOT NULL DEFAULT 0, flagged INTEGER NOT NULL DEFAULT 0, settled INTEGER NOT NULL, check_ms INTEGER, served_ms INTEGER)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, look)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (act, address_key, look)`,
    sql`CREATE INDEX ${t}_unsettled ON ${t} (settled, check_ms)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_against ON ${t} (against)`,
  ]),
);

/** The looks that found something new, each once, in the order they were settled. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export const NEWS = table(
  "news",
  "mutable",
  ["position"],
  "act",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, act TEXT NOT NULL, look INTEGER NOT NULL UNIQUE, news TEXT NOT NULL)`,
  ]),
);

/** The addresses of which a project's members expunged all of a watch, each as a digest alone, and when: no investigation
 *  stands one up again there until one of them asks. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const PUT_AWAY = table(
  "put_away",
  "mutable",
  ["project", "digest"],
  "project",
  "administrators_only",
  created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, digest TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, digest))`,
  ]),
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

/** Each run of a sweep. `turn` is whose turn of its sweep it is, as JSON; `check_ms`, when what waits in it is looked at again, and `fetch_ms` from when it has
 *  something to fetch or to match, `null` where all it has waits. */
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

/** Each link of a run that matched: `todo`, `asking`, `waiting` for its capture, `fetched` or `skipped`. */
// canon:1g9bz7 — What a sweep's run does
export const RUN_LINK = table(
  "run_link",
  "mutable",
  ["sweep", "n", "place"],
  "sweep",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (sweep TEXT NOT NULL, n INTEGER NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, page TEXT NOT NULL, state TEXT NOT NULL, why TEXT, moved_to TEXT, found TEXT, filed INTEGER NOT NULL DEFAULT 0, document TEXT, asked_ms INTEGER, PRIMARY KEY (sweep, n, place), UNIQUE (sweep, n, address_key))`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (sweep, n, state)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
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

/** The captures begun and not done, each for the look or the link it was asked for. `turn` is whose turn a look's was,
 *  and `served` how the copy came, once its end told it, both as JSON. */
export const OPEN = table(
  "open",
  "mutable",
  ["request"],
  "act",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, act TEXT NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, look INTEGER, n INTEGER, by TEXT NOT NULL, because TEXT NOT NULL, turn TEXT, asked_ms INTEGER NOT NULL, until_ms INTEGER, check_ms INTEGER NOT NULL, state TEXT NOT NULL, served TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, place)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_ms)`,
  ]),
);

/** Each proposal, apart from the acts: by whom, in which run, and how it was decided. */
// canon:3c03sk — Proposal
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["id"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, project TEXT, document TEXT, body TEXT NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, act TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
);

/** The documents whose watching a project's owner declined, with why. */
export const DECLINED = table(
  "declined",
  "append-only",
  ["document", "project"],
  "project",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, project TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
  ]),
);

/** How far operations has read the feeds of the packages below, and the last position given in its own. */
export const REACHED = table(
  "reached",
  "mutable",
  ["name"],
  null,
  "never",
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SOURCE,
  ADDRESS,
  LOOK,
  NEWS,
  PUT_AWAY,
  SWEEP,
  RUN,
  RUN_PAGE,
  RUN_LINK,
  SWEPT,
  OPEN,
  PROPOSAL,
  DECLINED,
  REACHED,
]);
