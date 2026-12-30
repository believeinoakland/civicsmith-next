// The edition in force once the act by which a body adopted one ended, or may have: that an adoption that ended decides
// nothing, that no earlier edition comes back by it, and that one replaced by a later edition isn't firmly binding.
import assert from "node:assert/strict";
import { binds, recordAdoption } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { editionAt } from "../../contract.ts";
import {
  captured,
  entity,
  norm,
  on,
  page,
  standard,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const bound = (day: string | null, doc: string) => (day === null ? UNSTATED : on(day, page(doc, 0)));

/** Has a body adopt an edition, from a day on, by an act of its own that stands to the last day given; answers the
 *  adoption's id. */
async function adopts(w: World, body: string, code: Norm, from: string, end: string | null = null, citation?: string) {
  const doc = captured(w);
  const period = { start: bound("2020-01-01", doc), end: bound(end, doc) };
  const act = await norm(w, { issuer: { entity: body }, citation: citation ?? `Resolution of ${doc}`, period }, doc);
  const { edition } = code.detail as { edition: string };
  const adopted = await wrote(w, recordAdoption, {
    takes: { whole: true },
    ...{ norm: code.id, body: null, act: { norm: act.id }, cites: whole(doc), from: { date: from } },
    detail: { edition, localAmendments: [], mode: "by_reference" },
    reason: "The board adopted it.",
  });
  return adopted.id;
}

export const Cases = casesObject({
  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption that ended decides nothing and brings no earlier edition back, one that may have ended leaves it open, and the last to start decides though it is of an older edition":
    async (s) => {
      const w = await world(s);
      const code = async (edition: string) => {
        const doc = captured(w);
        const period = { start: bound("2010-01-01", doc), end: bound("2030-12-31", doc) };
        return standard(w, { edition }, { citation: `MHS 101-${edition}`, period }, doc);
      };
      const [older, newer] = [await code("2020"), await code("2023")];
      const at = (body: string, date: string) => {
        const read = value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: body as never, date }));
        return read.answer === "edition" ? read.edition : [read.why, read.adoptions];
      };
      const binding = (body: string, its: Norm, date: string) => {
        const read = value(binds(w.bindings, w.ctx.ann, { path: null, norm: its.id, body: body as never, date }));
        return read.answer === "undetermined" ? read.why : read.answer;
      };

      const alone = await entity(w);
      await adopts(w, alone, older, "2021-07-01", "2024-12-31");
      assert.deepEqual([at(alone, "2024-12-31"), at(alone, "2025-01-01")], ["2020", ["none_decides", []]]);

      const board = await entity(w);
      const first = await adopts(w, board, older, "2021-07-01");
      await adopts(w, board, newer, "2024-03-01", "2024-12-31");
      assert.deepEqual([at(board, "2024-02-29"), at(board, "2024-03-01")], ["2020", "2023"]);
      assert.deepEqual(at(board, "2025-01-01"), ["end_undetermined", [first]]);
      const days = ["2024-02-29", "2024-03-01", "2025-01-01"];
      assert.deepEqual(
        days.map((day) => [binding(board, older, day), binding(board, newer, day)]),
        [
          ["binds", "not_recorded"],
          ["adoption_undetermined", "binds"],
          ["adoption_undetermined", "not_recorded"],
        ],
      );

      const port = await entity(w);
      const revised = await adopts(w, port, newer, "2021-07-01", null, "P.E.B.L. § 40");
      const doc = captured(w);
      const period = { start: bound("2024-03-01", doc), end: bound(null, doc) };
      await norm(w, { issuer: { entity: port }, citation: "P.E.B.L. § 40", period }, doc);
      assert.deepEqual([at(port, "2024-02-29"), at(port, "2024-03-01")], ["2023", ["end_undetermined", [revised]]]);

      const back = await entity(w);
      await adopts(w, back, newer, "2021-07-01");
      await adopts(w, back, older, "2024-03-01");
      assert.deepEqual([at(back, "2024-02-29"), at(back, "2024-03-01")], ["2023", "2020"]);
      assert.deepEqual(
        [newer, older].map((one) => binding(back, one, "2024-03-01")),
        ["adoption_undetermined", "binds"],
      );
    },
});
