// The tables. What a member writes is no row here but a file of a bundle of the record's (`documents.ts`). Each table
// holds a position, what was told, or what is worked out again from the bundles, and none of these leaves the team;
// but for REPLAYED, which nothing could work out again. The scope's tables may be shared by every project, so each row
// names its project and every statement asks for it.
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
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Every act done here, in the order done: its place in the project (`n`, `ProjectPosition`), the bundle that keeps it,
 *  the question it concerns and what it did (`Did` of `documents.ts`). It finds an act and orders them; what the act
 *  says, who did it and when stand in its file alone, where the act's own `n` is too, so that this can be made again. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, question TEXT, did TEXT NOT NULL, PRIMARY KEY (project, n))`,
    sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle, n)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (project, question, n)`,
  ],
  { derivedFrom: ["@civicsmith/kernel-record"], bundleColumn: "bundle" },
);
/** The number under which `slice/inquiry` was last told of a stance's drawing. The number it has now is worked out. */
export const TOLD = table(
  "told",
  (t) => [
    sql`CREATE TABLE ${t} (bundle TEXT PRIMARY KEY, project TEXT NOT NULL, question TEXT NOT NULL, told INTEGER NOT NULL)`,
  ],
  { bundleColumn: "bundle" },
);
/** Since when a stance may need a second look, as the consumer met it. `asked` rises with each thing that moved, and
 *  `checked` is the one it was at when the consumer last found that a cause may stand for somebody; a row on which none
 *  can is taken away. It says only where to look, and reaches no member as it is. */
export const NEEDS_LOOK = table(
  "needs_look",
  (t) => [
    sql`CREATE TABLE ${t} (bundle TEXT PRIMARY KEY, project TEXT NOT NULL, question TEXT NOT NULL, since TEXT NOT NULL, asked INTEGER NOT NULL, checked INTEGER NOT NULL)`,
  ],
  { bundleColumn: "bundle" },
);
/** A project's own small things by name: the last `n` given, how far each consumer read, and when
 *  its flags were last read. */
export const KEPT = table("kept", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

/** When each cascade that was replayed into a project had been set off (`set_off`), by the bundle it flagged, the instant
 *  that bundle's flag has the event under (`gained`) and the event. A row outlives the flag, since a member's look at it
 *  names what it settled. The record replays none twice and its flags travel, so this travels with them: in a copy
 *  without it nobody could be told what stands under a flag, or who may be told of a look at one. */
export const REPLAYED = table(
  "replayed",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, bundle TEXT NOT NULL, gained TEXT NOT NULL, source TEXT NOT NULL, cause TEXT NOT NULL, set_off TEXT NOT NULL, PRIMARY KEY (bundle, gained, source, cause, set_off))`,
  ],
  { exportClass: "exported", bundleColumn: "bundle" },
);

/** What is begun anew in a copy put back. */
export const REBUILT: readonly TableDeclaration[] = Object.freeze([ACT, TOLD, NEEDS_LOOK, KEPT]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([...REBUILT, REPLAYED]);
