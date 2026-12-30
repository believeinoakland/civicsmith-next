// The package's tables, for every part of it. No statement applies a call's sight, so every read does. Each table names
// the document its rows go with in a purge. What a member said or did is only added to; what is made of a copy is
// derived and made again.
import { sha256 } from "@civicsmith/kernel-grammar";
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Spec = Parameters<typeof declareTable>[0];
type Creating = Parameters<Spec["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Spec> = {},
  later: Spec["migrations"] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["document"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "document",
      migrations: [{ step: 1, statements: create }, ...later],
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
/** Each recording of a match and each withdrawal of one (`state.ts`, table 7): `document` is the one in hand, and `act` is
 *  `matched` or `withdrawn`. Whether a match stands, its edge alone says; the edge keeps no more than its latest words, so
 *  who recorded or withdrew it, when and why stands here alone. An act is the document's in hand, as the edge is: it goes
 *  with that one, and stays, told to nobody, when the posted copy is expunged. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export const MATCH_ACT = table(
  "match_act",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, posted TEXT NOT NULL, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
    sql`CREATE INDEX ${t}_by_posted ON ${t} (posted)`,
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
/** Each reason given for bringing a document in (`brought.ts`). `at` is when it was given, which may be before the
 *  document was in, so the latest is told by it and not by `n`. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export const BROUGHT_IN = table(
  "brought_in",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  added,
);
/** The words of an account and the signature over them, which any may name somebody by. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const ACCOUNT_WORDS = table(
  "account_words",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, words TEXT NOT NULL, signature TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  { ...added, exportClass: "leaves_locked" },
);
/** The longest a link is told as it is written. */
const WRITTEN_MAX = 8192;
/** How a link is written, as the tables keep it and know the link by: whole, or, of one longer than is told, its
 *  beginning with the digest of the whole behind it, so that no two that differ are taken for one. */
export function writtenAs(reference: string): string {
  const letters = [...reference.replace(/\p{Cs}/gu, "\uFFFD")];
  return letters.length <= WRITTEN_MAX
    ? letters.join("")
    : letters.slice(0, WRITTEN_MAX).join("") + sha256(letters.join(""));
}
/** The same as it is told. */
export function toldAs(written: string): { readonly written: string; readonly writtenCut: boolean } {
  const letters = [...written];
  const writtenCut = letters.length > WRITTEN_MAX;
  return { written: writtenCut ? letters.slice(0, WRITTEN_MAX).join("") : written, writtenCut };
}
/** A member's word on whether a link is furniture; the latest on a link governs. The system's own stays in `LINK`. A
 *  link is told by how it is written (`writtenAs`), so that the word stays its own however the page's links are read again; two that
 *  are written alike lead alike, and share it. */
export const FURNITURE = table(
  "furniture",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, written TEXT NOT NULL, furniture INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  added,
);

// ---- suggestions ----

/** A suggestion that a held capture bears on a question (`state.ts`, table 2). `connects` is a list, as JSON, of what was
 *  given as connecting them. Who dismissed it and when, and of one so ended who took it up since and when, are kept;
 *  `NULL` for one dismissed before that was, and for one taken up as it stood. */
export const SUGGESTION = table(
  "suggestion",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, suggestion TEXT NOT NULL UNIQUE, document TEXT NOT NULL, question TEXT NOT NULL, reason TEXT NOT NULL, connects TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, document, n)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["suggestion"], exportClass: "never" },
  // The run that made it, and its place among those of its pair in the order they ended; `NULL` where it was made, or
  // ended, before that was kept, when a pair had one standing at most and so ended them in the order they were made.
  [
    {
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN run TEXT`, sql`ALTER TABLE ${t} ADD COLUMN ended INTEGER`],
    },
    // The project that its run was over, which alone is told of it; `NULL` for a run over none.
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] },
    {
      step: 4,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN dismissed_by TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN dismissed_at TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN taken_by TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN taken_at TEXT`,
      ],
    },
  ],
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
 *  ends, or before which it isn't tried again; `tries` counts the claims since the last that came to an end. `made_of`
 *  says what the page's copy and links were last made of (`madeOf`), and `why` that they can't be made of it. `page` and
 *  `site` are the page's address in the form two are compared in, and its host. */
export const MAKING = table(
  "making",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, state TEXT NOT NULL, since TEXT NOT NULL, until TEXT, tries INTEGER NOT NULL, why TEXT, made_of TEXT, page TEXT, site TEXT)`,
    sql`CREATE INDEX ${t}_due ON ${t} (since) WHERE state IN ('due', 'claimed')`,
    sql`CREATE INDEX ${t}_by_site ON ${t} (site, page)`,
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
 *  (`state.ts`, table 4). `until` is the instant before which nobody removes it, or another run doesn't take it up. */
export const DERIVED_FILE = table(
  "derived_file",
  (t) => [sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, state TEXT NOT NULL, until TEXT NOT NULL)`],
  { key: ["digest"], exportClass: "never", bundleColumn: null },
);
/** A page's links. `compared` is the address in the form two are compared in, `NULL` for one refused and for one inside
 *  the page, whose address is the page's. `placed` says whether it stands in the site's furniture by its place on the
 *  page, `NULL` where that can't be told, when the site's other pages say it (`furniture.ts`); `judged` is when the page
 *  was read for its links. `entered` is when the page came into the record. */
export const LINK = table(
  "link",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, link INTEGER NOT NULL, written TEXT NOT NULL, compared TEXT, partition TEXT NOT NULL, refused TEXT, placed INTEGER, judged TEXT NOT NULL, entered TEXT NOT NULL, PRIMARY KEY (document, link))`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (compared, entered, document, link) WHERE compared IS NOT NULL`,
  ],
  { key: ["document", "link"], derivedFrom: [FILES] },
);
/** Each verdict given on a link, told by how the link is written. None is changed, and each stays with its page as long as
 *  that is held, whatever becomes of what it rests on. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const VERDICT = table(
  "verdict",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, written TEXT NOT NULL, verdict TEXT NOT NULL, basis TEXT, at TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  { key: ["document", "n"] },
);
/** The documents the `n`th verdict of a page was given on, each with its capture where the verdict rests on that. One
 *  given on a document but resting on none, as `undetermined` is, tells that something is held, so it is told to those
 *  alone who may see that. The table is no append-only one, since what a verdict names is taken from it: of a document
 *  expunged since, its row keeps the bare id, and its capture goes; and one row that names nothing (`held` is empty) takes
 *  the place of them all where the verdict would tie an address cut back since to a document. Nobody sees either, so a
 *  verdict with such a row is told to nobody. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const VERDICT_RESTS = table(
  "verdict_rests",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, held TEXT NOT NULL, capture TEXT, PRIMARY KEY (document, n, held))`,
    sql`CREATE INDEX ${t}_by_held ON ${t} (held)`,
  ],
  { key: ["document", "n", "held"] },
);
/** What is to be judged anew: the links of a page, or those that lead to an address, as `of_what` says and `what` names. `entered`, `document` and `link` are of the last judged. */
export const TO_JUDGE = table(
  "to_judge",
  (t) => [
    sql`CREATE TABLE ${t} (of_what TEXT NOT NULL, what TEXT NOT NULL, since TEXT NOT NULL, entered TEXT NOT NULL, document TEXT NOT NULL, link INTEGER NOT NULL, PRIMARY KEY (of_what, what))`,
    sql`CREATE INDEX ${t}_since ON ${t} (since)`,
  ],
  { key: ["of_what", "what"], exportClass: "never", bundleColumn: null },
);
/** Where the reading of the folder a document came from stands (`state.ts`, table 5). */
export const FOLDER = table(
  "folder",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, state TEXT NOT NULL, since TEXT NOT NULL, until TEXT, tries INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_to_read ON ${t} (since) WHERE state IN ('to_read', 'partly', 'claimed')`,
  ],
  { derivedFrom: ["@civicsmith/intake-fetch"] },
);
/** The addresses a web archive lists in that folder, in the form two are compared in. */
export const BESIDE = table(
  "beside",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, compared TEXT NOT NULL, entered TEXT NOT NULL, PRIMARY KEY (document, compared))`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (compared, entered, document)`,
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
  MATCH_ACT,
  RELEASED_TOGETHER,
  ORIGIN,
  BROUGHT_IN,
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
  TO_JUDGE,
  FOLDER,
  BESIDE,
  KEPT,
]);
