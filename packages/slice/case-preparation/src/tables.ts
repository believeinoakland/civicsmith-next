// This package's tables, in a project's scope. Every row names its project, which a purge of the project clears and by
// which a litigation hold is asked. Words that may be expunged by themselves stand in rows of their own (`WORDS`), so
// that the row that says who wrote them and when stays. What a member decided holds for one draft, but for a credit,
// which is for the edition the draft stands for (`edition`: the case's id, or the draft's while it is a new case's, and
// the number).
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

/** Words somebody wrote here, and the cover or handle kept with a credit, by the row they belong to. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const WORDS = table("words", ["owner"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner))`,
]);

/** Each level a member chose for one thing they are credited for, the last one in force. `level` is `NULL` once its words
 *  were expunged. `CREDIT.credit` owns its reason in `WORDS`, and `<credit>:name` the cover or handle. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export const CREDIT = table("credit", ["credit"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, credit TEXT NOT NULL, n INTEGER NOT NULL, edition TEXT NOT NULL, contribution TEXT NOT NULL, member TEXT NOT NULL, level TEXT, at TEXT NOT NULL, PRIMARY KEY (project, credit))`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (project, edition, contribution, member, n)`,
]);

/** Each request put to a member how they would be named. */
// canon:9xr2xx — Choose how I am named for my observation in a case
export const ASK = table("ask", ["ask"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, ask TEXT NOT NULL, draft TEXT NOT NULL, edition TEXT NOT NULL, contribution TEXT NOT NULL, member TEXT NOT NULL, asked_by TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, ask))`,
  sql`CREATE UNIQUE INDEX ${t}_by_edition ON ${t} (project, edition, contribution, member)`,
]);

/** What an owner leaves out of a draft's case since it would tell the hour. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const LEFT_OUT = table("left_out", ["draft", "document", "what"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, what TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, draft, document, what))`,
]);

/** What an owner said of how a withheld source knows: words, owned in `WORDS` by `said`, or that it is not safe to say. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const KNOWS = table("knows", ["draft", "material"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, material TEXT NOT NULL, said TEXT NOT NULL, safe INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, draft, material))`,
]);

/** That a member looked through a document for a draft's case: over how it was shown, which of what was found is no
 *  person's, by key, and the places marked by hand. Neither holds any words of the document. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const HOME_CHECK = table("home_check", ["draft", "document"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, over TEXT NOT NULL, not_personal TEXT NOT NULL, marked TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, draft, document))`,
]);
/** What a member left visible in a document, by the key of what was found or the place marked; why stands in `WORDS`
 *  by `left_id`. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const LEFT_VISIBLE = table("left_visible", ["left_id"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, left_id TEXT NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, detail TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, left_id))`,
  sql`CREATE UNIQUE INDEX ${t}_by_detail ON ${t} (project, draft, document, detail)`,
]);

/** What an owner acknowledged, over how it was shown; why, where a reason is given, stands in `WORDS` by `ack`. */
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
export const ACKNOWLEDGED = table("acknowledged", ["ack"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, ack TEXT NOT NULL, draft TEXT NOT NULL, thing TEXT NOT NULL, shown TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, ack))`,
  sql`CREATE UNIQUE INDEX ${t}_by_thing ON ${t} (project, draft, thing)`,
]);

/** When what confirms a document's capture was last asked for again for a draft. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const ASKED_AGAIN = table("asked_again", ["draft", "document"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, draft, document))`,
]);

/** A timestamp asked for here: over the sealed fingerprint of a document that travels as a copy, or over the file itself
 *  where the one held of it may not be shown. The token itself is kept, base64; one document's serves every case. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const OWN_STAMP = table("own_stamp", ["document", "token"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, document TEXT NOT NULL, token TEXT NOT NULL, over TEXT NOT NULL, service TEXT NOT NULL, states TEXT NOT NULL, bytes TEXT NOT NULL, asked TEXT NOT NULL, PRIMARY KEY (project, document, token))`,
]);
/** The sealed fingerprints still to be timestamped once a day has ended, and from when. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export const STAMP_OWED = table("stamp_owed", ["document"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, document TEXT NOT NULL, over TEXT NOT NULL, due TEXT NOT NULL, PRIMARY KEY (project, document))`,
]);

/** What came of each reused part of a page asked for again for a draft, by the digest of its address: `same`,
 *  `changed`, `not_had`, or `not_tried` with why. `carried` says that the look it was is in the log. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
export const PART_AGAIN = table("part_again", ["draft", "document", "part"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, part TEXT NOT NULL, came TEXT NOT NULL, why TEXT, found TEXT, at TEXT NOT NULL, PRIMARY KEY (project, draft, document, part))`,
]);

/** The id a new case was given at its first preparation, which stays its draft's. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export const CASE_OF = table("case_of", ["draft"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, case_id TEXT NOT NULL, PRIMARY KEY (project, draft))`,
]);

/** One prepared case and its check: of which draft and edition, by whom and when; the digest of its text; what it pins
 *  (`Pins`), by which its check is judged; the feeds' places as it was composed or since (`places`); and where it stands,
 *  as last written: `held`, `void` with why, or `published`. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
export const PREPARATION = table("preparation", ["preparation"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, n INTEGER NOT NULL, draft TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, sha256 TEXT NOT NULL, opens TEXT NOT NULL, seen TEXT NOT NULL, pins TEXT NOT NULL, places TEXT NOT NULL, stands TEXT NOT NULL, why TEXT, moved TEXT, PRIMARY KEY (project, preparation))`,
  sql`CREATE UNIQUE INDEX ${t}_by_order ON ${t} (project, n)`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (project, case_id, edition)`,
]);
/** A prepared case's text, and the draft's words it was composed from, each cut into pieces, by whose they are
 *  (`<preparation>:text`, `<preparation>:words`). They go once the case is void or published. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const PREPARED_TEXT = table("prepared_text", ["owner", "piece"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, owner TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, owner, piece))`,
]);

/** That a prepared case came to be void or published, in order, for the packages that rest on one. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export const MOVED = table("moved", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, preparation TEXT NOT NULL, state TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

/** Each expunging: how many places, the ground, why, by whom, when, and what the hold's check answered. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EXPUNGING = table("expunging", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, places TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  WORDS,
  CREDIT,
  ASK,
  LEFT_OUT,
  KNOWS,
  HOME_CHECK,
  LEFT_VISIBLE,
  ACKNOWLEDGED,
  ASKED_AGAIN,
  OWN_STAMP,
  STAMP_OWED,
  PART_AGAIN,
  CASE_OF,
  PREPARATION,
  PREPARED_TEXT,
  MOVED,
  EXPUNGING,
]);
