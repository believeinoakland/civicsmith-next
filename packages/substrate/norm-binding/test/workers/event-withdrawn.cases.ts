// What an adoption by an event reads once that was withdrawn as recorded by mistake, and what no longer rests on one.
import assert from "node:assert/strict";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindsAt, proposeToNorms, recordAdoption, whomItBinds } from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  entity,
  norm,
  on,
  page,
  refusedWith,
  requestId,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
  "an adoption stays once its event was withdrawn, and binds on no day that is known; a new one, and a proposal of one, are refused":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [text, minutes] = [captured(w), captured(w)];
      const period = { start: on("2010-01-01", page(text, 0)), end: on("2030-12-31", page(text, 0)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, text);
      const resolution = await norm(w, { issuer: { entity: board } }, minutes);
      const vote = (await attestedEvent(w, minutes, "2025-02-01", "vote", [board])).id;
      const adopting = { norm: code.id, body: board, act: { event: vote }, cites: whole(minutes) };
      const rest = { takes: { whole: true }, detail: null, reason: "It was adopted in February." };
      await wrote(w, recordAdoption, { ...adopting, from: { event: vote }, ...rest });
      const answer = async () =>
        value(await act(w, bindsAt, { norm: code.id, body: board, date: "2025-06-01" })).answer;
      const adopted = async () => value(await act(w, whomItBinds, { norm: code.id })).adoptions.map(({ from }) => from);
      assert.equal(await answer(), "binds");
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." });
      assert.equal(await answer(), "undetermined");
      assert.deepEqual(await adopted(), [{ event: vote }]);

      const byNorm = { norm: code.id, body: null, act: { norm: resolution.id }, cites: whole(minutes), ...rest };
      refusedWith(await act(w, recordAdoption, { ...byNorm, from: { event: vote } }), "event_unknown");
      const { body: _, ...said } = adopting;
      const proposal = { adoption: { ...said, why: "The minutes say so." } };
      refusedWith(await act(w, proposeToNorms, { request: requestId(1), proposal }), "event_unknown");
    },
});
