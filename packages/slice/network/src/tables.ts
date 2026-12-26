// Network's tables and the declaration the composition root binds. What was sealed is kept apart from what was opened:
// the first opens every seal, so it is for administrators alone and a purge clears it; the second is public.
import {
  type Actor,
  declareTable,
  type HeadScope,
  type Migration,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  sql,
} from "@civicsmith/kernel-store";
import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-network"), "the package's name");
const RECORD_NAME = "@civicsmith/kernel-record";

/** The version every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The actor of every write: the package itself, which no member's handle can spell. */
export const SYSTEM: Actor = must(parseActor(PACKAGE_NAME), "the package as an actor");

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

type Shape = { readonly bundleColumn?: string; readonly derivedFrom?: readonly string[] };

/** A table of what is sealed, or of the work of sealing it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
const sealing = (
  name: string,
  mode: "append-only" | "mutable",
  key: readonly string[],
  { bundleColumn, derivedFrom }: Shape,
  statements: Migration["statements"],
  later: readonly Migration[] = [],
) =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "clear",
      exportClass: "administrators_only",
      derivedFrom: derivedFrom ?? [],
      bundleColumn: bundleColumn ?? null,
      migrations: [...created(statements), ...later],
    }),
    `the table ${name}`,
  );

/** Where the reading of each feed stands: a team-wide scope's by its name, a project's by its id, and the published
 *  record's as `published`, that of the steps as `steps`, that of hypotheses and what was noticed as `understanding`,
 *  that of aspirations and goals as `aspirations`, that of cures as `cures`, those of actions and of their
 *  dates as `actions` and `dates`, and a project's of its drafts, of the
 *  evidence of their cases, of what was acknowledged and of its prepared cases by `drafts`, `evidence`, `checks` or
 *  `prepared` and its id; `null` for a project seen whose feed was not read yet. A copy made from an export reads them
 *  from their start. */
export const POSITIONS = sealing("positions", "mutable", [], { derivedFrom: [RECORD_NAME] }, (t) => [
  sql`CREATE TABLE ${t} (feed TEXT NOT NULL PRIMARY KEY, position TEXT)`,
]);

/** The lines of the week being gathered, and of the ended weeks after it while it waits, each with the record whose
 *  change gave it (`source`) and where that is kept. `projects` is a JSON list of those it counts for, `null` until the focus of a team-wide source is said;
 *  `gone` says that the source was deleted in that week, after which nothing changes it. */
export const GATHERED = sealing(
  "gathered",
  "mutable",
  [],
  { bundleColumn: "record", derivedFrom: [RECORD_NAME] },
  (t) => [
    sql`CREATE TABLE ${t} (week TEXT NOT NULL, place TEXT NOT NULL, source TEXT NOT NULL, record TEXT NOT NULL, kind TEXT NOT NULL, project TEXT, gone INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (week, source, record, kind))`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, record)`,
  ],
  [
    {
      step: 2,
      statements: (t) => [
        sql`DROP INDEX ${t}_by_project`,
        sql`ALTER TABLE ${t} RENAME COLUMN project TO projects`,
        sql`UPDATE ${t} SET projects = json_array(projects) WHERE projects IS NOT NULL`,
        sql`CREATE INDEX ${t}_by_record ON ${t} (record)`,
      ],
    },
  ],
);

/** Each record a purge cleared, as the feeds told of it: a version of a week read later may name one, and gives no
 *  line for it. It holds the id alone, as the record itself does, so a purge of that record leaves it. */
// canon:0c6kn6 — Purge
export const PURGED = sealing("purged", "mutable", [], { derivedFrom: [RECORD_NAME] }, (t) => [
  sql`CREATE TABLE ${t} (bundle TEXT NOT NULL PRIMARY KEY)`,
]);

/** A line of a project's sealed week, with its salt and its place in the project's tree. The digests beside it are kept
 *  and not made again, since a purge takes other lines of the tree away. */
// canon:0c6kn6 — Purge
export const LINES = sealing(
  "lines",
  "append-only",
  ["week", "project", "record", "kind"],
  { bundleColumn: "record" },
  (t) => [
    sql`CREATE TABLE ${t} (week TEXT NOT NULL, project TEXT NOT NULL, record TEXT NOT NULL, kind TEXT NOT NULL, salt TEXT NOT NULL, place INTEGER NOT NULL, beside BLOB NOT NULL)`,
    sql`CREATE INDEX ${t}_by_record ON ${t} (project, record)`,
  ],
);

/** The work of the weeks not sealed yet, as far as it is gathered, on what a package keeps as rows of its own, a step or
 *  a draft: each with its project, whose purge clears it. It holds no more than `ROW_LINES` does of a sealed week, and
 *  travels as that does, since the feeds it is read from never do (`gatherWorked`). */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const ROWS_GATHERED = sealing("rows_gathered", "mutable", [], { bundleColumn: "project" }, (t) => [
  sql`CREATE TABLE ${t} (week TEXT NOT NULL, project TEXT NOT NULL, record TEXT NOT NULL, PRIMARY KEY (week, project, record))`,
]);

/** The lines of a project's sealed week that name such a row, each as `LINES` holds one. They stand apart since no
 *  published case names one, so none is opened or told of, and since a purge clears them with their project. */
// canon:0c6kn6 — Purge
export const ROW_LINES = sealing(
  "row_lines",
  "append-only",
  ["week", "project", "record"],
  { bundleColumn: "project" },
  (t) => [
    sql`CREATE TABLE ${t} (week TEXT NOT NULL, project TEXT NOT NULL, record TEXT NOT NULL, salt TEXT NOT NULL, place INTEGER NOT NULL, beside BLOB NOT NULL)`,
  ],
);

/** A project's sealed week. Its place in the team's tree is `null` until the week is sealed whole. */
export const PROJECTS = sealing("projects", "mutable", [], {}, (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, week TEXT NOT NULL, root TEXT NOT NULL, salt TEXT NOT NULL, place INTEGER, beside BLOB, PRIMARY KEY (project, week))`,
  sql`CREATE INDEX ${t}_by_week ON ${t} (week)`,
]);

/** A week sealed: its row is written last, and after it nothing is added to that week. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const WEEKS = sealing("weeks", "append-only", ["week"], {}, (t) => [
  sql`CREATE TABLE ${t} (week TEXT NOT NULL, team TEXT NOT NULL, root TEXT NOT NULL, sealed_at TEXT NOT NULL)`,
]);

/** A sealed week's one timestamp. */
export const STAMPS = sealing("stamps", "append-only", ["week"], {}, (t) => [
  sql`CREATE TABLE ${t} (week TEXT NOT NULL, service TEXT NOT NULL, states TEXT NOT NULL, token BLOB NOT NULL)`,
]);

/** Single facts of the consumer's own, by name (`Mark`). */
export const MARKS = sealing("marks", "mutable", [], {}, (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL PRIMARY KEY, value TEXT NOT NULL)`,
]);

/** What is in the way of a piece of work, and until when it is not tried again. */
export const WAITS = sealing("waits", "mutable", [], {}, (t) => [
  sql`CREATE TABLE ${t} (work TEXT NOT NULL PRIMARY KEY, week TEXT, why TEXT, until TEXT NOT NULL, tries INTEGER NOT NULL)`,
]);

/** The published editions some week may still be opened for, with the week each was published in and the last week
 *  opened or passed over for it. */
export const EDITIONS = sealing("editions", "mutable", [], { derivedFrom: [PUBLICATION_PACKAGE.name] }, (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, project TEXT NOT NULL, week TEXT NOT NULL, published_at TEXT NOT NULL, through TEXT NOT NULL, PRIMARY KEY (case_id, edition))`,
]);

/** What was opened, each opening's text whole. It is public and never changes, so no purge clears it. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const OPENINGS = must(
  declareTable({
    name: "openings",
    mode: "append-only",
    key: ["case_id", "edition", "week", "part"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, week TEXT NOT NULL, part INTEGER NOT NULL, at TEXT NOT NULL, bytes INTEGER NOT NULL, text TEXT NOT NULL)`,
    ]),
  }),
  "the table openings",
);

export const NETWORK_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: Object.freeze([
    POSITIONS,
    GATHERED,
    PURGED,
    LINES,
    ROWS_GATHERED,
    ROW_LINES,
    PROJECTS,
    WEEKS,
    STAMPS,
    MARKS,
    WAITS,
    EDITIONS,
    OPENINGS,
  ]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    must(parsePackageName("@civicsmith/intake-attestations"), "attestations' name"),
    PUBLICATION_PACKAGE.name,
  ]),
});
