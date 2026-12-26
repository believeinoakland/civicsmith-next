// The tables. No statement applies a call's sight, so every read does. Members' words stand in tables of their own, so
// that they can be expunged and what was done stays. A row goes with its bundle in a purge: what is held on a question
// with the question, and what a project decided with the project.
//
// A proposal lives in one of two sets of tables. Until a member takes it up it stands in those that never leave
// (`OFFERED`); the first taking up moves it whole into those that travel (`TAKEN`), in the act's own transaction, and it
// goes back once everything taken up from it went with the projects it was for, so that it is always held once and a
// copy carries none that nobody took up.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type Export = Parameters<typeof declareTable>[0]["exportClass"];
const table = (
  name: string,
  exportClass: Export,
  key: readonly string[],
  bundleColumn: string | null,
  create: (table: Creating) => readonly Statement[],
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

// ---- hypotheses, and what bears on them ----

/** A hypothesis: the question it is held in, the project it is held for, and the finding it was held from. Who holds it,
 *  when, what it says and whether it stands are told by its acts. */
export const HYPOTHESIS = table("hypothesis", "exported", ["hypothesis"], "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, hypothesis TEXT NOT NULL UNIQUE, question TEXT NOT NULL, project TEXT, finding TEXT)`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
]);
/** Every act that wrote a member's words, or changed what is held: which (`Did` of `state.ts`), by whom and when; for
 *  one that says what a hypothesis is, its kind; and which texts it wrote, each with the mark of a machine's draft, so
 *  that a text expunged is still known to have been there. */
export const ACT = table("act", "exported", ["act"], "bundle", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, did TEXT NOT NULL, bundle TEXT, hypothesis TEXT, kind TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, wrote TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_hypothesis ON ${t} (hypothesis, n)`,
]);

const words = (name: string, exportClass: Export) =>
  table(name, exportClass, ["owner", "part"], "bundle", (t) => [
    sql`CREATE TABLE ${t} (owner TEXT NOT NULL, part TEXT NOT NULL, words TEXT NOT NULL, bundle TEXT, PRIMARY KEY (owner, part))`,
  ]);
/** The words themselves, by the act or the proposal that wrote them (`owner`) and which of its texts each is. */
export const WORDS = words("words", "exported");
export const OFFERED_WORDS = words("offered_words", "never");

const named = (name: string, exportClass: Export) =>
  table(name, exportClass, ["owner", "place"], "bundle", (t) => [
    sql`CREATE TABLE ${t} (owner TEXT NOT NULL, place INTEGER NOT NULL, role TEXT NOT NULL, held TEXT NOT NULL, record TEXT NOT NULL, address TEXT, limited TEXT NOT NULL, bundle TEXT, PRIMARY KEY (owner, place))`,
    sql`CREATE INDEX ${t}_by_record ON ${t} (record)`,
  ]);
/** Each thing that an act or a proposal names (`Role` of `named.ts`), with who could see it then. */
export const NAMED = named("named", "exported");
export const OFFERED_NAMED = named("offered_named", "never");

/** What a member said of how something bears on a hypothesis, beside the act: the leg, or `null` where what is weighed
 *  is no leg; what that leg is on, or what is weighed itself, in one spelling (`thing`), by which it is found again once
 *  the question holds the leg no more; how, `null` where they took back what they had said; and the act by which the
 *  hypothesis said what it said then. */
export const BEARING = table("bearing", "exported", ["act"], "bundle", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, leg TEXT, thing TEXT NOT NULL, bears TEXT, form TEXT NOT NULL, bundle TEXT NOT NULL)`,
]);

// ---- the system's own hypotheses ----

const proposal = (name: string, exportClass: Export) =>
  table(name, exportClass, ["proposal"], "question", (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, request TEXT, question TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, false_alarms TEXT, kind TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, at, proposal)`,
  ]);
/** A proposed hypothesis: `project` is the one it is kept to whenever that is hidden, by the run or by the member who
 *  proposed it. Its texts are `statement`, `how`, `contributes/<place>` for each thing it was worked out from, by that
 *  thing's place among what it names, and `aside/<n>` for why it was set aside. */
export const PROPOSAL = proposal("proposal", "exported");
export const OFFERED_PROPOSAL = proposal("offered_proposal", "never");

const decided = (name: string, exportClass: Export) =>
  table(name, exportClass, ["proposal", "n"], "question", (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, n INTEGER NOT NULL, question TEXT NOT NULL, did TEXT NOT NULL, side TEXT, for_team INTEGER NOT NULL, uptake TEXT, hypothesis TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (proposal, n))`,
    sql`CREATE INDEX ${t}_by_hypothesis ON ${t} (hypothesis)`,
  ]);
/** What was decided of a proposal, the first with `n` 0: `did`, `taken_up` or `set_aside`; the project it was decided
 *  for (`side`), by which it is told whom it is shown to; and whether it opened the proposal to the team for good. */
export const DECIDED = decided("decided", "exported");
export const OFFERED_DECIDED = decided("offered_decided", "never");

/** The run that a proposal of the assistant's came from. It never leaves. */
export const RUN = table("run", "never", ["proposal"], "question", (t) => [
  sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, question TEXT NOT NULL, run TEXT NOT NULL)`,
]);

// ---- what the system noticed ----

/** What a finding's key is a digest of, kept once a member does something with it or a question is surfaced of it. */
export const FINDING = table("finding", "exported", ["finding"], "noticed_for", (t) => [
  sql`CREATE TABLE ${t} (finding TEXT PRIMARY KEY, source TEXT NOT NULL, check_name TEXT NOT NULL, version INTEGER, noticed_for TEXT)`,
]);
/** What a side decided of a finding, beside the act that gives who, when and why. */
export const DECISION = table("decision", "exported", ["act"], "project", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, finding TEXT NOT NULL, project TEXT, did TEXT NOT NULL, question TEXT)`,
  sql`CREATE INDEX ${t}_by_side ON ${t} (project, finding)`,
]);
/** What the finding said to whoever decided, as canonical JSON. What it rested on is named by the act. */
export const SAID = table("said", "exported", ["act"], "project", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, said TEXT NOT NULL, project TEXT)`,
]);
/** Every instance the check had for whoever decided, by its key, however many. */
export const HAD = table("had", "exported", ["act", "instance"], "project", (t) => [
  sql`CREATE TABLE ${t} (act TEXT NOT NULL, instance TEXT NOT NULL, project TEXT, PRIMARY KEY (act, instance))`,
]);
/** The name drawn at random for a finding and one side, by which the origin of a question made of it there tells the
 *  finding. Which question was made is told by that question and by the decision. */
export const ASKED = table("asked", "exported", ["name"], "project", (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, finding TEXT NOT NULL, project TEXT)`,
  sql`CREATE INDEX ${t}_by_side ON ${t} (finding, project)`,
]);

// ---- a member's private notes ----

/** Its author's alone, so it never leaves. Nothing here is counted or numbered, and a note deleted leaves nothing. */
export const NOTE = table("note", "never", ["note"], null, (t) => [
  sql`CREATE TABLE ${t} (note TEXT PRIMARY KEY, member TEXT NOT NULL, words TEXT NOT NULL, at TEXT NOT NULL, changed_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, at, note)`,
]);
export const BECAME = table("became", "never", ["note", "made"], null, (t) => [
  sql`CREATE TABLE ${t} (note TEXT NOT NULL, made TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (note, made))`,
]);

// ---- feeds, and what is kept for the package itself ----

/** The feed of what members did. */
export const CHANGED = table("changed", "never", ["position"], "bundle", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, project TEXT, question TEXT, hypothesis TEXT, bundle TEXT)`,
]);
/** The feed of what was expunged while a litigation hold stood, or could not be asked. */
export const UNDER_HOLD = table("under_hold", "never", ["position"], null, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, over_project TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** Each act by which words were expunged, with the member's reason, which nothing can cut later and no read answers: the
 *  project for which all that went was made, or `null`. */
export const EXPUNGED = table("expunged", "administrators_only", ["n"], "project", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** A proposal and what was taken up as it was proposed share their words. Where those were expunged in one place, and
 *  another holds them still for a project that whoever expunged them doesn't see, or that a hold covers, they are
 *  withheld there from then on, and `understanding-orphans` removes them on the same ground and in the same name;
 *  `tried` says when that was last tried. */
export const LEFT = table("left_words", "administrators_only", ["proposal"], "question", (t) => [
  sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, question TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, tried TEXT)`,
]);
/** The last position each feed gave, which leaves with a copy, so that a feed there goes on past it. */
export const LAST = table("last", "exported", ["feed"], null, (t) => [
  sql`CREATE TABLE ${t} (feed TEXT PRIMARY KEY, position INTEGER NOT NULL)`,
]);
/** When the consumer last looked at what is held under a bundle for what was purged: a question, a project that decided
 *  something, or, under a blank name, no bundle. */
export const LOOKED = table("looked", "never", ["name"], "bundle", (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, bundle TEXT, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_time ON ${t} (at)`,
]);
/** How far the consumer has read, and the secret that positions of pages are sealed under. */
export const KEPT = table("kept", "never", ["name"], null, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
]);

export type ProposalTables = {
  readonly proposal: TableDeclaration;
  readonly words: TableDeclaration;
  readonly named: TableDeclaration;
  readonly decided: TableDeclaration;
};
export const TAKEN: ProposalTables = { proposal: PROPOSAL, words: WORDS, named: NAMED, decided: DECIDED };
export const OFFERED: ProposalTables = {
  proposal: OFFERED_PROPOSAL,
  words: OFFERED_WORDS,
  named: OFFERED_NAMED,
  decided: OFFERED_DECIDED,
};

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  HYPOTHESIS,
  ACT,
  WORDS,
  NAMED,
  BEARING,
  PROPOSAL,
  DECIDED,
  OFFERED_PROPOSAL,
  OFFERED_WORDS,
  OFFERED_NAMED,
  OFFERED_DECIDED,
  RUN,
  FINDING,
  DECISION,
  SAID,
  HAD,
  ASKED,
  NOTE,
  BECAME,
  CHANGED,
  UNDER_HOLD,
  EXPUNGED,
  LEFT,
  LOOKED,
  LAST,
  KEPT,
]);
