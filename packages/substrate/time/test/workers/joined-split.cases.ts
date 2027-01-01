// An event that another was joined into: a split of what the one had or the other goes by a parting alone, and who sees
// one side only isn't told that there is another, by a refusal or by an id.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventOf,
  eventPutRight,
  eventsFor,
  holdEvent,
  mergeEvents,
  partEvents,
  readEvent,
  splitEvent,
  withdrawEvent,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "They are two.";

/** A meeting that only a limited paper tells of. */
async function hidden(w: World) {
  const asked = {
    passage: onPage(document(w, true), 1),
    kind: "meeting",
    value: "2026-12-03",
    method: "I read it.",
  };
  const { id: datedFact } = await wrote(w, askForDate, asked);
  return wrote(w, holdEvent, {
    ...{ kind: "meeting", status: "scheduled", attestation: { datedFact, passage: null } },
    ...{ where: null, concerns: [], within: null },
  });
}

export const Cases = casesObject({
  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "all the papers of either of two joined are refused, a part of them isn't, nor any to who sees one side alone":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const kept = await hidden(w);
      const other = await event(w);
      const more = await wrote(w, attest, { event: other.id, attestation: testimony("I heard.", "2026-12-02") });
      const theirs = more.attestations.map(({ id }) => id);
      await wrote(w, mergeEvents, { keep: kept.id, absorb: other.id, reason: "They are one." });
      const split = (attestations: readonly unknown[], ctx = w.ctx.ann) =>
        act(w, splitEvent, { event: kept.id, attestations, reason }, ctx);
      refusedWith(await split(theirs), "events_joined", "all that the one joined in had");
      refusedWith(await split([kept.attestations[0]?.id]), "events_joined", "all that the one kept had");
      refusedWith(await split(theirs, bo), "split_empty", "Bo sees these alone, and nothing tells of more");
      // To Bo they are two papers of one event, of which he may split one off.
      assert.ok((await split(theirs.slice(1), bo)).ok);
      refusedWith(await split(theirs.slice(0, 1)), "events_joined", "what the one joined in has left");
      await wrote(w, partEvents, { event: other.id, theirs: [], reason });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the id of one joined in is answered to who saw that one, and to nobody else, nor of what they withdrew": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const council = await entity(w, "body", "Harbor Council");
    const kept = await event(w, "meeting", "2026-12-01", [council]);
    const other = await hidden(w);
    const merged = await wrote(w, mergeEvents, { keep: kept.id, absorb: other.id, reason: "They are one." });
    assert.deepEqual(merged.event.aliases, [other.id]);
    const told = async (ctx: typeof bo) => {
      const listed = { entity: council, kinds: null, from: null, to: null, after: null, limit: 10 };
      const { items } = value(await act(w, eventsFor, listed, ctx));
      return [value(await act(w, readEvent, { event: kept.id }, ctx)).aliases, items.map(({ aliases }) => aliases)];
    };
    assert.deepEqual(await told(ann), [[other.id], [[other.id]]]);
    assert.deepEqual(await told(bo), [[], [[]]]);
    assert.deepEqual(value(eventOf(w.time, bo, kept.id)).aliases, [other.id], "the packages above keep acts by it");
    await wrote(w, withdrawEvent, { event: kept.id, reason: "I took another year's agenda for it." }, bo);
    const { withdrawn } = value(await act(w, eventPutRight, { event: kept.id }, bo));
    assert.deepEqual(withdrawn?.was.aliases, []);
  },
});
