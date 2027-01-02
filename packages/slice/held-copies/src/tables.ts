// The tables. What members did is only added to, and how a taking stands is read off its rows (`states.ts`) and kept
// nowhere. The reasons stand apart, from which an expunging can take them. Each row goes with its hold, so that a purge
// of that takes them along. No statement here applies a call's sight, so every read does.
//
// Of a locked copy nothing is written here: no word, number, id or digest, nor how many parts a file had. The digest in
// `fingerprint` is of a sealed file as it was given out.
// canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "hold",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Each taking: its hold, by whom and when that was placed, as whoever asked read it: who placed a hold is told of each
 *  step, though they may see it no more. */
export const TAKING = table(
  "taking",
  (t) => [
    sql`CREATE TABLE ${t} (taking TEXT NOT NULL, hold TEXT NOT NULL, placed_by TEXT NOT NULL, placed_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_hold ON ${t} (hold)`,
  ],
  { key: ["taking"] },
);
/** Each act on a taking, in the order done (`Did` of `states.ts`), by whom and when. `from_at` is an agreement's: the
 *  instant from which on copies are taken; `part`, a download's: which part it was; `for_team`, whether every member was
 *  told as it was done, since nobody else would have been (`isTeamTold` of `states.ts`). */
export const DEED = table(
  "deed",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, taking TEXT NOT NULL, hold TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, from_at TEXT, part INTEGER, for_team INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_taking ON ${t} (taking)`,
  ],
  { key: ["act"] },
);
/** The fingerprint of the file that a download gave out, once all of it was made. A download without one is under way, or
 *  broke off. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const FINGERPRINT = table(
  "fingerprint",
  (t) => [
    sql`CREATE TABLE ${t} (download TEXT NOT NULL, taking TEXT NOT NULL, hold TEXT NOT NULL, digest TEXT NOT NULL)`,
  ],
  { key: ["download"] },
);
/** Why a taking was asked for. A row that is gone was expunged, and the reason then reads `null`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REASON = table(
  "reason",
  (t) => [sql`CREATE TABLE ${t} (taking TEXT NOT NULL, hold TEXT NOT NULL, words TEXT NOT NULL)`],
  { key: ["taking"] },
);
/** The lock that an administrator's browser made for a taking. Whoever holds one can try guesses at the passphrase, so it
 *  leaves the team in no copy, and a taking without its lock is over. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const LOCK = table(
  "lock",
  (t) => [sql`CREATE TABLE ${t} (taking TEXT PRIMARY KEY, hold TEXT NOT NULL, lock TEXT NOT NULL)`],
  { mode: "mutable", exportClass: "never" },
);
/** A file of a member's own, by its id: which taking it stands beside, whose it is, and since when they were told that they
 *  can make one; and the lock that their browser made for the last they made. Who is in here may see a source, so a row is
 *  read for that member alone, and leaves the team in no copy. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const OWN = table(
  "own",
  (t) => [
    sql`CREATE TABLE ${t} (file TEXT PRIMARY KEY, taking TEXT NOT NULL, hold TEXT NOT NULL, member TEXT NOT NULL, told_at TEXT NOT NULL, lock TEXT, UNIQUE (taking, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ],
  { mode: "mutable", exportClass: "never" },
);
/** What that member did with it, in the order done (`OwnDid` of `own.ts`): of a download which part it was, and the
 *  fingerprint of the file once all of it was made. */
export const OWN_DEED = table(
  "own_deed",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, act TEXT NOT NULL UNIQUE, file TEXT NOT NULL, hold TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL, part INTEGER, digest TEXT)`,
    sql`CREATE INDEX ${t}_by_file ON ${t} (file)`,
  ],
  { mode: "mutable", exportClass: "never", key: ["act"] },
);
/** Since when this is a copy put back. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  mode: "mutable",
  exportClass: "never",
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TAKING,
  DEED,
  FINGERPRINT,
  REASON,
  LOCK,
  OWN,
  OWN_DEED,
  KEPT,
]);
