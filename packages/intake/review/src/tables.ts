// The package's tables, for every part of it. No statement applies a call's sight, so every read does. Each table names
// the document its rows go with in a purge. What a member said or did is only added to; what is made of a copy is
// derived and made again.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Spec = Parameters<typeof declareTable>[0];
type Creating = Parameters<Spec["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Spec> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["document"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "document",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );
/** Rows that are only added to, the `n`th of their document. */
const added = { mode: "append-only", key: ["document", "n"] } as const;
const FILES = "@civicsmith/intake-captured-files";

// ---- what members did and said ----

/** Each set-aside and each restore. A document is set aside where its latest row says so (`state.ts`, table 1). */
export const ASIDE_ACT = table(
  "aside_act",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  added,
);
/** What a member said of several documents that they released together, kept with each. */
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export const RELEASED_TOGETHER = table(
  "released_together",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, by_actor TEXT NOT NULL, at TEXT NOT NULL, alike TEXT NOT NULL)`,
  ],
  { mode: "append-only" },
);
export const ORIGIN = table(
  "origin",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, system TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  added,
);
export const ACCOUNT = table(
  "account",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, signing_key TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  added,
);
/** The words of an account and the signature over them, which any may name somebody by. They stay behind in a reduced
 *  copy, which "never" asks; a class for what goes in a complete copy alone is still to come. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const ACCOUNT_WORDS = table(
  "account_words",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, words TEXT NOT NULL, signature TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  { ...added, exportClass: "never" },
);
/** A member's word on whether a link is furniture; the latest on a link governs. The system's own stays in `LINK`. */
export const FURNITURE = table(
  "furniture",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, link INTEGER NOT NULL, furniture INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
    sql`CREATE INDEX ${t}_by_link ON ${t} (document, link, n)`,
  ],
  added,
);

// ---- suggestions ----

/** A suggestion that a held capture bears on a question (`state.ts`, table 2). `connects` is a list, as JSON, of what was
 *  given as connecting them. */
export const SUGGESTION = table(
  "suggestion",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, suggestion TEXT NOT NULL UNIQUE, document TEXT NOT NULL, question TEXT NOT NULL, reason TEXT NOT NULL, connects TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, document, n)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["suggestion"], exportClass: "never" },
);
/** How many suggestions ended each way, naming nothing: it outlives what it counts. */
export const ANSWERED = table(
  "answered",
  (t) => [sql`CREATE TABLE ${t} (how TEXT PRIMARY KEY, many INTEGER NOT NULL)`],
  { key: ["how"], exportClass: "never", bundleColumn: null },
);
/** The members who want no suggestions. */
export const UNWANTED = table("unwanted", (t) => [sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY)`], {
  key: ["member"],
  exportClass: "never",
  bundleColumn: null,
});

// ---- what is made of a copy ----

/** Where the making of what is worked out of a document stands (`state.ts`, table 3). `until` is the instant a claim
 *  ends, or before which it isn't tried again; `tries` counts the claims since the last that came to an end. */
export const MAKING = table(
  "making",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, state TEXT NOT NULL, since TEXT NOT NULL, until TEXT, tries INTEGER NOT NULL, why TEXT)`,
    sql`CREATE INDEX ${t}_due ON ${t} (since) WHERE state IN ('due', 'claimed')`,
  ],
  { derivedFrom: [FILES] },
);
/** A document's three digests. What no page is has its own for all three, under the method `bytes`. `entered` is when the
 *  document came into the record, by which the earlier of two is told. */
export const DIGEST = table(
  "digest",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, identity TEXT NOT NULL, rendition TEXT NOT NULL, evidentiary TEXT NOT NULL, normalized TEXT NOT NULL, method TEXT NOT NULL, entered TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_alike ON ${t} (rendition, method, entered, document)`,
  ],
  { derivedFrom: [FILES] },
);
/** The page as it looked: the derived file it is, and when it was made. */
export const COMPANION = table(
  "companion",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, digest TEXT NOT NULL, made TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ],
  { derivedFrom: [FILES] },
);
/** A derived file that is in the store or may be: written before the file is put there, and gone once the file is removed
 *  (`state.ts`, table 4). */
export const DERIVED_FILE = table(
  "derived_file",
  (t) => [sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, noted TEXT NOT NULL)`],
  { key: ["digest"], exportClass: "never", bundleColumn: null },
);
/** A page's links. `compared` is the address in the form two are compared in; `placed` whether it stands in the site's
 *  furniture by its place on the page, `NULL` where that can't be told; `site` the host of the page. */
export const LINK = table(
  "link",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, link INTEGER NOT NULL, written TEXT NOT NULL, address TEXT, compared TEXT, partition TEXT NOT NULL, refused TEXT, placed INTEGER, site TEXT, read_at TEXT NOT NULL, PRIMARY KEY (document, link))`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (compared, document)`,
    sql`CREATE INDEX ${t}_by_site ON ${t} (site, compared, document)`,
  ],
  { key: ["document", "link"], derivedFrom: [FILES] },
);
/** Each verdict given on a link, and what it rests on; none is changed. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const VERDICT = table(
  "verdict",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, link INTEGER NOT NULL, verdict TEXT NOT NULL, basis TEXT, at TEXT NOT NULL, PRIMARY KEY (document, n))`,
    sql`CREATE INDEX ${t}_by_link ON ${t} (document, link, n)`,
  ],
  added,
);
/** The captures the `n`th verdict of a page rests on, each with the document that holds it. */
export const VERDICT_RESTS = table(
  "verdict_rests",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, held TEXT NOT NULL, capture TEXT NOT NULL, PRIMARY KEY (document, n, held))`,
    sql`CREATE INDEX ${t}_by_held ON ${t} (held)`,
  ],
  { mode: "append-only", key: ["document", "n", "held"] },
);
/** Where the reading of the folder a document came from stands (`state.ts`, table 5). */
export const FOLDER = table(
  "folder",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, state TEXT NOT NULL, since TEXT NOT NULL, until TEXT, tries INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_to_read ON ${t} (since) WHERE state <> 'read'`,
  ],
  { derivedFrom: ["@civicsmith/intake-fetch"] },
);
/** The addresses a web archive lists in that folder. */
export const BESIDE = table(
  "beside",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, compared TEXT NOT NULL, address TEXT NOT NULL, PRIMARY KEY (document, compared))`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (compared, document)`,
  ],
  { key: ["document", "compared"], derivedFrom: ["@civicsmith/intake-fetch"] },
);

// ---- of the package itself ----

/** How far the feed of what is due was read, and the secret that positions and what a reviewer saw are sealed under. It
 *  never leaves the team, so a copy put back reads the feed from its start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  key: ["name"],
  exportClass: "never",
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ASIDE_ACT,
  RELEASED_TOGETHER,
  ORIGIN,
  ACCOUNT,
  ACCOUNT_WORDS,
  FURNITURE,
  SUGGESTION,
  ANSWERED,
  UNWANTED,
  MAKING,
  DIGEST,
  COMPANION,
  DERIVED_FILE,
  LINK,
  VERDICT,
  VERDICT_RESTS,
  FOLDER,
  BESIDE,
  KEPT,
]);
