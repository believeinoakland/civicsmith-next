// An adoption resting on an event the viewer may not see, answered as if it were not held.
import assert from "node:assert/strict";
import { type NeighboursCursor, neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  binds,
  declareNorm,
  holdPortion,
  inForce,
  inForceAt,
  type LayerHold,
  NORMS_PACKAGE,
  type Norm,
  normsIn,
  portionOf,
  readNorm,
  recordAdoption,
  recordForce,
  recordKnownThrough,
  relationsOf,
  roleKinds,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
  UNSTATED,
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
    const boBinds = value(binds(w.norms, w.ctx.bo, { norm: code.id, body: board as never, date: "2026-06-01" }));
    assert.ok(!JSON.stringify(boBinds).includes(adoption.id));
    refusedWith(await act(w, withdrawFact, { fact: adoption.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");
  },
});
