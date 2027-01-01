// What a norm reads whose first day is an event that was withdrawn as recorded by mistake.
import assert from "node:assert/strict";
import { bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareNorm, inForce, type NormId } from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  event,
  hiddenEvent,
  norm,
  on,
  page,
  readOf,
  refusedWith,
  released,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "I read the wrong line.";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm keeps its first day's event once that was withdrawn, with no day, and nothing new is declared by it; whoever never saw it reads as before":
    async (s) => {
      const w = await world(s);
      const from = (vote: string, doc: string) => ({
        period: { start: { stated: true, event: vote }, end: on("2030-12-31", page(doc, 0)) },
      });
      const told = (id: string, ctx = w.ctx.ann) => {
        const ask = { norm: id as NormId, path: null, date: "2025-06-01" };
        const { answer, reason: why } = value(inForce(w.norms, ctx, ask));
        return [answer, why];
      };
      const vote = (await event(w, "2024-05-01", "vote")).id;
      const doc = captured(w);
      const open = (await norm(w, { kind: "policy", citation: "HSO 4/21", ...from(vote, doc) }, doc)).id;
      assert.equal(told(open)[0], "in_force");
      await wrote(w, withdrawEvent, { event: vote, reason });
      assert.deepEqual(told(open), ["undetermined", { eventUndated: vote }]);
      assert.deepEqual((await readOf(w, open)).norm.period.start, { stated: true, event: vote });
      const another = { kind: "policy", citation: "HSO 4/22", ...from(vote, doc) };
      refusedWith(await act(w, declareNorm, declaration(whole(doc), another)), "event_unknown");
      await wrote(w, bringEventBack, { event: vote });
      assert.equal(told(open)[0], "in_force");

      const secret = (await hiddenEvent(w, "2024-05-01")).id;
      const limited = (await released(w, whole(doc), { citation: "HSO 4/23", ...from(secret, doc) })).id;
      const before = told(limited, w.ctx.bo);
      await wrote(w, withdrawEvent, { event: secret, reason });
      assert.deepEqual(told(limited), ["undetermined", { eventUndated: secret }]);
      assert.deepEqual(told(limited, w.ctx.bo), before);
      assert.deepEqual(before, ["undetermined", { boundNotStated: "start" }]);
    },
});
