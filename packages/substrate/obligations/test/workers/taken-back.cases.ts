// A duty whose source was enacted, or ended, by a vote that a later vote took back, which only a document of one project
// tells of: whoever sees that is told that it isn't known how the source stood; nobody else learns of it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, relateEvents, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { normEnded, type ObligationId, transitionsFor } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  hiddenFact,
  norm,
  page,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";

/** Records a later vote, of which a document of project A alone tells, as one that reversed the vote given. */
async function reversed(w: World, vote: string, date: string): Promise<void> {
  const attestation = { datedFact: await hiddenFact(w, date), passage: null };
  const given = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null };
  const later = await wrote(w, holdEvent, given);
  const said = { testimony: { basis: "The minutes say so.", date: null } };
  await wrote(w, relateEvents, { from: later.id, to: vote, kind: "reverses", attestation: said });
}

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a duty under a law whose enacting vote was reversed is recorded as resting on a source of which that isn't known, for whoever sees the reversal, and as before for the others":
    async (s) => {
      const w = await world(s);
      const vote = await event(w, "vote", "2019-12-01");
      const doc = captured(w);
      const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
      const period = { start: stated("2020-01-01"), end: stated("2030-12-31") };
      const law = await norm(w, { period, basis: { enactment: { event: vote.id } } });
      const due = { basis: "window", date: day("2026-02-02") };
      const duty = await declared(w, fields(await entity(w), law, { due }));
      await reversed(w, vote.id, "2026-01-10");
      at(w, NOW);
      await firePass(w);
      const told = async (obligation: ObligationId, ctx: CallContext) => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        const { items } = value(await transitionsFor(w.obligations, ctx, asked));
        return items.map(({ state, derivation: { sourceInForce: read } }) => [
          state,
          "answer" in read ? read.answer.answer : null,
        ]);
      };
      assert.deepEqual(await told(duty, w.ctx.ann), [["overdue", "undetermined"]]);
      assert.deepEqual(await told(duty, w.ctx.bo), [["overdue", "in_force"]]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "that the vote which reversed another was canceled, by a document of one project, is told to that project alone: to the others it isn't known whether the law was in force":
    async (s) => {
      const w = await world(s);
      const [vote, later] = [await event(w, "vote", "2019-12-01"), await event(w, "vote", "2026-01-10")];
      const doc = captured(w);
      const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
      const period = { start: stated("2020-01-01"), end: stated("2030-12-31") };
      const law = await norm(w, { period, basis: { enactment: { event: vote.id } } });
      const due = { basis: "window", date: day("2026-02-02") };
      const duty = await declared(w, fields(await entity(w), law, { due }));
      const said = { testimony: { basis: "The minutes say so.", date: null } };
      await wrote(w, relateEvents, { from: later.id, to: vote.id, kind: "reverses", attestation: said });
      const attestation = { datedFact: await hiddenFact(w, "2026-01-05"), passage: null };
      await wrote(w, setStatus, { event: later.id, status: "canceled", attestation });
      at(w, NOW);
      await firePass(w);
      const told = async (ctx: CallContext) => {
        const asked = { obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 };
        return value(await transitionsFor(w.obligations, ctx, asked)).items.map(
          ({ derivation: { sourceInForce: read } }) => ("answer" in read ? read.answer.answer : null),
        );
      };
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [["in_force"], ["undetermined"]]);
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a law that ended at a vote is no longer known to have ended once that vote was reversed, for whoever sees that":
    async (s) => {
      const w = await world(s);
      const vote = await event(w, "vote", "2025-12-31");
      const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
      const law = await norm(w, { period: { start, end: { stated: true, event: vote.id } } });
      await reversed(w, vote.id, "2026-01-10");
      const ended = (ctx: CallContext, today: string) => normEnded(w.obligations, ctx, law.id, today, today);
      const over = { lastDay: "2025-12-31", exact: true };
      assert.deepEqual([ended(w.ctx.ann, "2026-01-09"), ended(w.ctx.ann, "2026-01-10")], [over, null]);
      assert.deepEqual([ended(w.ctx.bo, "2026-01-09"), ended(w.ctx.bo, "2026-01-10")], [over, over]);
    },
});
