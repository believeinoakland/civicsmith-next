// Action's tables in the meaning scope. No statement applies a call's sight, so every read does. `bundle` is what a
// purge clears a row by: the action, or, for what stands on none, the project it was recorded for. No table but `WORDS`,
// `QUOTED` and the words of a proposal holds a text anybody wrote, and none holds a date worked out from a basis.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  bundleColumn: string | null,
  exportClass: ExportClass,
  create: (table: Creating) => readonly Statement[],
  key: readonly string[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** Every action as it stands now. `said` holds what no read looks for by: ids, words of closed lists and the acts that
 *  wrote each text (`action.ts`). `rev` moves with each change that puts something in the place of what stood. */
export const ACTION = table("action", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, action TEXT NOT NULL UNIQUE, project TEXT, kind TEXT NOT NULL, to_entity TEXT, state TEXT NOT NULL, resolution TEXT, claims INTEGER NOT NULL, confidential INTEGER NOT NULL, reply_owed INTEGER, tier TEXT NOT NULL, contact TEXT, follows TEXT, step TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, rev INTEGER NOT NULL, version TEXT NOT NULL, said TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  sql`CREATE INDEX ${t}_by_entity ON ${t} (to_entity)`,
  sql`CREATE INDEX ${t}_by_state ON ${t} (state)`,
  sql`CREATE INDEX ${t}_by_follows ON ${t} (follows)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
]);

/** What each action rests on or advances. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const BASIS = table("basis", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, action TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, as_what TEXT NOT NULL, UNIQUE (action, target))`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
]);
/** The laws on each action's list, whose citations are in `WORDS`. */
export const LAW = table("law", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, law TEXT NOT NULL UNIQUE, action TEXT NOT NULL, level TEXT NOT NULL, act TEXT NOT NULL, part TEXT NOT NULL, norm TEXT)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
]);
/** The stages of flows each records request seeks a record for. */
export const SEEKS = table("seeks", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, action TEXT NOT NULL, progression TEXT NOT NULL, of_entity TEXT NOT NULL, stage TEXT NOT NULL, UNIQUE (action, progression, of_entity, stage))`,
  sql`CREATE INDEX ${t}_by_stage ON ${t} (progression, of_entity, stage)`,
]);

/** Each entry of each action's correspondence. `at_ms` orders it among the rest; `account` says that a member's own
 *  account holds it in the place of a document, and `noted` that a note was written with it, both under its act;
 *  `said_by` is `addressee`, `other` or `undetermined`. `tie` says that the step the request was started for is still
 *  to be told of it. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export const ENTRY = table("entry", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, entry TEXT NOT NULL UNIQUE, action TEXT NOT NULL, act TEXT NOT NULL, is_what TEXT NOT NULL, at TEXT NOT NULL, at_ms INTEGER NOT NULL, document TEXT, account INTEGER NOT NULL, noted INTEGER NOT NULL, stage TEXT, answers TEXT, spoken_by TEXT, said_by TEXT, said_entity TEXT, came TEXT, outcome TEXT, status TEXT, none_exists INTEGER NOT NULL, fee TEXT, claims TEXT, taken_by TEXT, taken_at TEXT, taken_act TEXT, expunged INTEGER NOT NULL, tie INTEGER NOT NULL, by_actor TEXT NOT NULL, recorded_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action, at_ms)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_tie ON ${t} (tie)`,
]);
/** Each receipt recorded for a sending, the last of which stands. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
export const RECEIPT = table("receipt", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, entry TEXT NOT NULL, action TEXT NOT NULL, act TEXT NOT NULL, at TEXT NOT NULL, how TEXT NOT NULL, document TEXT, account INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry, n)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** The words and names an entry quotes, which go together: by what means it was sent, what the office said of it, on
 *  whom it was served, and the like. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const QUOTED = table(
  "quoted",
  "action",
  "exported",
  (t) => [sql`CREATE TABLE ${t} (entry TEXT PRIMARY KEY, action TEXT NOT NULL, words TEXT NOT NULL)`],
  ["entry"],
);
/** What arose from a reply, or from an action or pressure as a question. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const ARISEN = table("arisen", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, came TEXT NOT NULL, bundle TEXT, kind TEXT NOT NULL, target TEXT NOT NULL, UNIQUE (came, target))`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
]);

/** Each dated entry, by its basis. `look_at` is when the consumer looks next whether its date passed, and is no date
 *  of the entry's; `passed` says that it was noted once. */
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
export const CLOCK = table("clock", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, clock TEXT NOT NULL UNIQUE, action TEXT NOT NULL, entry TEXT, act TEXT NOT NULL, basis TEXT NOT NULL, owed_by TEXT NOT NULL, law TEXT, settled TEXT, met_on TEXT, why_act TEXT, proposed TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, passed INTEGER NOT NULL, look_at INTEGER)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`,
  sql`CREATE INDEX ${t}_by_look ON ${t} (look_at)`,
]);
/** Each member's own reminder of a dated entry, which nobody else is told of. One answered with none keeps its row and
 *  no day. */
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const REMINDER = table("reminder", "action", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, clock TEXT NOT NULL, action TEXT NOT NULL, member TEXT NOT NULL, on_day TEXT, UNIQUE (clock, member))`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, on_day)`,
]);

/** What the team promised, each by the act that recorded it. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export const PROMISE = table("promise", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, promise TEXT NOT NULL UNIQUE, action TEXT NOT NULL, kind TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended_by TEXT, ended_at TEXT, ended_act TEXT)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
]);

/** What was done to each action, in order. Nothing changes a row, and nothing removes one but a purge. `part` names the
 *  text of the act that the history shows, `went` the acts an expunging took words from. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table("act", "action", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, action TEXT NOT NULL, did TEXT NOT NULL, what TEXT, by_actor TEXT, at TEXT NOT NULL, part TEXT, on_what TEXT, was TEXT)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action, n)`,
]);

/** Every text a member wrote here, by the act that wrote it and which of the act's texts it is. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, part TEXT NOT NULL, bundle TEXT, words TEXT NOT NULL, drafted TEXT, PRIMARY KEY (act, part))`,
    sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
  ],
  ["act"],
);

/** Pressure recorded outside any action. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const PRESSURE = table("pressure", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, pressure TEXT NOT NULL UNIQUE, bundle TEXT, act TEXT NOT NULL, on_day TEXT NOT NULL, document TEXT, account INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** Each mark of pressure on a reply or on pressure recorded outside any action, the last of which stands; one with no
 *  kind says that it was none. */
export const MARK = table("mark", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, came TEXT NOT NULL, bundle TEXT, act TEXT NOT NULL, kind TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_came ON ${t} (came, n)`,
]);
/** What the docket marked as pressure, as its feed says. A copy put back reads the feed again. */
export const FILED = table("filed", null, "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, filing TEXT NOT NULL UNIQUE, in_case TEXT NOT NULL, project TEXT NOT NULL, kind TEXT, at TEXT NOT NULL)`,
]);

/** Every litigation hold. `target` is what it is on, by `kind`; `project` the project of a case or of the action held;
 *  `from_what` what prompted it. `drafts` says that the versions of drafts kept for it are still to be let go of. */
// canon:pjm20w — Hold, in Action
export const HOLD = table("hold", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, hold TEXT NOT NULL UNIQUE, bundle TEXT, kind TEXT NOT NULL, target TEXT NOT NULL, action TEXT, project TEXT, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, from_what TEXT, released_by TEXT, released_at TEXT, released_act TEXT, drafts INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
]);
/** Each time a member said they sent the notice of what to keep. */
export const NOTICE = table("notice", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, hold TEXT NOT NULL, bundle TEXT, act TEXT NOT NULL, on_day TEXT NOT NULL, document TEXT, account INTEGER NOT NULL, by_actor TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_hold ON ${t} (hold, n)`,
]);
/** The legal threats a member said need no hold. */
export const UNNEEDED = table("unneeded", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, came TEXT NOT NULL UNIQUE, bundle TEXT, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** What was expunged here while a hold covered it or could not be asked. */
export const UNDER_HOLD = table("under_hold", "project", "exported", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** What any package removed under a hold as unlawful to hold, as its source says, for whoever is to be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REMOVED = table("removed", "project", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** What was proposed, apart from every action until a member decides. `act` is the act that took it up; `draft` marks
 *  the machine's words in it. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const PROPOSAL = table("proposal", "action", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, action TEXT NOT NULL, request TEXT, propose TEXT NOT NULL, draft TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, decided_by TEXT, decided_at TEXT, uptake TEXT, act TEXT)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
]);
export const PROPOSAL_WORDS = table(
  "proposal_words",
  "action",
  "never",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, action TEXT NOT NULL, content TEXT NOT NULL, reason TEXT)`],
  ["proposal"],
);

/** What happened to actions, for the packages whose own records stand on them. */
export const CHANGED = table("changed", "action", "never", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, action TEXT NOT NULL, project TEXT, did TEXT NOT NULL, entry TEXT, at TEXT NOT NULL)`,
]);
/** How far each feed was read, and the last position each of this package's own gave. A copy put back reads the others'
 *  from the start, and its own positions follow the clock. */
export const REACHED = table("reached", null, "never", (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
]);
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table("secret", null, "never", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACTION,
  BASIS,
  LAW,
  SEEKS,
  ENTRY,
  RECEIPT,
  QUOTED,
  ARISEN,
  CLOCK,
  REMINDER,
  PROMISE,
  ACT,
  WORDS,
  PRESSURE,
  MARK,
  FILED,
  HOLD,
  NOTICE,
  UNNEEDED,
  UNDER_HOLD,
  REMOVED,
  PROPOSAL,
  PROPOSAL_WORDS,
  CHANGED,
  REACHED,
  SECRET,
]);
