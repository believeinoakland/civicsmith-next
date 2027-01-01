// The relations of the events named: each once, from either end, with what it rests on, and only where the call sees
// both events and that attestation.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type EventId,
  holdEvent,
  mergeEvents,
  relateEvents,
  relationsOfEvents,
  withdrawEventRelation,
} from "../../contract.ts";
import { act, datedFact, document, event, refusedWith, testimony, value, type World, world, wrote } from "./support.ts";

const held = async (w: World): Promise<EventId> => (await event(w)).id;
const read = async (w: World, events: readonly string[], ctx = w.ctx.ann) =>
  value(await act(w, relationsOfEvents, { events }, ctx));
const ids = async (w: World, events: readonly string[], ctx = w.ctx.ann) =>
  (await read(w, events, ctx)).map(({ id }) => id);

export const Cases = casesObject({
  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  "a relation is read from either end, once, with what it rests on, who recorded it and when": async (s) => {
    const w = await world(s);
    const [vote, signing, alone] = [await held(w), await held(w), await held(w)];
    const attestation = testimony("The vote let the mayor sign.");
    const made = await wrote(w, relateEvents, { from: vote, to: signing, kind: "authorizes", attestation });
    const [first, ...others] = await read(w, [vote]);
    assert.ok(first !== undefined);
    assert.deepEqual(others, []);
    const { attestation: rests, by, at, ...relation } = first;
    assert.deepEqual({ ...relation, attestation: rests.id }, made);
    assert.deepEqual(rests.by, { testimony: { author: "ann", basis: "The vote let the mayor sign." } });
    assert.deepEqual([rests.governs, by, Date.parse(at)], [false, "ann", w.clock.now()]);
    assert.deepEqual(await read(w, [signing]), [first]);
    assert.deepEqual(await read(w, [signing, vote, vote]), [first]);
    assert.deepEqual(await read(w, [alone]), []);

    const { id: later } = await wrote(w, relateEvents, { from: signing, to: alone, kind: "answers", attestation });
    assert.deepEqual(await ids(w, [alone, vote]), [made.id, later]);
    await wrote(w, withdrawEventRelation, { relation: made.id, reason: "I misread the minutes." });
    assert.deepEqual(await ids(w, [vote, signing]), [later]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a relation with a hidden end, or resting on a hidden letter, is as one that isn't there": async (s) => {
    const w = await world(s);
    const [vote, signing] = [await held(w), await held(w)];
    const secret = { datedFact: (await datedFact(w, document(w, true), "2026-12-03")).id, passage: null };
    const { id: hidden } = await wrote(w, holdEvent, {
      ...{ kind: "vote", status: "scheduled", attestation: secret },
      ...{ where: null, concerns: [], within: null },
    });
    const relate = async (from: string, attestation: unknown) =>
      (await wrote(w, relateEvents, { from, to: signing, kind: "authorizes", attestation })).id;
    const toHidden = await relate(hidden, testimony("It let the mayor sign."));
    const byLetter = await relate(vote, secret);
    const open = await relate(vote, testimony("It let the mayor sign."));
    assert.deepEqual(await ids(w, [signing]), [toHidden, byLetter, open]);
    assert.deepEqual(await ids(w, [signing], w.ctx.bo), [open]);
    assert.deepEqual(await ids(w, [hidden], w.ctx.bo), []);
    assert.deepEqual(await ids(w, ["EVT-2020-0001", "no event", vote], w.ctx.bo), [open]);
  },

  "an absorbed event's id reads the event that it was merged into": async (s) => {
    const w = await world(s);
    const [vote, twin, signing] = [await held(w), await held(w), await held(w)];
    const attestation = testimony("The vote let the mayor sign.");
    const { id } = await wrote(w, relateEvents, { from: twin, to: signing, kind: "authorizes", attestation });
    await wrote(w, mergeEvents, { keep: vote, absorb: twin, reason: "They are one vote." });
    const [relation] = await read(w, [twin]);
    assert.deepEqual([relation?.id, relation?.from, relation?.to], [id, vote, signing]);
    assert.deepEqual(await ids(w, [vote, twin]), [id]);
  },

  "no event, and more than 500, are refused, and the assistant isn't admitted": async (s) => {
    const w = await world(s);
    const vote = await held(w);
    refusedWith(await act(w, relationsOfEvents, { events: [] }), "arguments_malformed");
    refusedWith(await act(w, relationsOfEvents, { events: Array(501).fill(vote) }), "arguments_malformed");
    assert.deepEqual(await read(w, Array(500).fill(vote)), []);
    refusedWith(await act(w, relationsOfEvents, { events: [vote] }, w.ctx.assistant), "class_refused");
  },
});
