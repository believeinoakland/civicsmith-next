// The larger event of an event, and what an event concerns, where the call doesn't see that one: nothing is said of the
// first, and the second keeps the id that it was stated by, whatever somebody who sees it joins it to.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventDetails,
  eventListed,
  eventPutRight,
  holdEvent,
  mergeEvents,
  partEvents,
  relateEvents,
  TIME_PACKAGE,
  timeline,
  withdrawEvent,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  event,
  givesWay,
  onPage,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const own = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
/** What attests by a limited paper, which states the day. */
async function hidden(w: World, day: string) {
  const asked = { passage: onPage(document(w, true), 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "an event that an open letter says lies within a hidden one tells of it to who sees both, and so once that was removed":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const letter = document(w);
      const larger = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-03") });
      const inner = await event(w, "vote");
      const attestation = { datedFact: (await datedFact(w, letter, "2026-12-03")).id, passage: null };
      await wrote(w, relateEvents, { from: inner.id, to: larger.id, kind: "within", attestation });
      const read = (ctx: CallContext) => {
        const one = eventListed(w.time, ctx, inner.id);
        return [one?.within, eventDetails(w.time, ctx, inner.id)?.within.map(({ what }) => what), one?.removed];
      };
      assert.deepEqual(
        [read(ann), read(bo)],
        [
          [larger.id, [larger.id], []],
          [null, [], []],
        ],
      );
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      assert.deepEqual(
        [read(ann), read(bo)],
        [
          [null, [], removed],
          [null, [], []],
        ],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "two hidden events that one concerns stay two to who reads that one, by the ids it states, though they are joined":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const first = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-03") });
      const second = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-03") });
      const both = [first.id, second.id].sort();
      const { id } = await event(w, "statement", "2026-12-04", both);
      const walked = (ctx: CallContext, node: string) =>
        value(neighbours(w.reader, ctx, TIME_PACKAGE.name, { ...at, node: node as never })).items;
      const at = { kinds: null, at: null, after: null, limit: 10 };
      const read = (ctx: CallContext) => ({
        concerns: eventListed(w.time, ctx, id)?.concerns,
        details: eventDetails(w.time, ctx, id)?.concerns,
        lines: [id, ...both].map((node) => walked(ctx, node)),
      });
      const before = read(bo);
      assert.deepEqual(before.concerns, both);
      assert.deepEqual(
        before.lines.map((lines) => lines.map(({ to }) => to)),
        [both, [both[0]], [both[1]]],
      );
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: second.id, absorb: first.id, reason: "They are one." });
      assert.deepEqual(read(bo), before);
      assert.deepEqual(read(ann).concerns, [second.id]);
      assert.deepEqual(
        walked(ann, second.id).map(({ to }) => to),
        [second.id],
      );
      await wrote(w, attest, { event: second.id, attestation: testimony("I was there too.") });
      assert.deepEqual(read(bo).concerns, [second.id], "who sees it reads it under the id that stands");
      await wrote(w, partEvents, { event: first.id, theirs: [], reason: "They are two." });
      assert.deepEqual(read(bo).concerns, both);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a timeline over a hidden event reads what concerns it by the id stated alone, and none by that of one it is joined to":
    async (s) => {
      const w = await world(s);
      const first = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-03") });
      const second = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-03") });
      const { id } = await event(w, "statement", "2026-12-04", [first.id]);
      const lane = async (over: string) => {
        const asked = { over: [over], from: null, to: null, limit: 10 };
        return value(await act(w, timeline, asked, w.ctx.bo)).whatTheyDid.map((one) => one.id);
      };
      const lanes = async () => [await lane(first.id), await lane(second.id)];
      assert.deepEqual(await lanes(), [[id], []]);
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: second.id, absorb: first.id, reason: "They are one." });
      assert.deepEqual(await lanes(), [[id], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a withdrawn event is told to have lain within a withdrawn one by the id it was stated by, though that was joined since":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const larger = await event(w);
      await wrote(w, attest, { event: larger.id, attestation: await hidden(w, "2026-12-03") });
      const stated = await wrote(w, holdEvent, {
        ...{ ...own, kind: "vote", within: larger.id },
        attestation: testimony("It was voted on there."),
      });
      const linked = await event(w, "vote");
      const link = { from: linked.id, to: larger.id, kind: "within", attestation: testimony("It was voted on there.") };
      await wrote(w, relateEvents, link);
      for (const one of [stated, linked, larger])
        await wrote(w, withdrawEvent, { event: one.id, reason: "My mistake." }, bo);
      const told = async () => {
        const all = [stated, linked].map(async (one) => {
          const { withdrawn } = value(await act(w, eventPutRight, { event: one.id }, bo));
          return withdrawn?.was.within;
        });
        return Promise.all(all);
      };
      assert.deepEqual(await told(), [larger.id, larger.id]);
      const other = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-07") });
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: other.id, absorb: larger.id, reason: "They are one." });
      assert.deepEqual(await told(), [larger.id, larger.id]);
    },
});
