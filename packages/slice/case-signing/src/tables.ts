// The tables, each keyed by its project first, since every project's rows may share one storage object. A project's
// signings are numbered from one in `place`, so that no number tells of another project's; a row of another table names
// its signing by both.
//
// None holds words of a case, a source or a member: codes, ids, digests, dates and signatures alone. A digest of a
// text or a file goes with its signing's stop, and stays only where the edition made it public.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  exportClass: TableDeclaration["exportClass"],
  create: (table: Creating) => readonly Statement[],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [...key],
      purge: "clear",
      exportClass,
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const OF_SIGNING = ["project", "place"] as const;

/** Each signing: the prepared case with its text's digest, `null` once it was stopped, and the how-manieth signing of it
 *  this is; the edition; the draft; who signed, whose session delivered it, by which key and when; how far the
 *  project's thinking was opened; and when it was stopped. Whether it is published stands in the published record
 *  alone. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const SIGNING = table("signing", OF_SIGNING, "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, preparation TEXT NOT NULL, number INTEGER NOT NULL, text_digest TEXT, case_id TEXT NOT NULL, edition INTEGER NOT NULL, draft TEXT NOT NULL, by_actor TEXT NOT NULL, delivered_by TEXT NOT NULL, key TEXT NOT NULL, signed_at TEXT NOT NULL, opens TEXT NOT NULL, stopped_at TEXT, PRIMARY KEY (project, place))`,
  sql`CREATE UNIQUE INDEX ${t}_by_preparation ON ${t} (project, preparation, number)`,
]);
/** The session that delivered it. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const SESSION = table("session", OF_SIGNING, "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, session TEXT NOT NULL, PRIMARY KEY (project, place))`,
]);
/** Why one was stopped, whole: what had changed and what failed, each a list of codes as JSON. It may say that
 *  something was judged to tell of a source, so not everybody who reads the signing reads it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const STOPPED = table("stopped", OF_SIGNING, "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, why TEXT NOT NULL, changed TEXT NOT NULL, failed TEXT NOT NULL, PRIMARY KEY (project, place))`,
]);
/** What the signed case withholds the source of, by its mark (`marks.ts`). It goes as the signing is stopped, and is
 *  kept for good of one published, withdrawn since or not. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const WITHHELD = table("withheld", [...OF_SIGNING, "mark"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, mark TEXT NOT NULL, PRIMARY KEY (project, place, mark))`,
]);
/** A reference held back: of a finding of the signed case, by its question, the question it was divided from (`parent`)
 *  or one divided beside it (`sibling`), not published as it was signed; and when it became a link. It goes as the
 *  signing is stopped. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export const REFERENCE = table("reference", [...OF_SIGNING, "finding", "other"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, finding TEXT NOT NULL, other TEXT NOT NULL, link_as TEXT NOT NULL, linked_at TEXT, PRIMARY KEY (project, place, finding, other))`,
]);
/** Each asking of the owners to sign a draft's case; numbered as signings are. */
export const ASKING = table("asking", OF_SIGNING, "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, draft TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended_at TEXT, PRIMARY KEY (project, place))`,
  sql`CREATE UNIQUE INDEX ${t}_standing ON ${t} (project, draft) WHERE ended_at IS NULL`,
]);
/** Each judgment of a thing of a project's thinking, numbered as signings are; the last of a thing stands. `version` is
 *  the version the thing stood at, `null` for an act; `lapsed` says that a copy of the team was put back since, by
 *  which one that cleared the thing holds no longer. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const JUDGMENT = table("judgment", OF_SIGNING, "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, thing TEXT NOT NULL, version TEXT, tells INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, lapsed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (project, place))`,
  sql`CREATE INDEX ${t}_by_thing ON ${t} (project, thing, place)`,
]);
/** What a judgment that clears a thing covers, by its mark: what the case it was made over withholds,
 *  with what every such judgment covered since the thing was last judged to tell. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const COVERED = table("covered", [...OF_SIGNING, "mark"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, mark TEXT NOT NULL, PRIMARY KEY (project, place, mark))`,
]);
/** The secret of a project by which those marks are keyed. It goes wherever they go, in the team's own copy, or they would
 *  tell nothing there; and no read, item, refusal or log line gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const MARK_KEY = table("mark_key", ["project"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, secret TEXT NOT NULL)`,
]);

/** The digest by which the same signatures sent again are known, kept for good. */
export const GIVEN = table("given", OF_SIGNING, "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, digest TEXT NOT NULL, PRIMARY KEY (project, place))`,
]);
/** The signatures over an edition that is not out, each as it was given, in the order they came: `part` is `case`,
 *  `finding` or `evidence`, and `name` the finding's key or the fingerprint. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export const SIGNATURE = table("signature", [...OF_SIGNING, "nth"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, nth INTEGER NOT NULL, part TEXT NOT NULL, name TEXT NOT NULL, signature TEXT NOT NULL, PRIMARY KEY (project, place, nth))`,
]);
/** Each file of a signing, by the digest the text states; its state, by the table in `state.ts`; its size once it was
 *  read; and, of one put in parts, its upload after the last part, as JSON. */
export const CARRIED = table("carried", [...OF_SIGNING, "digest"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, digest TEXT NOT NULL, state TEXT NOT NULL, size INTEGER, upload TEXT, PRIMARY KEY (project, place, digest))`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (project, digest)`,
]);
/** A signing with something still to be done: from when it is looked at, and how often in a row that came to nothing.
 *  Its row goes last, once nothing is left, which is the mark that a signing is done. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const OWING = table("owing", OF_SIGNING, "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, again TEXT NOT NULL, tries INTEGER NOT NULL, PRIMARY KEY (project, place))`,
]);
/** What is kept by name for one project: how far a feed was read. */
export const KEPT = table("kept", ["project", "name"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SIGNING,
  SESSION,
  STOPPED,
  WITHHELD,
  REFERENCE,
  ASKING,
  JUDGMENT,
  COVERED,
  MARK_KEY,
  GIVEN,
  SIGNATURE,
  CARRIED,
  OWING,
  KEPT,
]);
