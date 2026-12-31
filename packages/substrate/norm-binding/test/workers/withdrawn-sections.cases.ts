// A section that was entered wrongly and withdrawn: what a law imposes by it isn't known to hold, no norm is taken to say
// anything by where its passage stood, and `readNorm` gives it to a member alone, apart from those that stand.
import assert from "node:assert/strict";
import { holdPortion, recordForce, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { binds, readNorm, recordImposition } from "../../contract.ts";
import { act, captured, entity, expunged, norm, on, page, value, type World, whole, world, wrote } from "./support.ts";

const REASON = "That is the passage of the next section.";
/** A law through 2030 with section 5 on its fifth page and 6 on its sixth, and the id of the first; that one requires what an
 *  annex says, where one is given. */
async function law(w: World, citation = "By-law 4", annexes: readonly string[] = []) {
  const doc = captured(w);
  const period = { start: on("2010-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
  const held = await norm(w, { citation, period, held: { state: "text", text: [doc, ...annexes].map(whole) } }, doc);
  const section = async (path: string, at: number, requires: readonly unknown[]) =>
    (await wrote(w, holdPortion, { norm: held.id, path, passage: page(doc, at), requires })).id;
  const five = await section("5", 4, annexes.map(whole));
  await section("6", 5, []);
  return { doc, norm: held.id, five };
}

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "what a law imposes by a section that was withdrawn isn't known to bind while the law is in force; what it imposes by none that is named goes by the law":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const by = await law(w);
      const imposed = async (citation: string, path: string | null, its = by) => {
        const doc = captured(w);
        const period = { start: on("2010-01-01", page(doc, 0)), end: on("2040-12-31", page(doc, 0)) };
        const code = await norm(w, { kind: "standard", citation, period }, doc);
        await wrote(w, recordImposition, {
          ...{ takes: { whole: true }, norm: code.id, body: board, by: { norm: its.norm, path } },
          ...{ cites: page(its.doc, 4), reason: "It says so." },
        });
        return (date: string) => {
          const read = value(binds(w.bindings, w.ctx.ann, { norm: code.id, path: null, body: board, date }));
          return read.answer === "undetermined" ? read.why : read.answer;
        };
      };
      const [named, unnamed] = [await imposed("Harbor code 1", "5"), await imposed("Harbor code 2", null)];
      const both = (date: string) => [named(date), unnamed(date)];
      assert.deepEqual(both("2024-05-01"), ["binds", "binds"]);
      await wrote(w, withdrawFact, { fact: by.five, reason: REASON });
      assert.deepEqual(both("2024-05-01"), ["in_force_undetermined", "binds"]);
      assert.deepEqual(both("2031-01-01"), ["not_recorded", "not_recorded"]);

      // That words of the section are expunged after it was withdrawn makes it no part that speaks again.
      const annex = captured(w);
      const annexed = await law(w, "By-law 9", [annex]);
      const third = await imposed("Harbor code 3", "5", annexed);
      assert.equal(third("2024-05-01"), "binds");
      await wrote(w, withdrawFact, { fact: annexed.five, reason: REASON });
      await expunged(w, annex, { ground: "confidential" });
      assert.equal(third("2024-05-01"), "in_force_undetermined");
    },

  // canon:qczjb6 — What members read of a norm
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  "readNorm lists the sections that stand, and beside them to a member's own call alone those withdrawn, with who did and why, and the force that went with one":
    async (s) => {
      const w = await world(s);
      const by = await law(w);
      const read = async (ctx = w.ctx.ann) => value(await act(w, readNorm, { norm: by.norm }, ctx));
      const force = {
        norm: by.norm,
        path: "5",
        force: "requires",
        cites: page(by.doc, 4),
        detail: null,
        reason: "Shall.",
      };
      const { id: confirmed } = await wrote(w, recordForce, force);
      assert.deepEqual(
        (await read(w.ctx.assistant)).forces.map(({ id }) => id),
        [confirmed],
      );
      const before = await read();
      assert.deepEqual([before.portions.map(({ path }) => path), "withdrawnPortions" in before], [["5", "6"], false]);
      await wrote(w, withdrawFact, { fact: by.five, reason: REASON });
      const { portions, withdrawnPortions = [], forces } = await read();
      assert.deepEqual(
        portions.map(({ path }) => path),
        ["6"],
      );
      assert.deepEqual(
        withdrawnPortions.map(({ id, path, withdrawn }) => [id, path, withdrawn?.by, withdrawn?.reason]),
        [[by.five, "5", w.ctx.ann.caller, REASON]],
      );
      assert.deepEqual(
        forces.map(({ id, withdrawn }) => [id, withdrawn?.reason]),
        [[confirmed, REASON]],
      );
      const toAssistant = await read(w.ctx.assistant);
      assert.deepEqual(toAssistant.forces, []);
      assert.deepEqual(toAssistant.portions, portions);
      assert.ok(!("withdrawnPortions" in toAssistant));
    },
});
