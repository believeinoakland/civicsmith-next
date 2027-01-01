// What the reading of a provision tells of a later vote that had taken back the one behind the law, or behind an
// exception, once that later vote was withdrawn as recorded by mistake.
import assert from "node:assert/strict";
import { holdPortion } from "@civicsmith/substrate-norms";
import { relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readProvision, relateLaw } from "../../contract.ts";
import { act, captured, event, norm, on, value, whole, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  "a provision, and an exception to it, are read as in force once the vote that had taken back theirs was withdrawn, and the reading says so":
    async (s) => {
      const w = await world(s);
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      /** A law with one section, enacted by a vote that a later one reversed. */
      const made = async (citation: string, path: string) => {
        const [vote, later] = [await event(w, "2019-12-01", "vote"), await event(w, "2024-06-01", "vote")];
        const doc = captured(w);
        const period = { start: on("2020-01-01", whole(doc)), end: on("2030-12-31", whole(doc)) };
        const held = await norm(w, { citation, period, basis: { enactment: { event: vote.id } } }, doc);
        await wrote(w, holdPortion, { norm: held.id, path, passage: whole(doc), requires: [whole(doc)] });
        await wrote(w, relateEvents, { from: later.id, to: vote.id, kind: "reverses", attestation });
        return { held, later, doc };
      };
      const [law, excepting] = [await made("P.E.B.L. § 12", "1"), await made("P.E.B.L. § 13", "2")];
      await wrote(w, relateLaw, {
        role: "excepts",
        from: { norm: excepting.held.id, path: "2" },
        to: { norm: law.held.id, path: "1" },
        cites: whole(excepting.doc),
        effective: null,
        reason: "Its words say so.",
      });
      const read = async () =>
        value(await act(w, readProvision, { norm: law.held.id, path: "1", date: "2025-06-01" }, w.ctx.assistant));
      const open = await read();
      assert.deepEqual(
        [open.inForce.answer, "undone" in open, "relatedUndone" in open],
        ["undetermined", false, false],
      );
      w.clock.advance(1000);
      for (const { later } of [law, excepting])
        await wrote(w, withdrawEvent, { event: later.id, reason: "I read the wrong line." });
      const at = new Date(w.clock.now()).toISOString();
      const now = await read();
      assert.deepEqual([now.inForce.answer, now.limits], ["in_force", ["no_definition_linked"]]);
      assert.deepEqual(now.undone, [{ event: law.later.id, at }]);
      assert.deepEqual(now.relatedUndone, [{ event: excepting.later.id, at }]);
      assert.equal("undone" in now.inForce, false, "the answer itself is as every read gives it");
    },
});
