// Instance's tables and its declaration to the store and to ops. Every table is append-only, so each choice is kept
// with every earlier one and the newest row by write order is the one that stands; none is cleared by purge.
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  declareTable,
  type HeadScope,
  type OwnerReadings,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
  SAYS_NOTHING,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";

/** Unwraps an outcome that cannot refuse unless this package's own declarations are wrong, which is a defect. */
export function settled<T, C extends string>(outcome: Outcome<T, C>, what: string): T {
  if (!outcome.ok) throw new TypeError(`instance: ${what} refused with ${outcome.code}`);
  return outcome.value;
}

/** The package's name, as its `package.json` names it. */
export const INSTANCE_NAME: PackageName = settled(parsePackageName("@civicsmith/kernel-instance"), "its name");

/** The version every write of this package names. Raised with every change to what the package writes. */
// canon:m86wyg — A write names the version of the component that produced it
export const INSTANCE_VERSION = "1.4.0";

// The one slot the producing team is written to. The op refuses a second team; the slot's key refuses, besides, any
// row that differs from the one held.
// canon:xvg0vd — The store's recorded producing team governs
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export const TEAM_TABLE: TableDeclaration = settled(
  declareTable({
    name: "producing_team",
    mode: "append-only",
    key: ["slot"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (slot INTEGER NOT NULL, team TEXT NOT NULL, by TEXT NOT NULL)`],
      },
    ],
  }),
  "the producing team's table",
);

// Each choice of profiles, as JSON text of the ids in order, numbered from 1.
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export const PROFILES_TABLE: TableDeclaration = settled(
  declareTable({
    name: "profile_choices",
    mode: "append-only",
    key: ["step"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (step INTEGER NOT NULL, profiles TEXT NOT NULL, by TEXT NOT NULL)`],
      },
    ],
  }),
  "the profile choices' table",
);

// Each time zone the team stated, numbered from 1.
// canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
export const ZONES_TABLE: TableDeclaration = settled(
  declareTable({
    name: "team_zones",
    mode: "append-only",
    key: ["step"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (step INTEGER NOT NULL, zone TEXT NOT NULL, by TEXT NOT NULL)`],
      },
    ],
  }),
  "the team zones' table",
);

// Each fiscal year the team stated, numbered from 1; a row with neither a first day nor a naming withdraws the
// statement, so the profiles' fiscal years govern again.
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export const FISCAL_YEARS_TABLE: TableDeclaration = settled(
  declareTable({
    name: "team_fiscal_years",
    mode: "append-only",
    key: ["step"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [
          sql`CREATE TABLE ${t} (step INTEGER NOT NULL, start TEXT, named_by TEXT, by TEXT NOT NULL)`,
        ],
      },
    ],
  }),
  "the team fiscal years' table",
);

// Each description the team gave of itself, as JSON text of it whole, numbered from 1; a row with none withdraws what was
// said before.
// canon:n304vg — An administrator changes any of it at any time
export const DESCRIPTIONS_TABLE: TableDeclaration = settled(
  declareTable({
    name: "team_descriptions",
    mode: "append-only",
    key: ["step"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (step INTEGER NOT NULL, description TEXT, by TEXT NOT NULL)`],
      },
    ],
  }),
  "the team descriptions' table",
);

// Each default bar an administrator set, numbered from 1, with why and when; one with neither letter withdraws it.
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export const BARS_TABLE: TableDeclaration = settled(
  declareTable({
    name: "team_default_bars",
    mode: "append-only",
    key: ["step"],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [
          sql`CREATE TABLE ${t} (step INTEGER NOT NULL, capture TEXT, connection TEXT, reason TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL)`,
        ],
      },
    ],
  }),
  "the default bars' table",
);

/** An append-only table whose rows are numbered from 1 by `step`, exported and never purged. */
const stepped = (
  name: string,
  what: string,
  exportClass: "exported" | "administrators_only",
  statements: TableDeclaration["migrations"][number]["statements"],
): TableDeclaration =>
  settled(
    declareTable({
      name,
      mode: "append-only",
      key: ["step"],
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    what,
  );

// Each statement of the languages the team's members read, as JSON text of the tags in order.
export const LANGUAGES_TABLE = stepped("team_languages", "the team languages' table", "exported", (t) => [
  sql`CREATE TABLE ${t} (step INTEGER NOT NULL, languages TEXT NOT NULL, by TEXT NOT NULL)`,
]);

// Each place the team named that it did not find held; a row with no name withdraws the one before. Only administrators
// read it, in the record and in an export.
// canon:8a58kc — Places and offices
export const WANTED_PLACES_TABLE = stepped("wanted_places", "the wanted places' table", "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (step INTEGER NOT NULL, name TEXT, by TEXT NOT NULL, at TEXT NOT NULL)`,
]);

// Each choice of whether members are told what a court can reach.
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const COURT_NOTICES_TABLE = stepped("court_notices", "the court notices' table", "exported", (t) => [
  sql`CREATE TABLE ${t} (step INTEGER NOT NULL, tell INTEGER NOT NULL, by TEXT NOT NULL)`,
]);

// Each occasion on which a member was told, once.
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const COURT_TOLD_TABLE: TableDeclaration = settled(
  declareTable({
    name: "court_told",
    mode: "append-only",
    key: ["member", "occasion"],
    purge: "exempt",
    exportClass: "administrators_only",
    bundleColumn: null,
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (member TEXT NOT NULL, occasion TEXT NOT NULL, at TEXT NOT NULL)`],
      },
    ],
  }),
  "the court tellings' table",
);

/** What instance declares to the store and to ops. It mints no id and reads no other package's tables or ops. */
export const INSTANCE_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: INSTANCE_NAME,
  scope: "head",
  tables: Object.freeze([
    TEAM_TABLE,
    PROFILES_TABLE,
    ZONES_TABLE,
    FISCAL_YEARS_TABLE,
    DESCRIPTIONS_TABLE,
    BARS_TABLE,
    LANGUAGES_TABLE,
    WANTED_PLACES_TABLE,
    COURT_NOTICES_TABLE,
    COURT_TOLD_TABLE,
  ]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([]),
});

/** What the exported rows name: no file, text or history. A table that comes to name one states it here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INSTANCE_READINGS: OwnerReadings = Object.freeze({
  owner: INSTANCE_NAME,
  tables: Object.freeze({
    [TEAM_TABLE.name]: SAYS_NOTHING,
    [PROFILES_TABLE.name]: SAYS_NOTHING,
    [ZONES_TABLE.name]: SAYS_NOTHING,
    [FISCAL_YEARS_TABLE.name]: SAYS_NOTHING,
    [DESCRIPTIONS_TABLE.name]: SAYS_NOTHING,
    [BARS_TABLE.name]: SAYS_NOTHING,
    [LANGUAGES_TABLE.name]: SAYS_NOTHING,
    [WANTED_PLACES_TABLE.name]: SAYS_NOTHING,
    [COURT_NOTICES_TABLE.name]: SAYS_NOTHING,
    [COURT_TOLD_TABLE.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
