// A due date counted by a line between offices of which nothing says whether it still holds: it is counted with the line
// and without it, so what is due comes overdue only after the later day, and never silently not at all.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ObligationId, occurrencesOf, transitionsFor } from "../../contract.ts";
import { FRIDAY, partOf, pass, rowsHeld, SATURDAY, SUNDAY, THURSDAY, told, town } from "./lines-town.ts";
import { captured, looked, value, type World } from "./support.ts";

/** Each state recorded that a call is told, with why it came. */
async function changesOf(w: World, obligation: ObligationId, ctx: CallContext): Promise<readonly string[]> {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state, cause }) => `${state} ${cause}`);
}

/** The days that the duty's one due date may be, as a call reads it now, and the codes that say why. */
async function dueNow(w: World, obligation: ObligationId, ctx: CallContext) {
  const asked = { obligation, asOf: `${SUNDAY}T16:00:00Z`, from: THURSDAY, to: SUNDAY };
  const { occurrences } = await looked(w, occurrencesOf, asked, ctx);
  const { due } = occurrences[0] ?? assert.fail("the duty has no occurrence");
  if (!("due" in due) || !("notes" in due.trace)) return assert.fail("no day was counted");
  const days = "candidates" in due.due ? due.due.candidates : [due.due];
  return { days: days.map((one) => one.value), why: due.trace.notes.map(({ code }) => code) };
}

const BETWEEN = ["pending first_derived", "undetermined due_may_have_passed"];

export const Cases = casesObject({
  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  "by a line with no end stated a duty is undetermined between the two days, and overdue once after the later": async (
    s,
  ) => {
    const { w, clerk, desk, duty } = await town(s);
    await partOf(w, desk, clerk, captured(w), null);
    await pass(w, THURSDAY);
    await pass(w, SATURDAY);
    const { ann, bo } = w.ctx;
    for (const ctx of [ann, bo]) assert.deepEqual(await changesOf(w, duty, ctx), BETWEEN);
    await pass(w, SUNDAY);
    for (const ctx of [ann, bo]) {
      assert.deepEqual(await changesOf(w, duty, ctx), [...BETWEEN, "overdue due_passed"]);
      assert.equal((await told(w, duty, ctx)).at(-1), "noticed 1");
      assert.deepEqual(await dueNow(w, duty, ctx), { days: [FRIDAY, SATURDAY], why: ["office_lines_open"] });
    }
    assert.equal(rowsHeld(s).length, 3, "one row of each, told to all");
  },

  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where the closed days without the line aren't known a duty is told once as one that may have been due, and never as overdue":
    async (s) => {
      const { w, clerk, desk, duty } = await town(s, false);
      await partOf(w, desk, clerk, captured(w), null);
      await pass(w, THURSDAY);
      // The town may be open on Friday, so it may have been due then.
      await pass(w, SATURDAY);
      const { ann } = w.ctx;
      assert.deepEqual(await changesOf(w, duty, ann), BETWEEN);
      await pass(w, SUNDAY);
      assert.deepEqual(await changesOf(w, duty, ann), BETWEEN);
      assert.equal((await told(w, duty, ann)).at(-1), "noticed 0");
      const days = [FRIDAY, `${SATURDAY}/..`];
      assert.deepEqual(await dueNow(w, duty, ann), { days, why: ["office_lines_unknown"] });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of such a line that one project alone sees, nobody else learns that anything is uncertain": async (s) => {
    const { w, clerk, desk, duty } = await town(s);
    await partOf(w, desk, clerk, captured(w, true), null);
    await pass(w, THURSDAY);
    await pass(w, SATURDAY);
    const { ann, bo } = w.ctx;
    assert.deepEqual(await changesOf(w, duty, ann), BETWEEN);
    assert.deepEqual(await changesOf(w, duty, bo), ["pending first_derived", "overdue due_passed"]);
    await pass(w, SUNDAY);
    assert.deepEqual(await changesOf(w, duty, ann), [...BETWEEN, "overdue due_passed"]);
    assert.deepEqual(await dueNow(w, duty, bo), { days: [FRIDAY], why: [] });
    assert.deepEqual(await dueNow(w, duty, ann), { days: [FRIDAY, SATURDAY], why: ["office_lines_open"] });
  },
});
