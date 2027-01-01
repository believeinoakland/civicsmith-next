// The tables. No statement applies a call's sight, so every read does. Each row names the plan it goes with in a purge.
//
// A row written by an act names that act and says neither who did it nor when: `act` alone does. Members' words stand
// in `words` alone, one row for each slot of the act that wrote them; every other table, and JSON inside one, names
// them by act and slot (`WordsAt` of `words.ts`), so expunging a row of `words` empties every place they are read at.
// What stands where, and which function answers it, is the table at the head of `state.ts`.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "plan",
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );
const ADDED_TO = { mode: "append-only" } as const;
const STAYS = { exportClass: "never" } as const;

// ---- a plan, its acts and their words ----

/** A plan. `n` orders the lists, and is told to nobody. The other three name acts: the last that gave its title, that
 *  moved its state (`PLAN_MOVES`), and that set its rhythm or took it off. */
export const PLAN = table("plan", ["plan"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, plan TEXT NOT NULL UNIQUE, project TEXT, title TEXT NOT NULL, moved TEXT NOT NULL, rhythm TEXT)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
]);
/** Everything done to a plan, in the order written. `on_id` is what it concerns; `detail` what it says beside words
 *  (`Said` of `rows.ts`); `wrote` the slots it wrote, each with its draft's mark; `why` the words the history shows for
 *  it, which another act of the same commit may have written. `by_actor` is `null` for the machine's marks. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  ["act"],
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL PRIMARY KEY, plan TEXT NOT NULL, did TEXT NOT NULL, on_id TEXT, detail TEXT NOT NULL, wrote TEXT NOT NULL, why TEXT, by_actor TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
    sql`CREATE INDEX ${t}_by_deed ON ${t} (did)`,
  ],
  ADDED_TO,
);
/** What members wrote. A slot that `act.wrote` names and that stands here no more was expunged. */
export const WORDS = table("words", ["act", "slot"], (t) => [
  sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, plan TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, slot))`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
]);
/** The versions the record keeps of a plan's document, in order, each with the acts whose words came into it (`came`)
 *  and went out of it (`went`), by which an expunging finds the versions that hold them; `gone` once it was removed. */
export const SURFACE = table("surface", ["plan", "version"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, plan TEXT NOT NULL, version TEXT NOT NULL, came TEXT NOT NULL, went TEXT NOT NULL, gone INTEGER NOT NULL DEFAULT 0, UNIQUE (plan, version))`,
]);

// ---- matters ----

/** A matter. `question` stays once a determination takes its place, and says what it was suspected by. `infraction` is
 *  what a member said of a suspected one; `wants` the act that said what is wanted of it; `taken_off` the one that took
 *  it off, for good. */
export const MATTER = table("matter", ["matter"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, matter TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, question TEXT, determination TEXT, norm TEXT, portion TEXT, infraction INTEGER NOT NULL, wants TEXT, arose TEXT, act TEXT NOT NULL, taken_off TEXT)`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
  sql`CREATE INDEX ${t}_by_arose ON ${t} (arose)`,
]);
/** The key of each matter of a plan open or paused, live or not, under the plan's project (`''` for none). Its primary
 *  key is what refuses the second of two plans that take one matter. Made from the two it names, so it is made again
 *  where a copy is put back. */
export const MATTER_KEY = table(
  "matter_key",
  ["focus", "key"],
  (t) => [
    sql`CREATE TABLE ${t} (focus TEXT NOT NULL, key TEXT NOT NULL, plan TEXT NOT NULL, matter TEXT NOT NULL UNIQUE, PRIMARY KEY (focus, key))`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (key)`,
  ],
  { derivedFrom: ["plan", "matter"] },
);

// ---- options ----

/** An option: its latest version, the last act that decided it, the one that started it, and where it came from
 *  (`OriginHeld`), which is never rewritten. */
export const OPTION = table("option", ["option"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, option TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, version INTEGER NOT NULL, decided TEXT, started TEXT, origin TEXT NOT NULL, act TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
]);
/** What an option stated each time it was written (`StatesHeld`), with its dates and the matters it serves. */
export const OPTION_VERSION = table(
  "option_version",
  ["option", "version"],
  (t) => [
    sql`CREATE TABLE ${t} (option TEXT NOT NULL, version INTEGER NOT NULL, plan TEXT NOT NULL, act TEXT NOT NULL, states TEXT NOT NULL, PRIMARY KEY (option, version))`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
  ],
  ADDED_TO,
);
/** What a later round of the consumer's found of the passage that a date of a version cites, where that is another answer
 *  than is kept: `missing` is 1 where it doesn't give the day, and 0 where it does after all. It goes before
 *  `dayMissing` of the version's `states`, which are never rewritten. */
export const DAY_READ = table("day_read", ["option", "version", "date"], (t) => [
  sql`CREATE TABLE ${t} (option TEXT NOT NULL, version INTEGER NOT NULL, date TEXT NOT NULL, plan TEXT NOT NULL, missing INTEGER NOT NULL, PRIMARY KEY (option, version, date))`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
]);

// ---- scenarios ----

/** A scenario: its latest layout, and the act that set it aside, `null` while it is not. */
export const SCENARIO = table("scenario", ["scenario"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, scenario TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, version INTEGER NOT NULL, aside TEXT, act TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
]);
/** Each layout of a scenario: its name, and its phases in order (`PhaseHeld`). */
export const LAYOUT = table(
  "layout",
  ["scenario", "version"],
  (t) => [
    sql`CREATE TABLE ${t} (scenario TEXT NOT NULL, version INTEGER NOT NULL, plan TEXT NOT NULL, act TEXT NOT NULL, name TEXT NOT NULL, phases TEXT NOT NULL, PRIMARY KEY (scenario, version))`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
  ],
  ADDED_TO,
);
/** Each judgment of a phase's checkpoint, with the condition it was judged on, by where its words stand, and what the
 *  phase had started by then (`Named`), by which it is told to whom the judgment is, whatever is laid out since. */
export const JUDGMENT = table(
  "judgment",
  ["act"],
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL PRIMARY KEY, plan TEXT NOT NULL, scenario TEXT NOT NULL, phase TEXT NOT NULL, met INTEGER NOT NULL, condition TEXT NOT NULL, turned_on TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
  ],
  ADDED_TO,
);

// ---- keeping it going ----

/** An item of preparation, named by the act that listed it; `stands` is the last act that said how it stands, `null`
 *  while it is wanted as it was listed. */
export const PREPARATION = table("preparation", ["item"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, item TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, option TEXT NOT NULL, stands TEXT)`,
  sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
]);
/** Each taking up of a thing of the plan's (`thingTaken`), with the day set for preparation. The last one counts. */
export const TAKEN = table(
  "taken",
  ["act"],
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL PRIMARY KEY, plan TEXT NOT NULL, thing TEXT NOT NULL, by_day TEXT)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, thing)`,
  ],
  ADDED_TO,
);
/** Reviews, comments and reports. `history_at` is, for a review, its own act's place in the order written. */
export const NOTE = table(
  "note",
  ["act"],
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL PRIMARY KEY, plan TEXT NOT NULL, kind TEXT NOT NULL, on_id TEXT, history_at INTEGER)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
  ],
  ADDED_TO,
);
/** Where a plan stood as it closed (`StoodHeld` of `stands.ts`): each word with what it turned on. */
export const CLOSING = table(
  "closing",
  ["plan"],
  (t) => [sql`CREATE TABLE ${t} (plan TEXT NOT NULL PRIMARY KEY, act TEXT NOT NULL, stood TEXT NOT NULL)`],
  ADDED_TO,
);

// ---- what a reply changes ----

/** A mark: after which reply; what changed; of which option or phase (`which`, `''` for none); what the change turned
 *  on, as the things a call must see to be given it (`Named`); the routes, for `next_routes`; and the act that settled
 *  it. The key is what marks nothing twice. */
export const MARK = table("mark", ["plan", "reply", "marks", "which"], (t) => [
  sql`CREATE TABLE ${t} (plan TEXT NOT NULL, reply TEXT NOT NULL, marks TEXT NOT NULL, which TEXT NOT NULL, act TEXT NOT NULL UNIQUE, turned_on TEXT NOT NULL, routes TEXT, settled TEXT, PRIMARY KEY (plan, reply, marks, which))`,
]);
/** What an option's dates and matters, and a phase's start, were when last compared, as the whole record has them: a
 *  digest under the secret, one for each date and each matter (`Parts` of `compared.ts`), never a day. An option or a phase of a plan not
 *  closed that has no row is work for the consumer, which writes it and marks nothing. */
export const BASELINE = table(
  "baseline",
  ["plan", "compares", "which"],
  (t) => [
    sql`CREATE TABLE ${t} (plan TEXT NOT NULL, compares TEXT NOT NULL, which TEXT NOT NULL, digest TEXT NOT NULL, PRIMARY KEY (plan, compares, which))`,
  ],
  STAYS,
);
/** What was last asked of the promises a matter rests on: whether any was `adopted`, and since when every one has been
 *  met, `null` where one is not, or it can't be told. A matter with no row was not asked about yet, which says neither. */
export const PROMISES_MET = table(
  "promises_met",
  ["matter"],
  (t) => [
    sql`CREATE TABLE ${t} (matter TEXT NOT NULL PRIMARY KEY, plan TEXT NOT NULL, adopted INTEGER NOT NULL, since TEXT, asked_at TEXT NOT NULL)`,
  ],
  STAYS,
);
/** The day a member asked to be reminded of an option's date. Theirs alone, and no act on the plan. `joined_since` is
 *  since when they had then been in the plan's project without a break, `null` for one who takes no part in it and for a
 *  plan of none. */
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export const REMINDER = table(
  "reminder",
  ["option", "date", "member"],
  (t) => [
    sql`CREATE TABLE ${t} (option TEXT NOT NULL, date TEXT NOT NULL, member TEXT NOT NULL, plan TEXT NOT NULL, on_day TEXT NOT NULL, joined_since TEXT, PRIMARY KEY (option, date, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, on_day)`,
  ],
  STAYS,
);

/** How far each feed was read, and the secret under which a reading of a plan and the positions of its pages are
 *  sealed and what is compared is digested. It belongs to no plan. */
export const KEPT = table(
  "kept",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT NOT NULL PRIMARY KEY, value TEXT NOT NULL)`],
  { ...STAYS, bundleColumn: null },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PLAN,
  ACT,
  WORDS,
  SURFACE,
  MATTER,
  MATTER_KEY,
  OPTION,
  OPTION_VERSION,
  DAY_READ,
  SCENARIO,
  LAYOUT,
  JUDGMENT,
  PREPARATION,
  TAKEN,
  NOTE,
  CLOSING,
  MARK,
  BASELINE,
  PROMISES_MET,
  REMINDER,
  KEPT,
]);
