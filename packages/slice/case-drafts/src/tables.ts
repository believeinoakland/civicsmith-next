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
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["project", ...key],
      purge: "clear",
      exportClass,
      bundleColumn: "project",
      migrations: [create, ...since].map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );

/** One draft: the case it names (`null` for a new one), who started it, its author, whether it is set aside, and the
 *  edition published from it. `changed` orders drafts by their last change, of which the columns after it say what it
 *  was, when, by whom and, for a reader's, what `CopyKeeper.links` knows their link by. */
export const DRAFT = table("draft", ["draft"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, case_id TEXT, started_by TEXT NOT NULL, started_at TEXT NOT NULL, author TEXT NOT NULL, aside INTEGER NOT NULL, published_case TEXT, published_edition INTEGER, changed INTEGER NOT NULL, changed_what TEXT NOT NULL, changed_at TEXT NOT NULL, changed_by TEXT NOT NULL, changed_through TEXT, PRIMARY KEY (project, draft))`,
  sql`CREATE UNIQUE INDEX ${t}_by_change ON ${t} (project, changed)`,
]);

/** Every part of a draft, one row each from its start, without its words; a part with no words has none in `PART_WORDS`. */
export const PART = table("part", ["draft", "part"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, part TEXT NOT NULL, stamp TEXT NOT NULL, written_by TEXT, written_at TEXT, began TEXT, removed TEXT, PRIMARY KEY (project, draft, part))`,
]);
export const PART_WORDS = table("part_words", ["owner", "piece"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
]);

/** Each version of a part kept while a litigation hold covers the case: which it was, by the stamp it had; of which cases
 *  a hold was asked, each once, as a list in JSON (`null` in it for one with no id yet), since a draft may be moved under
 *  one hold and written over under another; who wrote it and when; the mark of a machine's draft; and when and by whose
 *  act it was first kept. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const KEPT = table("kept_version", ["version"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, version TEXT NOT NULL, n INTEGER NOT NULL, draft TEXT NOT NULL, part TEXT NOT NULL, of_cases TEXT NOT NULL, written_by TEXT, written_at TEXT, began TEXT, kept_at TEXT NOT NULL, kept_by TEXT NOT NULL, PRIMARY KEY (project, version))`,
  sql`CREATE INDEX ${t}_by_draft ON ${t} (project, draft, n)`,
]);
export const KEPT_WORDS = table("kept_words", ["owner", "piece"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
]);

/** That a member worked on a draft: the last time in each day of UTC, by which whoever counts the weeks of work reads it. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const WORKED = table("worked", ["position"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, day TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, position), UNIQUE (project, draft, day))`,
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
 *  taken up (and how), set aside (and why), or closed since the sentences flagged were changed or removed. Of one
 *  taken up after it was set aside, `aside` keeps who had done that, when and why, as JSON; and of one closed as it was
 *  removed, while a hold elsewhere in the team keeps what the AI wrote. `theirs` is 1 where whoever took one up left
 *  every word of it as it was, so that its words are theirs and no longer an AI's. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const PROPOSAL = table("proposal", ["proposal"], "never", PROPOSED);
export const PROPOSAL_WORDS = table("proposal_words", ["owner", "piece"], "never", PIECES);
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const DECIDED = table("decided", ["proposal"], "exported", PROPOSED, [
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN theirs INTEGER`],
]);
export const DECIDED_WORDS = table("decided_words", ["owner", "piece"], "exported", PIECES);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DRAFT,
  PART,
  PART_WORDS,
  KEPT,
  KEPT_WORDS,
  WORKED,
  NAMING,
  PROPOSAL,
  PROPOSAL_WORDS,
  DECIDED,
  DECIDED_WORDS,
]);
