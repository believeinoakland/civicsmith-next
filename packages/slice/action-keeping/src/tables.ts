// The tables. The first seven are what members did, each only added to, but for words, which alone hold what somebody
// wrote and alone are removed. The next four are worked out from those, for a reader that answers at once: `derive.ts`
// is the one place that writes them, and they are made again where a copy is put back. No statement here applies a
// call's sight, so every read does. Every row names its action, with which a purge clears it.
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
      bundleColumn: "action",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- what members did ----

/** What never changes of an action. Who started it, and when, is its first act's. */
export const ACTION = table(
  "action",
  (t) => [
    sql`CREATE TABLE ${t} (action TEXT NOT NULL, project TEXT, kind TEXT NOT NULL, act TEXT NOT NULL, follows_action TEXT, follows_entry TEXT, step TEXT, plan TEXT, option TEXT)`,
    sql`CREATE INDEX ${t}_by_follows ON ${t} (follows_action)`,
  ],
  { key: ["action"] },
);
/** Each act on an action, in the order done: its history, and what the state is worked out from (`fold.ts`). `owed` is
 *  what the start or a change says of a reply, `yes`, `no` or `unsaid`, `null` where it says nothing of it; `resolution`
 *  a move's; `wrote` the slot of the words the history shows for it, as `value` below has one. */
export const DEED = table(
  "deed",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, action TEXT NOT NULL, did TEXT NOT NULL, what TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, entry TEXT, pressure TEXT, owed TEXT, resolution TEXT, wrote TEXT)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["act"] },
);
/** What an act stated: of the action (`entry` empty) or of an entry, by its `part`. The latest of a part stands, but for
 *  what arose from a reply, a promise and its end, which are each their own. `value` is JSON in the contract's shape
 *  (`parts.ts`), and holds no words: a slot of `words` in their place. */
export const SAID = table(
  "said",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, action TEXT NOT NULL, entry TEXT NOT NULL, part TEXT NOT NULL, value TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["act", "entry", "part"] },
);
/** An entry as it was recorded, by which act; what was stated of it since is in `said`. */
export const ENTRY = table(
  "entry",
  (t) => [
    sql`CREATE TABLE ${t} (entry TEXT NOT NULL, action TEXT NOT NULL, act TEXT NOT NULL, says TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["entry"] },
);
/** Everything somebody wrote, by the act and its slot, and by the entry it is of: a member's words, an office's, and the
 *  name of whoever else a reply is by. A row that is gone was expunged, and reads so wherever its slot is named; the
 *  one copy is what the action's bundle holds for a search (`bundle.ts`). */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, action TEXT NOT NULL, entry TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, slot))`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action, entry)`,
  ],
  { mode: "mutable", key: ["act", "slot", "entry"] },
);
/** Which versions of the action's bundle hold a copy of which words, so that an expunging of those takes these versions
 *  and no other. A version that is gone since is still named here. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const COPIED = table(
  "copied",
  (t) => [
    sql`CREATE TABLE ${t} (version TEXT NOT NULL, act TEXT NOT NULL, slot TEXT NOT NULL, action TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (action, act)`,
  ],
  { key: ["version", "act", "slot"] },
);
/** The acts that expunged words while a hold stood over the action (`in_place`), or could not be asked (`unknown`). Its
 *  place among them is the act's in `feed`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, action TEXT NOT NULL, ground TEXT NOT NULL, hold TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["act"] },
);

// ---- what is worked out from it ----

const derived = (name: string, from: readonly string[], create: Parameters<typeof table>[1]) =>
  table(name, create, { mode: "mutable", derivedFrom: from });

/** An action as it stands: its place among all (`write_order` of `action`), by which lists go; its state; the act by which it read so (`ActionSeen`);
 *  and whether something sent stands. */
export const STANDING = derived("standing", ["action", "deed", "said", "entry"], (t) => [
  sql`CREATE TABLE ${t} (action TEXT PRIMARY KEY, n INTEGER NOT NULL UNIQUE, project TEXT, kind TEXT NOT NULL, state TEXT NOT NULL, stamp TEXT NOT NULL, sent INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
  sql`CREATE INDEX ${t}_by_state ON ${t} (state, n)`,
  sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, n)`,
]);
/** Each thing an action names now, and how (`Naming` of `derive.ts`), with the entry that does, empty for the action
 *  itself: from a document, a determination, an office or a project to the actions, and back. */
export const NAMED = derived("named", ["action", "said", "entry", "words"], (t) => [
  sql`CREATE TABLE ${t} (thing TEXT NOT NULL, how TEXT NOT NULL, action TEXT NOT NULL, entry TEXT NOT NULL, PRIMARY KEY (thing, how, action, entry)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action, how)`,
  // By which each entity named in one way is found once, however many actions name it.
  sql`CREATE INDEX ${t}_by_how ON ${t} (how, thing)`,
]);
/** The replies that stand and are marked as pressure now. */
export const MARKED = derived("marked", ["said", "entry"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT PRIMARY KEY, action TEXT NOT NULL, kind TEXT NOT NULL)`,
]);
/** The feed: the place of each act in what others read. */
export const FEED = derived("feed", ["deed"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, action TEXT NOT NULL)`,
]);
/** The last place given in the feed, which a purge must not hand out again; and the secret that positions of a page are
 *  sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  mode: "mutable",
  exportClass: "never",
  bundleColumn: null,
});

export const DERIVED: readonly TableDeclaration[] = Object.freeze([STANDING, NAMED, MARKED, FEED]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[ACTION, DEED, SAID, ENTRY, WORDS, COPIED, UNDER_HOLD],
  ...DERIVED,
  KEPT,
]);
