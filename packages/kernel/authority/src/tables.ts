// Authority's tables in the head, the project's id kind and the declaration the composition root
// binds. Every table is created by its first migration; a change to one ships with the next.
import { declareIdKind, type IdKind, type Outcome } from "@civicsmith/kernel-grammar";
import {
  declareTable,
  type ExportClass,
  type HeadScope,
  type Migration,
  type OwnerReadings,
  type PackageDeclaration,
  parsePackageName,
  SAYS_NOTHING,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import type { ProjectPrefix } from "../contract.ts";

function must<T, C extends string>(outcome: Outcome<T, C>, what: string): T {
  if (!outcome.ok) throw new TypeError(`authority: ${what} refused (${outcome.code})`);
  return outcome.value;
}

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

// The order rows were written in, which orders those of one instant. The number the engine keeps a row by is not in an
// export, so in a copy put back it would not order them as it did.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const numbered = (first: Migration["statements"]): readonly Migration[] => [
  ...created(first),
  {
    step: 2,
    statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN seq INTEGER`, sql`UPDATE ${t} SET seq = rowid`],
  },
];

// Words in an entry are expunged by removing its row and adding it again without them, since a row of an append-only
// table is never changed. `place` is the write order the entry first had, set on an entry whose words were expunged and
// on no other, so that it keeps its place among the rest.
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
const placed: Migration = { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN place INTEGER`] };

type Spec = {
  readonly name: string;
  readonly mode: "mutable" | "append-only";
  readonly key: readonly string[];
  readonly purge: "clear" | "exempt";
  readonly exportClass: ExportClass;
  readonly bundleColumn: string | null;
  readonly migrations: readonly Migration[];
};
const table = (spec: Spec): TableDeclaration => must(declareTable(spec), `the table ${spec.name}`);

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/kernel-authority"), "the package's name");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const PROJECT_ID: IdKind<ProjectPrefix> = must(declareIdKind("PROJ", "opaque", null, false), "the project id");

// A project's own rows are cleared with it by a purge of its bundle; the name is kept unique by the index, in every
// state of the project. `hidden_at` is when the project was last made hidden, its creation included, or `NULL` where it
// never was: the history holds no entry for a project hidden because its creation gave no setting.
// canon:vdfebq — A project's name is unique across the copy, in every state
// canon:b7323f — Name uniqueness is enforced where the record is written
export const PROJECTS = table({
  name: "projects",
  mode: "mutable",
  key: ["project"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL, sight TEXT NOT NULL,
      hidden_at TEXT, active INTEGER NOT NULL, forked_from TEXT, created_by TEXT NOT NULL, created_at TEXT NOT NULL,
      closed_by TEXT, closed_at TEXT, closed_reason TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_by_name ON ${t} (name_key)`,
    sql`CREATE INDEX ${t}_by_sight ON ${t} (sight, project)`,
  ])
    .concat({
      // When a member other than the project's creator first joined it (`null` while none has): from then on it is shared
      // work and never again its member's own hidden project.
      // canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN shared_at TEXT`],
    })
    .concat({
      // Why a project was closed stands in its history alone, where it can be expunged.
      // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
      step: 3,
      statements: (t) => [sql`ALTER TABLE ${t} DROP COLUMN closed_reason`],
    }),
});

export const PARTICIPANTS = table({
  name: "participants",
  mode: "mutable",
  key: ["project", "member"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, member TEXT NOT NULL, state TEXT NOT NULL, owner INTEGER NOT NULL,
      invited_by TEXT, at TEXT NOT NULL, joined_at TEXT, leave_comment TEXT, leave_at TEXT,
      PRIMARY KEY (project, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ]).concat({
    // The entry of the request to leave that stands, new with each, so that its comment's name never stands for another's.
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN leave_entry TEXT`,
      sql`UPDATE ${t} SET leave_entry = member || '@' || leave_at WHERE leave_at IS NOT NULL`,
    ],
  }),
});

/** A project's history of authority acts: sight settings, removals, ownership changes, rescues, closings and reopenings. */
// canon:16csfn — Only an owner sets a project's sight, as a recorded act
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
export const HISTORY = table({
  name: "history",
  mode: "append-only",
  key: ["project", "entry"],
  purge: "clear",
  exportClass: "administrators_only",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, entry TEXT NOT NULL, kind TEXT NOT NULL, member TEXT, by TEXT,
      deciders TEXT, reason TEXT, sight TEXT, at TEXT NOT NULL)`,
  ])
    .concat(placed)
    // Of an entry by which a member left or was removed, since when they had been joined, for their participant's row is
    // gone; `NULL` for one who had only been invited, and in every other entry.
    // canon:h6t7f0 — Every change to a package's tables ships with its migration
    .concat({ step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN joined_at TEXT`] }),
});

/** Open votes on a project's ownership; a carried change deletes them, its deciders kept in the history. */
export const OWNER_VOTES = table({
  name: "owner_votes",
  mode: "mutable",
  key: ["project", "kind", "target", "voter"],
  purge: "clear",
  exportClass: "administrators_only",
  bundleColumn: "project",
  migrations: numbered((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, voter TEXT NOT NULL,
      reason TEXT, at TEXT NOT NULL, PRIMARY KEY (project, kind, target, voter))`,
  ]),
});

/** The reasons given in votes to remove an owner that are still open, by voters who own the project no more: their votes
 *  are gone from the votes, and count no more. They go once nobody's vote on that owner stands. */
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
export const HELD_REASONS = table({
  name: "held_reasons",
  mode: "mutable",
  key: ["project", "entry"],
  purge: "clear",
  exportClass: "administrators_only",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, entry TEXT NOT NULL, target TEXT NOT NULL, voter TEXT NOT NULL,
      reason TEXT, at TEXT NOT NULL, PRIMARY KEY (project, entry))`,
  ]),
});

// A request's asking fields are written once, and its closing fields once, by the one statement that closes it.
// canon:q00jv7 — Requests and their answers are recorded and never edited
export const REQUESTS = table({
  name: "requests",
  mode: "mutable",
  key: ["request"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "project",
  migrations: numbered((t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, project TEXT NOT NULL, member TEXT NOT NULL, comment TEXT,
      at TEXT NOT NULL, state TEXT NOT NULL, answered_by TEXT, answer_comment TEXT, closed_at TEXT)`,
    sql`CREATE INDEX ${t}_by_asker ON ${t} (project, member)`,
  ]).concat({
    // Whether the comment, and the answer's, was expunged; `NULL` where it was not.
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    step: 3,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN comment_gone INTEGER`,
      sql`ALTER TABLE ${t} ADD COLUMN answer_gone INTEGER`,
    ],
  }),
});

/** What a project declares of itself: a counsel matter, its kinds of work, its stake; the latest entry of a kind
 *  governs. Exported whole, so that a copy restored from an export still knows a counsel matter for one. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const MARKS = table({
  name: "marks",
  mode: "append-only",
  key: ["project", "entry"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, entry TEXT NOT NULL, kind TEXT NOT NULL, value TEXT, reason TEXT,
      by TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (project, kind)`,
  ]).concat(placed),
});

/** Each expunging that went on while a litigation hold stood, or could not be asked: the project it was asked of,
 *  the ground, by whom and when, and never what was removed. `position` follows the clock. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table({
  name: "under_hold",
  mode: "append-only",
  key: ["position"],
  purge: "clear",
  exportClass: "administrators_only",
  bundleColumn: "project",
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT, ground TEXT NOT NULL, by TEXT NOT NULL,
      at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
});

export const AUTHORITY_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: [PROJECTS, PARTICIPANTS, HISTORY, OWNER_VOTES, HELD_REASONS, REQUESTS, MARKS, UNDER_HOLD],
  idKinds: [PROJECT_ID],
  dependsOn: [],
});

/** What the exported rows name: no file, text or history. A table that comes to name one states it here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AUTHORITY_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [PROJECTS.name]: SAYS_NOTHING,
    [PARTICIPANTS.name]: SAYS_NOTHING,
    [HISTORY.name]: SAYS_NOTHING,
    [OWNER_VOTES.name]: SAYS_NOTHING,
    [HELD_REASONS.name]: SAYS_NOTHING,
    [REQUESTS.name]: SAYS_NOTHING,
    [MARKS.name]: SAYS_NOTHING,
    [UNDER_HOLD.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
