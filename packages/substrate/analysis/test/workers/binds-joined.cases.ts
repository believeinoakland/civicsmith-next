// What is measured against a target that binds by an event which a paper of one project tells of, once that event was joined
// to one that everybody sees: whoever knew the event by none of its papers then is shown none of it.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import { mergeEvents, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { createCalculation, readCalculation } from "../../contract.ts";
import {
  act,
  captured,
  column,
  day,
  entity,
  event,
  hiddenEvent,
  later,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const LEAST = { value: "0.4", sign: "+", precision: "exact" };
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** What makes a calculation of one in four measured against a norm, as Ann, and answers its id and its reading. */
async function measuring(w: World) {
  const columns = [column("office")];
  const part = value(await table(w, "office\r\nClerk\r\n", columns)).written.key;
  const all = value(await table(w, "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n", columns)).written.key;
  return async ({ id: norm }: Norm) => {
    const made = await wrote(w, createCalculation, {
      question: "What share was answered?",
      terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2025-12-31") },
      ...{ period: YEAR, kind: "target", threshold: { norm, path: null } },
      inputs: [
        { name: "part", ref: { table: part } },
        { name: "all", ref: { table: all } },
      ],
      recipe: {
        method: "bio-calc/1",
        inputs: [
          { name: "part", kind: "table" },
          { name: "all", kind: "table" },
        ],
        steps: [
          { as: "n", op: "count", from: "part" },
          { as: "d", op: "count", from: "all" },
          { as: "share", op: "ratio", numerator: "n", denominator: "d" },
        ],
        output: "share",
      },
      ...{ methodNote: null, evidenceOf: [], focus: null },
    });
    return { calculation: made.id, binds: made.target?.reading.binds };
  };
}
/** Whether Ann reads a calculation, who sees the paper, and whether Bo does, who doesn't. */
async function shown(w: World, { calculation }: { readonly calculation: string }) {
  const reads = async (ctx: CallContext) => (await act(w, readCalculation, { calculation }, ctx)).ok;
  return [await reads(w.ctx.ann), await reads(w.ctx.bo)];
}
/** Joins an event that Ann alone sees into one that everybody does, a minute after all before and one before all since. */
async function joined(w: World, keep: string, absorb: string): Promise<void> {
  later(w, 1);
  await wrote(w, mergeEvents, { keep, absorb, reason: "They are one vote." });
  later(w, 1);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a target that began at a vote, was adopted from it or binds by a line until it is measured for whoever knew the vote, and for all once it was declared after the vote was joined to another":
    async (s) => {
      const w = await world(s);
      const [harbour, city] = [await entity(w, "body", "Harbour Board"), await entity(w, "body", "Port Ellery")];
      const measured = await measuring(w);
      const open = (await event(w, "vote", "2020-01-01")).id;
      const hidden = (await hiddenEvent(w, "vote", "2020-01-01")).id;
      const begun = (citation: string) =>
        targetPolicy(w, harbour, "at_least", LEAST, false, false, { stated: true, event: hidden }, { citation });
      const law = await begun("Harbour Pledge 1");
      const other = (citation: string, over: object = {}) =>
        targetPolicy(w, harbour, "at_least", LEAST, true, false, undefined, { citation, ...over });
      const resolution = await targetPolicy(w, harbour, "at_least", LEAST, false, false, undefined, {
        citation: "Harbour Resolution 2",
      });
      const adopted = await other("Harbour Pledge 3");
      await wrote(w, recordAdoption, {
        ...{ norm: adopted.id, body: null, act: { norm: resolution.id }, cites: textOf(resolution) },
        ...{ from: { event: hidden }, takes: { whole: true }, detail: null, reason: "It was adopted." },
      });
      const above = await other("City Pledge 4", { issuer: { entity: city } });
      const until = { event: hidden, at: instantAt(w.clock.now(), "millisecond") };
      w.fakes.parts.push({ line: "REL-2026-0001", from: harbour, of: city, document: captured(w), until });
      const before = await measured(law);
      assert.deepEqual([before.binds, await shown(w, before)], [true, [true, false]]);

      await joined(w, open, hidden);
      for (const norm of [law, adopted, above]) {
        const made = await measured(norm);
        assert.deepEqual([made.binds, await shown(w, made)], [true, [true, false]], norm.citation);
      }
      const since = await measured(await begun("Harbour Pledge 5"));
      assert.deepEqual([since.binds, await shown(w, since)], [true, [true, true]]);
      assert.deepEqual(await shown(w, before), [true, false]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "that a later vote took back the one which enacted a target is told to whoever knew that one": async (s) => {
    const w = await world(s);
    const harbour = await entity(w, "body", "Harbour Board");
    const measured = await measuring(w);
    const open = (await event(w, "vote", "2019-12-01")).id;
    const hidden = (await hiddenEvent(w, "vote", "2019-12-01")).id;
    const law = await targetPolicy(w, harbour, "at_least", LEAST, false, false, undefined, {
      basis: { enactment: { event: hidden } },
    });
    await joined(w, open, hidden);
    const undoing = (await event(w, "vote", "2025-06-01")).id;
    const attestation = { testimony: { basis: "The minutes say so.", date: null } };
    await wrote(w, relateEvents, { from: undoing, to: open, kind: "reverses", attestation });
    const made = await measured(law);
    assert.deepEqual([made.binds, await shown(w, made)], ["undetermined", [true, false]]);
  },
});
