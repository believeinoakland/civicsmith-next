// An adoption resting on an event the viewer may not see, or on a document expunged since, answered as if it were not
// held.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  bindingsChangedAfter,
  bindingsExpungedUnderHold,
  binds,
  proposeToNorms,
  readProposal,
  recordAdoption,
  recordImposition,
  whomItBinds,
  withdrawBinding,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  expunged,
  fireOnce,
  hiddenEvent,
  norm,
  on,
  page,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** Whether a fact's id is held to the call, by `kernel/record`. */
const factHeld = (w: World, id: string, ctx = w.ctx.ann) => heldAndVisible(w.start.record, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an adoption resting on an event the viewer may not see is not held to them, read or withdrawn by them": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const actDoc = captured(w);
    const secret = await hiddenEvent(w, "2026-03-01");
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" }, actDoc);
    const adoption = await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: resolution.id },
      cites: whole(actDoc),
      from: { event: secret.id },
      detail: null,
      reason: "Adopted at the closed session.",
    });
    assert.ok(factHeld(w, adoption.id));
    assert.ok(!factHeld(w, adoption.id, w.ctx.bo));
    const boBinds = value(binds(w.bindings, w.ctx.bo, { norm: code.id, body: board as never, date: "2026-06-01" }));
    assert.ok(!JSON.stringify(boBinds).includes(adoption.id));
    refusedWith(await act(w, withdrawBinding, { fact: adoption.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was read from an expunged document of whom a norm binds goes once no hold keeps it, and each that stood is told once as withdrawn":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [doc, other] = [captured(w), captured(w)];
      w.passages.of = (document) => (document === doc ? null : true);
      const period = { start: on("2010-01-01", whole(other)), end: on("2030-12-31", whole(other)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, other);
      const law = await norm(w, {
        period,
        kind: "statute",
        issuer: { entity: board },
        held: { state: "text", text: [whole(doc)] },
      });
      const from = { date: "2025-03-04" };
      const adopting = { norm: code.id, body: null, act: { norm: law.id }, from, detail: { edition: "1987" } };
      const adopted = async () => wrote(w, recordAdoption, { ...adopting, cites: page(doc, 6), reason: "It passed." });
      const [adoption, wrong] = [await adopted(), await adopted()];
      await wrote(w, withdrawBinding, { fact: wrong.id, reason: "Read twice." });
      const imposing = { norm: code.id, body: board, by: { norm: law.id, path: null } };
      const imposition = await wrote(w, recordImposition, { ...imposing, cites: page(doc, 7), reason: "It says so." });
      const proposed = async (cites: object, why: string) => {
        const proposal = { imposition: { ...imposing, cites, why } };
        return value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant)).proposal;
      };
      const open = await proposed(page(doc, 8), "Clause 88 says so.");
      const taken = await proposed(page(doc, 8), "Clause 88 says so.");
      const accepting = { proposal: taken, taken: { uptake: "as_proposed" }, declaration: null, reason: "It is so." };
      const { made } = value(await act(w, acceptNormsProposal, accepting)).written;

      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_norm_binding"))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const words = ["page 7", "page 8", "page 9", "2025-03-04", "1987", "Clause 88"];
      const reads = async () => ({
        binds: value(binds(w.bindings, w.ctx.ann, { norm: code.id, body: board, date: "2026-06-01" })).answer,
        whom: value(await act(w, whomItBinds, { norm: code.id })),
        proposals: [
          (await act(w, readProposal, { proposal: open })).ok,
          (await act(w, readProposal, { proposal: taken })).ok,
        ],
      });
      assert.equal((await reads()).binds, "binds");
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      await expunged(w, doc, { ground: "confidential" });
      const before = await reads();
      assert.deepEqual([before.binds, before.whom.adoptions, before.proposals], ["benchmark", [], [false, false]]);

      const told = () =>
        bindingsChangedAfter(w.bindings, next, 500).changes.map(({ fact, did, body }) => [fact, did, body]);
      const once = [adoption.id, imposition.id, made].map((fact) => [fact, "withdrawn", board]);
      w.holds.stands = true;
      await fireOnce(w);
      assert.deepEqual(told(), once, "told at once, whatever a hold keeps");
      for (const text of words) assert.notDeepEqual(kept(text), [], text);
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      for (const text of words) assert.deepEqual(kept(text), [], text);
      assert.deepEqual([await reads(), told()], [before, once]);
      assert.notDeepEqual(kept("It passed."), [], "a member's own reason stays");
      assert.deepEqual(bindingsExpungedUnderHold(w.bindings, null, 10).expunged, []);
    },
});
