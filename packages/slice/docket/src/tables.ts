// The docket's tables in the meaning scope. No statement applies a call's sight, so every read does. No row holds words
// that an expunging must reach but those of `STATED`, `REASON`, `NOTE`, `CLAIM_REASON`, `SUGGESTED` and `DECIDED`, and what
// is still being placed.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  exportClass: ExportClass = "exported",
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      // A published case stands whatever becomes of its project, and so does what was filed on it.
      purge: "exempt",
      exportClass,
      derivedFrom: [],
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** Every filing. `goes` is where a member chose that it goes, `null` for no choice to make; `owes`, whether the first
 *  shelf owes it until it is placed; `ended`, that it was declined or taken back, by the act named; `acts`, how many
 *  were done on it. What it states is in `STATED`. */
// canon:cn9keg — The docket has three shelves
export const FILING = table("filing", ["filing"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, filing TEXT NOT NULL UNIQUE, case_id TEXT NOT NULL, edition INTEGER NOT NULL, project TEXT NOT NULL, kind TEXT NOT NULL, document TEXT, item TEXT, found TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, goes TEXT, owes INTEGER NOT NULL, contests INTEGER NOT NULL, private INTEGER NOT NULL, ended TEXT, ended_because TEXT, ended_act INTEGER, removed TEXT, acts INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, n)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
]);
/** What each filing states, each time it was stated, by the act that stated it. The last governs. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const STATED = table("stated", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (act INTEGER PRIMARY KEY, filing TEXT NOT NULL, states TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_filing ON ${t} (filing, act)`,
]);
/** Everything done on each filing, in order: `place` counts from one, and `base` is the act before. Nothing changes a row.
 *  */
// canon:xx89t3 — Every authored act is attributed
export const ACT = table("act", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (act INTEGER PRIMARY KEY, filing TEXT NOT NULL, place INTEGER NOT NULL, base INTEGER, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, pressure TEXT)`,
  sql`CREATE INDEX ${t}_by_filing ON ${t} (filing, act)`,
]);
/** Why each act was done, where it takes a reason. */
export const REASON = table("reason", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (act INTEGER PRIMARY KEY, filing TEXT NOT NULL, reason TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
]);
/** The note of each marking of pressure, or of taking a mark off. */
export const NOTE = table("note", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (act INTEGER PRIMARY KEY, filing TEXT NOT NULL, note TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
]);
/** The session each act on a filing, and each signed entry, was delivered by. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const SESSION = table(
  "session",
  ["thing"],
  (t) => [sql`CREATE TABLE ${t} (thing TEXT PRIMARY KEY, session TEXT NOT NULL)`],
  "administrators_only",
);
/** The claims of standing an owner set aside, by the inbox item. Why, in the owner's words, is in `CLAIM_REASON`. */
export const CLAIM_ASIDE = table("claim_aside", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, because TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** What an owner wrote as they set a claim aside, apart from the row that says it was, which outlives these words. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const CLAIM_REASON = table("claim_reason", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, reason TEXT NOT NULL)`,
]);

/** Who signed each public entry, and what it was placed for: the filing it lists; what it answers of what the docket
 *  owes; the document it rests on with its copy's digest, `carried` saying whether that copy went with it; and `ends`, the
 *  grant of standing it ended, which an order that withholds the entry would leave untold. `asked` is the digest of what
 *  the owner asked, by which the same sent again is known. It holds nothing else of what the entry says, which the
 *  published record has. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const PLACED = table("placed", ["placing"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, placing TEXT NOT NULL UNIQUE, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, document TEXT, copy TEXT, carried INTEGER NOT NULL, answers TEXT, drafted TEXT, by_actor TEXT NOT NULL, signed_at TEXT NOT NULL, at TEXT NOT NULL, sha256 TEXT NOT NULL, asked TEXT NOT NULL, ends INTEGER, UNIQUE (case_id, entry))`,
  sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256)`,
]);
/** A signed entry whose placing is not done, with all that is needed to finish it; or, once it stopped, what is left to
 *  say of it: `why`, and `same`, a digest that an entry which places the same thing shares. `cause` is which files a
 *  deletion is for, found while they were held; `asked` and `ends` are as in `PLACED`. Its words go as it stops. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const UNDER_WAY = table(
  "under_way",
  ["placing"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, placing TEXT NOT NULL UNIQUE, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, same TEXT NOT NULL, filing TEXT, document TEXT, copy TEXT, carried INTEGER NOT NULL, answers TEXT, drafted TEXT, by_actor TEXT NOT NULL, signed_at TEXT NOT NULL, sha256 TEXT NOT NULL, asked TEXT NOT NULL, ends INTEGER, text TEXT, signature TEXT, cause TEXT, upload TEXT, due INTEGER, failures INTEGER NOT NULL, why TEXT, stopped_at TEXT)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
  ],
  "never",
);

/** The parts of files put for placings that stopped, until the bucket has dropped them. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const PARTS_LEFT = table(
  "parts_left",
  ["n"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, upload TEXT NOT NULL, due INTEGER NOT NULL, failures INTEGER NOT NULL)`,
  ],
  "never",
);

/** What the assistant or a member suggested is a response, a statement or a reaction, held until a member decides.
 *  `project` is the project the run was over, and `hides` that it was hidden. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const SUGGESTED = table(
  "suggested",
  ["suggestion"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, suggestion TEXT NOT NULL UNIQUE, request TEXT, suggests TEXT NOT NULL, document TEXT NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, project TEXT, hides INTEGER NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  "never",
);
/** How each suggestion was decided: taken up, how and as which filing; or set aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const DECIDED = table("decided", ["suggestion"], (t) => [
  sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, uptake TEXT, filing TEXT, reason TEXT, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** The findings of an edition that a conflict may have been found on since it was signed, by the conflict. One that an
 *  order withholds is marked all the same, since a later order may end that. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export const CONFLICT = table("conflict", ["case_id", "edition", "finding", "candidate"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, finding TEXT NOT NULL, candidate TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, edition, finding, candidate))`,
]);
/** That a case's owners were told of a cited passage and a newer copy: which, never how the passage stands there. One
 *  that no longer needs telling is kept, so that the same pair never raises a second. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
export const CITED_TOLD = table("cited_told", ["case_id", "edition", "document", "address", "newer"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, newer TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, edition, document, address, newer))`,
]);
/** What still holds something removed on a ground other than confidence: a published edition, an entry, or a document of
 *  the record. `cause` is the document the record gave up, or the placing that deleted it here, which no item tells;
 *  `files`, those by which an edition carries it, as JSON, none where only its words are there; and `item`, what an item
 *  about it is known by. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const STILL = table("still", ["still"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, still TEXT NOT NULL UNIQUE, item TEXT NOT NULL, case_id TEXT, edition INTEGER, entry INTEGER, document TEXT, cause TEXT NOT NULL, files TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** What was removed on such a ground, by the `cause` that `STILL` names: its documents and files as JSON; and `known`, each
 *  file that held it when what holds it still was last looked for, so that an archive the record learns of later is told
 *  of too. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const REMOVED = table("removed", ["cause"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, cause TEXT NOT NULL UNIQUE, documents TEXT NOT NULL, files TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL, known TEXT NOT NULL)`,
]);
/** The questions each published edition had as its findings, kept since a deleted one no longer says. */
export const FINDING = table("finding", ["case_id", "edition", "question"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, question TEXT NOT NULL, PRIMARY KEY (case_id, edition, question))`,
]);

/** What others act on: a filing that contests an edition, or no longer does; and a mark of pressure. */
export const MOVED = table("moved", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, at TEXT NOT NULL, filing TEXT NOT NULL, edition INTEGER NOT NULL, happened TEXT NOT NULL, stands INTEGER, kind TEXT)`,
]);
/** What was removed while a litigation hold stood or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table("under_hold", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, what TEXT NOT NULL, named TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** The passages still to be compared with a newer copy. */
export const COMPARING = table(
  "comparing",
  ["case_id", "edition", "document", "address", "newer"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, case_id TEXT NOT NULL, edition INTEGER NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, newer TEXT NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, UNIQUE (case_id, edition, document, address, newer))`,
  ],
  "never",
);
/** How far each feed was read, and the last number each count of this package's gave. It never leaves, so a copy put back
 *  reads every feed from its start, and every row that comes of one is written once. */
export const REACHED = table(
  "reached",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  "never",
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[FILING, STATED, ACT, REASON, NOTE, SESSION, CLAIM_ASIDE, CLAIM_REASON, PLACED, UNDER_WAY, PARTS_LEFT],
  ...[SUGGESTED, DECIDED, CONFLICT, CITED_TOLD, STILL, REMOVED, FINDING, MOVED, UNDER_HOLD, COMPARING, REACHED],
]);
