// Removing for good what an AI wrote, once something its run had read is expunged: by the hold's answer for the whole
// store, all of it or none, a tombstone for each row, and nothing where it ran before.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  bindPackage,
  declareTable,
  type ExpungeGround,
  type PackageDeclaration,
  read,
  registerHoldCheck,
  run,
  sql,
  tombstones,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { despiteHold, forgetsWords } from "../../contract.ts";
import { actor, attribution, inTx, pkg, value, world } from "./support.ts";

const PROPOSED = value(
  declareTable({
    ...{ name: "proposed", mode: "mutable", key: ["id"], bundleColumn: null, purge: "clear", exportClass: "never" },
    migrations: [
      {
        step: 1,
        statements: (t) => [
          sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, by_name TEXT NOT NULL, at TEXT NOT NULL, why TEXT NOT NULL)`,
        ],
      },
    ],
  }),
);
const FINDS: PackageDeclaration<"meaning"> = {
  ...{ name: pkg("substrate-finds"), scope: "meaning", idKinds: [], dependsOn: [] },
  tables: [PROPOSED],
};
const [EARLY, LATE] = ["2026-12-21T09:00:00.000Z", "2026-12-21T09:30:00.000Z"] as [Instant, Instant];

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's words go for good from an instant on, all of them or none, and what stands without them stays where it stood":
    async (s) => {
      const w = await world(s);
      let stands: boolean | null = true;
      value(registerHoldCheck(w.store, async () => stands));
      const store = value(bindPackage(w.store, FINDS));
      const rows = () =>
        value(read(store, sql`SELECT * FROM ${PROPOSED} ORDER BY seq`)).map(({ seq, id, why }) => [seq, id, why]);
      inTx(store, (tx) => {
        for (const [id, by, at] of [
          ["early", "ai:1", EARLY],
          ["late", "ai:1", LATE],
          ["whole", "ai:1", LATE],
          ["another", "ai:2", LATE],
        ] as const)
          value(run(tx, sql`INSERT INTO ${PROPOSED} (id, by_name, at, why) VALUES (${id}, ${by}, ${at}, 'So.')`));
        return { ok: true, value: true };
      });
      const forget = forgetsWords({
        store,
        producedBy: attribution().producedBy,
        forget: (tx, { by, from }, { put, take }) => {
          for (const row of value(
            run(tx, sql`SELECT * FROM ${PROPOSED} WHERE by_name = ${by} AND at >= ${from} AND why <> ''`),
          )) {
            const key = { id: row.id ?? null };
            if (row.id === "whole") take(PROPOSED, key);
            else put(PROPOSED, key, row, { why: "" });
          }
        },
      });
      const went = async (ground: ExpungeGround["ground"], by = "ai:1") => {
        const done = await forget({ by, from: LATE }, { ground: { ground } as ExpungeGround, by: actor("ann") });
        return done.ok ? done.value : done.code;
      };
      const held = rows();
      assert.equal(await went("confidential"), "hold_in_place");
      stands = null;
      assert.equal(await went("confidential"), "hold_unknown");
      assert.deepEqual(rows(), held, "nothing went");
      assert.equal(await went("confidential", "ai:3"), false, "a hold keeps nothing where nothing is held");
      stands = true;
      assert.deepEqual([await went("unlawful_to_hold"), await went("unlawful_to_hold")], [true, false]);
      assert.deepEqual(rows(), [
        [1, "early", "So."],
        [2, "late", ""],
        [4, "another", "So."],
      ]);
      const left = tombstones(store, 0, 9).tombstones;
      assert.deepEqual(
        left.map(({ key, by }) => [key, by]),
        [
          [{ id: "late" }, "ann"],
          [{ id: "whole" }, "ann"],
        ],
      );
      const told = despiteHold(store, FINDS.name, [PROPOSED], null, 9).expunged;
      assert.deepEqual(
        told.map(({ over, ground, hold }) => [over, ground, hold]),
        [
          [null, "unlawful_to_hold", "in_place"],
          [null, "unlawful_to_hold", "in_place"],
        ],
      );
    },
});
