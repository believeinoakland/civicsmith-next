// This package's tables in the head, the members' exposure and the declaration the composition root binds. Every table is created by its first migration; a change to one ships with the next.
import type { Outcome } from "@civicsmith/kernel-grammar";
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

function must<T, C extends string>(outcome: Outcome<T, C>, what: string): T {
  if (!outcome.ok) throw new TypeError(`members: ${what} refused (${outcome.code})`);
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

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/kernel-members"), "the package's name");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// Members are identity: purge keeps them, as it keeps every table of the roster and its governance. This table leaves in
// the open, so `cover` is kept empty here: the covers are in `COVERS`. A row written before they were set apart, or put
// back from a copy taken before, holds its cover until `membersRebuild` moves it.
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

/** The cover an administrator gave each member, which leaves only in a complete copy, locked with the administrators'
 *  passphrases. A member without a row has none here; the founder has no row, since they go by their own handle.
 *  `given_by` and `given_at` say who gave it to somebody who was a member already, and are `NULL` for one that came
 *  with the member's invitation. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const COVERS = table({
  name: "covers",
  mode: "mutable",
  key: ["member"],
  purge: "exempt",
  exportClass: "leaves_locked",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, cover TEXT NOT NULL, given_by TEXT, given_at TEXT)`,
  ]),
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
      member TEXT, by_operator INTEGER NOT NULL)`,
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

/** An administrator's addition: its candidate (a member, or somebody to invite), who proposed it, and whether done. This
 *  table leaves in the open, so the cover of somebody to invite is in `CANDIDATES` and `cover` is kept empty here: two
 *  copies, from before they joined and after, would else tell whose it became. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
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

/** The cover of whoever an addition would invite, until they join. It never leaves, as their invitation doesn't, so in a
 *  copy put back such an addition is over, and is proposed anew. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const CANDIDATES = table({
  name: "candidates",
  mode: "mutable",
  key: ["addition"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: created((t) => [sql`CREATE TABLE ${t} (addition TEXT PRIMARY KEY, cover TEXT NOT NULL)`]),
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

/** Votes to remove an administrator; a carried removal closes its votes, which stay as the deciders' record. `open` is 1
 *  while a vote is open, 2 once its voter administers no more while another's vote on the same administrator is still
 *  open, and 0 once the vote on that administrator is over. One at 2 never counts again, but its reason can't go yet. */
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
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
  ]).concat({
    // Before this step a vote was 0 as soon as its voter administered no more. One cast on whoever faces an open vote, and
    // since they last ceased to administer by the events (migrated first), is taken as cast in that vote.
    // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
    step: 3,
    statements: (t) => [
      sql`UPDATE ${t} SET open = 2 WHERE open = 0 AND target IN (SELECT o.target FROM ${t} AS o WHERE o.open = 1)
        AND at > coalesce((SELECT MAX(e.at) FROM ${MEMBER_EVENTS} AS e WHERE e.member = ${t}.target
          AND e.event IN ('administrator_removed', 'stepped_down')), '')`,
    ],
  }),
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

/** Each expunging that went on while a litigation hold stood, or could not be asked: the ground, by whom and when, and
 *  never what was removed or about whom. `position` follows the clock. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table({
  name: "under_hold",
  mode: "append-only",
  key: ["position"],
  purge: "clear",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL,
      hold TEXT NOT NULL)`,
  ]),
});

export const MEMBERS_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  // The events before the members and the votes, whose migrations read them.
  tables: [
    MEMBER_EVENTS,
    MEMBERS,
    COVERS,
    INVITATIONS,
    CLAIM,
    EXPERTISE,
    MEMBER_SETTINGS,
    ADDITIONS,
    CANDIDATES,
    ENDORSEMENTS,
    REMOVAL_VOTES,
    HOSTING,
    DOORS,
    UNDER_HOLD,
  ],
  idKinds: [],
  dependsOn: [],
});

export const MEMBERS_EXPOSURE: Exposure<"member" | "active" | "administrator" | "deactivated_at"> = must(
  declareExposure(
    PACKAGE_NAME,
    "head",
    MEMBERS,
    ["member", "active", "administrator", "deactivated_at"],
    "credentials checks inside its own ops that a member exists and is active, and whether they administer the team, without a call that would tell the caller, and refuses what it issued before their latest deactivation",
  ),
  "the members' exposure",
);

/** What the exported rows name: no file, text or history. A table that comes to name one states it here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const MEMBERS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [MEMBERS.name]: SAYS_NOTHING,
    [MEMBER_EVENTS.name]: SAYS_NOTHING,
    [EXPERTISE.name]: SAYS_NOTHING,
    [ADDITIONS.name]: SAYS_NOTHING,
    [ENDORSEMENTS.name]: SAYS_NOTHING,
    [REMOVAL_VOTES.name]: SAYS_NOTHING,
    [HOSTING.name]: SAYS_NOTHING,
    [UNDER_HOLD.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
