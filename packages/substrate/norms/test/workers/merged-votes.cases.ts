// What a later vote left of a norm, where a vote was entered twice, a norm names one of its records, and the two were merged.
import assert from "node:assert/strict";
import { type Event, mergeEvents, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { inForce, type Norm, takenBack } from "../../contract.ts";
import { captured, event, norm, on, page, value, type World, world, wrote } from "./support.ts";

const HELD = ["in_force", null];

/** What a norm answers on a day: the answer with the event that took it back, or null. */
function told(w: World, { id }: Norm, date: string, uncounted: readonly string[] = []) {
  const ask = { norm: id, path: null, date, uncounted: new Set(uncounted) };
  const { answer, reason } = value(inForce(w.norms, w.ctx.ann, ask));
  return [answer, "takenBackBy" in reason ? reason.takenBackBy : null];
}
const merge = (w: World, keep: Event, absorb: Event) =>
  wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One vote, entered twice." });
const amends = (w: World, from: Event, to: Event) => {
  const attestation = { testimony: { basis: "The minutes say so.", date: null } };
  return wrote(w, relateEvents, { from: from.id, to: to.id, kind: "amends", attestation });
};
/** A policy from a day on, to the end of 2030 or to the vote given, enacted by a vote. */
function policy(w: World, citation: string, start: string, by: Event, over: { end?: Event; supersedes?: string } = {}) {
  const doc = captured(w);
  const end = over.end === undefined ? on("2030-12-31", page(doc, 0)) : { stated: true, event: over.end.id };
  const supersedes = over.supersedes === undefined ? {} : { supersedes: over.supersedes };
  const period = { start: on(start, page(doc, 0)), end };
  return norm(w, { kind: "policy", citation, period, basis: { enactment: { event: by.id } }, ...supersedes }, doc);
}

export const Cases = casesObject({
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the next version is known as the later vote's once the record it was enacted by is merged into that vote": async (
    s,
  ) => {
    const w = await world(s);
    const day = "2023-12-01";
    const vote = await event(w, "2019-12-01", "vote");
    const [later, again] = [await event(w, day, "vote"), await event(w, day, "vote")];
    const old = await policy(w, "HSO 4/21", "2020-01-01", vote);
    const next = await policy(w, "HSO 4/24", "2024-03-01", again, { supersedes: old.id });
    await amends(w, later, vote);
    const open = ["undetermined", later.id];
    assert.deepEqual(told(w, old, day), open, "nothing says yet that the two are one vote");
    await merge(w, later, again);
    assert.deepEqual([told(w, old, day), told(w, old, day, [next.id])], [HELD, open]);
    assert.deepEqual(
      takenBack(w.norms, w.ctx.ann, old.id).map((one) => one.next),
      [next.id],
    );
  },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a norm that had ended is over still by the versions after it, where the votes that enacted them were entered twice and merged":
    async (s) => {
      const w = await world(s);
      const [seconds, thirds] = ["2023-12-01", "2025-12-01"];
      const vote = await event(w, "2019-12-01", "vote");
      const [ending, second] = [await event(w, seconds, "vote"), await event(w, seconds, "vote")];
      const [third, again] = [await event(w, thirds, "vote"), await event(w, thirds, "vote")];
      const one = await policy(w, "HSO 1/20", "2020-01-01", vote, { end: ending });
      const two = await policy(w, "HSO 1/23", seconds, second, { supersedes: one.id });
      const three = await policy(w, "HSO 1/25", "2026-03-01", again, { supersedes: two.id });
      await amends(w, third, ending);
      const open = ["undetermined", third.id];
      assert.deepEqual(told(w, one, thirds), open);
      await merge(w, second, ending);
      assert.deepEqual(told(w, one, thirds), open, "nothing says yet that the third vote enacted the third version");
      await merge(w, third, again);
      assert.deepEqual(told(w, one, thirds), ["not_in_force", null]);
      assert.deepEqual(
        takenBack(w.norms, w.ctx.ann, one.id).map(({ event: by, next, link }) => [by, next, link]),
        [[third.id, three.id, two.id]],
      );
    },
});
