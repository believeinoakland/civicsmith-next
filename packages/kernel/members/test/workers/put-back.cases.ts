// What the members' package answers in a team's copy put back: as in the old copy, in the same order; and no claim makes
// a second founder there.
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
import { claim, installClaim, inviteMember, MEMBERS_PACKAGE, voteAdministratorRemoval } from "../../contract.ts";
import { MEMBER_EVENTS, REMOVAL_VOTES } from "../../src/tables.ts";
import { actor, ONE_TIME, PASSWORD, refusedWith, value, world } from "./support.ts";

const BY = MEMBERS_PACKAGE.name;
type World = ReturnType<typeof world>;

export const Cases = casesObject({
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "a copy put back answers as the old one did, and its founder can't be claimed again": async (state) => {
    const old = world(state);
    await old.founded();
    for (const handle of ["bea", "cal"]) await old.member(handle);
    await old.done("session:fay", inviteMember, { cover: "someone still to come" as never, capabilities: [] });
    const roster = old.toAuthority.rostered();
    const copy = takeCopy(kernelStore, state, old.store, BY);

    await state.storage.deleteAll();
    const w = world(state);
    value(installClaim(w.root, ONE_TIME));
    putBack(kernelStore, w.store, BY, copy);
    assert.deepEqual(differing(state, copy), [
      "head/kernel-members/covers",
      "head/kernel-members/invitations",
      "head/kernel-members/claim",
    ]);
    // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
    const withoutCovers = roster.map((one) => (one.founder ? one : { ...one, cover: null }));
    assert.deepEqual(w.toAuthority.rostered(), withoutCovers, "the covers leave locked");
    refusedWith(
      await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "mal", password: PASSWORD }),
      "claim_unusable",
    );
    refusedWith(installClaim(w.root, "another"), "claim_spent");
  },

  // canon:xnd1m9 — A removal is recorded with the deciders and a reason
  "votes cast before a copy was taken count in the one put back, and the reason recorded is still the first voter's":
    async (state) => {
      const old = world(state);
      await old.founded();
      const remark = (by: string) => `${by}'s reason` as never;
      for (const handle of ["cy", "dan", "eli", "flo", "gus"]) old.seedAdministrator(handle);
      const remove = (w: World, by: string) =>
        w.done(`session:${by}`, voteAdministratorRemoval, {
          member: actor("cy"),
          reason: remark(by),
        });
      for (const handle of ["flo", "eli", "dan", "gus"]) old.kept.set(handle, PASSWORD);
      // The clock stands still, so every vote is of one instant, and each table's own key sorts the first one last.
      for (const by of ["flo", "eli", "dan"]) await remove(old, by);
      state.storage.sql.exec("UPDATE head__kernel_members__removal_votes SET vote = 'v-' || (9 - seq)");
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = world(state);
      putBack(kernelStore, w.store, BY, copy);
      w.kept.set("gus", PASSWORD);
      assert.equal((await remove(w, "gus")).removed, true);
      const events = w.rows(sql`SELECT deciders, reason FROM ${MEMBER_EVENTS} WHERE event = 'administrator_removed'`);
      assert.deepEqual(events, [{ deciders: '["dan","eli","flo","gus"]', reason: "flo's reason" }]);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a vote closed as its voter left, before such votes were told apart, is held where the vote on that administrator is still open":
    async (state) => {
      const clock = { now: () => Date.UTC(2026, 11, 21, 9, 30) };
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const early = value(declareTable({ ...REMOVAL_VOTES, migrations: REMOVAL_VOTES.migrations.slice(0, 2) }));
      const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const before = value(bindPackage(store, { ...MEMBERS_PACKAGE, tables: [MEMBER_EVENTS, early] }));
      value(
        transact(before, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
          const left = { entry: "e-1", member: "cy", event: "stepped_down", by: "cy", at: "2026-12-02" };
          value(append(tx, MEMBER_EVENTS, left));
          for (const [vote, target, at, open] of [
            ["earlier", "cy", "2026-12-01", 0],
            ["left", "cy", "2026-12-03", 0],
            ["stands", "cy", "2026-12-04", 1],
            ["over", "dan", "2026-12-03", 0],
          ] as const)
            value(
              run(
                tx,
                sql`INSERT INTO ${early} (vote, target, voter, reason, at, open) VALUES (${vote}, ${target}, 'eli', 'r', ${at}, ${open})`,
              ),
            );
          return { ok: true, value: true };
        }),
      );
      assert.deepEqual(world(state).rows(sql`SELECT vote, open FROM ${REMOVAL_VOTES} ORDER BY vote`), [
        { vote: "earlier", open: 0 },
        { vote: "left", open: 2 },
        { vote: "over", open: 0 },
        { vote: "stands", open: 1 },
      ]);
    },
});
