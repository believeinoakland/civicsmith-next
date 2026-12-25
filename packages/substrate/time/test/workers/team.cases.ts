// What is told of an event to a call that may not see everything that attests it, and time as the whole team sees it,
// whoever asks.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  chooseGoverning,
  eventKinds,
  holdEvent,
  readEvent,
  relateEvents,
  setStatus,
  TIME_PACKAGE,
  teamTime,
} from "../../contract.ts";
import { act, datedFact, document, entity, event, testimony, value, type World, world, wrote } from "./support.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });

/** An event held from a dated fact of the document. */
async function eventOn(w: World, doc: string, date: string, concerns: readonly string[] = []) {
  const { id } = await datedFact(w, doc, date);
  const attestation = { datedFact: id, passage: null };
  return wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation,
    where: null,
    concerns,
    within: null,
  });
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "whether an event is put off is judged from what the call sees, whatever day a document it may not see gave it":
    async (s) => {
      const w = await world(s);
      /** Whether Ann, Bo and the whole team see put off an event a hidden document gave a day, an open notice gave the
       *  twelfth and then put off; `before` is a day that a member's testimony gave ahead of the notice. */
      const putOff = async (hidden: string, before: string | null) => {
        const held = await eventOn(w, document(w, true), hidden);
        if (before !== null) await wrote(w, attest, { event: held.id, attestation: testimony("I was told.", before) });
        const notice = await datedFact(w, document(w), "2027-01-12");
        const attestation = { datedFact: notice.id, passage: null };
        const { attestations } = await wrote(w, attest, { event: held.id, attestation });
        const governing = attestations.find(({ by }) => "datedFact" in by && by.datedFact === notice.id)?.id;
        await wrote(w, chooseGoverning, { event: held.id, attestation: governing, reason: "It is the notice's day." });
        await wrote(w, setStatus, { event: held.id, status: "rescheduled", attestation });
        const seen = async (ctx: typeof w.ctx.ann) => value(await act(w, readEvent, { event: held.id }, ctx)).putOff;
        const team = teamTime(w.time, w.ctx.ann).event(held.id)?.putOff;
        return [await seen(w.ctx.ann), await seen(w.ctx.bo), team];
      };
      assert.deepEqual(await putOff("2027-01-12", null), [true, true, true]);
      assert.deepEqual(await putOff("2027-01-05", null), [false, true, true]);
      assert.deepEqual(await putOff("2027-01-12", "2027-01-07"), [true, false, false]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an end and a concern are graded by the attestation that governs only where the call may see it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const held = await event(w, "meeting", null, [council]);
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    await wrote(w, attest, { event: held.id, attestation: { datedFact: secret.id, passage: null } });
    const other = await event(w, "vote", "2026-12-01");
    const graded = async (kind: string, ctx = w.ctx.ann) => {
      const attestation = testimony("The clerk said so.");
      const { ends } = await wrote(w, relateEvents, { from: held.id, to: other.id, kind, attestation }, ctx);
      const ask = {
        node: held.id as Id<string>,
        kinds: [eventKinds(w.time).concerns],
        at: null,
        after: null,
        limit: 10,
      };
      const { items } = value(neighbours(w.reader, ctx, TIME_PACKAGE.name, ask));
      return [ends.from.letter, items.map(({ grounds }) => grounds.grade?.letter)];
    };
    assert.deepEqual(await graded("within"), ["B", ["B"]]);
    assert.deepEqual(await graded("answers", w.ctx.bo), [null, [null]]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "time as the whole team sees it is the same whoever asks, and tells only that an event names one the team does not see":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const clerk = await entity(w, "person", "Cal Reyes");
      const [hidden, open] = [document(w, true) as Id<string>, document(w) as Id<string>];
      const secret = await eventOn(w, hidden, "2026-12-01", [council]);
      const veiled = await eventOn(w, hidden, "2026-12-02", [clerk]);
      const notice = await datedFact(w, open, "2026-12-03");
      await wrote(w, attest, { event: veiled.id, attestation: { datedFact: notice.id, passage: null } });
      const minutes = await event(w, "publication", "2026-12-09", [council, veiled.id, secret.id]);
      const answering = { from: minutes.id, kind: "answers", attestation: testimony("They say so.") };
      await wrote(w, relateEvents, { ...answering, to: veiled.id });
      const plainly = await event(w, "publication", "2026-12-10", [council]);
      await datedFact(w, open, "2026-12-08", "published");
      for (const ctx of [w.ctx.ann, w.ctx.bo, w.ctx.admin]) {
        const team = teamTime(w.time, ctx);
        assert.deepEqual(team.event(minutes.id), {
          id: minutes.id,
          status: "scheduled",
          putOff: false,
          when: day("2026-12-09"),
          concerns: [council, veiled.id].sort(),
          answers: [veiled.id],
          namesUnseen: true,
        });
        assert.equal(team.event(plainly.id)?.namesUnseen, false);
        // The limited document governs its day; without it, the open notice does.
        const seen = team.event(veiled.id);
        assert.deepEqual([seen?.when, seen?.concerns, seen?.status], [day("2026-12-03"), [], null]);
        assert.deepEqual([team.event(secret.id), team.document(hidden)], [null, null]);
        assert.deepEqual(team.document(open), { published: [day("2026-12-08")], attests: [veiled.id] });
        const of = (id: string, kind: "meeting" | "publication") => team.events(id as never, kind).map((one) => one.id);
        assert.deepEqual(of(council, "publication"), [minutes.id, plainly.id].sort());
        assert.deepEqual([of(council, "meeting"), of(clerk, "meeting"), of(veiled.id, "publication")], [[], [], []]);
      }
    },
});
