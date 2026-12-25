// Tables as their owners declare them, and exposures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { declareExposure, declareTable, type Migration, parsePackageName, sql } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const create: Migration = { step: 1, statements: (t) => [sql`CREATE TABLE ${t} (bundle TEXT, entry TEXT)`] };
const index: Migration = { step: 2, statements: (t) => [sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`] };

const base = {
  name: "entries",
  mode: "append-only",
  key: ["bundle", "entry"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [create, index],
} as const;

test("a table is declared with its name, mode, key, purge, bundle column and migrations, as given", () => {
  const table = value(declareTable(base));
  assert.equal(table.name, "entries");
  assert.equal(table.mode, "append-only");
  assert.deepEqual(table.key, ["bundle", "entry"]);
  assert.equal(table.purge, "clear");
  assert.equal(table.exportClass, "exported");
  assert.deepEqual(table.derivedFrom, []);
  assert.equal(table.bundleColumn, "bundle");
  assert.deepEqual(table.migrations, [create, index]);
  const mutable = value(declareTable({ ...base, mode: "mutable", key: [], bundleColumn: null, purge: "exempt" }));
  assert.equal(mutable.bundleColumn, null);
  assert.equal(mutable.purge, "exempt");
});

test("a table's name, key columns and bundle column are lower-case words joined by single underscores", () => {
  for (const name of ["Entries", "entries-x", "_entries", "entries_", "a__b", "", "en tries"]) {
    refusedWith(declareTable({ ...base, name }), "name_malformed", name);
    refusedWith(declareTable({ ...base, key: ["bundle", name] }), "name_malformed", name);
    refusedWith(declareTable({ ...base, bundleColumn: name }), "name_malformed", name);
  }
});

// canon:cwtj5p — The write path refuses a history key the bundle already holds
test("an append-only table names its key columns; a mutable one need not", () => {
  refusedWith(declareTable({ ...base, key: [] }), "key_missing");
  assert.ok(declareTable({ ...base, mode: "mutable", key: [] }).ok);
});

// canon:h6t7f0 — Every change to a package's tables ships with its migration
test("migration steps run 1, 2, 3 without a gap, in the order given", () => {
  refusedWith(declareTable({ ...base, migrations: [index, create] }), "migrations_out_of_order");
  refusedWith(declareTable({ ...base, migrations: [index] }), "migrations_out_of_order");
  refusedWith(declareTable({ ...base, migrations: [create, { ...index, step: 3 }] }), "migrations_out_of_order");
  assert.ok(declareTable({ ...base, migrations: [] }).ok);
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("a table that states no export class, or one of its own invention, is a defect", () => {
  const { exportClass: _, ...unstated } = base;
  assert.throws(() => declareTable(unstated as never), TypeError);
  assert.throws(() => declareTable({ ...base, exportClass: "public" as never }), TypeError);
  for (const exportClass of [
    "exported",
    "administrators_only",
    "complete_copy_only",
    "leaves_locked",
    "never",
  ] as const) {
    assert.equal(value(declareTable({ ...base, exportClass })).exportClass, exportClass);
  }
});

test("a derivable table names tables or packages it is rebuilt from", () => {
  const derivedFrom = ["texts", "@civicsmith/kernel-record"];
  assert.deepEqual(value(declareTable({ ...base, derivedFrom })).derivedFrom, derivedFrom);
  for (const source of ["Texts", "", "kernel-record", "@other/record"]) {
    refusedWith(declareTable({ ...base, derivedFrom: [source] }), "name_malformed", source);
  }
});

// canon:f7yeyk — An exposure is declared in the owner's contract, and its columns are then interface
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
test("an exposure names its owner, scope, table, columns and a reason; no columns or no reason is refused", () => {
  const owner = value(parsePackageName("@civicsmith/kernel-record"));
  const table = value(declareTable(base));
  const exposure = value(declareExposure(owner, "head", table, ["bundle", "entry"], "bundles are listed by type"));
  assert.equal(exposure.owner, owner);
  assert.equal(exposure.scope, "head");
  assert.equal(exposure.table, table);
  assert.deepEqual(exposure.columns, ["bundle", "entry"]);
  assert.equal(exposure.reason, "bundles are listed by type");
  refusedWith(declareExposure(owner, "head", table, [], "a reason"), "exposure_malformed");
  refusedWith(declareExposure(owner, "head", table, ["bundle"], ""), "exposure_malformed");
  refusedWith(declareExposure(owner, "head", table, ["bundle"], "   "), "exposure_malformed");
  refusedWith(declareExposure(owner, "head", table, ["Bundle"], "a reason"), "exposure_malformed");
});

test("a table or an exposure not made by its declaring item is a defect", () => {
  const owner = value(parsePackageName("@civicsmith/kernel-record"));
  const forged = { ...value(declareTable(base)) };
  assert.throws(() => declareExposure(owner, "head", forged, ["bundle"], "a reason"), TypeError);
  assert.throws(() => sql`SELECT * FROM ${forged as never}`, TypeError);
});
