// Why an AI proposed to watch a document, and why a member set that aside, go the way that the document went: into a locked
// copy that is found by the document, and destroyed with its own.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { destroyLocked, registerLocks, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declineStanding, proposeStanding, SWEEPS_PACKAGE } from "../../contract.ts";
import { actor, SITE, TIPS, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "why an AI proposed to watch a document is locked with that, and destroyed with its locked copy": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", `${SITE}/may.txt`, "The council met in May.\n");
    const about = { document, project: TIPS, page: "as_served", archiveSave: "declined", until: null } as const;
    const proposal = { of: "watch", ...about, why: "Zanzibar asked." } as const;
    const { proposal: id } = await w.done("run", proposeStanding, { request: null, proposal });
    assert.ok(id !== null);
    await w.done("kit", declineStanding, { proposal: id, reason: "Zanzibar did not." });

    value(registerLocks(w.store, async () => "locked"));
    await w.expunge(document, { ground: "confidential" });
    await w.settle();
    assert.deepEqual(w.holding("Zanzibar"), ["store__locked_values"]);

    const by = { producedBy: { component: SWEEPS_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
    value(
      transact(w.start.store, by, (tx) => {
        destroyLocked(tx, document as Id<string>, { ground: "unlawful_to_hold" }, actor("ann"));
        return { ok: true, value: true };
      }),
    );
    assert.deepEqual(w.holding("Zanzibar"), []);
  },
});
