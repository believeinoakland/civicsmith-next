// Review-copies' tables, in a project's scope. Every row names its project, which a purge of the project clears and by
// which a litigation hold is asked. Words that may be expunged by themselves stand in rows of their own, so that the row
// that says who wrote them and when stays. A long text is cut into pieces, since one row holds 2 MB at most.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  key: readonly string[],
  exportClass: ExportClass,
  create: (table: Creating) => readonly Statement[],
  since: ((table: Creating) => readonly Statement[]) | null = null,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["project", ...key],
      purge: "clear",
      exportClass,
      bundleColumn: "project",
      migrations: [{ step: 1, statements: create }, ...(since === null ? [] : [{ step: 2, statements: since }])],
    }),
    `the table ${name}`,
  );

/** The one sentence or name each row is about: a comment's words, what somebody said as they acknowledged, and a
 *  reader's name, by the id of the row that names who and when. */
export const SAID = table("said", ["said"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, said TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, said))`,
]);

/** One grant, for the case and edition the draft stood for when it was made; `ends_ms` is the instant its last day
 *  passes, fixed as it is made, so that no later change of the team's zone brings an ended one back. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export const GRANT = table("review_grant", ["grant_id"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, grant_id TEXT NOT NULL, draft TEXT NOT NULL, n INTEGER NOT NULL, made_by TEXT NOT NULL, made_at TEXT NOT NULL, last_day TEXT, ends_ms INTEGER, case_id TEXT, edition INTEGER NOT NULL, ended TEXT, removed TEXT, PRIMARY KEY (project, grant_id))`,
  sql`CREATE INDEX ${t}_by_draft ON ${t} (project, draft, n)`,
]);

/** The digest of each grant's secret. It goes in the act that ends the grant, so that a dead one is one that never was.
 *  Where a day or an edition ended it, no act did: it stays until one is recorded, and the door opens nothing by it and
 *  does the same work for it as for none (`opened`). */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const SECRET = table("secret", ["grant_id"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, grant_id TEXT NOT NULL, digest TEXT NOT NULL, PRIMARY KEY (project, grant_id))`,
]);

/** A comment that joined a draft: a member's, or a reader's through a grant, with who recorded it and the inbox item it
 *  came as. */
export const COMMENT = table("comment", ["comment"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, comment TEXT NOT NULL, draft TEXT NOT NULL, n INTEGER NOT NULL, on_part TEXT, member TEXT, grant_id TEXT, recorded_by TEXT, at TEXT NOT NULL, joined TEXT NOT NULL, item TEXT, removed TEXT, PRIMARY KEY (project, comment))`,
  sql`CREATE INDEX ${t}_by_draft ON ${t} (project, draft, n)`,
  sql`CREATE UNIQUE INDEX ${t}_by_item ON ${t} (project, item)`,
]);

/** One acknowledgment of the statement of what was left out, at the stamp it was of. It stands while that is the
 *  statement's stamp; `counted` says whether it was as it was recorded. */
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export const READING = table("reading", ["reading"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, reading TEXT NOT NULL, draft TEXT NOT NULL, n INTEGER NOT NULL, stamp TEXT NOT NULL, counted INTEGER NOT NULL, member TEXT, grant_id TEXT, recorded_by TEXT, at TEXT NOT NULL, item TEXT, removed TEXT, PRIMARY KEY (project, reading))`,
  sql`CREATE INDEX ${t}_by_stamp ON ${t} (project, draft, stamp, n)`,
  sql`CREATE UNIQUE INDEX ${t}_by_item ON ${t} (project, item)`,
]);

const PIECES = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
];
/** The evidence of each draft's copy, one row from the first act on the draft: `state` is `none`, `drawn`, `gone` once the
 *  consumer cleared it, or `too_large`. `epoch` counts how often the evidence was taken away, by which a drawing under way
 *  is overtaken. `stood` is the edition the draft was for as it was composed and `sight` the member it was drawn with,
 *  `null` until one is; `at` is when the state was reached, and `began` when what is drawn began to be composed, `null` in
 *  a row from before that was kept; and `gone`, `told` and `asked` are how far the three feeds
 *  were read when it began to be composed, or since. `again` is the moment, in milliseconds, at which to ask once more
 *  whether it may still be shown, where a change called for it and it could not be told; `null` where nothing is left to
 *  ask. */
// canon:fef1ad — The outside reviewer
export const DRAWN = table(
  "drawn",
  ["draft"],
  "never",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, state TEXT NOT NULL, epoch INTEGER NOT NULL, stood TEXT, sight TEXT, at TEXT NOT NULL, gone INTEGER, told INTEGER, asked INTEGER, again INTEGER, PRIMARY KEY (project, draft))`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN began TEXT`],
);
/** The words of that evidence, each drawing's by a name of its own (`wordsName`), so that a locked copy of it can be told
 *  from all else that is locked of the draft. */
export const DRAWN_WORDS = table("drawn_words", ["owner", "piece"], "never", PIECES, (t) => [
  sql`UPDATE ${t} SET owner = owner || ' 0'`,
]);
/** Each drawing that went while something that it was drawn from went under a litigation hold, by the name of its words:
 *  `again` is the moment, in milliseconds, at which it is next asked whether anything of it was destroyed since. It stays
 *  as long as any locked copy does. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const LOCKED_DRAWING = table("locked_drawing", ["owner"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, again INTEGER NOT NULL, PRIMARY KEY (project, owner))`,
]);
/** What such a drawing rested on, as its composer said. */
export const LOCKED_RESTS = table("locked_rests", ["owner", "piece"], "never", PIECES);
/** The findings the evidence states, by the key it gives each and its question, and since when the question is known to
 *  have changed. */
export const DRAWN_FINDING = table("drawn_finding", ["draft", "finding"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, finding TEXT NOT NULL, question TEXT NOT NULL, moved_at TEXT, PRIMARY KEY (project, draft, finding))`,
]);

/** Each expunging: what kinds of place, the ground, why, by whom, when, and what the hold's check answered. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EXPUNGING = table(
  "expunging",
  ["position"],
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, places TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN whole INTEGER`],
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SAID,
  GRANT,
  SECRET,
  COMMENT,
  READING,
  DRAWN,
  DRAWN_WORDS,
  DRAWN_FINDING,
  LOCKED_DRAWING,
  LOCKED_RESTS,
  EXPUNGING,
]);
