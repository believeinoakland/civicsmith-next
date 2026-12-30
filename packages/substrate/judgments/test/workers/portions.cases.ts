// Whether a portion of a decision stands, once a later decision modified what it lies in, a part of it, or one of which
// the numbering doesn't tell.
import assert from "node:assert/strict";
import type { Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { recordTreatment, type StandingAnswer, stillStanding } from "../../contract.ts";
import { captured, decision, looked, page, portion, type World, world, wrote } from "./support.ts";

/** Records a treatment of the earlier decision, or of a portion of it, by the later one, and answers its id. */
async function treat(w: World, treatment: string, earlier: Norm, path: string | null, later: Norm): Promise<string> {
  const written = await wrote(w, recordTreatment, {
    treatment,
    decision: { norm: earlier.id, path },
    by: later.id,
    cites: later.held.state === "text" ? later.held.text[1] : undefined,
    until: null,
    reason: "The later decision says so.",
  });
  return written.id;
}

/** An agency's decision of 2010, upheld in 2011, with portions. */
async function upheld(w: World): Promise<Norm> {
  const doc = captured(w);
  const detail = { form: "decision", madeIn: { statedBy: page(doc, 0) }, reporters: [], approves: null };
  const order = await decision(w, "2010-05-01", { kind: "agency", citation: "MHC Decision 21-07", detail }, doc);
  for (const path of ["5", "5(a)", "5(b)", "5(1)"]) await portion(w, order, path);
  await treat(w, "affirmed", order, null, await decision(w, "2011-01-01"));
  return order;
}

/** Why a portion stands or not on a day, and by what. */
async function ask(w: World, { id }: Norm, path: string, date = "2013-01-01") {
  const asked = { decision: id, path, date };
  const { answer } = await looked<unknown, StandingAnswer, string>(w, stillStanding, asked, w.ctx.bo);
  return [answer.state, answer.why, answer.by.map((one) => one.id)];
}

export const Cases = casesObject({
  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a section that was modified doesn't stand, and what lies in it is undetermined": async (s) => {
    const w = await world(s);
    const order = await upheld(w);
    const changed = await treat(w, "modified", order, "5", await decision(w, "2012-01-01"));
    assert.deepEqual(await ask(w, order, "5"), ["not_standing", "modified", [changed]]);
    assert.deepEqual(await ask(w, order, "5(a)"), ["undetermined", "may_be_modified", [changed]]);
    assert.equal((await ask(w, order, "5(a)", "2011-12-31"))[1], "affirmed");
  },

  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a modification of a part, or of one of which the numbering doesn't tell, leaves it undetermined, and a neighbour as it was":
    async (s) => {
      const w = await world(s);
      const order = await upheld(w);
      const changed = await treat(w, "modified", order, "5(a)", await decision(w, "2012-01-01"));
      for (const path of ["5", "5(1)"])
        assert.deepEqual(await ask(w, order, path), ["undetermined", "may_be_modified", [changed]], path);
      const [state, why] = await ask(w, order, "5(b)");
      assert.deepEqual([state, why], ["standing", "affirmed"]);
      // One of which it isn't known when it took effect may have, too.
      const undated = await treat(w, "modified", order, "5(b)", await decision(w, null));
      assert.deepEqual(await ask(w, order, "5(b)"), ["undetermined", "start_unstated", [undated]]);
    },
});
