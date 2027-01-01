// An office whose holder has no stated end: whose it was is known up to a day, and from then on is told as not certain.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type HolderAt, holderAt } from "../../contract.ts";
import { days, document, entity, line, looked, onPage, type World, world } from "./support.ts";

/** What an office's holder reads as on a day: whose it is, or why that isn't known, and who began and has no end. */
async function heldOn(w: World, office: string, at: string, ctx = w.ctx.ann) {
  const held = await looked<unknown, HolderAt, string>(w, holderAt, { office, at }, ctx);
  if (held.holder !== null) return held.holder;
  if (held.undetermined !== "end_unstated") return held.undetermined;
  return held.begun.map(({ id, from, valid }) => [id, "entity" in from ? from.entity : null, valid.valid.from]);
}

export const Cases = casesObject({
  // canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  // canon:8ghvb1 — Undetermined is a first-class answer
  "who began to hold an office and has no stated end is named as not certain from that day on, one or several, and never before it":
    async (s) => {
      const w = await world(s);
      const [tobias, ann, kim] = [
        await entity(w, "person", "Tobias Fenn"),
        await entity(w, "person", "Ann Roe"),
        await entity(w, "person", "Kim Ray"),
      ];
      const office = await entity(w, "office", "Harbour Master");
      const closed = await line(w, kim, office, { valid: days("2010-01-01", "2012-12-31") });
      assert.equal(await heldOn(w, office, "2026-06-01"), "no_line_covers");
      const first = await line(w, tobias, office, { valid: days("2024-04-01", null) });
      assert.deepEqual(await heldOn(w, office, "2026-06-01"), [[first, tobias, "2024-04-01"]]);
      assert.deepEqual(await heldOn(w, office, "2024-04-01"), [[first, tobias, "2024-04-01"]]);
      assert.equal(await heldOn(w, office, "2024-03-31"), "no_line_covers");
      const second = await line(w, ann, office, { valid: days("2020-03-01", null) });
      assert.deepEqual(await heldOn(w, office, "2026-06-01"), [
        [first, tobias, "2024-04-01"],
        [second, ann, "2020-03-01"],
      ]);
      const held = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: "2026-06-01" });
      assert.deepEqual("lines" in held ? held.lines : null, [first, second, closed]);
      // One that covers the day beside one that may, and one of no stated start, leave more open than an end.
      await line(w, kim, office, { valid: days("2026-01-01", "2026-12-31") });
      assert.equal(await heldOn(w, office, "2026-06-01"), "line_undetermined");
      await line(w, kim, office, { valid: days(null, null) });
      assert.equal(await heldOn(w, office, "2025-06-01"), "line_undetermined");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "who began to hold an office is told only to whoever may see the document that says so": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Tobias Fenn");
    const office = await entity(w, "office", "Harbour Master");
    const said = { basis: { passage: onPage(document(w, true)) }, valid: days("2024-04-01", null) };
    const held = await line(w, person, office, said);
    assert.deepEqual(await heldOn(w, office, "2026-06-01"), [[held, person, "2024-04-01"]]);
    assert.equal(await heldOn(w, office, "2026-06-01", w.ctx.bo), "no_line_covers");
  },
});
