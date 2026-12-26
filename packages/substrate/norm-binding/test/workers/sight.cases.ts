// An adoption resting on an event the viewer may not see, answered as if it were not held.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindingChangesSeen, bindingsChangedAfter, binds, recordAdoption, withdrawBinding } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  hiddenEvent,
  norm,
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

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  "a change of whom a norm binds is told to whoever sees every thing the fact names, once it was withdrawn too": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const [doc, actDoc] = [captured(w), captured(w)];
    const secret = await hiddenEvent(w, "2026-03-01");
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" }, actDoc);
    const since = bindingsChangedAfter(w.bindings, null, 500).next;
    const adopted = async (from: object) =>
      wrote(w, recordAdoption, {
        ...{ norm: code.id, body: null, act: { norm: resolution.id }, cites: whole(actDoc), detail: null },
        ...{ from, reason: "The board adopted it." },
      } as never);
    const open = await adopted({ date: "2026-02-01" });
    const hidden = await adopted({ event: secret.id });
    for (const { id } of [open, hidden]) await wrote(w, withdrawBinding, { fact: id, reason: "It never did." });
    const { changes } = bindingsChangedAfter(w.bindings, since, 500);
    const positions = [...changes.map(({ position }) => position), 1 as (typeof changes)[number]["position"]];
    assert.deepEqual(bindingChangesSeen(w.bindings, w.ctx.ann, positions), [
      "seen",
      "seen",
      "seen",
      "seen",
      "withheld",
    ]);
    assert.deepEqual(bindingChangesSeen(w.bindings, w.ctx.bo, positions), [
      ...["seen", "withheld", "seen", "withheld"],
      "withheld",
    ]);
  },
});
