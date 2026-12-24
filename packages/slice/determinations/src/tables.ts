// Determinations' tables in the meaning scope. No statement applies a call's sight, so every read does. `bundle` is the
// record a row belongs to, a determination, a part of a consequence or a success record: what a purge clears a row by,
// and what the litigation hold is asked of before its words are expunged. A member's words stand in `WORDS` alone, by
// the act that wrote them; the JSON of a row names each by its place and holds none.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  bundleColumn: string | null,
  exportClass: ExportClass,
  create: (table: Creating) => readonly Statement[],
  key: readonly string[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** Every determination, by the order they were made in. `says` is what it states (`HeldDetermination`). `looked_by`
 *  and `looked_at` are the last look at it that a member recorded, its making at first, and `stood` is how what it
 *  names stood then (`Stood`). `unsettled` counts the times it was noted as come to read undetermined, and `unsettled_at`
 *  is since when, `null` while it isn't noted so. `unread` says that a check behind it couldn't be read when it was
 *  noted, which leaves it undetermined until the next look. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const DETERMINATION = table("determination", "determination", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, determination TEXT NOT NULL UNIQUE, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, act TEXT NOT NULL, says TEXT NOT NULL, supersedes TEXT, superseded_by TEXT, looked_by TEXT NOT NULL, looked_at TEXT NOT NULL, stood TEXT NOT NULL, unsettled_at TEXT, unsettled INTEGER NOT NULL, unread INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  sql`CREATE INDEX ${t}_by_event ON ${t} (event)`,
  sql`CREATE INDEX ${t}_by_office ON ${t} (office)`,
  sql`CREATE INDEX ${t}_by_unsettled ON ${t} (unsettled_at)`,
]);

/** What each determination finds by each norm, by which it is looked for. */
export const JUDGED = table("judged", "determination", "exported", (t) => [
  sql`CREATE TABLE ${t} (determination TEXT NOT NULL, place INTEGER NOT NULL, norm TEXT NOT NULL, portion TEXT, outcome TEXT NOT NULL, PRIMARY KEY (determination, place))`,
  sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
]);

/** The findings each determination rests on now. `edition` is that of a held case once it is published too, and
 *  `republished` says that this was noted. */
export const RESTED = table("rested", "determination", "exported", (t) => [
  sql`CREATE TABLE ${t} (determination TEXT NOT NULL, place INTEGER NOT NULL, kind TEXT NOT NULL, finding TEXT NOT NULL, in_case TEXT, edition INTEGER, preparation TEXT, imported TEXT, republished INTEGER NOT NULL, PRIMARY KEY (determination, place))`,
  sql`CREATE INDEX ${t}_by_finding ON ${t} (finding)`,
  sql`CREATE INDEX ${t}_by_case ON ${t} (in_case)`,
  sql`CREATE INDEX ${t}_by_preparation ON ${t} (preparation)`,
  sql`CREATE INDEX ${t}_by_imported ON ${t} (imported)`,
]);

/** Each time a member looked again and every outcome stood. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const LOOKED = table("looked", "determination", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, determination TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, says TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_determination ON ${t} (determination, n)`,
]);

/** Every part of what a breach did, `determination` being the one it is read under now. `stood` is how what it names
 *  stood when it was recorded. */
export const CONSEQUENCE = table("consequence", "consequence", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, consequence TEXT NOT NULL UNIQUE, project TEXT NOT NULL, determination TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, act TEXT NOT NULL, says TEXT NOT NULL, stood TEXT NOT NULL, replaces TEXT, replaced_by TEXT)`,
  sql`CREATE INDEX ${t}_by_determination ON ${t} (determination, n)`,
]);
/** What members said of whether a part was put right, in order. */
export const ADDRESSED = table("addressed", "consequence", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, consequence TEXT NOT NULL, addressed INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, says TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_consequence ON ${t} (consequence, n)`,
]);

/** Every cure, by the act that linked it: the breach, by its determination and norm, and the determination that a later
 *  act complied. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const CURE = table("cure", "breach", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, cure TEXT NOT NULL UNIQUE, breach TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, cured_by TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, says TEXT NOT NULL, ended_by TEXT, ended_at TEXT, ended_says TEXT)`,
  sql`CREATE INDEX ${t}_by_breach ON ${t} (breach)`,
  sql`CREATE INDEX ${t}_by_cured_by ON ${t} (cured_by)`,
]);

export const SUCCESS = table("success", "success", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, success TEXT NOT NULL UNIQUE, project TEXT NOT NULL, matter TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, act TEXT NOT NULL, says TEXT NOT NULL, replaces TEXT, replaced_by TEXT)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  sql`CREATE INDEX ${t}_by_matter ON ${t} (matter)`,
]);

/** The outcomes carried to a case's next edition: `what` is a success record's, a part's or a cure's id, and `bundle`
 *  the record it belongs to. `state` is `waiting`, `withdrawn` or `published`. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const CARRIED = table("carried", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, carried TEXT NOT NULL UNIQUE, project TEXT NOT NULL, bundle TEXT NOT NULL, in_case TEXT NOT NULL, kind TEXT NOT NULL, what TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, says TEXT NOT NULL, state TEXT NOT NULL, edition INTEGER)`,
  sql`CREATE INDEX ${t}_by_case ON ${t} (in_case)`,
]);

/** Every act of a member's on a record here. Nothing changes a row but a cure's going on under a later determination. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table("act", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, project TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
]);
/** Every text a member wrote, by the act that wrote it and its place in what that act states. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, place TEXT NOT NULL, bundle TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, place))`,
    sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ],
  ["act", "place"],
);

/** What was sent as a comparison, apart from every determination until a member draws on it or sets it aside. `drawn_by`
 *  is the first determination that drew on it; `gone` says that its words were expunged. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const COMPARISON = table("comparison", "project", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, project TEXT NOT NULL, request TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, drawn_by TEXT, aside_by TEXT, aside_at TEXT, gone INTEGER NOT NULL)`,
]);
/** A comparison as it was sent, and why it was set aside. */
export const COMPARISON_WORDS = table(
  "comparison_words",
  "project",
  "never",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, comparison TEXT NOT NULL, reason TEXT)`,
  ],
  ["proposal"],
);

/** What happened to another team's work that a determination here rests on, as `slice/import`'s feed told it: each a
 *  cause to read as undetermined for whoever last looked before that position. `finding` is empty for all of an edition's. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export const IMPORT_MOVED = table("import_moved", null, "exported", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER NOT NULL, imported TEXT NOT NULL, finding TEXT NOT NULL, cause TEXT NOT NULL, PRIMARY KEY (position, finding))`,
  sql`CREATE INDEX ${t}_by_imported ON ${t} (imported, position)`,
]);

/** What happened to determinations, for the packages whose own records stand on them. */
export const CHANGED = table("changed", "determination", "never", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, determination TEXT NOT NULL, project TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** The expungings that went on while a litigation hold stood, or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table("under_hold", null, "exported", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);

/** How far each feed was read, and the last position each feed here gave. */
export const REACHED = table("reached", null, "never", (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
]);
/** What the opaque positions and marks are sealed under. It never leaves, so a copy draws its own. */
export const SECRET = table("secret", null, "never", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DETERMINATION,
  JUDGED,
  RESTED,
  LOOKED,
  CONSEQUENCE,
  ADDRESSED,
  CURE,
  SUCCESS,
  CARRIED,
  ACT,
  WORDS,
  COMPARISON,
  COMPARISON_WORDS,
  IMPORT_MOVED,
  CHANGED,
  UNDER_HOLD,
  REACHED,
  SECRET,
]);
