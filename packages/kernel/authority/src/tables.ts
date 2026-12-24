// Authority's tables in the head, the members' exposure, the project's id kind and the declaration the composition root
// binds. Every table is created by its first migration; a change to one ships with the next.
import { declareIdKind, type IdKind, type Outcome } from "@civicsmith/kernel-grammar";
import {
  declareExposure,
  declareTable,
  type ExportClass,
  type Exposure,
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

// Members are identity: purge keeps them, as it keeps every table of the roster and its governance.
// canon:szpcqh — A member is never deleted
export const MEMBERS = table({
  name: "members",
  mode: "mutable",
  key: ["member"],
  purge: "exempt",
  exportClass: "exported",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, active INTEGER NOT NULL, cover TEXT NOT NULL,
      administrator INTEGER NOT NULL, founder INTEGER NOT NULL, capabilities TEXT NOT NULL,
      pairing_member INTEGER, pairing_administrator INTEGER, invited_by TEXT, through TEXT NOT NULL,
      joined_at TEXT NOT NULL, status_by TEXT, status_at TEXT)`,
  ]).concat({
    // The instant of the member's latest deactivation, or `NULL` for a member never deactivated. A member kept before
    // this step takes the instant of their latest deactivation that the events (migrated first) hold.
    // canon:szpcqh — A member is never deleted
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN deactivated_at TEXT`,
      sql`UPDATE ${t} SET deactivated_at = (SELECT MAX(e.at) FROM ${MEMBER_EVENTS} e WHERE e.member = ${t}.member
        AND e.event = 'deactivated')`,
    ],
  }),
});

/** Each change to a member's status, as its own entry: who acted, the deciders of a vote and its reason. */
// canon:n7b2zp — Every change to a member's status records its actor
export const MEMBER_EVENTS = table({
  name: "member_events",
  mode: "append-only",
  key: ["entry"],
  purge: "exempt",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (entry TEXT NOT NULL, member TEXT NOT NULL, event TEXT NOT NULL, by TEXT NOT NULL,
      deciders TEXT, reason TEXT, at TEXT NOT NULL)`,
  ]).concat(placed),
});

// An invitation keeps only the digest of its secret, and loses even that once it is used or withdrawn.
// canon:f726xp — A used or leaked invitation link reveals nothing
export const INVITATIONS = table({
  name: "invitations",
  mode: "mutable",
  key: ["invitation"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (invitation TEXT PRIMARY KEY, digest TEXT, cover TEXT NOT NULL, capabilities TEXT NOT NULL,
      administrator INTEGER NOT NULL, invited_by TEXT NOT NULL, through TEXT NOT NULL, door TEXT,
      made_at TEXT NOT NULL, expires_at TEXT NOT NULL, state TEXT NOT NULL, closed_by TEXT, closed_at TEXT,
      member TEXT)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
    sql`CREATE INDEX ${t}_by_door ON ${t} (door, made_at)`,
  ]),
});

/** The founder's claim: the digest of the one-time password, and whether it is spent. One row at most. */
export const CLAIM = table({
  name: "claim",
  mode: "mutable",
  key: ["slot"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (slot INTEGER PRIMARY KEY, digest TEXT NOT NULL, spent INTEGER NOT NULL)`,
  ]),
});

// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
export const EXPERTISE = table({
  name: "expertise",
  mode: "append-only",
  key: ["entry"],
  purge: "exempt",
  exportClass: "exported",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (entry TEXT NOT NULL, member TEXT NOT NULL, label TEXT NOT NULL, label_key TEXT NOT NULL,
      event TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, label_key)`,
  ]),
});

/** An administrator's addition: its candidate (a member, or a cover to invite), who proposed it, and whether done. */
export const ADDITIONS = table({
  name: "additions",
  mode: "mutable",
  key: ["addition"],
  purge: "exempt",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (addition TEXT PRIMARY KEY, member TEXT, cover TEXT, proposed_by TEXT NOT NULL,
      state TEXT NOT NULL, made_at TEXT NOT NULL, closed_at TEXT, invitation TEXT)`,
  ]),
});

export const ENDORSEMENTS = table({
  name: "endorsements",
  mode: "mutable",
  key: ["addition", "voter"],
  purge: "exempt",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (addition TEXT NOT NULL, voter TEXT NOT NULL, at TEXT NOT NULL,
      PRIMARY KEY (addition, voter))`,
  ]),
});

/** Votes to remove an administrator; a carried removal closes its votes, which stay as the deciders' record. */
// canon:xnd1m9 — A removal is recorded with the deciders and a reason
export const REMOVAL_VOTES = table({
  name: "removal_votes",
  mode: "mutable",
  key: ["vote"],
  purge: "exempt",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: numbered((t) => [
    sql`CREATE TABLE ${t} (vote TEXT PRIMARY KEY, target TEXT NOT NULL, voter TEXT NOT NULL, reason TEXT NOT NULL,
      at TEXT NOT NULL, open INTEGER NOT NULL)`,
  ]),
});

/** How each member likes the interface: a row once they have chosen anything, `language` `NULL` while they chose none.
 *  They are the member's alone to read, so no export carries them. */
// canon:5eypw9 — Your account
export const MEMBER_SETTINGS = table({
  name: "member_settings",
  mode: "mutable",
  key: ["member"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, language TEXT, pace TEXT NOT NULL, theme TEXT NOT NULL,
      sounds INTEGER NOT NULL)`,
  ]),
});

// canon:yxpsw8 — Setup asks who holds the hosting account and records it
export const HOSTING = table({
  name: "hosting",
  mode: "append-only",
  key: ["entry"],
  purge: "exempt",
  exportClass: "exported",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (entry TEXT NOT NULL, holder TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
});

/** The website keys and the join link: each issued secret's digest, what its invitations carry, and whether live. */
export const DOORS = table({
  name: "doors",
  mode: "mutable",
  key: ["door"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (door TEXT PRIMARY KEY, kind TEXT NOT NULL, digest TEXT NOT NULL, capabilities TEXT NOT NULL,
      daily_cap INTEGER NOT NULL, days INTEGER NOT NULL, set_by TEXT NOT NULL, at TEXT NOT NULL,
      live INTEGER NOT NULL)`,
  ]),
});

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

/** A project's history of authority acts: sight settings, removals, ownership changes and rescues. */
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
  ]).concat(placed),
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

/** Each expunging that went on while a litigation hold stood, or could not be asked: the project it was asked of, if
 *  any, the ground, by whom and when, and never what was removed. `position` follows the clock. */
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
  // The events before the members, whose migration reads them.
  tables: [
    MEMBER_EVENTS,
    MEMBERS,
    INVITATIONS,
    CLAIM,
    EXPERTISE,
    MEMBER_SETTINGS,
    ADDITIONS,
    ENDORSEMENTS,
    REMOVAL_VOTES,
    HOSTING,
    DOORS,
    PROJECTS,
    PARTICIPANTS,
    HISTORY,
    OWNER_VOTES,
    REQUESTS,
    MARKS,
    UNDER_HOLD,
  ],
  idKinds: [PROJECT_ID],
  dependsOn: [],
});

export const MEMBERS_EXPOSURE: Exposure<"member" | "active" | "deactivated_at"> = must(
  declareExposure(
    PACKAGE_NAME,
    "head",
    MEMBERS,
    ["member", "active", "deactivated_at"],
    "credentials checks inside its own ops that a member exists and is active, without a call that would tell the caller, and refuses what it issued before their latest deactivation",
  ),
  "the members' exposure",
);

/** What the exported rows name: no file, text or history. A table that comes to name one states it here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AUTHORITY_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [MEMBERS.name]: SAYS_NOTHING,
    [MEMBER_EVENTS.name]: SAYS_NOTHING,
    [EXPERTISE.name]: SAYS_NOTHING,
    [ADDITIONS.name]: SAYS_NOTHING,
    [ENDORSEMENTS.name]: SAYS_NOTHING,
    [REMOVAL_VOTES.name]: SAYS_NOTHING,
    [HOSTING.name]: SAYS_NOTHING,
    [PROJECTS.name]: SAYS_NOTHING,
    [PARTICIPANTS.name]: SAYS_NOTHING,
    [HISTORY.name]: SAYS_NOTHING,
    [OWNER_VOTES.name]: SAYS_NOTHING,
    [REQUESTS.name]: SAYS_NOTHING,
    [MARKS.name]: SAYS_NOTHING,
    [UNDER_HOLD.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
