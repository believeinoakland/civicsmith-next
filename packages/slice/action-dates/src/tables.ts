// The tables. What members did is only added to, but for words, which alone hold what somebody wrote and alone are
// removed. No table holds a day worked out from a basis: each read counts it anew. No statement here applies a call's
// sight, so every read does. Every row that names an action is cleared with it by a purge.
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
      ...more,
      migrations: [{ step: 1, statements: create }, ...(more.migrations ?? [])],
    }),
    `the table ${name}`,
  );

// ---- what members did ----

/** A date as it was stated, which never changes: its action and that one's project; the entry that carries it; its basis
 *  as JSON in the contract's shape, without the member's words of why a thing must come before another, which are a slot
 *  of `words`; the entry that states it for the other side, the document it cites and the event it goes by, each out of
 *  the basis; whose it is; the law of the action it cites; who proposed it; which date of a rule it takes up (`proposed.ts`);
 *  and the step its action was started for, which never changes, so that a step finds its dates. Who stated it, and
 *  when, is its act's. `day_missing` is 1 where the passage it cites was found, as the date or one like it on its action
 *  was stated, or the option its action was started from, not to give its day, and `NULL` for every other. */
export const CLOCK = table(
  "clock",
  (t) => [
    sql`CREATE TABLE ${t} (clock TEXT NOT NULL, action TEXT NOT NULL, project TEXT, act TEXT NOT NULL, entry TEXT, basis TEXT NOT NULL, said TEXT, document TEXT, event TEXT, owed_by TEXT NOT NULL, law TEXT, proposed TEXT, takes_up TEXT, step TEXT)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
    sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  {
    key: ["clock"],
    migrations: [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN day_missing INTEGER`] }],
  },
);
/** What a later look of the consumer's found of the passage that a date cites, where that is another answer than is kept:
 *  `missing` is 1 where it doesn't give the day, and 0 where it does after all. It goes before `day_missing` of `clock`. */
export const DAY_READ = table(
  "day_read",
  (t) => [
    sql`CREATE TABLE ${t} (clock TEXT PRIMARY KEY, action TEXT NOT NULL, missing INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { mode: "mutable", key: ["clock"] },
);
/** What was done to a date, in the order done: that it was stated; that it was settled (`as_what`: `met`, with its day,
 *  `waived` or `open`), of which the last says how it is kept; that its passing was told, by nobody, with the latest day
 *  it had then; that words of it were expunged, or of a proposal, which is on no date. `wrote` is the slot of the
 *  words the history shows for it. `project` is the one that alone is told of the act, where it removed what a run over
 *  that project proposed; `NULL` for every other act. `proposal` is the one of a machine's whose words it removed, by
 *  which it is judged who is told of the act (`removalTo`), and `aside_by` who had written why it was set aside, which they
 *  read no more; `NULL` for every other act, and for one from before this was kept. `day_by` is, as JSON, the papers by
 *  which the event gave its day as a date was told as passed, which say who is told of that line (`isPassingTold`);
 *  `NULL` where it goes by no event, and for one from before this was kept. */
export const DEED = table(
  "deed",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, action TEXT NOT NULL, clock TEXT, did TEXT NOT NULL, as_what TEXT, day TEXT, by_actor TEXT, at TEXT NOT NULL, wrote TEXT)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
    sql`CREATE INDEX ${t}_by_clock ON ${t} (clock)`,
  ],
  {
    key: ["act"],
    migrations: [
      { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] },
      {
        step: 3,
        statements: (t) => [
          sql`ALTER TABLE ${t} ADD COLUMN proposal TEXT`,
          sql`ALTER TABLE ${t} ADD COLUMN aside_by TEXT`,
        ],
      },
      { step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN day_by TEXT`] },
    ],
  },
);
/** Everything a member wrote, by the act and its slot. A row that is gone was expunged, and reads so wherever its slot
 *  is named. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, action TEXT NOT NULL, words TEXT NOT NULL, drafted TEXT, PRIMARY KEY (act, slot))`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { mode: "mutable", key: ["act", "slot"] },
);
/** That a proposal was taken up, by which act of which package, and how, for as long as the action is kept. */
export const TAKEN = table(
  "taken",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, action TEXT NOT NULL, project TEXT, propose TEXT NOT NULL, machine INTEGER NOT NULL, uptake TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["proposal"] },
);
/** The acts that expunged words here while a hold stood over the action (`in_place`), or could not be asked
 *  (`unknown`). */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, action TEXT NOT NULL, project TEXT, ground TEXT NOT NULL, hold TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  ],
  { key: ["act"] },
);

// ---- what never leaves ----

const kept = (name: string, create: Parameters<typeof table>[1], more: Parameters<typeof table>[2] = {}) =>
  table(name, create, { mode: "mutable", exportClass: "never", ...more });

/** The reminder a member asked for of a date: the day, or `null` for one answered with none (`reminders.ts`). */
export const REMINDER = kept("reminder", (t) => [
  sql`CREATE TABLE ${t} (clock TEXT NOT NULL, member TEXT NOT NULL, action TEXT NOT NULL, on_day TEXT, at TEXT NOT NULL, PRIMARY KEY (clock, member)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  sql`CREATE INDEX ${t}_by_day ON ${t} (on_day)`,
]);
/** A proposal held apart: who sent it, for which request, whether the machine did, and how it stands: `held`, `taken` or
 *  `aside`. `aside` is, as JSON, who set it aside and when, which stays as it is taken up later; `taken`, of one taken up
 *  so, who did and when, and `wrote`, the act that wrote its words on the action, with which these go in an expunging. */
export const PROPOSAL = kept(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, action TEXT NOT NULL, machine INTEGER NOT NULL, request TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, n)`,
  ],
  {
    migrations: [
      // The project that the assistant's run was over, which alone is told of the proposal; `NULL` for any other.
      { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] },
      {
        step: 3,
        statements: (t) => [
          sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`,
          sql`ALTER TABLE ${t} ADD COLUMN taken TEXT`,
          sql`ALTER TABLE ${t} ADD COLUMN wrote TEXT`,
        ],
      },
    ],
  },
);
/** What it proposes, as JSON in the contract's shape; why it was set aside; and of one taken up after that, how a member
 *  did, with what they made of it (`Uptake`). `is_left` is 1 where somebody removed what they were told of a machine's, or
 *  what it stood with, and a hold elsewhere in the team keeps the rest. A row that is gone was expunged, or its proposal was taken up while it was
 *  open, whose words are then the member's; it is open to nobody. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const PROPOSED = kept(
  "proposed",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, action TEXT NOT NULL, content TEXT NOT NULL, why TEXT)`],
  {
    key: ["proposal"],
    migrations: [
      { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN made TEXT`] },
      { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN is_left INTEGER`] },
    ],
  },
);
/** The feed: the place of each act in what others read. */
export const FEED = table(
  "feed",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, action TEXT NOT NULL)`],
  { mode: "mutable", derivedFrom: ["deed"] },
);
/** The last place given in the feed, which a purge must not hand out again; what positions are sealed under; what the
 *  profile said when it was last noted (`profile.ts`); and when the consumer last looked at the dates, with how far a look
 *  that isn't done has come. */
export const KEPT = kept("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[CLOCK, DAY_READ, DEED, WORDS, TAKEN, UNDER_HOLD],
  ...[REMINDER, PROPOSAL, PROPOSED, FEED, KEPT],
]);
