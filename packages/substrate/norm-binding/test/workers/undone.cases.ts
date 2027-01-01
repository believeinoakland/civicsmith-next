// What the binding answer tells of a later vote that had reversed the one by which a body adopted a standard, once that
// later vote was withdrawn as recorded by mistake.
import assert from "node:assert/strict";
import { relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { binds, bindsAt, recordAdoption } from "../../contract.ts";
import { act, attestedEvent, captured, entity, norm, on, page, value, whole, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a standard binds again once the vote that had reversed its adoption was withdrawn, and the answer says which counts no more":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [text, minutes] = [captured(w), captured(w)];
      const period = { start: on("2010-01-01", page(text, 0)), end: on("2030-12-31", page(text, 0)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, text);
      const vote = await attestedEvent(w, minutes, "2025-02-01", "vote", [board]);
      const later = await attestedEvent(w, minutes, "2025-03-01", "vote", [board]);
      await wrote(w, recordAdoption, {
        ...{ norm: code.id, body: board, act: { event: vote.id }, cites: whole(minutes), from: { event: vote.id } },
        ...{ takes: { whole: true }, detail: null, reason: "It was adopted in February." },
      });
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      await wrote(w, relateEvents, { from: later.id, to: vote.id, kind: "reverses", attestation });
      const told = async (date = "2025-06-01") => {
        const read = value(await act(w, bindsAt, { norm: code.id, body: board, date }, w.ctx.assistant));
        return [read.answer, read.undone ?? "none"];
      };
      assert.deepEqual(await told(), ["undetermined", "none"]);
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: later.id, reason: "I read the wrong line." });
      const at = new Date(w.clock.now()).toISOString();
      assert.deepEqual(await told(), ["binds", [{ event: later.id, at }]]);
      assert.deepEqual(await told("2025-02-15"), ["binds", "none"], "before that vote it was open to nobody");
      const ask = { norm: code.id, path: null, body: board, date: "2025-06-01" };
      assert.equal("undone" in value(binds(w.bindings, w.ctx.ann, ask)), false);
    },
});
