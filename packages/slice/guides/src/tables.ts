// Guides' tables, in the meaning scope. What a guide says, each act on it and each review are only added to; where it
// stands now is kept beside them, so that a read finds the guide in force without reading its history.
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

/** Each guide as it was written or brought in: `body` is what it says, and `based_on` and `began` are JSON or `NULL`;
 *  `by` is its author or, where it came as a file, the member who brought it, with the file's `digest` and the `team`
 *  the file names. */
export const GUIDE = table(
  "guide",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, body TEXT NOT NULL, origin TEXT NOT NULL, by TEXT NOT NULL, team TEXT, digest TEXT, based_on TEXT, began TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ]),
);

/** Each act on a guide, `n` counting those on the one guide; the order of all of them is `write_order`. `position` is
 *  drawn at random, so that a page may name the act it ended at and tell nothing of the guide's history. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  "append-only",
  ["guide", "n"],
  created((t) => [
    sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, did TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT, shared_for TEXT, position TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
  ]),
);

/** Where each guide stands: its state, by whose act and when; `placed`, the order of the act that put it there; and
 *  `written`, the order of the act that made it. `kind` is the text guides for the same kind share, and `author` is
 *  `NULL` for another team's copy. Every column can be worked out again from the guides and the acts on them, so an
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
  { derivedFrom: ["guide", "act"] },
);

/** Each review of a guide, Civicsmith's included, `n` counting those of the one guide. */
// canon:28aawv — The append-only surfaces
export const REVIEW = table(
  "review",
  "append-only",
  ["guide", "n"],
  created((t) => [
    sql`CREATE TABLE ${t} (guide TEXT NOT NULL, n INTEGER NOT NULL, by TEXT NOT NULL, words TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** What was proposed, apart from the guides, by whom, in which run and over which project, if any; and how it was
 *  decided: its uptake, by whom and when, with the guide it became; or who set it aside, when and why. A purge of the
 *  project takes its proposals with it. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, project TEXT, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, guide TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
  { bundleColumn: "project" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([GUIDE, ACT, STANDING, REVIEW, PROPOSAL]);
