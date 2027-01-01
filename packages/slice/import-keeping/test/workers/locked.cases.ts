// What becomes of a case's files as a document of it is removed while a litigation hold stands that doesn't refuse it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { registerLocks, releaseLocked } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ACT, type CasesEnv, caseOf, LEASE, newKey, pack, page, TEAM, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a file that a locked copy names stays, in no edition's hands, and goes once the copy does": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const shown = await w.kept(ACT, await pack(caseOf(), key), key, { keys: page(key, TEAM) });
    await w.settled();
    const [, filed] = await w.materials(shown);
    assert.ok(filed?.state === "filed");
    value(registerLocks(w.store, async () => "locked"));
    const ground = { ground: "confidential" } as const;
    await w.done("ann", expungeDocument, { document: filed.document, ground, reason: "It names a child." });
    // It comes to rest though the file is still to go.
    await w.settled();
    assert.equal((await w.materials(shown))[1]?.state, "removed");
    assert.equal(await w.reads(LEASE), "case_file_gone");
    assert.ok((await w.filesHeld()).includes(LEASE));
    while (await releaseLocked(w.aboveStore, 1000));
    await w.settled();
    assert.ok(!(await w.filesHeld()).includes(LEASE));
  },
});
