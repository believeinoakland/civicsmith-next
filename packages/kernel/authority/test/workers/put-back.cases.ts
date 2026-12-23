// What authority answers in a team's copy put back: as in the old copy, in the same order; and no claim makes a second
// founder there.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { bindPackage, declareTable, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  AUTHORITY_PACKAGE,
  agreeOwner,
  claim,
  installClaim,
  inviteMember,
  joinRequests,
  projectHistory,
  requestToJoin,
  roster as rosterOf,
  voteAdministratorRemoval,
} from "../../contract.ts";
import { MEMBER_EVENTS, REQUESTS } from "../../src/tables.ts";
import { actor, ONE_TIME, PASSWORD, refusedWith, value, world } from "./support.ts";

const BY = AUTHORITY_PACKAGE.name;
type World = ReturnType<typeof world>;
const ASKERS = ["bea", "cal", "dee", "eve", "gil", "hal"];

export const Cases = casesObject({
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "a copy put back answers as the old one did, in the order things were done, and its founder can't be claimed again":
    async (state) => {
      const old = world(state);
      await old.founded();
      for (const handle of ASKERS) await old.member(handle);
      await old.done("session:fay", inviteMember, { cover: "someone still to come" as never, capabilities: [] });
      const project = await old.project("fay", "Harbor lease", "discoverable");
      // The clock stands still, so every request is of one instant.
      for (const handle of ASKERS.toReversed())
        await old.done(`session:${handle}`, requestToJoin, { project, comment: null });
      const asked = await old.look("session:fay", joinRequests, { project });
      const roster = await old.look("session:fay", rosterOf, {});
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = world(state);
      value(installClaim(w.root, ONE_TIME));
      putBack(kernelStore, w.store, BY, copy);
      assert.deepEqual(differing(state, copy), ["head/kernel-authority/invitations", "head/kernel-authority/claim"]);
      assert.deepEqual(await w.look("session:fay", joinRequests, { project }), asked);
      assert.deepEqual(await w.look("session:fay", rosterOf, {}), roster);
      refusedWith(
        await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "mal", password: PASSWORD }),
        "claim_unusable",
      );
      refusedWith(installClaim(w.root, "another"), "claim_spent");
    },

  // canon:xnd1m9 — A removal is recorded with the deciders and a reason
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
      for (const handle of ["cy", "dan", "eli", "flo", "gus"]) old.seedAdministrator(handle);
      const remove = (w: World, by: string) =>
        w.done(`session:${by}`, voteAdministratorRemoval, {
          member: actor("cy"),
          reason: remark(by),
          password: PASSWORD,
        });
      for (const handle of ["flo", "eli", "dan", "gus"]) old.kept.set(handle, PASSWORD);
      // The clock stands still, so every vote is of one instant, and each table's own key sorts the first one last.
      for (const by of ["flo", "eli", "dan"]) await remove(old, by);
      state.storage.sql.exec("UPDATE head__kernel_authority__removal_votes SET vote = 'v-' || (9 - seq)");
      for (const by of ["zed", "fay"]) await agree(old, by);
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = world(state);
      putBack(kernelStore, w.store, BY, copy);
      w.kept.set("gus", PASSWORD);
      assert.equal((await remove(w, "gus")).removed, true);
      const events = w.rows(sql`SELECT deciders, reason FROM ${MEMBER_EVENTS} WHERE event = 'administrator_removed'`);
      assert.deepEqual(events, [{ deciders: '["dan","eli","flo","gus"]', reason: "flo's reason" }]);
      assert.equal((await agree(w, "ann")).done, true);
      const last = (await w.look("session:fay", projectHistory, { project })).at(-1);
      assert.deepEqual(last?.kind === "owner_added" ? [last.member, last.reason] : last, ["bea", "zed's reason"]);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "requests kept before they were numbered keep the order they were made in": async (state) => {
    const clock = { now: () => Date.UTC(2026, 11, 21, 9, 30) };
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const early = value(declareTable({ ...REQUESTS, migrations: REQUESTS.migrations.slice(0, 1) }));
    const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
    const before = value(bindPackage(store, { ...AUTHORITY_PACKAGE, tables: [early] }));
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
        return { ok: true, value: true };
      }),
    );
    const w = world(state);
    assert.deepEqual(
      w.rows(sql`SELECT request, seq FROM ${REQUESTS} ORDER BY at, seq`),
      ["r-9", "r-1", "r-5"].map((request, i) => ({ request, seq: i + 1 })),
    );
  },
});
