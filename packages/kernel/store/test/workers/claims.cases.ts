// Claims on keys that are not bundles.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acquireClaim, acquireLease, bindPackage, projectStore, releaseClaim } from "../../contract.ts";
import { actor, pkg, refusedWith, storeOver, testClock, value } from "./support.ts";

const KEY = "archive:9f2c";
// A term from the cases' present to the first moment of the year 10000, which no instant can be written for.
const PAST_WRITING = Date.UTC(10_000, 0, 1) - Date.UTC(2026, 11, 21, 9, 0, 0);
const sweeper = actor("token:sweeper");
const ana = actor("ana");

function setUp(state: DurableObjectState) {
  const clock = testClock(Date.UTC(2026, 11, 21, 9, 0, 0));
  const store = storeOver(state, clock);
  const bind = (name: string) =>
    value(bindPackage(store, { name: pkg(name), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }));
  return { clock, store, handle: bind("app-archives"), other: bind("app-other") };
}

export const Cases = casesObject({
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "of two runs of one operation, acting under one name, only the first claims a key; the other is told until when": (
    state,
  ) => {
    const { clock, handle } = setUp(state);
    const claim = value(acquireClaim(handle, KEY, sweeper, 60_000));
    assert.equal(claim.key, KEY);
    assert.equal(claim.holder, sweeper);
    assert.equal(claim.expires, "2026-12-21T09:01:00.000Z");
    clock.advance(59_999);
    for (const who of [sweeper, ana]) {
      const refused = acquireClaim(handle, KEY, who, 60_000);
      refusedWith(refused, "claim_held");
      assert.deepEqual(refused.ok ? null : { heldBy: refused.heldBy, until: refused.until }, {
        heldBy: sweeper,
        until: "2026-12-21T09:01:00.000Z",
      });
    }
    assert.ok(acquireClaim(handle, "archive:other", ana, 60_000).ok, "another key is free");
  },

  // canon:amzw46 — A claim carries its time and expires by itself
  "a claim expires by itself, and the run that held it cannot end the claim of the run that came after": (state) => {
    const { clock, handle } = setUp(state);
    const first = value(acquireClaim(handle, KEY, sweeper, 60_000));
    clock.advance(60_000);
    const second = value(acquireClaim(handle, KEY, sweeper, 60_000));
    assert.equal(releaseClaim(handle, first), false);
    refusedWith(acquireClaim(handle, KEY, sweeper, 60_000), "claim_held");
    assert.equal(releaseClaim(handle, JSON.parse(JSON.stringify(second))), true, "a claim may be kept and given back");
    assert.equal(releaseClaim(handle, second), false, "nothing is left to end");
    const third = value(acquireClaim(handle, KEY, ana, 1_000));
    clock.advance(1_000);
    assert.equal(releaseClaim(handle, third), false, "its term had already ended it");
  },

  "a key that is empty or too long, or a term that is no positive whole number or ends past every instant, is refused and nothing is claimed":
    (state) => {
      const { handle } = setUp(state);
      for (const key of ["", "k".repeat(513), 7 as never]) {
        refusedWith(acquireClaim(handle, key, ana, 1_000), "claim_key_malformed");
      }
      for (const term of [0, -1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER, PAST_WRITING]) {
        refusedWith(acquireClaim(handle, KEY, ana, term), "term_malformed", String(term));
      }
      assert.throws(() => acquireClaim(handle, KEY, "" as never, 1_000), TypeError);
      assert.equal(value(acquireClaim(handle, KEY, ana, PAST_WRITING - 1)).expires, "9999-12-31T23:59:59.999Z");
    },

  "a key is one package's own, one project's own, and never the lease on a bundle of that name": (state) => {
    const { store, handle, other } = setUp(state);
    const bundle = "INQ-2026-0001" as Id<"INQ">;
    const claim = value(acquireClaim(handle, bundle, ana, 60_000));
    assert.equal(releaseClaim(other, claim), false);
    assert.ok(acquireClaim(other, bundle, sweeper, 60_000).ok);
    assert.ok(acquireLease(handle, bundle, sweeper, 60_000).ok);
    const scopes = value(
      bindPackage(store, { name: pkg("app-drafts"), scope: "project", tables: [], idKinds: [], dependsOn: [] }),
    );
    for (const project of ["PROJ-2026-0001", "PROJ-2026-0002"]) {
      assert.ok(acquireClaim(projectStore(scopes, project as Id<"PROJ">), KEY, ana, 60_000).ok);
    }
  },
});
