// The tables. What members did is only added to, and `deed` holds the order of all of it: whatever stands, was released
// or is needed no more is read off its rows (`states.ts`), and kept nowhere. Words stand in `words` alone, from which an
// expunging takes them. No statement here applies a call's sight, so every read does.
//
// Each row goes with one `thing`: the hold, the pressure recorded here, or the reply or filing of which it was said that
// no hold is needed. An expunging of words asks after a hold by that id, and the store holds an answer to the rows that
// carry it.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "thing",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- what members did ----

/** A litigation hold, `thing`, as it was placed: what it is on, by `on_is` and `on_id`, with the action of an entry;
 *  the project of that, `null` for none; and what prompted it, by `from_is` and `from_id`, all `null` for nothing: with
 *  the action of a reply, the case of a filing, and the document a filing rested on then, since it may rest on another
 *  later. */
export const HOLD = table(
  "hold",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT NOT NULL, project TEXT, on_is TEXT NOT NULL, on_id TEXT NOT NULL, on_action TEXT, from_is TEXT, from_id TEXT, from_in TEXT, from_document TEXT)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_id)`,
  ],
  { key: ["thing"] },
);
/** Pressure recorded outside any action, `thing`: its project, `null` for the whole team; the day; and the document that
 *  holds it, `null` where a member's account does. */
export const PRESSURE = table(
  "pressure",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT NOT NULL, project TEXT, on_day TEXT NOT NULL, document TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["thing"] },
);
/** Each act on a thing, in the order done (`Did` of `states.ts`), by whom and when. `on_day` and `document` are a
 *  notice's; `kind` is what pressure was marked as, `null` for none; `question` what was opened from it. */
export const DEED = table(
  "deed",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, thing TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, on_day TEXT, document TEXT, kind TEXT, question TEXT)`,
    sql`CREATE INDEX ${t}_by_thing ON ${t} (thing, did)`,
    sql`CREATE INDEX ${t}_by_did ON ${t} (did)`,
  ],
  { key: ["act"] },
);
/** That an act wrote words, in which slot, and the mark of the draft they began as, as JSON: it stays once they are
 *  gone. */
export const WROTE = table(
  "wrote",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, thing TEXT NOT NULL, drafted TEXT, PRIMARY KEY (act, slot))`,
  ],
  { key: ["act", "slot"] },
);
/** The words themselves. A row that is gone was expunged, and its words read `null` wherever they stood. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, thing TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, slot))`,
    sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
  ],
  { key: ["act", "slot"] },
);
/** This package's own expungings, each by the thing its words went with: that thing's project; the ground; why, which no
 *  later act removes; by whom and when; and `hold`, how a litigation hold stood to it: `in_place`, `unknown` where it
 *  could not be asked, or `null` for none. Those that went on under one are the feed for whoever placed it, in
 *  `write_order`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const EXPUNGED = table(
  "expunged",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, thing TEXT NOT NULL, project TEXT, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT, PRIMARY KEY (act, thing))`,
  ],
  { key: ["act", "thing"] },
);

/** Who was told what a hold's dispute is about, by which act, and when. */
export const TOLD = table(
  "told",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, member TEXT NOT NULL, thing TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (act, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ],
  { key: ["act", "member"] },
);

// ---- what is worked out ----

/** The filings marked as pressure, as far as the docket's feed was read. What the mark says, on what and by whom, is
 *  asked of the docket at every look. */
export const FILING_MARKED = table("filing_marked", (t) => [sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY)`], {
  mode: "mutable",
  derivedFrom: ["@civicsmith/slice-docket"],
  bundleColumn: null,
});

// ---- what this copy alone keeps ----

const kept = { mode: "mutable", exportClass: "never", bundleColumn: null } as const;
/** The holds released whose kept versions of drafts and texts of cases may still have to go: each until that is done. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const CLEARING = table(
  "clearing",
  (t) => [sql`CREATE TABLE ${t} (hold TEXT PRIMARY KEY, project TEXT NOT NULL)`],
  kept,
);
/** The removals under a hold that are told: by whom, `null` where that isn't said, and when. `source` and `line`, the
 *  feed and the place in it, are its key among them. What was removed is kept nowhere here. */
export const REMOVED = table(
  "removed",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, source TEXT NOT NULL, line TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, UNIQUE (source, line))`,
  ],
  kept,
);
/** The holds that reached what each took: whoever placed one is owed word of the removal. */
export const REACHED = table(
  "reached",
  (t) => [sql`CREATE TABLE ${t} (removed INTEGER NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (removed, hold))`],
  kept,
);
/** What a member who was told said of something that only they see: whether it bears on each dispute. It is heard for ten
 *  minutes, and of a project for one, shown to nobody, and cleared after a day. */
export const BEARS = table(
  "bears",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, member TEXT NOT NULL, thing TEXT NOT NULL, hold TEXT NOT NULL, bears INTEGER NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ],
  kept,
);
/** How far each feed was read, by its name; when what a hold kept of an AI's words was last asked for; and the secret that
 *  positions of a page are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], kept);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[HOLD, PRESSURE, DEED, WROTE, WORDS, EXPUNGED, TOLD],
  FILING_MARKED,
  ...[CLEARING, REMOVED, REACHED, BEARS, KEPT],
]);
