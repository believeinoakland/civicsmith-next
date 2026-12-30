// What had ended a norm, or a portion of it, by a day, or moved it, where whoever asks says which papers count for nothing:
// what only these tell of has ended nothing, and a day that only these give may be any.
import assert from "node:assert/strict";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { endOn, type Norm, roleKinds, type TemporalRole, writeRelation } from "../../contract.ts";
import {
  captured,
  event,
  norm,
  on,
  page,
  portion,
  stated,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

type Over = { readonly path?: string; readonly asRule?: true; readonly without?: readonly string[] };
/** What it answers on a day: the answer and its reason, or null. */
const over = (w: World, { id }: Norm, date: string, { path, asRule, without = [] }: Over = {}) => {
  const asked = { norm: id, path: (path ?? null) as never, date, uncounted: new Set(without) };
  const read = value(endOn(w.norms, w.ctx.ann, asRule === undefined ? asked : { ...asked, asRule }));
  return read === null ? null : [read.answer, read.reason];
};
type Effective = Parameters<typeof writeRelation>[2]["effective"];
/** Has a law of its own do something to a norm, or to a portion of it, and answers the relation's id. */
async function does(w: World, role: TemporalRole, { id }: Norm, path: string | null, effective: Effective) {
  const doc = captured(w);
  const by = await norm(w, { citation: "Harbour notice 1" }, doc);
  const kind = roleKinds(w.norms)[role] ?? assert.fail("the laws have the role");
  const relation = {
    ...{ kind, from: { norm: by.id, path: null }, to: { norm: id, path: path as never }, effective },
    ...{ cites: whole(doc), detail: null, reason: "It says so.", proposal: null },
  };
  return value(await writeRelation(w.layers.law, w.ctx.ann, relation)).id;
}
const law = async (w: World, end: object = UNSTATED) =>
  norm(w, { citation: "Harbour notice 2", period: { start: on("2020-01-01", page(captured(w), 0)), end } });
const past = (boundBy: string | null) => ["not_in_force", { excludedBy: "end", boundBy }];
const moved = (movedBy: string) => ["undetermined", { movedBy }];
const OPEN = ["undetermined", { boundNotStated: "end" }];

export const Cases = casesObject({
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a stated end is told by its own paper, and by an event's day; one that only a paper which doesn't count dates may be any":
    async (s) => {
      const w = await world(s);
      const paper = captured(w);
      const byDay = await law(w, on("2026-01-31", page(paper, 0)));
      assert.deepEqual([over(w, byDay, "2026-01-31"), over(w, byDay, "2026-02-01")], [null, past(null)]);
      assert.equal(over(w, byDay, "2026-02-01", { without: [paper] }), null);

      const last = await event(w, "2026-01-31", "vote");
      const byEvent = await law(w, { stated: true, event: last.id });
      assert.deepEqual(over(w, byEvent, "2026-02-01"), past(null));
      assert.deepEqual(over(w, byEvent, "2026-01-01", { without: [last.id] }), OPEN);
      await stated(w, last.id, "postponed");
      assert.deepEqual(over(w, byEvent, "2026-02-01"), ["undetermined", { eventUndated: last.id }]);
    },

  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  "what moved a norm ends nothing, nor does an end that may have come with it, but where the move counts for nothing":
    async (s) => {
      const w = await world(s);
      const [opened, other] = [await event(w, "2026-02-01"), await event(w, "2026-02-01")];
      const one = await law(w);
      const repeal = await does(w, "repeals", one, null, { event: opened.id });
      assert.deepEqual([over(w, one, "2026-01-31"), over(w, one, "2026-02-01")], [null, past(repeal)]);
      assert.equal(over(w, one, "2026-02-01", { without: [repeal] }), null);
      assert.deepEqual(over(w, one, "2026-01-01", { without: [opened.id] }), OPEN);
      const move = await does(w, "recodifies", one, null, { event: other.id });
      assert.deepEqual(over(w, one, "2026-02-01"), moved(move));
      assert.deepEqual(over(w, one, "2026-02-01", { without: [move] }), past(repeal));
      // No day of the move is known then, so nothing says that it came with the end.
      assert.deepEqual(over(w, one, "2026-02-01", { without: [other.id] }), past(repeal));
      assert.deepEqual(over(w, one, "2026-01-01", { without: [other.id] }), moved(move));

      const later = await law(w);
      const first = await does(w, "recodifies", later, null, { date: "2026-01-01" });
      const second = await does(w, "repeals", later, null, { date: "2026-02-01" });
      assert.deepEqual([over(w, later, "2026-01-31"), over(w, later, "2026-02-01")], [moved(first), past(second)]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "the end of a part leaves the rest open, and that of a section ends no portion that may have left it": async (s) => {
    const w = await world(s);
    const part = await law(w);
    for (const path of ["4", "5"]) await portion(w, part, path);
    const repeal = await does(w, "repeals", part, "5", { date: "2026-02-01" });
    const day = "2026-02-01";
    assert.deepEqual(over(w, part, day, { path: "5" }), past(repeal));
    assert.deepEqual([over(w, part, day), over(w, part, day, { path: "4" })], [null, null]);
    assert.deepEqual(
      [over(w, part, day, { asRule: true }), over(w, part, "2026-01-31", { asRule: true })],
      [OPEN, null],
    );

    const left = await law(w);
    for (const path of ["7", "7(a)"]) await portion(w, left, path);
    const move = await does(w, "recodifies", left, "7(a)", { date: "2026-01-01" });
    const end = await does(w, "repeals", left, "7", { date: "2026-02-01" });
    assert.deepEqual(over(w, left, day, { path: "7(a)" }), moved(move));
    assert.deepEqual(over(w, left, day, { path: "7(a)", without: [move] }), past(end));
    assert.deepEqual(over(w, left, day, { path: "7(b)" }), past(end), "one that the record doesn't hold ended with it");
  },

  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "an end that a later vote took back leaves it open from then on, but where that letter counts for nothing or another end stands":
    async (s) => {
      const w = await world(s);
      const [vote, back] = [await event(w, "2026-01-31", "vote"), await event(w, "2026-03-01", "vote")];
      const one = await law(w, { stated: true, event: vote.id });
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      const { id: letter } = await wrote(w, relateEvents, {
        from: back.id,
        to: vote.id,
        kind: "reverses",
        attestation,
      });
      assert.deepEqual([over(w, one, "2026-02-28"), over(w, one, "2026-03-01")], [past(null), OPEN]);
      assert.deepEqual(over(w, one, "2026-03-01", { without: [letter] }), past(null));
      const repeal = await does(w, "repeals", one, null, { date: "2026-02-15" });
      assert.deepEqual(over(w, one, "2026-03-01"), past(repeal));
    },
});
