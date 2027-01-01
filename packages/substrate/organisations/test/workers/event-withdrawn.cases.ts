// What an office's line reads that ends at an event which was withdrawn as recorded by mistake.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type HolderAt, holderAt, type Line, readLine } from "../../contract.ts";
import { act, entity, event, hiddenEvent, line, looked, refusedWith, world, wrote, ZONE } from "./support.ts";

const reason = "I read the wrong line.";

export const Cases = casesObject({
  // canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line stays once the event that ends it was withdrawn, ending on no day that is known; and whoever never saw that event has no such line":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      const office = async (title: string, left: string) => {
        const id = await entity(w, "office", title);
        const to = { event: left, edge: "start" };
        const valid = { valid: { from: "2020-01-01", to, precision: "day", zone: ZONE } };
        return { id, line: await line(w, pat, id, { valid }) };
      };
      const holder = async (id: string, ctx: CallContext = w.ctx.ann) => {
        const read = await looked<unknown, HolderAt, string>(w, holderAt, { office: id, at: "2022-06-01" }, ctx);
        return read.holder ?? read.undetermined;
      };
      const departure = (await event(w, "departure", "2021-03-01")).id;
      const clerk = await office("Town Clerk", departure);
      assert.equal(await holder(clerk.id), "no_line_covers", "it ended before that day");
      await wrote(w, withdrawEvent, { event: departure, reason });
      assert.equal(await holder(clerk.id), "line_undetermined");
      const read = await looked<unknown, Line, string>(w, readLine, { line: clerk.line });
      assert.deepEqual(read.valid.valid.to, { event: departure, edge: "start", at: null });

      const secret = (await hiddenEvent(w, "departure", "2021-03-01")).id;
      const master = await office("Harbour Master", secret);
      await wrote(w, withdrawEvent, { event: secret, reason });
      assert.deepEqual(
        [await holder(master.id), await holder(master.id, w.ctx.bo)],
        ["line_undetermined", "no_line_covers"],
      );
      refusedWith(await act(w, readLine, { line: master.line }, w.ctx.bo), "line_unknown");
    },
});
