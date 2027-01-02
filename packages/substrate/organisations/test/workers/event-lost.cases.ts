// What an office's line reads that ends at an event which Bo withdrew as recorded by mistake, and which somebody else reads
// by a paper that he can't see, once another event, which he reads, is joined into it.
import assert from "node:assert/strict";
import { attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type HolderAt, holderAt, type Line, readLine } from "../../contract.ts";
import { entity, event, hiddenEvent, line, looked, world, wrote, ZONE } from "./support.ts";

export const Cases = casesObject({
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line stays whose end was withdrawn for somebody once another event is joined into that, with an end that is stated and can't be told, naming neither":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const departure = (await hiddenEvent(w, "departure", "2021-03-01")).id;
      const attestation = { testimony: { basis: "I was there.", date: "2021-03-01" } };
      await wrote(w, attest, { event: departure, attestation });
      const other = (await event(w, "departure", "2021-02-01")).id;
      const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
      const to = { event: departure, edge: "start" };
      const valid = { valid: { from: "2020-01-01", to, precision: "day", zone: ZONE } };
      const id = await line(w, pat, office, { valid });
      const holder = async () => {
        const read = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: "2022-06-01" }, bo);
        return read.holder ?? read.undetermined;
      };
      const read = () => looked<unknown, Line, string>(w, readLine, { line: id }, bo);
      assert.equal(await holder(), "no_line_covers");
      w.clock.advance(60_000);
      await wrote(w, withdrawEvent, { event: departure, reason: "I read the wrong line." }, bo);
      assert.equal(await holder(), "line_undetermined");
      assert.deepEqual((await read()).valid.valid.to, { event: departure, edge: "start", at: null });

      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep: departure, absorb: other, reason: "They are one." });
      assert.equal(await holder(), "line_undetermined");
      const after = await read();
      assert.deepEqual(after.valid.valid.to, { event: "", edge: "start", at: null });
      assert.ok(![departure, other].some((one) => JSON.stringify(after).includes(one)));
    },
});
