// A law that is renumbered or recodified goes on at another place: from that day it reads undetermined where it stood,
// naming the relation that moved it, and never "not in force"; only what ends it does that.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  inForce,
  inForceTurns,
  type Norm,
  normHeld,
  roleKinds,
  type TemporalRole,
  writeRelation,
} from "../../contract.ts";
import { captured, event, norm, on, page, UNSTATED, value, type World, whole, world } from "./support.ts";

const period = (doc: string, start: string, end: string | null) => ({
  start: on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

const at = (w: World, n: Norm, date: string) => value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date }));

type Effective = Parameters<typeof writeRelation>[2]["effective"];
/** Relates one law to another, the whole of both, by the document that holds the first. */
const changed = async (
  w: World,
  { by, doc }: { readonly by: Norm; readonly doc: string },
  role: TemporalRole,
  to: Norm,
  effective: Effective,
) => {
  const kind = roleKinds(w.norms)[role];
  assert.ok(kind !== undefined);
  return value(
    await writeRelation(w.layers.law, w.ctx.ann, {
      kind,
      from: { norm: by.id, path: null },
      to: { norm: to.id, path: null },
      cites: whole(doc),
      effective,
      detail: null,
      reason: "The later law says so.",
      proposal: null,
    }),
  );
};

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "a law moved whole is in force to the day before, then undetermined by the move, and out only by what ends it":
    async (s) => {
      const w = await world(s);
      const [old, code] = [captured(w), captured(w)];
      const by = await norm(w, { citation: "Harbour notice 41" }, code);
      // An earlier version, over by then, takes nothing from what the later one says of itself.
      await norm(w, { period: period(old, "2010-01-01", "2019-12-31") }, old);
      const law = await norm(w, { period: period(old, "2020-01-01", null) }, old);
      const move = await changed(w, { by, doc: code }, "recodifies", law, { date: "2023-01-01" });
      const isMoved = { answer: "undetermined", reason: { movedBy: move.id }, version: null };
      assert.equal(at(w, law, "2022-12-31").answer, "in_force");
      for (const date of ["2023-01-01", "2029-01-01"]) assert.deepEqual(at(w, law, date), isMoved);
      assert.equal(normHeld(w.norms, law.id, "2029-01-01")?.ended, false);

      const repeal = await changed(w, { by, doc: code }, "repeals", law, { date: "2025-01-01" });
      assert.deepEqual(at(w, law, "2024-12-31"), isMoved);
      const { answer, reason } = at(w, law, "2025-01-01");
      assert.deepEqual([answer, reason], ["not_in_force", { excludedBy: "end", boundBy: repeal.id }]);
      assert.equal(normHeld(w.norms, law.id, "2025-01-01")?.ended, true);
      const turns = value(inForceTurns(w.norms, w.ctx.ann, { norm: law.id, path: null })).days;
      for (const day of ["2023-01-01", "2025-01-01"]) assert.ok(turns.includes(day), day);
    },

  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "an end that comes with the move ends nothing, a later one does, and an earlier version asked of names the one moved":
    async (s) => {
      const w = await world(s);
      const [old, code] = [captured(w), captured(w)];
      const by = await norm(w, { citation: "Harbour notice 44" }, code);
      const before = await norm(w, { period: period(old, "2010-01-01", "2019-12-31") }, old);
      // Its source gives the day of the move as its last.
      const law = await norm(w, { period: period(old, "2020-01-01", "2023-01-01") }, old);
      await changed(w, { by, doc: code }, "repeals", law, { date: "2023-01-01" });
      assert.equal(at(w, law, "2023-01-02").answer, "not_in_force");
      const move = await changed(w, { by, doc: code }, "recodifies", law, { date: "2023-01-01" });
      assert.equal(at(w, law, "2022-12-31").answer, "in_force");
      for (const date of ["2023-01-01", "2023-01-02", "2029-01-01"])
        assert.deepEqual(at(w, law, date), { answer: "undetermined", reason: { movedBy: move.id }, version: null });
      assert.equal(normHeld(w.norms, law.id, "2029-01-01")?.ended, false);
      assert.deepEqual(at(w, before, "2029-01-01").reason, { noVersionDecides: [law.id] });

      const later = await changed(w, { by, doc: code }, "repeals", law, { date: "2025-01-01" });
      assert.deepEqual(at(w, law, "2024-12-31").reason, { movedBy: move.id });
      assert.deepEqual(at(w, law, "2025-01-01").reason, { excludedBy: "end", boundBy: later.id });
    },

  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "a move in a month is undetermined from its first day on, and a stated end after it still ends the law": async (
    s,
  ) => {
    const w = await world(s);
    const [old, code] = [captured(w), captured(w)];
    const by = await norm(w, { citation: "Harbour notice 42" }, code);
    const law = await norm(w, { citation: "Harbour notice 43", period: period(old, "2020-01-01", "2030-12-31") }, old);
    const march = await event(w, { value: "2026-03", precision: "edtf", zone: "America/Halifax" });
    const move = await changed(w, { by, doc: code }, "renumbers", law, { event: march.id });
    assert.equal(at(w, law, "2026-02-28").answer, "in_force");
    for (const date of ["2026-03-01", "2026-03-31", "2030-12-31"])
      assert.deepEqual(at(w, law, date).reason, { movedBy: move.id }, date);
    assert.deepEqual(at(w, law, "2031-01-01").reason, { excludedBy: "end", boundBy: null });
  },
});
