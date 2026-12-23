// Fetch's tables, in the corpus scope: what it learned of hosts and addresses, whose browser is whose, what is open for a short time, and what others can check a capture by. None holds a byte of a document.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

type Kept = {
  readonly key: readonly string[];
  readonly exportClass: ExportClass;
  readonly purge?: "clear" | "exempt";
  readonly mode?: "mutable" | "append-only";
  readonly bundleColumn?: string;
};

const table = (name: string, kept: Kept, migrations: readonly Migration[]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: kept.mode ?? "mutable",
      key: kept.key,
      purge: kept.purge ?? "clear",
      exportClass: kept.exportClass,
      derivedFrom: [],
      bundleColumn: kept.bundleColumn ?? null,
      migrations,
    }),
    `the table ${name}`,
  );

// ---- hosts ----

/** Each host met: the figure the founder or the operator set for it, and by which of the two; until when it is left
 *  alone and after which refusal; and how many times in a row it has refused. */
// canon:pn1b6y — A cool-off survives a purge of the record
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
export const HOST = table(
  "host",
  { key: ["host"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (host TEXT PRIMARY KEY, appetite REAL, set_by TEXT, held_until INTEGER NOT NULL DEFAULT 0, held_after TEXT, refusals INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_hold ON ${t} (held_until)`,
  ]),
);

/** Each host's allowance: how many requests it still holds and when that was counted, when the last admitted request
 *  goes out, and the jitter drawn for the gap after it. `spent_on` is `documents`, what this package asks for by its
 *  own pace, or `all`, which counts the requests of a service declared on the same host too. */
// canon:y0zxhv — How a fetch is admitted
export const ALLOWANCE = table(
  "allowance",
  { key: ["host", "spent_on"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (host TEXT NOT NULL, spent_on TEXT NOT NULL, tokens REAL NOT NULL, counted INTEGER NOT NULL, last_out INTEGER NOT NULL, jitter REAL NOT NULL, PRIMARY KEY (host, spent_on))`,
  ]),
);

// ---- members ----

/** Each member's own browser identification as last read, `null` for a browser that presents none, and the hints it
 *  sent beside it, as JSON. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export const BROWSER = table(
  "browser",
  { key: ["member"], exportClass: "never" },
  created(
    (t) => [sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, identification TEXT, read_at TEXT NOT NULL)`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN hints TEXT NOT NULL DEFAULT '[]'`],
  ),
);

/** The name of the browser kept for each member, drawn at random. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const OWNER = table(
  "owner",
  { key: ["member"], exportClass: "never", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, drawn_at TEXT NOT NULL)`,
  ]),
);

/** Each place a member began to sign in at: the site and whose account; what the source charges, as they stated it; how
 *  they are known there, once that was learned; and when they last began. What is remembered there is the browser's own
 *  to keep, sealed, and to say. A login that was kept before by the main program opens nothing here, so its entry
 *  goes. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const LOGIN = table(
  "login",
  { key: ["member", "site", "whose"], exportClass: "never", purge: "exempt" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (login TEXT PRIMARY KEY, host TEXT NOT NULL, member TEXT, kind TEXT NOT NULL, charge TEXT, given_by TEXT NOT NULL, given TEXT NOT NULL, withdrawn TEXT)`,
    ],
    (t) => [
      sql`DROP TABLE ${t}`,
      sql`CREATE TABLE ${t} (member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, charge TEXT, way TEXT, begun_at TEXT NOT NULL, PRIMARY KEY (member, site, whose))`,
      sql`CREATE INDEX ${t}_by_site ON ${t} (site, whose)`,
    ],
  ),
);

/** Each sign-in under way, by its ticket's digest: the member and the session it was begun in, and until when it can be
 *  joined. */
export const SIGN_IN = table(
  "sign_in",
  { key: ["ticket"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (ticket TEXT PRIMARY KEY, member TEXT NOT NULL, session TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

/** Each opening made for a run, by its digest: whose, where, for which run and until when. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const OPENING = table(
  "opening",
  { key: ["opening"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (opening TEXT PRIMARY KEY, member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, run TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

/** What of a member's browser is to be destroyed and is not yet confirmed to be: one place, or, with no site, the
 *  whole. `due` says when it is next asked for. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const FORGETTING = table(
  "forgetting",
  { key: ["owner", "site", "whose"], exportClass: "never", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (owner TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, PRIMARY KEY (owner, site, whose))`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
  ]),
);

/** The place each document captured signed in came through, by which its expunging forgets it. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const HELD_PLACE = table(
  "held_place",
  { key: ["document", "member", "site", "whose"], exportClass: "never", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, PRIMARY KEY (document, member, site, whose))`,
  ]),
);

/** Each fetch a member began in their own browser and has not handed over, by its ticket's digest. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const HAND_OVER = table(
  "hand_over",
  { key: ["ticket"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (ticket TEXT PRIMARY KEY, address TEXT NOT NULL, member TEXT NOT NULL, began TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

// ---- pages ----

/** Each visit: the page's address, the member, until when, the address it was served from, which tells whether over a
 *  protected connection, the hosts found on the way to it to offer no https, as JSON, and, where an archive served the page, the instant and the address of its copy. */
// canon:y0zxhv — How a fetch is admitted
export const VISIT = table(
  "visit",
  { key: ["visit"], exportClass: "never" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (visit TEXT PRIMARY KEY, address TEXT NOT NULL, member TEXT NOT NULL, until_ms INTEGER NOT NULL, copied TEXT, original TEXT)`,
      sql`CREATE INDEX ${t}_by_end ON ${t} (until_ms)`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN served_from TEXT NOT NULL DEFAULT ''`,
      sql`UPDATE ${t} SET served_from = address`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN open_hosts TEXT NOT NULL DEFAULT '[]'`],
    // A visit's hosts of before become the address its page came from, where that is one over http.
    (t) => [
      sql`ALTER TABLE ${t} RENAME COLUMN open_hosts TO open_at`,
      sql`UPDATE ${t} SET open_at = CASE WHEN served_from LIKE 'http:%' THEN json_array(served_from) ELSE '[]' END`,
    ],
  ),
);

// ---- what asking came to ----

/** Each route asked for a document, in order. `key` is the form two addresses are compared in. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const ATTEMPT = table(
  "attempt",
  { key: ["position"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL, address TEXT NOT NULL, route TEXT NOT NULL, outcome TEXT NOT NULL, reason TEXT, moved_to TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (key)`,
  ]),
);

/** What asking each address' publisher has come to since it last served. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export const REACH = table(
  "reach",
  { key: ["key"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT PRIMARY KEY, failures INTEGER NOT NULL, first_failure TEXT, held INTEGER NOT NULL, last_served TEXT)`,
  ]),
);

// ---- what archives hold ----

/** Each row read of an archive's index, for an address or a folder, and when it was first read. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const INDEX_ROW = table(
  "index_row",
  { key: ["archive", "key", "archived_at", "original", "digest"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (archive TEXT NOT NULL, key TEXT NOT NULL, original TEXT NOT NULL, archived_at TEXT NOT NULL, status INTEGER, media_type TEXT, digest TEXT NOT NULL, revisit INTEGER NOT NULL, read_at TEXT NOT NULL, PRIMARY KEY (archive, key, archived_at, original, digest))`,
  ]),
);

/** The same rows of each address a document is held from, by the document: only these leave, and none says when it was
 *  read. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const HELD_INDEX_ROW = table(
  "held_index_row",
  {
    key: ["document", "archive", "archived_at", "original", "digest"],
    exportClass: "exported",
    bundleColumn: "document",
  },
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, archive TEXT NOT NULL, original TEXT NOT NULL, archived_at TEXT NOT NULL, status INTEGER, media_type TEXT, digest TEXT NOT NULL, revisit INTEGER NOT NULL, PRIMARY KEY (document, archive, archived_at, original, digest))`,
  ]),
);

/** The times an archive's index has been read for: after `since` (empty for the beginning) up to `until_at`. `whole` is
 *  0 where the archive listed more than was taken. */
export const INDEX_READ = table(
  "index_read",
  { key: ["archive", "key", "until_at", "since"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (archive TEXT NOT NULL, key TEXT NOT NULL, since TEXT NOT NULL, until_at TEXT NOT NULL, whole INTEGER NOT NULL, PRIMARY KEY (archive, key, until_at, since))`,
  ]),
);

/** The addresses a document is held from, by which an index row may leave. */
export const HELD_ADDRESS = table(
  "held_address",
  { key: ["key", "document"], exportClass: "never", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT NOT NULL, document TEXT NOT NULL, PRIMARY KEY (key, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

// ---- what others can check a capture by ----

/** Every setting of the team's for archive saves, in order. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const SAVING = table(
  "saving",
  { key: ["turn"], exportClass: "exported", purge: "exempt", mode: "append-only" },
  created((t) => [
    sql`CREATE TABLE ${t} (turn INTEGER NOT NULL, saves INTEGER NOT NULL, set_by TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** What is wanted of each capture, for each document it came at, and how it stands: `owed`, `held`, `left` once the
 *  last try failed or while only a member's own act asks for it, or `ended` by the team's setting. `kind` tells three
 *  timestamps apart: `given_timestamp` for the coming in of material a person gave, `day_end_timestamp` for the end of
 *  that day, and `timestamp` for every other arrival and for a member's own later act. `because` is `always` for a
 *  timestamp, `asked` where a member asked for the save, `setting` where the setting alone did. `since` orders what
 *  waits, and `due` says when it may next be asked for. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const WANTED = table(
  "wanted",
  { key: ["capture", "kind", "document"], exportClass: "exported", bundleColumn: "document" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (capture TEXT NOT NULL, kind TEXT NOT NULL, document TEXT NOT NULL, because TEXT NOT NULL, asked TEXT NOT NULL, state TEXT NOT NULL, since INTEGER NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, ended TEXT, PRIMARY KEY (capture, kind, document))`,
      sql`CREATE INDEX ${t}_by_due ON ${t} (state, due)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
    // Which arrival an earlier one was for was not recorded, so it counts as a person's, which is never shown for theirs.
    (t) => [sql`UPDATE ${t} SET kind = 'given_timestamp' WHERE kind = 'timestamp' AND asked = 'at_capture'`],
  ),
);

/** Why no save was asked at the acts that captured something one could have been asked of: a member declined at one, or
 *  one that left it to the team's setting found it off. */
export const UNSAVED = table(
  "unsaved",
  { key: ["capture", "document"], exportClass: "exported", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, setting_off INTEGER NOT NULL, PRIMARY KEY (capture, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Every asking and how it came out. `token` is the timestamp's own bytes, and `arrival` whose coming in it was for. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const ATTESTATION = table(
  "attestation",
  { key: ["attestation"], exportClass: "exported", bundleColumn: "document" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (attestation INTEGER PRIMARY KEY AUTOINCREMENT, capture TEXT NOT NULL, document TEXT NOT NULL, kind TEXT NOT NULL, service TEXT NOT NULL, why TEXT, states TEXT, token_digest TEXT, token BLOB, copy TEXT, asked TEXT NOT NULL, at TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN arrival TEXT`,
      sql`UPDATE ${t} SET arrival = 'given' WHERE kind = 'timestamp' AND asked = 'at_capture'`,
    ],
  ),
);

/** Each copy an archive served, and the team's receipt of it once signed: what was fetched, when and from where, by
 *  what the capture's own receipt says. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
export const TEAM_RECEIPT = table(
  "team_receipt",
  {
    key: ["capture", "document", "fetched_at", "fetched_from"],
    exportClass: "exported",
    bundleColumn: "document",
  },
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, fetched_at TEXT NOT NULL, fetched_from TEXT NOT NULL, statement TEXT, signature TEXT, public_key TEXT, PRIMARY KEY (capture, document, fetched_at, fetched_from))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Every public key the team has signed with, and when it first did. */
export const TEAM_KEY = table(
  "team_key",
  { key: ["public_key"], exportClass: "exported", purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (public_key TEXT PRIMARY KEY, first_used TEXT NOT NULL)`]),
);

/** The last number given to a row of `ATTEMPT` and of `ATTESTATION`. It outlives a purge, and an export carries it for
 *  administrators only: the rows alone would not tell a copy put back of a newest one that a purge cleared. */
export const LAST_NUMBER = table(
  "last_number",
  { key: ["numbered"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (numbered TEXT PRIMARY KEY, last INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  HOST,
  ALLOWANCE,
  BROWSER,
  OWNER,
  LOGIN,
  SIGN_IN,
  OPENING,
  FORGETTING,
  HELD_PLACE,
  HAND_OVER,
  VISIT,
  ATTEMPT,
  REACH,
  INDEX_ROW,
  HELD_INDEX_ROW,
  INDEX_READ,
  HELD_ADDRESS,
  SAVING,
  WANTED,
  UNSAVED,
  ATTESTATION,
  TEAM_RECEIPT,
  TEAM_KEY,
  LAST_NUMBER,
]);
