// The tables. No statement applies a call's sight, so every read does. A member's own words stand in a table of their
// own, named by the act that wrote them, so that they can be expunged and what was done stays. Each table names the
// bundle its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...since].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

/** A packet: the project and the action its first version named, for good. Its versions say by whom and when. */
export const PACKET = table(
  "packet",
  (t) => [
    sql`CREATE TABLE ${t} (packet TEXT PRIMARY KEY, project TEXT, action TEXT)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["packet"], bundleColumn: "packet" },
);
/** A version, which is one act. `n` is the order in which every version of every packet was made. `counsel` says that
 *  somebody was named, `brief` whether the briefing is `own` words or a `template`'s; `taken_out`, 1 once its file was taken
 *  out, by which a To-do of the owners ends, and never by whom or when. */
export const VERSION = table(
  "version",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, packet TEXT NOT NULL, version INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, side TEXT NOT NULL, counsel INTEGER NOT NULL, challenged INTEGER NOT NULL, brief TEXT, template TEXT, template_version INTEGER, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (packet, version))`,
  ],
  { key: ["packet", "version"], bundleColumn: "packet" },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_out INTEGER`]],
);
/** What a version pins: why (`why`), in which place of its list, under which statement, norm or determination (`under`),
 *  the thing by its id, what names it, a piece's address sealed, whose it was then and how it stood, part by part
 *  (`stood.ts`). */
export const PIN = table(
  "pin",
  (t) => [
    sql`CREATE TABLE ${t} (packet TEXT NOT NULL, version INTEGER NOT NULL, n INTEGER NOT NULL, why TEXT NOT NULL, under TEXT, thing TEXT NOT NULL, named TEXT NOT NULL, was TEXT NOT NULL, stood TEXT NOT NULL, PRIMARY KEY (packet, version, n))`,
    sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
  ],
  { key: ["packet", "version", "n"], bundleColumn: "packet" },
);
/** A theory of a version: who proposed it first, whether that was the machine, the proposal it was taken from, and how
 *  it was taken up: `as_proposed` or `edited`, and `NULL` for a member's own. */
export const THEORY = table(
  "theory",
  (t) => [
    sql`CREATE TABLE ${t} (packet TEXT NOT NULL, version INTEGER NOT NULL, n INTEGER NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, proposal TEXT, uptake TEXT, remedy INTEGER NOT NULL, norms TEXT NOT NULL, PRIMARY KEY (packet, version, n))`,
  ],
  { key: ["packet", "version", "n"], bundleColumn: "packet" },
);
/** What a member wrote, by the act that wrote it and the place it fills. */
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, packet TEXT NOT NULL, words TEXT NOT NULL, drafted TEXT, PRIMARY KEY (act, slot))`,
  ],
  { key: ["act", "slot"], bundleColumn: "packet" },
);
/** Each expunging: the act or the proposal whose words went (`what`), of which packet and project, the ground, why, by
 *  whom, when, and what the hold's check answered. The packet is there only where the hold was asked of it, and why is a
 *  text of nothing where an AI's words went since something it had read did. Of no bundle, so that a purge of the packet loses none that
 *  `slice/litigation-holds` had not read yet. */
export const REMOVED = table("removed", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, what TEXT NOT NULL, over TEXT, project TEXT, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** How a proposed theory stands (`THEORY_MOVES`), and what it names (`names`): each matter and norm, with whose it was
 *  then, by which the proposal is still told of once one is held no longer. Once a packet took it, it goes with that packet in a
 *  purge, its words too; until then it is of no bundle (`packet` is `NULL`). Who set it aside and when stay as a packet
 *  takes it, beside who took it. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, request TEXT, project TEXT, names TEXT NOT NULL, state TEXT NOT NULL, packet TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, aside_by TEXT, aside_at TEXT)`,
    sql`CREATE INDEX ${t}_by_request ON ${t} (request)`,
  ],
  { key: ["proposal"], exportClass: "never", bundleColumn: "packet" },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN taken_at TEXT`]],
);
/** What a proposal says, and why it was set aside. */
export const PROPOSAL_WORDS = table(
  "proposal_words",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, slot TEXT NOT NULL, packet TEXT, words TEXT NOT NULL, PRIMARY KEY (proposal, slot))`,
  ],
  { key: ["proposal", "slot"], exportClass: "never", bundleColumn: "packet" },
);
/** The last position given to an expunging, and the secret that the positions of a page are sealed under. No purge clears it,
 *  so that no position of the feed is given twice. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  purge: "exempt",
  exportClass: "never",
});

/** The secret that how a pinned thing stood is kept under (`stood.ts`), and that a pinned piece's address is sealed under; no answer, log or refusal tells it. It goes along
 *  in the team's own copy, marked for administrators, or every packet of a copy put back would read as moved. It is no
 *  packet's: a purge of one leaves it, and a purge of all of them clears it with what it was for. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const MARK_KEY = table(
  "mark_key",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  { key: ["one"], exportClass: "administrators_only" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PACKET,
  VERSION,
  PIN,
  THEORY,
  WORDS,
  REMOVED,
  PROPOSAL,
  PROPOSAL_WORDS,
  KEPT,
  MARK_KEY,
]);
