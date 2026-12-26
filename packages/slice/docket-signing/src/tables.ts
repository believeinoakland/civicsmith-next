// The tables. A placing under way or stopped, with the signed entry it is of, stands in `under_way`, which never leaves
// the team; once the public docket has the entry the placing stands in `placed` and there alone, so that whether one is
// placed is told by where it stands. What an owner wrote and may have to be expunged stands in `reasons` alone.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Spec = Parameters<typeof declareTable>[0];
type Creating = Parameters<Spec["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Spec> & Pick<Spec, "key" | "exportClass">,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      purge: "clear",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- entries placed ----

/** Every placing that isn't placed: `state` is `going_on` or `stopped` (`PLACING_MOVES`). `n` is its place in the order
 *  they were signed, which `placed` goes on with. `asked`, `text` and `signature` hold words, and are `null` once it
 *  stopped; `same` is a digest under the package's own secret of what was to be placed, by which a later placing of the
 *  same is known, and `signed_again` is that one once it is public. `try_at` is when `docket-placing` takes one up that
 *  goes on, `null` once it stopped. `brings` is the document whose copy it
 *  carries, and `reach`, of a deletion, the editions and the forms it was judged to reach, as JSON. `answers` is, as JSON, what the entry answers of what was owed, one
 *  object for each row of `answered` it will have. */
export const UNDER_WAY = table(
  "under_way",
  (t) => [
    sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, n INTEGER NOT NULL UNIQUE, case_id TEXT NOT NULL, project TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, asked TEXT, text TEXT, signature TEXT, answers TEXT NOT NULL, draft TEXT, edited INTEGER, printed TEXT, by_actor TEXT NOT NULL, session TEXT NOT NULL, signed_at TEXT NOT NULL, state TEXT NOT NULL, why TEXT, ended_at TEXT, same TEXT NOT NULL, signed_again TEXT, try_at TEXT, brings TEXT, reach TEXT)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, state)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
  ],
  { key: ["placing"], exportClass: "never" },
);
/** The file each placing carries, or carried, while something is still to be done about it (`FILE_MOVES`): its digest and
 *  size, and the upload as it stood after its last part, `null` before the first and once it is held or given up. A
 *  row outlives the placing it was put for, one that was refused among them. `try_at` is when the giving up is tried,
 *  `null` before that is owed. */
export const CARRIED = table(
  "carried",
  (t) => [
    sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL, upload TEXT, state TEXT NOT NULL, try_at TEXT)`,
    sql`CREATE INDEX ${t}_by_file ON ${t} (sha256)`,
  ],
  { key: ["placing"], exportClass: "never" },
);
/** Who signed each public entry, and what kind of thing it was signed as. */
export const PLACED = table(
  "placed",
  (t) => [
    sql`CREATE TABLE ${t} (placing TEXT NOT NULL UNIQUE, n INTEGER NOT NULL UNIQUE, case_id TEXT NOT NULL, project TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, draft TEXT, edited INTEGER, printed TEXT, by_actor TEXT NOT NULL, signed_at TEXT NOT NULL, placed_at TEXT NOT NULL, PRIMARY KEY (case_id, entry))`,
  ],
  { mode: "append-only", key: ["case_id", "entry"], exportClass: "exported" },
);
/** The session that delivered each public entry. */
export const SESSIONS = table(
  "sessions",
  (t) => [sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, session TEXT NOT NULL)`],
  { mode: "append-only", key: ["placing"], exportClass: "administrators_only" },
);
/** What each public disclosure answered of what was owed: of a finding of an edition one conflict, by its candidate, one
 *  row for each that its signer couldn't see the other side of; or a late disclosure, by its giver's key. A disclosure
 *  since taken back answers nothing, which the public docket says. */
export const ANSWERED = table(
  "answered",
  (t) => [
    sql`CREATE TABLE ${t} (placing TEXT NOT NULL, what TEXT NOT NULL, case_id TEXT NOT NULL, entry INTEGER NOT NULL, edition INTEGER NOT NULL, finding TEXT, candidate TEXT, late TEXT, PRIMARY KEY (placing, what))`,
    sql`CREATE INDEX ${t}_by_edition ON ${t} (case_id, edition)`,
  ],
  { mode: "append-only", key: ["placing", "what"], exportClass: "exported" },
);

// ---- what owners said, with why ----

/** That an owner lets in again what an entry deleted: `said` until the public docket has it, then `let_in`
 *  (`SAID_MOVES`). */
export const LET_IN = table(
  "let_in",
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, project TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, PRIMARY KEY (case_id, entry))`,
  ],
  { key: ["case_id", "entry"], exportClass: "exported" },
);
/** What an owner said of the numbers of a case or of a finding: `said` until the package whose numbers they are has it,
 *  then `settled` (`SAID_MOVES`). `later` is the versions of a finding they gave, as JSON. */
export const NUMBERS = table(
  "numbers",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, said TEXT NOT NULL UNIQUE, case_id TEXT, finding TEXT, project TEXT NOT NULL, edition INTEGER, edition_sha256 TEXT, entry INTEGER, entry_sha256 TEXT, later TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, n)`,
    sql`CREATE INDEX ${t}_by_finding ON ${t} (finding, n)`,
  ],
  { key: ["said"], exportClass: "exported" },
);
/** The words of why, for `let_in` and `numbers`: `kind` is `let_in` or `numbers`, and `which` the case's id and the entry's
 *  number (`CASE-…#4`), or the statement's name. A litigation hold is asked of its project. An expunging takes the row. */
export const REASONS = table(
  "reasons",
  (t) => [
    sql`CREATE TABLE ${t} (kind TEXT NOT NULL, which TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (kind, which))`,
  ],
  { key: ["kind", "which"], exportClass: "exported", bundleColumn: "project" },
);
/** Why a reason was expunged, and when: one said again after a stop may go twice. On what ground and by whom its tombstone
 *  says. */
export const EXPUNGED = table(
  "expunged",
  (t) => [
    sql`CREATE TABLE ${t} (kind TEXT NOT NULL, which TEXT NOT NULL, at TEXT NOT NULL, why TEXT NOT NULL, PRIMARY KEY (kind, which, at))`,
  ],
  { mode: "append-only", key: ["kind", "which", "at"], exportClass: "exported" },
);
/** What was expunged while a litigation hold covered it, or couldn't be asked. `over` is what it was asked of, `null`
 *  for the whole store. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, kind TEXT NOT NULL, which TEXT NOT NULL, project TEXT NOT NULL, over TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { key: ["position"], exportClass: "exported" },
);

// ---- what changed since, and what owners were told ----

/** Each change of a conflict in the record, by its place in the feed it was read from: the digests of both its sides'
 *  names; how it stood when the change was read, `stands` where it was to be disclosed, `resolved`, or `not`; when it
 *  changed, and when that was read. It names a conflict that a reader may not see, so it leaves with nobody; in a copy
 *  put back whether one stood earlier may not be told, and it is then owed. */
export const CONFLICTS = table(
  "conflicts",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, candidate TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, stood TEXT NOT NULL, at TEXT NOT NULL, read_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate, n)`,
    sql`CREATE INDEX ${t}_by_a ON ${t} (a)`,
    sql`CREATE INDEX ${t}_by_b ON ${t} (b)`,
  ],
  { key: ["n"], exportClass: "never" },
);
/** That the owners were told of a passage an edition quotes and a newer copy of its document, or, where `newer` is empty,
 *  that nobody can tell which there are: `passage` is a digest of the document's id and the passage's published
 *  address, and `edition` the one that quoted it then. How it stands there is worked out at each reading and kept nowhere. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
export const TOLD_CITED = table(
  "told_cited",
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, passage TEXT NOT NULL, newer TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, edition, passage, newer))`,
  ],
  { mode: "append-only", key: ["case_id", "edition", "passage", "newer"], exportClass: "exported" },
);
/** A passage and a newer copy that wasn't read yet as they were looked at: since when, and when it is tried again. */
export const TO_TELL = table(
  "to_tell",
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, passage TEXT NOT NULL, newer TEXT NOT NULL, since TEXT NOT NULL, try_at TEXT NOT NULL, PRIMARY KEY (case_id, passage, newer))`,
  ],
  { key: ["case_id", "passage", "newer"], exportClass: "never" },
);
/** The document whose copy each public entry carries, which the entry's own text says by no id. */
export const BROUGHT = table(
  "brought",
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (case_id, entry))`,
  ],
  { mode: "append-only", key: ["case_id", "entry"], exportClass: "exported", bundleColumn: "document" },
);
/** That a published place still carries what was removed on a ground other than confidence: `removal` names the removal,
 *  by its place in the feed it was read from, or by the case and the entry that deleted it here; `place` is the path in
 *  the edition, or empty for a docket entry's copy, whose number `number` then is. */
export const TOLD_PUBLISHED = table(
  "told_published",
  (t) => [
    sql`CREATE TABLE ${t} (removal TEXT NOT NULL, case_id TEXT NOT NULL, is_entry INTEGER NOT NULL, number INTEGER NOT NULL, place TEXT NOT NULL, project TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (removal, case_id, is_entry, number, place))`,
  ],
  {
    mode: "append-only",
    key: ["removal", "case_id", "is_entry", "number", "place"],
    exportClass: "exported",
  },
);
/** That a document of the record still holds a file that a deletion here took from what is published. */
export const TOLD_HELD = table(
  "told_held",
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, entry, document))`,
  ],
  {
    mode: "append-only",
    key: ["case_id", "entry", "document"],
    exportClass: "exported",
    bundleColumn: "document",
  },
);
/** How far each feed was read, and the secret under which positions and what was to be placed are digested. It never
 *  leaves the team, so a copy put back reads every feed from its start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  key: ["name"],
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  UNDER_WAY,
  CARRIED,
  PLACED,
  SESSIONS,
  ANSWERED,
  LET_IN,
  NUMBERS,
  REASONS,
  EXPUNGED,
  UNDER_HOLD,
  CONFLICTS,
  TOLD_CITED,
  TO_TELL,
  BROUGHT,
  TOLD_PUBLISHED,
  TOLD_HELD,
  KEPT,
]);
