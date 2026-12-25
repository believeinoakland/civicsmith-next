// This package's tables, in the corpus scope: whose browser is whose, the places in it and what of one is to be destroyed,
// which document came through which, and what is open for a short time. None holds any part of a sign-in.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

type Kept = {
  readonly key: readonly string[];
  readonly exportClass: ExportClass;
  readonly purge?: "clear" | "exempt";
  readonly bundleColumn?: string;
};

const table = (name: string, kept: Kept, migrations: readonly Migration[]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: kept.key,
      purge: kept.purge ?? "clear",
      exportClass: kept.exportClass,
      derivedFrom: [],
      bundleColumn: kept.bundleColumn ?? null,
      migrations,
    }),
    `the table ${name}`,
  );

/** The name of the browser kept for each member, drawn at random. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const OWNER = table(
  "owner",
  { key: ["member"], exportClass: "never", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, drawn_at TEXT NOT NULL)`,
  ]),
);

/** Each place a member began to sign in at: the site and whose account; what the source charges, as they stated it; how
 *  they are known there, once that was learned; and when they last began. What is remembered there is the browser's own
 *  to keep, sealed, and to say. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const LOGIN = table(
  "login",
  { key: ["member", "site", "whose"], exportClass: "never", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, charge TEXT, way TEXT, begun_at TEXT NOT NULL, PRIMARY KEY (member, site, whose))`,
    sql`CREATE INDEX ${t}_by_site ON ${t} (site, whose)`,
  ]),
);

/** Each sign-in under way, by its ticket's digest: the member and the session it was begun in, and until when it can be
 *  joined. */
export const SIGN_IN = table(
  "sign_in",
  { key: ["ticket"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (ticket TEXT PRIMARY KEY, member TEXT NOT NULL, session TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

/** Each opening made for a run, by its digest: whose, where, for which run and until when. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const OPENING = table(
  "opening",
  { key: ["opening"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (opening TEXT PRIMARY KEY, member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, run TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

/** What of a member's browser is to be destroyed and is not yet confirmed to be: one place, or, with no site, the
 *  whole. It says whose, since that member may have been given another browser meanwhile. `due` says when it is next
 *  asked for. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const FORGETTING = table(
  "forgetting",
  { key: ["owner", "site", "whose"], exportClass: "never", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (owner TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, member TEXT NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, PRIMARY KEY (owner, site, whose))`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
  ]),
);

/** The place each document captured signed in came through, by which its expunging forgets it. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const HELD_PLACE = table(
  "held_place",
  { key: ["document", "member", "site", "whose"], exportClass: "never", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, PRIMARY KEY (document, member, site, whose))`,
  ]),
);

/** Each fetch a member began in their own browser and has not handed over, by its ticket's digest. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const HAND_OVER = table(
  "hand_over",
  { key: ["ticket"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (ticket TEXT PRIMARY KEY, address TEXT NOT NULL, member TEXT NOT NULL, began TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  ]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  OWNER,
  LOGIN,
  SIGN_IN,
  OPENING,
  FORGETTING,
  HELD_PLACE,
  HAND_OVER,
]);
