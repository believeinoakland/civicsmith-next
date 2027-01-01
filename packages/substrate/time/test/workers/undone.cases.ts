// What went with an event that was withdrawn: the vote that had reversed another, for who reads that other; and what an
// entity's events were before. Nobody learns by it of a paper, a link or an event that they never saw.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  bringEventBack,
  eventPutRight,
  eventsBefore,
  eventWithdrawn,
  holdEvent,
  mergeEvents,
  relateEvents,
  withdrawEvent,
  withdrawEventRelation,
} from "../../contract.ts";
import { act, document, entity, event, onPage, testimony, value, type World, world, wrote } from "./support.ts";

const own = { kind: "vote", status: "scheduled", where: null, concerns: [], within: null };
const reason = "I took another year's minutes for it.";
/** What attests by a limited paper, which states the day. */
async function hidden(w: World, day: string, doc = document(w, true)) {
  const asked = { passage: onPage(doc, 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}
const putRight = async (w: World, ctx: CallContext, id: string) =>
  value(await act(w, eventPutRight, { event: id }, ctx));
/** The events that a call is told had undone this one, in the order of their links. */
const undone = async (w: World, ctx: CallContext, id: string) =>
  (await putRight(w, ctx, id)).undone.map(({ was }) => was.id);
const reverses = (from: string, to: string, attestation: unknown = testimony("It took that back.")) => ({
  ...{ from, to, kind: "reverses", attestation },
});

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "a vote withdrawn that had reversed another is told beside that one, with who, when and why, until it is brought back":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [vote, later] = [await event(w, "vote"), await event(w, "vote", "2026-12-08")];
      await wrote(w, relateEvents, reverses(later.id, vote.id));
      assert.deepEqual(await undone(w, ann, vote.id), []);
      await wrote(w, withdrawEvent, { event: later.id, reason }, bo);
      const [one, ...more] = (await putRight(w, ann, vote.id)).undone;
      assert.deepEqual(
        [one?.was.id, one?.was.when?.value, one?.by, one?.reason],
        [later.id, "2026-12-08", bo.caller, reason],
      );
      assert.deepEqual(more, []);
      assert.deepEqual(await undone(w, ann, later.id), []);
      await wrote(w, bringEventBack, { event: later.id });
      assert.deepEqual(await undone(w, ann, vote.id), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "it is told to nobody who never saw the vote or the link, nor to who reads the vote still": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const vote = await event(w, "vote");
    const [byHiddenLink, seen] = [await event(w, "vote"), await event(w, "vote")];
    const unseen = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-08") });
    await wrote(w, attest, { event: seen.id, attestation: await hidden(w, "2026-12-08") });
    await wrote(w, relateEvents, reverses(byHiddenLink.id, vote.id, await hidden(w, "2026-12-08")));
    for (const { id } of [unseen, seen]) await wrote(w, relateEvents, reverses(id, vote.id));
    await wrote(w, withdrawEvent, { event: unseen.id, reason });
    for (const { id } of [byHiddenLink, seen]) await wrote(w, withdrawEvent, { event: id, reason }, bo);
    assert.deepEqual(await undone(w, bo, vote.id), [seen.id]);
    assert.deepEqual(await undone(w, ann, vote.id), [byHiddenLink.id, unseen.id]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a link made since isn't told, one withdrawn since still is, and so is a vote that was joined to another since":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const vote = await event(w, "vote");
      const [linked, unlinked] = [await event(w, "vote"), await event(w, "vote")];
      for (const { id } of [linked, unlinked])
        await wrote(w, attest, { event: id, attestation: await hidden(w, "2026-12-08") });
      const link = await wrote(w, relateEvents, reverses(linked.id, vote.id));
      for (const { id } of [linked, unlinked]) await wrote(w, withdrawEvent, { event: id, reason }, bo);
      const before = (await putRight(w, bo, vote.id)).undone;
      assert.deepEqual(
        before.map(({ was }) => was.id),
        [linked.id],
      );
      w.clock.advance(1000);
      await wrote(w, relateEvents, reverses(unlinked.id, vote.id));
      await wrote(w, withdrawEventRelation, { relation: link.id, reason: "It was another." });
      assert.deepEqual((await putRight(w, bo, vote.id)).undone, before);
      const other = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-09") });
      await wrote(w, mergeEvents, { keep: other.id, absorb: linked.id, reason: "They are one." });
      assert.deepEqual((await putRight(w, bo, vote.id)).undone, before);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a link that was to a hidden vote is told to nobody who didn't see that one, though it is joined into this one since":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [vote, later] = [await event(w, "vote"), await event(w, "vote")];
      const unseen = await wrote(w, holdEvent, { ...own, attestation: await hidden(w, "2026-12-01") });
      await wrote(w, relateEvents, reverses(later.id, unseen.id));
      await wrote(w, withdrawEvent, { event: later.id, reason }, bo);
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: vote.id, absorb: unseen.id, reason: "They are one." });
      assert.deepEqual([await undone(w, bo, vote.id), await undone(w, ann, vote.id)], [[], [later.id]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the event before its withdrawal leaves out a paper added since": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const one = await event(w, "vote", "2026-12-01");
    await wrote(w, attest, { event: one.id, attestation: await hidden(w, "2026-12-03") });
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    w.clock.advance(1000);
    await wrote(w, attest, { event: one.id, attestation: testimony("I was there too.", "2026-12-05") });
    const was = async (ctx: CallContext) => {
      const { withdrawn } = await putRight(w, ctx, one.id);
      return [withdrawn?.was.attestations.length, withdrawn?.was.when?.value];
    };
    assert.deepEqual(
      [await was(bo), await was(ann)],
      [
        [1, "2026-12-01"],
        [2, "2026-12-01"],
      ],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an entity's events before a withdrawal are told to who saw that they were its, with the papers that were withdrawn":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const body = await entity(w, "body", "Harbor Council");
      const doc = document(w, true);
      await event(w, "vote", "2026-12-01", [body]);
      const [open, limited] = [
        await event(w, "vote", "2026-12-02", [body]),
        await wrote(w, holdEvent, { ...own, concerns: [body], attestation: await hidden(w, "2026-12-03", doc) }),
      ];
      const before = (ctx: CallContext) => eventsBefore(w.time, ctx, body as Id<string>).map(({ was }) => was.id);
      assert.deepEqual([before(ann), before(bo)], [[], []]);
      await wrote(w, attest, { event: limited.id, attestation: testimony("I was there.") });
      for (const { id } of [open, limited]) await wrote(w, withdrawEvent, { event: id, reason }, bo);
      const both = [open.id, limited.id].sort();
      assert.deepEqual([before(ann), before(bo)], [both, [open.id]], "he never read that the other was the body's");
      const documents = (id: Id<string>) => eventWithdrawn(w.time, ann, id).map((one) => one.documents);
      assert.deepEqual([documents(open.id), documents(limited.id)], [[[]], []]);
      await wrote(w, withdrawEvent, { event: limited.id, reason });
      assert.deepEqual(
        documents(limited.id).toSorted((a, b) => a.length - b.length),
        [[], [doc]],
      );
      assert.deepEqual([before(ann), before(bo)], [both, [open.id]]);
    },
});
