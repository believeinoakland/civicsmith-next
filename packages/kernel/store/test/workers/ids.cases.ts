// Id allocation and recording: unique within the instance and never issued again, purge or not.
import assert from "node:assert/strict";
import { declareIdKind, type Id, type IdKind, parseSlug } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  allocateId,
  bindPackage,
  type PackageStore,
  purge,
  recordId,
  registerHoldCheck,
  run,
  type Store,
  sql,
  transact,
} from "../../contract.ts";
import {
  attribution,
  kind,
  notesTable,
  pkg,
  refusedWith,
  STORE_NAME,
  storeOver,
  type TestRandomness,
  testClock,
  testRandomness,
  value,
} from "./support.ts";

const NOTE = kind("NOTE", "sequential");
const CALC = value(declareIdKind("CALC", "opaque", "sequential", false));
const INQ = kind("INQ", "sequential", true);
const TASK = kind("TASK", "opaque");

function setUp(state: DurableObjectState): { store: Store; handle: PackageStore; randomness: TestRandomness } {
  const randomness = testRandomness();
  const store = storeOver(state, testClock(), randomness);
  const handle = value(
    bindPackage(store, {
      name: pkg("app-notes"),
      scope: "head",
      tables: [notesTable()],
      idKinds: [NOTE, CALC, INQ, TASK],
      dependsOn: [],
    }),
  );
  value(registerHoldCheck(store, async () => false));
  return { store, handle, randomness };
}

const allocate = <P extends string>(handle: PackageStore, of: IdKind<P>, year = 2026, slug: string | null = null) =>
  transact(handle, attribution(), (tx) => allocateId(tx, of, year, slug === null ? null : value(parseSlug(slug))));

const record = <P extends string>(handle: PackageStore, of: IdKind<P>, id: string) =>
  transact(handle, attribution(), (tx) => recordId(tx, of, id as Id<P>));

const TAIL = /^[a-z0-9]{16}$/;

export const Cases = casesObject({
  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "a sequential kind's ids are the year's next number, four digits or more, and never issued twice, purge or not":
    async (state) => {
      const { store, handle } = setUp(state);
      assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0001");
      assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0002");
      assert.equal(value(allocate(handle, NOTE, 2027)), "NOTE-2027-0001");
      value(await purge(store, STORE_NAME, { form: "whole" }));
      assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0003");
      assert.equal(value(allocate(handle, INQ, 2026, "budget-hearing")), "INQ-2026-0001-budget-hearing");
    },

  // canon:d6fmy1 — The id ledger stays in the head, and an id is minted before the commit that uses it
  // canon:m86wyg — A write names the version of the component that produced it
  "an id drawn by itself leaves nothing in its own scope: its commit is the head's": (state) => {
    const cases = declareIdKind("CASE", "opaque", null, false);
    const table = notesTable();
    const handle = value(
      bindPackage(storeOver(state), {
        name: pkg("app-cases"),
        scope: "published",
        tables: [table],
        idKinds: [value(cases)],
        dependsOn: [],
      }),
    );
    const commits = (scope: string) =>
      state.storage.sql.exec(`SELECT project, component, actor FROM store__${scope}__commits`).toArray();
    const id = value(allocate(handle, value(cases)));
    const drawn = { project: null, component: "@civicsmith/kernel-test", actor: "member-a" };
    assert.deepEqual([commits("published"), commits("head")], [[], [drawn]]);
    assert.ok(!record(handle, value(cases), id).ok);
    // One drawn beside a row of its own scope is that scope's commit, as before.
    value(
      transact(handle, attribution(), (tx) => {
        value(allocateId(tx, value(cases), 2026, null));
        return run(tx, sql`INSERT INTO ${table} (id) VALUES (${"n1"})`);
      }),
    );
    assert.deepEqual([commits("published"), commits("head")], [[drawn], [drawn]]);
  },

  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "the sequence is never cut: the ten-thousandth id of a year has five digits": (state) => {
    const { handle } = setUp(state);
    const last = transact(handle, attribution(), (tx) => {
      let id = value(allocateId(tx, NOTE, 2026, null));
      for (let i = 1; i < 10_000; i++) id = value(allocateId(tx, NOTE, 2026, null));
      return { ok: true as const, value: id };
    });
    assert.equal(value(last), "NOTE-2026-10000");
  },

  "an opaque kind's id ends in sixteen characters of [a-z0-9], whatever form it was once written in": (state) => {
    const { handle } = setUp(state);
    for (const of of [TASK, CALC]) {
      const id = value(allocate(handle, of));
      const [prefix, year, tail, ...rest] = id.split("-");
      assert.deepEqual([prefix, year, rest], [of.prefix, "2026", []]);
      assert.match(tail ?? "", TAIL);
    }
    assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0001", "an opaque allocation steps no sequence");
  },

  "each opaque character is drawn fairly: a byte of 252 or more is drawn again": (state) => {
    const { handle, randomness } = setUp(state);
    randomness.queue([252, 255, 0, 35, 36, 71, 251, ...Array.from({ length: 11 }, (_, i) => i + 1)]);
    const id = value(allocate(handle, TASK));
    assert.equal(id, "TASK-2026-a9a99bcdefghijkl");
  },

  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "an opaque id already issued is drawn again, purge or not, and after repeated draws all held nothing is allocated":
    async (state) => {
      const { store, handle, randomness } = setUp(state);
      const zeros = (draws: number) => Array.from({ length: 16 * draws }, () => 0);
      randomness.queue(zeros(1));
      assert.equal(value(allocate(handle, TASK)), "TASK-2026-aaaaaaaaaaaaaaaa");
      value(await purge(store, STORE_NAME, { form: "whole" }));
      randomness.queue([...zeros(1), ...Array.from({ length: 16 }, () => 1)]);
      assert.equal(value(allocate(handle, TASK)), "TASK-2026-bbbbbbbbbbbbbbbb", "the held id was drawn again");
      randomness.queue(zeros(64));
      refusedWith(allocate(handle, TASK), "ids_exhausted");
      randomness.queue(Array.from({ length: 16 }, () => 2));
      assert.equal(value(allocate(handle, TASK)), "TASK-2026-cccccccccccccccc");
    },

  "an id is allocated only for a kind the package declared, a four-digit year and a slug where the kind has one": (
    state,
  ) => {
    const { handle } = setUp(state);
    refusedWith(allocate(handle, kind("OTHER", "sequential")), "kind_undeclared");
    refusedWith(allocate(handle, NOTE, 26), "year_malformed");
    refusedWith(allocate(handle, NOTE, 20260), "year_malformed");
    refusedWith(allocate(handle, NOTE, 2026, "a-slug"), "slug_mismatch");
    refusedWith(allocate(handle, INQ), "slug_mismatch");
    assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0001", "no refusal stepped the sequence");
  },

  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "an id another instance chose is recorded once, and never allocated here": (state) => {
    const { handle } = setUp(state);
    assert.equal(value(record(handle, NOTE, "NOTE-2026-0002")), "NOTE-2026-0002");
    assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0001");
    assert.equal(value(allocate(handle, NOTE)), "NOTE-2026-0003", "the recorded id is passed over");
    refusedWith(record(handle, NOTE, "NOTE-2026-0002"), "id_spent");
    refusedWith(record(handle, NOTE, "NOTE-2026-0003"), "id_spent", "an allocated id is spent too");
    refusedWith(record(handle, kind("OTHER", "sequential"), "OTHER-2026-0001"), "kind_undeclared");
  },
});
