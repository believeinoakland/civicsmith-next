// The tables, each with its export class. The question itself is no table here: `slice/question-keeping` keeps it. Each
// table names the bundle its rows go with in a purge: the question they are about.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  since: ((table: Creating) => readonly Statement[]) | null = null,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "question",
      migrations: [{ step: 1, statements: create }, ...(since === null ? [] : [{ step: 2, statements: since }])],
      ...more,
    }),
    `the table ${name}`,
  );

/** The accounts the assistant suggested, until a member takes one up, and those set aside: the request it answers; the
 *  run, and the project that was over; `held_to` is 1 where that project alone sees it; who sent it, and whether that was
 *  the assistant; `sent`, what was proposed; and `account`, as JSON, what was made of it, its legs in the form
 *  `slice/question-keeping` holds one in. A row goes as the account is taken up, since the question then holds it; one that
 *  had been set aside stays, with who took it up and when, and counts for nothing but the telling of both; and so does one
 *  of which an owner said whether it speaks against a claim (`SAID_AGAINST`). One taken up
 *  without something that it said cuts against stays as it stood, open or set aside. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const SUGGESTED = table(
  "suggested",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, question TEXT NOT NULL, request TEXT, run TEXT, over_project TEXT, held_to INTEGER NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, sent TEXT NOT NULL, account TEXT NOT NULL, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  { key: ["proposal"] },
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN taken_at TEXT`],
);
/** What owners said of another answer than their case's: the proposal, the project, the version whose claim it was said
 *  of, whether the answer speaks against that, who said it and when. Only added to, and the last word holds. No claim is
 *  in it, and a version's name may be given again once it is expunged, so the rows go with the version and with the
 *  proposal. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const SAID_AGAINST = table(
  "said_against",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, proposal TEXT NOT NULL, project TEXT NOT NULL, version TEXT NOT NULL, against INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  { key: ["n"] },
);
/** The pairings of a leg and a newer copy of its document, or its own document read again or cleared: one for each leg,
 *  by its key, and document, whatever versions hold the leg. `state` is one of `PAIRING` (`states.ts`), `said` the
 *  code its holder was told, and `at` since when it stands so. `look_at` is when the two are to be compared next, in
 *  milliseconds; `null` where nothing is to be looked at until something else happens. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export const PAIRED = table(
  "paired",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, leg TEXT NOT NULL, document TEXT NOT NULL, state TEXT NOT NULL, said TEXT, at TEXT NOT NULL, look_at INTEGER, answered_by TEXT, UNIQUE (question, leg, document))`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, n)`,
    sql`CREATE INDEX ${t}_by_look ON ${t} (look_at)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["question", "leg", "document"] },
);
/** The passages cited whose interpreting `intake/interpretation` was not yet handed. A copy put back owes every live
 *  one anew, so the rows stay behind. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export const TO_INTERPRET = table(
  "to_interpret",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (question, document, address))`,
  ],
  { key: ["question", "document", "address"], exportClass: "never" },
);
/** What was removed while a litigation hold stood, or could not be asked. No row goes, even with its question, so the
 *  last position given is always held. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { key: ["position"], bundleColumn: null },
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN whole INTEGER`],
);
/** How far each feed was read, and the secret that positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  key: ["name"],
  exportClass: "never",
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SUGGESTED,
  SAID_AGAINST,
  PAIRED,
  TO_INTERPRET,
  UNDER_HOLD,
  KEPT,
]);
