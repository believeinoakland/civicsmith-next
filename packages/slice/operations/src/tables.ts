// Operations' tables, in the corpus: what a watch or a named request adds to its act, of which where it stands is
// `slice/standing-acts`'; its looks; and what is news. No table keeps a word of a captured document.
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
 *  about again from `check_ms`. `served_ms` is when the source served what it met, or an archive took its copy of it; and
 *  where a capture that went on by itself brought nothing, when that was known. `told` is whether the look told the
 *  document it was judged against of a change or a removal, and `told_before` the version served just before that it
 *  told so. */
// canon:sygewt — Every look is recorded, including one that found nothing
export const LOOK = table(
  "look",
  "mutable",
  ["look"],
  "act",
  "exported",
  created(
    (t) => [
      sql`CREATE TABLE ${t} (look INTEGER PRIMARY KEY, act TEXT NOT NULL, standing INTEGER NOT NULL, at TEXT NOT NULL, at_ms INTEGER NOT NULL, as_member TEXT NOT NULL, because TEXT NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, moved_to TEXT, route TEXT, word TEXT NOT NULL, found TEXT NOT NULL, against TEXT, document TEXT, is_new INTEGER NOT NULL DEFAULT 0, rendered INTEGER NOT NULL DEFAULT 0, flagged INTEGER NOT NULL DEFAULT 0, settled INTEGER NOT NULL, check_ms INTEGER, served_ms INTEGER)`,
      sql`CREATE INDEX ${t}_by_act ON ${t} (act, look)`,
      sql`CREATE INDEX ${t}_by_address ON ${t} (act, address_key, look)`,
      sql`CREATE INDEX ${t}_unsettled ON ${t} (settled, check_ms)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
      sql`CREATE INDEX ${t}_by_against ON ${t} (against)`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN told INTEGER NOT NULL DEFAULT 0`,
      sql`ALTER TABLE ${t} ADD COLUMN told_before TEXT`,
      // Until now a look told what it flagged, of the version it was judged against and the one served just before.
      sql`UPDATE ${t} AS l SET told = 1, told_before = (SELECT CASE WHEN b.document IN (l.document, l.against) THEN NULL ELSE b.document END FROM ${t} b WHERE b.act = l.act AND b.address_key = l.address_key AND b.look < l.look AND b.document IS NOT NULL AND b.route IS NOT 'archive' ORDER BY b.look DESC LIMIT 1) WHERE flagged = 1`,
    ],
  ),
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

/** The captures begun and not done, each for the look it was asked for. `turn` is whose turn that was, and `served` how
 *  the copy came, once its end told it, both as JSON. */
export const OPEN = table(
  "open",
  "mutable",
  ["request"],
  "act",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, act TEXT NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, look INTEGER, by TEXT NOT NULL, because TEXT NOT NULL, turn TEXT NOT NULL, asked_ms INTEGER NOT NULL, until_ms INTEGER, check_ms INTEGER NOT NULL, state TEXT NOT NULL, served TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, place)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_ms)`,
  ]),
);

/** The documents whose watching a project's owner declined: by whom and when. Why stands in `DECLINED_WHY`, since these
 *  rows can't be changed and an expunging of the document takes the reason alone; `reason` is empty here. */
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

/** Why an owner declined to have a document watched; no row once that was expunged, by itself or with the document. */
export const DECLINED_WHY = table(
  "declined_why",
  "mutable",
  ["document", "project"],
  "project",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, project TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, project))`,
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
  OPEN,
  DECLINED,
  DECLINED_WHY,
  REACHED,
]);
