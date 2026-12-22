// Leases on bundles, and the scheduler's memory beside the alarm.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acquireLease, bindPackage, releaseLease, schedulerMemory } from "../../contract.ts";
import { actor, pkg, refusedWith, storeOver, testClock, value } from "./support.ts";

const BUNDLE = "INQ-2026-0001-budget-hearing" as Id<"INQ">;
const ana = actor("ana");
const ben = actor("token:sweeper");

function setUp(state: DurableObjectState) {
  const clock = testClock(Date.UTC(2026, 11, 21, 9, 0, 0));
  const store = storeOver(state, clock);
  const handle = value(
    bindPackage(store, { name: pkg("app-edits"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
  );
  return { clock, store, handle };
}

export const Cases = casesObject({
  // canon:f0tttn — Lease
  // canon:6zg5ny — A lease is held by a named actor and expires by itself
  "a lease is held by its actor until its term ends, and another actor is refused and told who holds it until when": (
    state,
  ) => {
    const { clock, handle } = setUp(state);
    assert.deepEqual(value(acquireLease(handle, BUNDLE, ana, 60_000)), {
      holder: ana,
      expires: "2026-12-21T09:01:00.000Z",
    });
    clock.advance(59_999);
    const refused = acquireLease(handle, BUNDLE, ben, 60_000);
    refusedWith(refused, "lease_held");
    assert.deepEqual(refused.ok ? null : { heldBy: refused.heldBy, until: refused.until }, {
      heldBy: ana,
      until: "2026-12-21T09:01:00.000Z",
    });
  },

  // canon:6zg5ny — A lease is held by a named actor and expires by itself
  "a lease expires by itself: once its term ends another actor takes it, with no word from its holder": (state) => {
    const { clock, handle } = setUp(state);
    value(acquireLease(handle, BUNDLE, ana, 60_000));
    clock.advance(60_000);
    assert.deepEqual(value(acquireLease(handle, BUNDLE, ben, 1_000)), {
      holder: ben,
      expires: "2026-12-21T09:01:01.000Z",
    });
    refusedWith(acquireLease(handle, BUNDLE, ana, 60_000), "lease_held");
  },

  "a holder's own lease is renewed from now, for the new term": (state) => {
    const { clock, handle } = setUp(state);
    value(acquireLease(handle, BUNDLE, ana, 60_000));
    clock.advance(30_000);
    assert.deepEqual(value(acquireLease(handle, BUNDLE, ana, 10_000)), {
      holder: ana,
      expires: "2026-12-21T09:00:40.000Z",
    });
    clock.advance(10_000);
    assert.ok(acquireLease(handle, BUNDLE, ben, 1_000).ok, "the renewed term, not the first, decides");
  },

  "a term that is not a positive whole number of milliseconds is refused, and nothing is held": (state) => {
    const { handle } = setUp(state);
    for (const term of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60, Number.MAX_SAFE_INTEGER]) {
      refusedWith(acquireLease(handle, BUNDLE, ana, term), "term_malformed", String(term));
    }
    assert.ok(acquireLease(handle, BUNDLE, ben, 1_000).ok);
  },

  // canon:6zg5ny — A lease is held by a named actor and expires by itself
  "a holder ends its own live lease, and no one is refused until a lease is taken again": (state) => {
    const { handle } = setUp(state);
    value(acquireLease(handle, BUNDLE, ana, 60_000));
    assert.equal(releaseLease(handle, BUNDLE, ana), true);
    assert.equal(releaseLease(handle, BUNDLE, ana), false, "nothing is left to end");
    assert.ok(acquireLease(handle, BUNDLE, ben, 60_000).ok);
  },

  // canon:6zg5ny — A lease is held by a named actor and expires by itself
  "releasing never takes a lease from its holder, and a lease already expired was not ended by the release": (
    state,
  ) => {
    const { clock, handle } = setUp(state);
    value(acquireLease(handle, BUNDLE, ana, 60_000));
    assert.equal(releaseLease(handle, BUNDLE, ben), false);
    refusedWith(acquireLease(handle, BUNDLE, ben, 60_000), "lease_held");
    clock.advance(60_000);
    assert.equal(releaseLease(handle, BUNDLE, ana), false);
    assert.equal(releaseLease(handle, "INQ-2026-0002" as Id<"INQ">, ana), false);
  },

  // canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
  "the scheduler's memory reads null until written, then the value last written, and outlives a restart": async (
    state,
  ) => {
    const { handle } = setUp(state);
    const memory = value(schedulerMemory(handle));
    assert.equal(await memory.read(), null);
    await memory.write({ next: "2026-12-21T10:00:00Z", held: ["sweep"], marks: [1, 2] });
    await memory.write({ next: "2026-12-21T11:00:00Z", held: [] });
    assert.deepEqual(await memory.read(), { next: "2026-12-21T11:00:00Z", held: [] });
    const restarted = value(
      bindPackage(storeOver(state), { name: pkg("app-edits"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
    );
    assert.deepEqual(await value(schedulerMemory(restarted)).read(), { next: "2026-12-21T11:00:00Z", held: [] });
  },

  // canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
  "the first package to ask holds the scheduler's memory; another is refused and told which holds it": (state) => {
    const { store, handle } = setUp(state);
    const other = value(
      bindPackage(store, { name: pkg("app-other"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
    );
    value(schedulerMemory(handle));
    assert.ok(schedulerMemory(handle).ok, "its holder may ask again");
    const refused = schedulerMemory(other);
    refusedWith(refused, "scheduler_memory_held");
    assert.equal(refused.ok ? null : refused.heldBy, "@civicsmith/app-edits");
  },
});
