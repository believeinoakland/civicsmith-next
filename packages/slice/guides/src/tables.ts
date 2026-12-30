// Guides' tables, in the meaning scope. What a guide says, each act on it and each review are only added to; where it
// stands now is kept beside them, so that a read finds the guide in force without reading its history. Words a member
// or a machine wrote stand in tables of their own, so that they can be expunged and the row that says who wrote, acted
// or proposed, and when, stays.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
  {
    bundleColumn = null,
    derivedFrom = [],
  }: { readonly bundleColumn?: string | null; readonly derivedFrom?: readonly string[] } = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "clear",
      exportClass: "exported",
      derivedFrom,
      bundleColumn,
      migrations,
    }),
    `the table ${name}`,
  );

/** Each guide as it was written or brought in: `based_on` and `began` are JSON or `NULL`; `by` is its author or, where
 *  it came as a file, the member who brought it, with the file's `digest` and the `team` the file names. */
export const GUIDE = table(
  "guide",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, origin TEXT NOT NULL, by TEXT NOT NULL, team TEXT, digest TEXT, based_on TEXT, began TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ]),
);

/** What each guide says, as JSON; none once expunged. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const GUIDE_TEXT = table(
  "guide_text",
  "append-only",
  ["guide"],
  created((t) => [sql`CREATE TABLE ${t} (guide TEXT NOT NULL, body TEXT NOT NULL)`]),
);

/** Each act on a guide, `n` counting those on the one guide; the order of all of them is `write_order`. `position` is
 *  drawn at random, so that a page may name the act it ended at and tell nothing of the guide's history. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  "append-only",
  ["guide", "n"],
  created((t) => [
    sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, did TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, shared_for TEXT, position TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
  ]),
);

/** The reason an act on a guide was done for; none once expunged, and none for an act that takes no reason. */
export const ACT_REASON = table(
  "act_reason",
  "append-only",
  ["guide", "n"],
  created((t) => [sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, reason TEXT NOT NULL)`]),
);

/** Where each guide stands: its state, by whose act and when; `placed`, the order of the act that put it there; and
 *  `written`, the order of the act that made it. `kind` is the text guides for the same kind share, and `author` is
 *  `NULL` for another team's copy. `purpose` and `kind` are empty once the text is expunged, since a kind may be in a
 *  member's own words. Every column can be worked out again from the guides, their texts and the acts on them, so an
 *  export carries no row of it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export const STANDING = table(
  "standing",
  "mutable",
  ["guide"],
  created((t) => [
    sql`CREATE TABLE ${t} (guide TEXT PRIMARY KEY, purpose TEXT NOT NULL, kind TEXT NOT NULL, author TEXT, state TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, placed INTEGER NOT NULL, written INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, state, placed)`,
    sql`CREATE INDEX ${t}_by_author ON ${t} (author, kind, written)`,
    sql`CREATE INDEX ${t}_by_written ON ${t} (written)`,
  ]),
  { derivedFrom: ["guide", "guide_text", "act"] },
);

/** Each review of a guide, Civicsmith's included, `n` counting those of the one guide. */
// canon:28aawv — The append-only surfaces
export const REVIEW = table(
  "review",
  "append-only",
  ["guide", "n"],
  created((t) => [
    sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** What each review says; none once expunged. */
export const REVIEW_WORDS = table(
  "review_words",
  "append-only",
  ["guide", "n"],
  created((t) => [sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, words TEXT NOT NULL)`]),
);

/** Each proposal, apart from the guides: by whom, in which run and over which project, if any; and how it was
 *  decided: its uptake, by whom and when, with the guide it became; or who set it aside and when; or both, of one taken
 *  up after it was set aside. `theirs` is 1 where whoever took it up left every word as it was. A purge of the project takes its proposals with it. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, project TEXT, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, guide TEXT, aside_by TEXT, aside_at TEXT)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN theirs INTEGER`],
  ),
  { bundleColumn: "project" },
);

/** What each proposal would have a guide say and be written from, as JSON; none once expunged. */
export const PROPOSAL_TEXT = table(
  "proposal_text",
  "append-only",
  ["proposal"],
  created((t) => [sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, project TEXT, body TEXT NOT NULL)`]),
  { bundleColumn: "project" },
);

/** The reason a proposal was set aside for; none where the member gave none, or once expunged. */
export const ASIDE_REASON = table(
  "aside_reason",
  "append-only",
  ["proposal"],
  created((t) => [sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, project TEXT, reason TEXT NOT NULL)`]),
  { bundleColumn: "project" },
);

/** Each expunging that went on while a litigation hold stood, or could not be asked: the project it was asked of, if
 *  any, the ground, by whom and when, and never what was removed. `position` follows the clock. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  "append-only",
  ["position"],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
  { bundleColumn: "project" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  GUIDE,
  GUIDE_TEXT,
  ACT,
  ACT_REASON,
  STANDING,
  REVIEW,
  REVIEW_WORDS,
  PROPOSAL,
  PROPOSAL_TEXT,
  ASIDE_REASON,
  UNDER_HOLD,
]);
