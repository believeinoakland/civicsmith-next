// Whoever reads a workbook is told the cells its results stand in, with what the file holds there, and nobody from whom
// something that those cells may copy is kept.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addWorkbook, bindWorkbookInput, readWorkbook, unbindWorkbookInput } from "../../contract.ts";
import { capture, captured, looked, page, spreadsheet, world, wrote, YEAR } from "./support.ts";

export const Cases = casesObject({
  // canon:fp4kz9 — What the case file holds
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a workbook's read tells the cells its results stand in, those alone that rest on what is tied to a source, and none where cells are kept from the call":
    async (s) => {
      const w = await world(s);
      const gives = (formula: string, number: string) => ({ formula, cached: { number } });
      const rows = [
        [{ number: "100" }, gives("A1+A2", "300")],
        [{ number: "200" }, gives("A2*2", "400")],
      ];
      const book = capture(w, spreadsheet([{ name: "Model", rows }]));
      const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
      const told = async (ctx = w.ctx.ann) => (await looked(w, readWorkbook, { calculation }, ctx)).results;
      const results = (cells: Readonly<Record<string, string>>) => ({
        cells: Object.entries(cells).map(([cell, value]) => ({ sheet: "Model", cell, value })),
        ...{ more: 0, untold: 0, allRead: true },
      });
      // No formula reads either (`areRead`), so each is a result while nothing is tied.
      const both = results({ B1: "300", B2: "400" });
      assert.deepEqual(await told(), both);

      // B1 alone reads the cell tied (`restingOn`).
      const source = { figure: { value: "100", sign: "+", precision: "exact" }, cites: page(captured(w)) };
      const { id } = await wrote(w, bindWorkbookInput, { calculation, sheet: "Model", range: "A1", source });
      const one = results({ B1: "300" });
      assert.deepEqual([await told(), await told(w.ctx.assistant)], [one, one]);

      // `workbookTold`: a passage kept from the assistant, then a text of the workbook's own document.
      w.fakes.kept.set(source.cites.document, () => true);
      assert.deepEqual([await told(), await told(w.ctx.assistant)], [one, null]);
      w.fakes.kept.clear();
      w.fakes.kept.set(w.fakes.captures.get(book)?.document ?? "", () => true);
      assert.deepEqual([await told(), await told(w.ctx.assistant)], [one, null]);
      w.fakes.kept.clear();

      await wrote(w, unbindWorkbookInput, { calculation, binding: id, reason: "The wrong passage." });
      assert.deepEqual(await told(), both, "a tie withdrawn counts no more");
    },
});
