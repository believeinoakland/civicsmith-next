// The tables. That a claim was set aside and a suggestion decided is only added to; what they say in words stands apart, so
// that it can be expunged and what was done stays. A row goes with its bundle in a purge: a claim with the project of its case, a
// suggestion with the document it is of. No table keeps how an item of the inbox stands, nor what it was filed as.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Omit<Parameters<typeof declareTable>[0], "migrations">> = {},
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...since].map((statements, i) => ({ step: i + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

// ---- claims set aside ----

export const CLAIM = table(
  "claim",
  (t) => [
    sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, project TEXT NOT NULL, case_id TEXT NOT NULL, because TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, write_order INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, write_order)`,
  ],
  { key: ["item"], bundleColumn: "project" },
);
/** Why each was set aside, in the owner's words. */
export const CLAIM_REASON = table(
  "claim_reason",
  (t) => [
    sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, project TEXT NOT NULL, reason TEXT NOT NULL, write_order INTEGER NOT NULL)`,
  ],
  { key: ["item"], bundleColumn: "project" },
);

// ---- what the assistant suggested ----

/** Suggestions no member has decided on. One that is decided leaves here for the three tables below, in one commit; so
 *  how a suggestion stands is told by where it is. `over` is the hidden project whose run it was made in. */
export const SUGGESTION = table(
  "suggestion",
  (t) => [
    sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, request TEXT, document TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, kind TEXT NOT NULL, from_json TEXT NOT NULL, why TEXT NOT NULL, summary TEXT, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, over TEXT)`,
    sql`CREATE INDEX ${t}_by_time ON ${t} (at, suggestion)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { mode: "mutable", key: ["suggestion"], bundleColumn: "document", exportClass: "never" },
);
/** Which of the words suggested whoever took one up left as they were (`theirsIn`), so that those are theirs. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const THEIRS = [(t: Creating): readonly Statement[] => [sql`ALTER TABLE ${t} ADD COLUMN theirs TEXT`]] as const;
/** What was first decided of one: taken up, how and as which filing, or set aside. */
export const DECIDED = table(
  "suggestion_decided",
  (t) => [
    sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, request TEXT, document TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, kind TEXT NOT NULL, from_who TEXT NOT NULL, from_grant INTEGER, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, decided TEXT NOT NULL, uptake TEXT, filing TEXT, decided_by TEXT NOT NULL, decided_at TEXT NOT NULL, write_order INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
  ],
  { key: ["suggestion"], bundleColumn: "document" },
  THEIRS,
);
/** That one set aside was taken up later, how, as which filing, by whom and when; its row of `DECIDED` stays. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const TAKEN = table(
  "suggestion_taken",
  (t) => [
    sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, document TEXT NOT NULL, uptake TEXT NOT NULL, filing TEXT NOT NULL, taken_by TEXT NOT NULL, taken_at TEXT NOT NULL, write_order INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing)`,
  ],
  { key: ["suggestion"], bundleColumn: "document" },
  THEIRS,
);
/** What the name and the why of a suggestion are once they went and a member's reason stays. No suggestion has such a
 *  name; an AI may give no reason. */
export const WENT = "";
/** What it said in words, and why it was set aside. An expunging alone takes a row; one that leaves some of it adds it
 *  again without the rest (`WENT`). */
export const DECIDED_WORDS = table(
  "suggestion_words",
  (t) => [
    sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, document TEXT NOT NULL, from_name TEXT NOT NULL, why TEXT NOT NULL, summary TEXT, reason TEXT, write_order INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["suggestion"], bundleColumn: "document" },
);
/** The hidden project in whose run a suggestion since decided was made. */
export const DECIDED_OVER = table(
  "suggestion_over",
  (t) => [
    sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, document TEXT NOT NULL, project TEXT NOT NULL, write_order INTEGER NOT NULL)`,
  ],
  { key: ["suggestion"], bundleColumn: "document", exportClass: "administrators_only" },
);

// ---- of both ----

/** The session that delivered an act, by the act and what it was on. */
export const ACT_SESSION = table(
  "act_session",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, done_on TEXT NOT NULL, session TEXT NOT NULL, write_order INTEGER NOT NULL, PRIMARY KEY (act, done_on))`,
  ],
  { key: ["act", "done_on"], exportClass: "administrators_only" },
);
/** What stands after a suggestion's id where some of its words stay, with how many times that was so before. No id
 *  holds a space; a row from before this says " but the reason". */
export const BUT_SOME = " but some ";
/** That the words of a suggestion or of a claim set aside were expunged: on what ground, why, by whom and when; and what
 *  the hold's check answered of it, and of what it was asked (`over`, null for the whole store), or that they went with
 *  a filing, of whose expunging the docket tells. Where some of the words stayed, the id has `BUT_SOME` after it. When a suggestion was made is kept, so that a reader who had read as
 *  far as it reads on from there. Nothing removes a row, a purge included. It is for administrators
 *  alone in a copy, since it names what was suggested over a hidden project, and what never travels while it is open. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EXPUNGED = table(
  "expunged",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT PRIMARY KEY, what TEXT NOT NULL, suggested_at TEXT, project TEXT NOT NULL, over TEXT, ground_json TEXT NOT NULL, reason TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, write_order INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_hold ON ${t} (hold, write_order)`,
  ],
  { key: ["thing"], purge: "exempt", exportClass: "administrators_only" },
);
/** What a member's expunging named and that hasn't gone yet: what it is, the bundle its hold is asked of, the ground, the
 *  reason, the member, the session and the instant of the act, and when it is tried again. A row is written in the
 *  commit in which the first of what was named goes, and leaves with the words. */
export const TO_EXPUNGE = table(
  "to_expunge",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT PRIMARY KEY, what TEXT NOT NULL, bundle TEXT NOT NULL, removal_json TEXT NOT NULL, again TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_time ON ${t} (again)`,
  ],
  { mode: "mutable", key: ["thing"], bundleColumn: "bundle", exportClass: "administrators_only" },
);
/** The secret positions are sealed under, how far the consumer has read, and what it couldn't expunge yet. It never leaves the team, so a copy put
 *  back reads its feed from the start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  mode: "mutable",
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CLAIM,
  CLAIM_REASON,
  SUGGESTION,
  DECIDED,
  DECIDED_WORDS,
  DECIDED_OVER,
  TAKEN,
  ACT_SESSION,
  EXPUNGED,
  TO_EXPUNGE,
  KEPT,
]);
