// What authority answers in a team's copy put back: as in the old copy, in the same order.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  AUTHORITY_PACKAGE,
  agreeOwner,
  joinRequests,
  lastJoinedReader,
  projectHistory,
  requestToJoin,
  roster as rosterOf,
} from "../../contract.ts";
import { HISTORY, REQUESTS } from "../../src/tables.ts";
import { actor, value, world } from "./support.ts";

const BY = AUTHORITY_PACKAGE.name;
type World = ReturnType<typeof world>;
const ASKERS = ["bea", "cal", "dee", "eve", "gil", "hal"];

export const Cases = casesObject({
  "a copy put back answers as the old one did, in the order things were done": async (state) => {
    const old = world(state);
    await old.founded();
    for (const handle of ASKERS) await old.member(handle);
    const project = await old.project("fay", "Harbor lease", "discoverable");
    // The clock stands still, so every request is of one instant.
    for (const handle of ASKERS.toReversed())
      await old.done(`session:${handle}`, requestToJoin, { project, comment: null });
    const asked = await old.look("session:fay", joinRequests, { project });
    const roster = await old.look("session:fay", rosterOf, {});
    const copy = takeCopy(kernelStore, state, old.store, BY);

    await state.storage.deleteAll();
    const w = world(state);
    putBack(kernelStore, w.store, BY, copy);
    assert.deepEqual(differing(state, copy), [
      "head/kernel-members/covers",
      "head/kernel-members/invitations",
      "head/kernel-members/claim",
    ]);
    assert.deepEqual(await w.look("session:fay", joinRequests, { project }), asked);
    const withoutCovers = roster.map((one) => (one.founder ? one : { ...one, cover: null }));
    assert.deepEqual(await w.look("session:fay", rosterOf, {}), withoutCovers, "the covers leave locked");
  },

  // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
  "votes cast before a copy was taken count in the one put back, and the reason recorded is still the first voter's":
    async (state) => {
      const old = world(state);
      await old.founded();
      for (const handle of ["ann", "bea", "zed"]) await old.member(handle);
      const project = await old.project("fay", "Harbor lease", "discoverable");
      for (const handle of ["ann", "bea", "zed"]) await old.joined(project, "fay", handle);
      const remark = (by: string) => `${by}'s reason` as never;
      const agree = (w: World, by: string) =>
        w.done(`session:${by}`, agreeOwner, { project, member: actor("bea"), reason: remark(by) });
      for (const [by, member] of [
        ["fay", "zed"],
        ["fay", "ann"],
        ["zed", "ann"],
      ] as const)
        await old.done(`session:${by}`, agreeOwner, { project, member: actor(member), reason: remark(by) });
      // The clock stands still, so every vote is of one instant.
      for (const by of ["zed", "fay"]) await agree(old, by);
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = world(state);
      putBack(kernelStore, w.store, BY, copy);
      assert.equal((await agree(w, "ann")).done, true);
      const last = (await w.look("session:fay", projectHistory, { project })).at(-1);
      assert.deepEqual(last?.kind === "owner_added" ? [last.member, last.reason] : last, ["bea", "zed's reason"]);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "requests kept before they were numbered keep their order, and of who had left before it was kept nobody is told since when":
    async (state) => {
      const clock = { now: () => Date.UTC(2026, 11, 21, 9, 30) };
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const early = value(declareTable({ ...REQUESTS, migrations: REQUESTS.migrations.slice(0, 1) }));
      const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const past = value(declareTable({ ...HISTORY, migrations: HISTORY.migrations.slice(0, 2) }));
      const before = value(bindPackage(store, { ...AUTHORITY_PACKAGE, tables: [early, past] }));
      const at = "2026-12-01T09:30:00.000Z";
      value(
        transact(before, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
          for (const id of ["r-9", "r-1", "r-5"])
            value(
              run(
                tx,
                sql`INSERT INTO ${early} (request, project, member, at, state) VALUES (${id}, 'PROJ-2026-abcdefgh12345678', 'bea', ${at}, 'withdrawn')`,
              ),
            );
          const left = {
            project: "PROJ-2026-abcdefgh12345678",
            entry: "e-1",
            kind: "participant_removed",
            member: "bea",
          };
          value(append(tx, past, { ...left, at }));
          return { ok: true, value: true };
        }),
      );
      const w = world(state);
      assert.equal(lastJoinedReader(w.root)("PROJ-2026-abcdefgh12345678" as never, actor("bea")), null);
      assert.deepEqual(
        w.rows(sql`SELECT request, seq FROM ${REQUESTS} ORDER BY at, seq`),
        ["r-9", "r-1", "r-5"].map((request, i) => ({ request, seq: i + 1 })),
      );
    },
});
