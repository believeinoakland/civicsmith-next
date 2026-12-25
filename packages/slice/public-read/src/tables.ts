// The tables of the team's public face and of what is copied for the public door, and the declaration the composition
// root binds. They stand in the scope strangers are answered from, so the tables that say who set what, `SETTINGS`,
// `SETTINGS_CONTINUED`, `LOGOS` and `CHECKS`, are for administrators alone in an export, and no public answer may hold any
// of it.
import {
  type Actor,
  type AdministratorsOnly,
  declareTable,
  type Exported,
  type Migration,
  type PackageDeclaration,
  type PublishedScope,
  parseActor,
  parsePackageName,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { PUBLIC_DOCKET_PACKAGE } from "@civicsmith/slice-public-docket";
import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-public-read"), "the package's name");

/** The version every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The actor the store's record of each commit names: the package itself, which no member's handle can spell. That
 *  record stands in the published scope and is exported to everyone; who set what is in `SETTINGS`. */
export const SYSTEM: Actor = must(parseActor(PACKAGE_NAME), "the package as an actor");

const added = (
  name: string,
  key: readonly string[],
  exportClass: Exported | AdministratorsOnly,
  statements: Migration["statements"],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key,
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Every setting of the public face as it was ever set, `value` being `null` for none: a name, a stake or a host as
 *  text, an account as JSON, a logo by its digest. `place` numbers one setting's rows from 1. */
// canon:xx89t3 — Every authored act is attributed
export const SETTINGS = added("settings", ["setting", "place"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (setting TEXT NOT NULL, place INTEGER NOT NULL, value TEXT, set_by TEXT NOT NULL, set_at TEXT NOT NULL)`,
]);

/** What a setting's value holds past its first piece, in pieces numbered from 1: an account within its limits may be longer
 *  than one row can be. */
export const SETTINGS_CONTINUED = added(
  "settings_continued",
  ["setting", "place", "piece"],
  "administrators_only",
  (t) => [
    sql`CREATE TABLE ${t} (setting TEXT NOT NULL, place INTEGER NOT NULL, piece INTEGER NOT NULL, text TEXT NOT NULL)`,
  ],
);

/** The bytes of every logo set, without what told of who made it. */
export const LOGOS = added("logos", ["sha256"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT NOT NULL, media TEXT NOT NULL, bytes BLOB NOT NULL)`,
]);

/** Each check of a claimed domain that came to an answer. `claim` is the place of the claim among the settings,
 *  `begun` numbers the checks of every claim in the order they began, and `address` and `slug` are what the domain's
 *  file was held against, `null` where there was none. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const CHECKS = added("domain_checks", ["claim", "begun"], "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (claim INTEGER NOT NULL, begun INTEGER NOT NULL, at TEXT NOT NULL, address TEXT, slug TEXT, verdict TEXT NOT NULL, why TEXT)`,
]);

/** The stake in each matter as it was ever given here, `says` and `since` being `null` for none. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const MATTER_STAKES = added("matter_stakes", ["project", "place"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, place INTEGER NOT NULL, says TEXT, since TEXT)`,
]);

/** Each opening of a weekly seal, as it was made; `records` lists the records its lines name, as JSON. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const OPENINGS = added("openings", ["sha256"], "exported", (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, week TEXT NOT NULL, opened_at TEXT NOT NULL, records TEXT NOT NULL, text TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (case_id, edition)`,
]);

/** What the consumers keep, by name, as JSON: the copies made of what other packages hold, how far each feed was read,
 *  and when a domain may next be asked. All of it is made again from its sources. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const KEPT: TableDeclaration = must(
  declareTable({
    name: "kept",
    mode: "mutable",
    key: [],
    purge: "exempt",
    exportClass: "exported",
    derivedFrom: [
      PUBLICATION_PACKAGE.name,
      "@civicsmith/slice-network",
      "@civicsmith/kernel-instance",
      "@civicsmith/kernel-authority",
      "@civicsmith/kernel-credentials",
      CHECKS.name,
    ],
    bundleColumn: null,
    migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`] }],
  }),
  "the table kept",
);

// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
export const PUBLIC_READ_PACKAGE: PackageDeclaration<PublishedScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "published",
  tables: Object.freeze([SETTINGS, SETTINGS_CONTINUED, LOGOS, CHECKS, MATTER_STAKES, OPENINGS, KEPT]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([PUBLIC_DOCKET_PACKAGE.name, PUBLICATION_PACKAGE.name]),
}) as PackageDeclaration<PublishedScope>;
