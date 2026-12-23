// The service's tables. No request's address, header or sender is a column of any of them.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (
  name: string,
  statements: Migration["statements"],
  key: readonly string[] = [],
  ...later: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: key.length > 0 ? "append-only" : "mutable",
      key,
      purge: "exempt",
      exportClass: "never",
      bundleColumn: null,
      migrations: [statements, ...later].map((one, before) => ({ step: before + 1, statements: one })),
    }),
    `the table ${name}`,
  );

/** What is stated of each provider, plan and AI, as JSON, in the order given. */
export const FACT = table(
  "fact",
  (t) => [
    sql`CREATE TABLE ${t} (of TEXT NOT NULL, id TEXT NOT NULL, place INTEGER NOT NULL, fact TEXT NOT NULL, PRIMARY KEY (of, id))`,
  ],
  [],
  // An AI was once asked through one adapter by every way of every plan. Whether it searches by itself was not said.
  (t) => [
    sql`UPDATE ${t} SET fact = json_remove(json_set(fact, '$.plans', json((
        SELECT json_group_array(json_set(p.value, '$.asked', json_array(json_object(
          'ways', json(COALESCE((SELECT json_extract(f.fact, '$.ways') FROM ${t} AS f WHERE f.of = 'plan' AND f.id = json_extract(p.value, '$.plan')), '[]')),
          'adapter', json_object(
            'name', json_extract(${t}.fact, '$.adapter.name'),
            'atLeast', json_extract(${t}.fact, '$.adapter.atLeast'),
            'settings', json_set(CASE json_type(${t}.fact, '$.adapter.settings') WHEN 'object' THEN json_extract(${t}.fact, '$.adapter.settings') ELSE '{}' END, '$.search', json('{"known":false}'))
          )))) ORDER BY p.key)
        FROM json_each(${t}.fact, '$.plans') AS p))), '$.adapter')
      WHERE of = 'ai' AND json_type(fact, '$.adapter') IS NOT NULL`,
  ],
);

/** Every move of a standing, the newest of an entry being where it stands. `made_by` is Bob, the keeper or the standing
 *  rule; `evidence` names what the rule acted on. An AI with no row is a candidate. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export const MOVE = table(
  "move",
  (t) => [
    sql`CREATE TABLE ${t} (move INTEGER NOT NULL PRIMARY KEY, of TEXT NOT NULL, id TEXT NOT NULL, standing TEXT NOT NULL, because TEXT, evidence TEXT, made_by TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_entry ON ${t} (of, id, move)`,
  ],
  ["move"],
);

/** The evidence that marks each AI no more: what the rule acted on, and what stood when Bob brought the AI back. */
export const SETTLED = table("settled", (t) => [
  sql`CREATE TABLE ${t} (ai TEXT NOT NULL, evidence TEXT NOT NULL, PRIMARY KEY (ai, evidence))`,
]);

/** The moves Bob is still to be told of, and since when a message of one has been on its way. */
export const UNTOLD = table("untold", (t) => [sql`CREATE TABLE ${t} (move INTEGER PRIMARY KEY, sending_ms INTEGER)`]);

/** Each result recorded, by its source: a receipt, or a run of Civicsmith's own. `team` is a name, where it has one. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const RESULT = table(
  "result",
  (t) => [
    sql`CREATE TABLE ${t} (source TEXT NOT NULL, kind TEXT NOT NULL, ai TEXT NOT NULL, name TEXT NOT NULL, provider TEXT NOT NULL, host TEXT NOT NULL, model TEXT NOT NULL, day TEXT NOT NULL, version TEXT NOT NULL, team TEXT, found TEXT NOT NULL, recorded INTEGER NOT NULL, PRIMARY KEY (kind, source))`,
    sql`CREATE INDEX ${t}_by_ai ON ${t} (ai, day)`,
  ],
  [],
  // What was found was once groups of items passed, which no figure of the gate's can be made of: it is scored again.
  (t) => [sql`DELETE FROM ${t}`],
  // Which adapter the AI was asked through was not kept, and nothing found is said of an AI without it: scored again.
  (t) => [sql`DELETE FROM ${t}`, sql`ALTER TABLE ${t} ADD COLUMN adapter TEXT NOT NULL DEFAULT ''`],
);

/** Each challenge a result was recorded for, and the receipt it was recorded with. */
export const USED = table("used_challenge", (t) => [
  sql`CREATE TABLE ${t} (challenge TEXT PRIMARY KEY, receipt TEXT NOT NULL)`,
]);

/** Sealed results by the place of their file: `arriving` until they are kept whole, `waiting` until opened, `recorded`,
 *  and `gone` once removed. One that never arrived whole is `dropped` until its file is known to be removed; no place is
 *  used again, so the same results sent meanwhile lose nothing. A receipt has at most one row not dropped. `nameless`
 *  is 1 once the team took its name off. */
export const SEALED = table(
  "sealed",
  (t) => [
    sql`CREATE TABLE ${t} (place TEXT PRIMARY KEY, receipt TEXT NOT NULL, received_ms INTEGER NOT NULL, length INTEGER NOT NULL, state TEXT NOT NULL, nameless INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_receipt ON ${t} (receipt)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, received_ms)`,
  ],
  [],
  // Those whose result went with one of `RESULT`'s earlier forms wait to be opened again.
  (t) => [sql`UPDATE ${t} SET state = 'waiting' WHERE state = 'recorded'`],
  (t) => [sql`UPDATE ${t} SET state = 'waiting' WHERE state = 'recorded'`],
);

/** Each check of a team's name with that team: the result it stands on, the name, by whom it was checked and when. Rows
 *  are only added; a name is shown while a row holds the very one its result gives. */
// canon:npzxaq — Results other teams sent
export const NAME_CHECK = table(
  "name_check",
  (t) => [
    sql`CREATE TABLE ${t} (receipt TEXT NOT NULL, team TEXT NOT NULL, checked_by TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (receipt, team))`,
  ],
  ["receipt", "team"],
);

/** The counts teams sent, added by AI and day. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const COUNT = table("shared_count", (t) => [
  sql`CREATE TABLE ${t} (ai TEXT NOT NULL, day TEXT NOT NULL, calls INTEGER NOT NULL, errors INTEGER NOT NULL, refusals INTEGER NOT NULL, other_model INTEGER NOT NULL, PRIMARY KEY (ai, day))`,
]);

/** Each list made: its number, the digest of what it says and the key it is signed with, whether it was served, and then
 *  the digest of the file served. */
export const ISSUE = table("issue", (t) => [
  sql`CREATE TABLE ${t} (number INTEGER PRIMARY KEY, issued TEXT NOT NULL, says TEXT NOT NULL, left_out INTEGER NOT NULL, served INTEGER NOT NULL, file TEXT)`,
]);

/** The one secret challenges are marked with, drawn when first needed. */
export const MARKING = table("marking", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`,
]);

export const TABLES = [FACT, MOVE, SETTLED, UNTOLD, RESULT, USED, SEALED, NAME_CHECK, COUNT, ISSUE, MARKING] as const;
