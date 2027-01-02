// A match that an AI proposed, for a member from whom something that its run had read is kept: an open one is not there,
// and one taken up is told without the AI's words. Bo is that member; Ann sees it all.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { registerRead } from "@civicsmith/slice-register-list";
import { removeRow, searchRegisters } from "@civicsmith/slice-registers";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type Who } from "@civicsmith/world";
import { acceptForRegisters, declineForRegisters, openRegisterProposals, proposeForRegisters } from "../../contract.ts";
import { runIn, State } from "../../src/state.ts";
import { PROPOSAL } from "../../src/tables.ts";
import { runsOf } from "./runs.ts";
import { COLUMNS, EVERY, importingOf, listed, listOf, reads, world } from "./world.ts";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a match taken up in an edit that names a row since removed stays among those set aside, without why": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const vendor = { heading: "Supplier", role: { holds: "identifier", is: "registration", space: "vendor" } } as const;
    const { register } = listed(w, ["Filing ID"], [...COLUMNS, vendor]);
    State.of(importingOf(w)).assistedWaits = false;
    const rows = "Contributor,Amount,Filing ID,Supplier\nAda Lane,100.00,F-1,S-00042\nBea Lane,200.00,F-2,S-00043\n";
    await reads(w, value(registerRead(listOf(w), register)), rows);
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Lane Supplies", aliases: [] });
    const all = { registers: null, filter: EVERY, standing: false, order: "as_filed", after: null, limit: 2 } as const;
    const [first, second] = (await w.done("ann", searchRegisters, all)).items.map(({ row }) => String(row));
    assert.ok(first !== undefined && second !== undefined);
    const why = "They gave most.";
    const match = (row: string) => ({ why, propose: "match", row, heading: "Supplier", entity }) as const;
    const proposed = async (row: string) => {
      const sent = await w.done("bo", proposeForRegisters, { request: null, proposal: match(row) });
      const id = sent.proposal ?? assert.fail("nothing is held");
      // The assistant reads no row until its part has come beneath too: a member's proposal is made one of its.
      State.of(importingOf(w)).transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${PROPOSAL} SET machine = 1, by_actor = 'ai-1' WHERE proposal = ${id}`);
        return { ok: true, value: true } as const;
      });
      return id;
    };
    const [taken, open] = [await proposed(first), await proposed(first)];
    await w.done("ann", declineForRegisters, { proposal: taken, reason: "It is another row." });
    const edited = { uptake: "edited", content: match(second) } as const;
    assert.equal((await w.done("ann", acceptForRegisters, { proposal: taken, taken: edited })).took, "match");

    runsOf(w).isKeptFrom = (caller) => caller === "bo";
    const told = async (who: Who, aside: boolean) =>
      (await w.done(who, openRegisterProposals, { request: null, after: null, limit: 9, aside })).items.map((one) => [
        ...[one.id, one.proposal.why, one.aside?.reason ?? null, one.taken?.by ?? null],
      ]);
    assert.deepEqual([await told("ann", false), await told("bo", false)], [[[open, why, null, null]], []]);
    // What Ann left as it was is hers to whoever sees all that her edit names, and the AI's to nobody else.
    assert.deepEqual(await told("bo", true), [[taken, why, null, "ann"]]);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", removeRow, { row: second, ground, reason: "It may not be held." });
    assert.deepEqual(
      [await told("ann", true), await told("bo", true)],
      [[[taken, why, "It is another row.", "ann"]], [[taken, "", null, "ann"]]],
    );
  },
});
