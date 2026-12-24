// Case-drafts' tables, in a project's scope. Every row names its project, which a purge of the project clears and by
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
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["project", ...key],
      purge: "clear",
      exportClass,
      bundleColumn: "project",
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** One draft: the case it names (`null` for a new one), who started it, its author, whether it is set aside, and the
 *  edition published from it. `epoch` counts the acts that take its evidence away; `changed` orders drafts by their last
 *  change, of which the columns after it say what it was, when, by whom and, for a reader's, through which grant. */
export const DRAFT = table("draft", ["draft"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, case_id TEXT, epoch INTEGER NOT NULL, started_by TEXT NOT NULL, started_at TEXT NOT NULL, author TEXT NOT NULL, aside INTEGER NOT NULL, published_case TEXT, published_edition INTEGER, changed INTEGER NOT NULL, changed_what TEXT NOT NULL, changed_at TEXT NOT NULL, changed_by TEXT NOT NULL, changed_grant TEXT, PRIMARY KEY (project, draft))`,
  sql`CREATE UNIQUE INDEX ${t}_by_change ON ${t} (project, changed)`,
]);

/** Every part of a draft, one row each from its start, without its words; a part with no words has none in `PART_WORDS`. */
export const PART = table("part", ["draft", "part"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, part TEXT NOT NULL, stamp TEXT NOT NULL, written_by TEXT, written_at TEXT, began TEXT, removed TEXT, PRIMARY KEY (project, draft, part))`,
]);
export const PART_WORDS = table("part_words", ["owner", "piece"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
]);

/** Each version of a part kept while a litigation hold covers the case: which it was, by the stamp it had; of which case
 *  the hold was asked (`NULL` for one with no id yet); who wrote it and when; the mark of a machine's draft; and when and
 *  by whose act it was kept. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const KEPT = table("kept_version", ["version"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, version TEXT NOT NULL, n INTEGER NOT NULL, draft TEXT NOT NULL, part TEXT NOT NULL, of_case TEXT, written_by TEXT, written_at TEXT, began TEXT, kept_at TEXT NOT NULL, kept_by TEXT NOT NULL, PRIMARY KEY (project, version))`,
  sql`CREATE INDEX ${t}_by_draft ON ${t} (project, draft, n)`,
]);
export const KEPT_WORDS = table("kept_words", ["owner", "piece"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
]);

/** That a member worked on a draft: the last time in each day of UTC, by which whoever counts the weeks of work reads it,
 *  in a copy put back too. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const WORKED = table("worked", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, day TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, position), UNIQUE (project, draft, day))`,
]);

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

/** The draft an owner last named for an edition, and the edition a draft was last named for. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export const NAMING = table("naming", ["draft"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, named_by TEXT NOT NULL, named_at TEXT NOT NULL, PRIMARY KEY (project, draft), UNIQUE (project, case_id, edition))`,
]);

const PROPOSED = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, proposal TEXT NOT NULL, draft TEXT NOT NULL, n INTEGER NOT NULL, proposes TEXT NOT NULL, request TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, decided_by TEXT, decided_at TEXT, decided TEXT, reason TEXT, PRIMARY KEY (project, proposal))`,
  sql`CREATE INDEX ${t}_by_order ON ${t} (project, n)`,
];
const PIECES = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
];
/** The proposals no member has decided on, which never leave; and those decided, which were moved from the first:
 *  taken up (and how), set aside (and why), or closed since the sentences flagged were changed. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const PROPOSAL = table("proposal", ["proposal"], "never", PROPOSED);
export const PROPOSAL_WORDS = table("proposal_words", ["owner", "piece"], "never", PIECES);
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const DECIDED = table("decided", ["proposal"], "exported", PROPOSED);
export const DECIDED_WORDS = table("decided_words", ["owner", "piece"], "exported", PIECES);

/** The evidence of each draft's copy: `state` is `none`, `drawn`, `gone` once the consumer cleared it, or `too_large`.
 *  `epoch` and `stood` are the draft's as it was composed, `sight` the member it was drawn with, and `gone`, `told` and
 *  `asked` how far the three feeds were read when it began to be composed, or since. `again` is the moment, in
 *  milliseconds, at which to ask once more whether it may still be shown, where a change called for it and it could not
 *  be told; `null` where nothing is left to ask. */
export const DRAWN = table("drawn", ["draft"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, state TEXT NOT NULL, epoch INTEGER NOT NULL, stood TEXT NOT NULL, sight TEXT NOT NULL, at TEXT NOT NULL, gone INTEGER, told INTEGER, asked INTEGER, again INTEGER, PRIMARY KEY (project, draft))`,
]);
export const DRAWN_WORDS = table("drawn_words", ["owner", "piece"], "never", PIECES);
/** The findings the evidence states, by the key it gives each and its question, and since when the question is known to
 *  have changed. */
export const DRAWN_FINDING = table("drawn_finding", ["draft", "finding"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, finding TEXT NOT NULL, question TEXT NOT NULL, moved_at TEXT, PRIMARY KEY (project, draft, finding))`,
]);

/** Each expunging: what kinds of place, the ground, why, by whom, when, and what the hold's check answered. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EXPUNGING = table("expunging", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, places TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DRAFT,
  PART,
  PART_WORDS,
  KEPT,
  KEPT_WORDS,
  WORKED,
  SAID,
  GRANT,
  SECRET,
  COMMENT,
  READING,
  NAMING,
  PROPOSAL,
  PROPOSAL_WORDS,
  DECIDED,
  DECIDED_WORDS,
  DRAWN,
  DRAWN_WORDS,
  DRAWN_FINDING,
  EXPUNGING,
]);
