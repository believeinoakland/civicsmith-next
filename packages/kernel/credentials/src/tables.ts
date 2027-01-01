// Credentials' tables in the head and the declaration the composition root binds. Every table is created by its first
// migration; a change to one ships with the next. No table holds a secret issued to anyone: each holds its digest. An
// outside secret is held only sealed.

import { AUTHORITY_PACKAGE } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE } from "@civicsmith/kernel-members";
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

function must<T, C extends string>(outcome: Outcome<T, C>, what: string): T {
  if (!outcome.ok) throw new TypeError(`credentials: ${what} refused (${outcome.code})`);
  return outcome.value;
}

const created = (statements: Migration["statements"], later: readonly Migration[]): readonly Migration[] => [
  { step: 1, statements },
  ...later,
];

// Purge clears the record's content. These tables hold who may act and the outside secrets a team or member acts with,
// which end by revocation, deactivation or destruction, so purge keeps every one of them. Those that hold a secret,
// sealed or not, or a digest one could be guessed against, never leave; a new copy issues its own.
const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  statements: Migration["statements"],
  later: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: created(statements, later),
    }),
    `the table ${name}`,
  );

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/kernel-credentials"), "the package's name");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Each member's password, as a salted derivation; kept also for a handle about to become a member's. */
export const PASSWORDS = table("passwords", "never", ["member"], (t) => [
  sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, salt TEXT NOT NULL, iterations INTEGER NOT NULL, hash TEXT NOT NULL,
    at TEXT NOT NULL)`,
]);

/** Sessions by the digest of their secret, each with whose computer it is on, its member's own or a shared one, and, since
 *  the second step, whether it began on a phone, a tablet or a computer, `NULL` where that wasn't told; an ended session
 *  keeps its row, so presenting it again says so. */
export const SESSIONS = table(
  "sessions",
  "never",
  ["session"],
  (t) => [
    sql`CREATE TABLE ${t} (session TEXT PRIMARY KEY, digest TEXT NOT NULL UNIQUE, member TEXT NOT NULL,
    computer TEXT NOT NULL, issued_at TEXT NOT NULL, used_at TEXT NOT NULL, ends_at TEXT NOT NULL, ended_at TEXT)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, ended_at)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN device TEXT`] }],
);

/** The browsers each member signed in from, by the digest of what the browser holds: the session begun there first and
 *  when, whether the member is told of it, when they last signed in there, and whether it counts as theirs for a reset
 *  link: 0 once a link that opens in any browser was spent, until they sign in there again. No place, address or
 *  browser's name. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const BROWSERS = table(
  "browsers",
  "never",
  ["digest", "member"],
  (t) => [
    sql`CREATE TABLE ${t} (digest TEXT NOT NULL, member TEXT NOT NULL, session TEXT NOT NULL, first_at TEXT NOT NULL,
    told INTEGER NOT NULL, used_at TEXT NOT NULL, PRIMARY KEY (digest, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, first_at)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN counts INTEGER NOT NULL DEFAULT 1`] }],
);

/** Reset links: each issued link's digest, its member, who issued it, when it lapses, and how it closed. */
export const RESET_LINKS = table("reset_links", "never", ["link"], (t) => [
  sql`CREATE TABLE ${t} (link TEXT PRIMARY KEY, digest TEXT NOT NULL UNIQUE, member TEXT NOT NULL,
    issued_by TEXT NOT NULL, issued_at TEXT NOT NULL, lapses_at TEXT NOT NULL, state TEXT NOT NULL, closed_by TEXT,
    closed_at TEXT)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, state)`,
]);

/** Recovery codes by digest; a spent or voided code keeps its row and is never accepted again. */
export const RECOVERY_CODES = table("recovery_codes", "never", ["digest"], (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, member TEXT NOT NULL, issued_at TEXT NOT NULL, spent_at TEXT)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, spent_at)`,
]);

/** Signing keys: each key once, to one member, with its status and who last set it. */
export const KEYS = table("keys", "administrators_only", ["signing_key"], (t) => [
  sql`CREATE TABLE ${t} (signing_key TEXT PRIMARY KEY, member TEXT NOT NULL, status TEXT NOT NULL, registered_by TEXT NOT NULL,
    at TEXT NOT NULL, status_by TEXT NOT NULL, status_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, at)`,
]);

/** Each approval of a signing key, by whom and when, which its revocation leaves standing. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const KEY_APPROVALS = table("key_approvals", "administrators_only", ["signing_key", "at"], (t) => [
  sql`CREATE TABLE ${t} (signing_key TEXT NOT NULL, member TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (signing_key, at))`,
  sql`CREATE INDEX ${t}_by_at ON ${t} (at)`,
]);

/** AI credentials, with their principal (a member, or `NULL` for the team), minter, scope and term. */
export const AI_CREDENTIALS = table("ai_credentials", "never", ["credential"], (t) => [
  sql`CREATE TABLE ${t} (credential TEXT PRIMARY KEY, principal TEXT,
    minted_by TEXT NOT NULL, scope TEXT NOT NULL, minted_at TEXT NOT NULL, expires_at TEXT NOT NULL,
    revoked_by TEXT, revoked_at TEXT)`,
  sql`CREATE INDEX ${t}_by_minter ON ${t} (minted_by, minted_at)`,
]);

/** The one live bearer of each AI credential, by the digest of what the assistant presents: a new one takes the place
 *  of the one before. */
export const BEARERS = table("bearers", "never", ["credential"], (t) => [
  sql`CREATE TABLE ${t} (credential TEXT PRIMARY KEY, digest TEXT NOT NULL UNIQUE, ends_at TEXT NOT NULL)`,
]);

/** Runs, one to a credential: the credential that opened each, its principal (a member, or `NULL` for the team), its
 *  context, by its kind and item (the empty text for a run over the record, which names none), and when it closed. */
export const RUNS = table("runs", "administrators_only", ["run"], (t) => [
  sql`CREATE TABLE ${t} (run TEXT PRIMARY KEY, credential TEXT NOT NULL UNIQUE, principal TEXT, kind TEXT NOT NULL,
    item TEXT NOT NULL, opened_at TEXT NOT NULL, closed_at TEXT)`,
]);

/** Refused attempts to sign in, recover, use a reset link or give a password again: each counted under the keyed digest
 *  of its account or of its caller's source, never the handle or the source itself. An attempt is counted as it starts
 *  and taken back if it is accepted; a row that can no longer count is dropped by the next attempt judged. */
export const ATTEMPTS = table("attempts", "never", ["attempt"], (t) => [
  sql`CREATE TABLE ${t} (attempt TEXT PRIMARY KEY, bucket TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_bucket ON ${t} (bucket, at)`,
]);

/** The security tally: how many attempts of a kind there were in an hour (counted from the epoch) from a country, the
 *  empty text for none said. It names nobody, no address and no time within the hour. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export const ATTEMPT_COUNTS = table("attempt_counts", "never", ["kind", "hour", "country"], (t) => [
  sql`CREATE TABLE ${t} (kind TEXT NOT NULL, hour INTEGER NOT NULL, country TEXT NOT NULL, count INTEGER NOT NULL,
    PRIMARY KEY (kind, hour, country))`,
  sql`CREATE INDEX ${t}_by_hour ON ${t} (hour)`,
]);

/** Counts of the tally whose country waits an hour for whether anybody gets into the account: which count, its country
 *  (`NULL` for none said, or taken away as somebody got in), and the account's keyed digest (that of no name for an
 *  attempt that named none). A row goes with the first count, renewal of a session or run of `attemptsWaiting` after its
 *  hour. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export const ATTEMPT_PLACES = table("attempt_places", "never", ["place"], (t) => [
  sql`CREATE TABLE ${t} (place TEXT PRIMARY KEY, kind TEXT NOT NULL, hour INTEGER NOT NULL, country TEXT,
    account TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_account ON ${t} (account)`,
  sql`CREATE INDEX ${t}_by_at ON ${t} (at)`,
]);

/** Outside secrets sealed for the packages that keep them: the owning package, its purpose, the member whose own each
 *  is (or `NULL` for the team's), what it is for, who kept it and when, when it was last replaced and by whom, and its
 *  nonce and encryption, both cleared when it is destroyed; then when, and by whom, or `NULL` where its member's
 *  deactivation destroyed it. `position` is the order kept. The key they are sealed under is never held here. */
export const SEALED_SECRETS = table("sealed_secrets", "never", ["secret"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, secret TEXT NOT NULL UNIQUE, owner TEXT NOT NULL,
    purpose TEXT NOT NULL, member TEXT, subject TEXT NOT NULL, kept_by TEXT NOT NULL, kept_at TEXT NOT NULL,
    replaced_at TEXT, replaced_by TEXT, nonce TEXT, sealed TEXT, destroyed_at TEXT, destroyed_by TEXT)`,
  sql`CREATE INDEX ${t}_by_owner ON ${t} (owner, position)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, destroyed_at)`,
]);

/** The key the attempts' digests are made under: drawn once, kept in one row, answered by no op. Unlike the key
 *  outside secrets are sealed under, it is held here in the clear. */
export const ATTEMPT_KEY = table("attempt_key", "never", ["slot"], (t) => [
  sql`CREATE TABLE ${t} (slot INTEGER PRIMARY KEY, secret TEXT NOT NULL)`,
]);

export const CREDENTIALS_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: [
    PASSWORDS,
    SESSIONS,
    BROWSERS,
    RESET_LINKS,
    RECOVERY_CODES,
    KEYS,
    KEY_APPROVALS,
    AI_CREDENTIALS,
    BEARERS,
    RUNS,
    ATTEMPTS,
    ATTEMPT_KEY,
    ATTEMPT_COUNTS,
    ATTEMPT_PLACES,
    SEALED_SECRETS,
  ],
  idKinds: [],
  dependsOn: [MEMBERS_PACKAGE.name, AUTHORITY_PACKAGE.name],
});

/** What the exported rows name: no file, text or history. A table that comes to name one states it here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CREDENTIALS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [KEYS.name]: SAYS_NOTHING,
    [KEY_APPROVALS.name]: SAYS_NOTHING,
    [RUNS.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
