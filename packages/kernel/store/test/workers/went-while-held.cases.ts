// What the store tells of a thing by its own id: how it went while a hold stood, and nothing for what only hung on it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askHoldOf,
  bindPackage,
  destroyLocked,
  type ExpungeGround,
  expunge,
  type HoldAsking,
  type LockJudged,
  registerLocks,
  removedWhileHeld,
  run,
  sql,
  transact,
  wentWhileHeld,
} from "../../contract.ts";
import { actor, attribution, notesTable, pkg, storeOver, testClock, value } from "./support.ts";

const ana = actor("ana");
const DONE = { ok: true, value: true } as const;
const WHOLE = { form: "whole" } as const;
const id = (one: string) => one as Id<string>;
const over = (bundle: string) => ({ form: "bundle", bundle: id(bundle) }) as const;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a removal tells only of the thing by whose id it is found, and only what is destroyed by its id was unlawful itself":
    async (state) => {
      const clock = testClock();
      const store = storeOver(state, clock);
      const notes = notesTable();
      const own = value(
        bindPackage(store, { name: pkg("app-a"), scope: "corpus", tables: [notes], idKinds: [], dependsOn: [] }),
      );
      let says: LockJudged = "no_hold";
      value(registerLocks(store, async () => says));
      let n = 0;
      const goes = async (
        bundle: string,
        asking: HoldAsking,
        ground: ExpungeGround["ground"] & ("confidential" | "unlawful_to_hold"),
      ) => {
        const note = `n${++n}`;
        value(
          transact(own, attribution(), (tx) => {
            value(run(tx, sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${note}, 'secret', ${bundle})`));
            return DONE;
          }),
        );
        await askHoldOf(own, asking, (hold) =>
          value(
            transact(own, attribution(), (tx) => {
              value(expunge(tx, notes, { id: note }, { ground }, ana, hold));
              return DONE;
            }),
          ),
        );
      };
      const nothing = { isLocked: null, unlawful: null };
      await goes("BEFORE", { over: over("BEFORE") }, "confidential");
      assert.deepEqual(wentWhileHeld(own, "BEFORE"), nothing);
      says = "free";
      await goes("ALONE", { over: over("ALONE") }, "confidential");
      says = "locked";
      await goes("LOCKED", { over: over("LOCKED") }, "confidential");
      // What only hangs on a thing, asked of the whole store with its name, and a part of it that was unlawful to hold.
      await goes("ALONE", { over: WHOLE, about: [id("ALONE")] }, "confidential");
      await goes("LOCKED", { over: over("LOCKED") }, "unlawful_to_hold");
      await goes("BEFORE", { over: WHOLE, about: [id("BEFORE")] }, "unlawful_to_hold");
      assert.deepEqual(
        ["BEFORE", "ALONE", "LOCKED"].map((one) => wentWhileHeld(own, one)),
        [nothing, { isLocked: false, unlawful: null }, { isLocked: true, unlawful: null }],
      );

      clock.advance(1000);
      const at = new Date(clock.now()).toISOString();
      value(
        transact(own, attribution(), (tx) => {
          destroyLocked(tx, "LOCKED", { ground: "unlawful_to_hold" }, ana);
          return DONE;
        }),
      );
      assert.deepEqual(wentWhileHeld(own, "LOCKED"), { isLocked: false, unlawful: { by: ana, at } });
      assert.deepEqual(removedWhileHeld(own, 0, 10).removed.at(-1)?.about, ["LOCKED"]);
    },
});
