// What authority answers in a team's copy put back: as in the old copy, in the same order; and no claim makes a second
// founder there.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { bindPackage, declareTable, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  AUTHORITY_PACKAGE,
  claim,
  installClaim,
  inviteMember,
  joinRequests,
  requestToJoin,
  roster as rosterOf,
} from "../../contract.ts";
import { REQUESTS } from "../../src/tables.ts";
import { actor, ONE_TIME, PASSWORD, refusedWith, value, world } from "./support.ts";

const BY = AUTHORITY_PACKAGE.name;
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
