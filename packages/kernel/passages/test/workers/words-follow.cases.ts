// What an AI wrote goes the way that the document went which its run had read: into a locked copy that is found by that
// document, or for good.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  askHoldOf,
  bindPackage,
  declareTable,
  destroyLocked,
  type PackageDeclaration,
  registerHoldCheck,
  registerLocks,
  run,
  sql,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { forgetsWords } from "../../contract.ts";
import { actor, attribution, id, inTx, pkg, value, world } from "./support.ts";

const PROPOSED = value(
  declareTable({
    ...{ name: "proposed", mode: "mutable", key: ["id"], bundleColumn: null, purge: "clear", exportClass: "never" },
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, by_name TEXT NOT NULL, why TEXT NOT NULL)`],
      },
    ],
  }),
);
const FINDS: PackageDeclaration<"meaning"> = {
  ...{ name: pkg("substrate-finds"), scope: "meaning", idKinds: [], dependsOn: [] },
  tables: [PROPOSED],
};
const FROM = "2026-12-21T09:00:00.000Z" as Instant;
const CONFIDENTIAL = { ground: "confidential" } as const;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2fvj3r — Expunging
  "an AI's words that follow a document are locked with it and destroyed with its locked copy, and go for good where it did":
    async (s) => {
      const w = await world(s);
      value(registerHoldCheck(w.store, async () => true));
      let judged: "locked" | "free" = "locked";
      value(registerLocks(w.store, async () => judged));
      const store = value(bindPackage(w.store, FINDS));
      const writes = (by: string) =>
        inTx(store, (tx) => run(tx, sql`INSERT INTO ${PROPOSED} (id, by_name, why) VALUES (${by}, ${by}, 'So.')`));
      const forget = forgetsWords({
        store,
        producedBy: attribution().producedBy,
        forget: (_tx, { by }, { take }) => take(PROPOSED, { id: by }),
      });
      const on = { ground: CONFIDENTIAL, by: actor("ann") };
      /** In how many rows, live and locked, a word of it stands. */
      const kept = (): readonly number[] =>
        [
          "SELECT count(*) AS n FROM meaning__substrate_finds__proposed",
          "SELECT count(*) AS n FROM store__locked_rows",
        ].map((text) => Number(s.storage.sql.exec(text).one().n));
      const first = id("INFO-2026-0001");
      writes("ai:1");
      assert.deepEqual(await forget({ by: "ai:1", from: FROM }, { ...on, follows: first }), { ok: true, value: true });
      assert.deepEqual(kept(), [0, 1]);
      inTx(store, (tx) => {
        destroyLocked(tx, first, { ground: "unlawful_to_hold" }, actor("ann"));
        return { ok: true, value: true };
      });
      assert.deepEqual(kept(), [0, 0]);

      // A second document, of whose own removal its owner alone knew: it went for good.
      const second = id("INFO-2026-0002");
      judged = "free";
      writes("ai:2");
      const gone = { over: { form: "bundle", bundle: second }, ground: "confidential" } as const;
      await askHoldOf(store, gone, () =>
        inTx(store, (tx) => run(tx, sql`UPDATE ${PROPOSED} SET why = 'Yes.' WHERE id = 'ai:2'`)),
      );
      judged = "locked";
      assert.deepEqual(await forget({ by: "ai:2", from: FROM }, { ...on, follows: second }), { ok: true, value: true });
      assert.deepEqual(kept(), [0, 0]);
    },
});
