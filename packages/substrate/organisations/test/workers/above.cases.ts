// What the packages above read here in the middle of their own work.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareTie,
  expunge,
  linesAboveMark,
  linesConcerning,
  linesMark,
  peopleWithLines,
  sectorsFor,
  setSector,
  withdrawLine,
} from "../../contract.ts";
import { document, entity, line, onPage, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "the people lines lead from, a page at a time, an entity's lines and the sector that governs are read as the call may see them":
    async (s) => {
      const w = await world(s);
      const town = await entity(w, "body", "Town of Harbor");
      const [pat, kim, xan] = [
        await entity(w, "person", "Pat Lee"),
        await entity(w, "person", "Kim Ray"),
        await entity(w, "person", "Xan Moss"),
      ];
      await line(w, town, await entity(w, "institution", "Paving Co"), { kind: "contracts_with", capacity: null });
      const basis = { passage: onPage(document(w, true)) };
      const [first, second] = [await line(w, pat, town), await line(w, pat, town, { capacity: "elected" })];
      const hidden = await line(w, kim, town, { basis });
      const gone = await line(w, xan, town);
      await wrote(w, withdrawLine, { line: gone, reason: "Misread." });
      await wrote(w, declareTie, {
        entity: town,
        kind: "holds",
        capacity: "employee",
        note: "Mine.",
        attribution: "team",
      });
      const { ann, bo } = w.ctx;
      const begun = value(peopleWithLines(w.organisations, ann, null, 1));
      assert.deepEqual(begun, { items: [pat], next: pat });
      assert.deepEqual(value(peopleWithLines(w.organisations, ann, begun.next, 1)), { items: [kim], next: null });
      assert.deepEqual(value(peopleWithLines(w.organisations, bo, null, 1)), { items: [pat], next: null });
      refusedWith(peopleWithLines(w.organisations, ann, "Pat", 1), "position_malformed");
      refusedWith(peopleWithLines(w.organisations, ann, null, 1001), "arguments_malformed");
      const read = value(linesConcerning(w.organisations, bo, town, ["holds"], "to", null, 1));
      assert.deepEqual([read.lines.map(({ id }) => id), read.more], [[first], true]);
      const both = value(linesConcerning(w.organisations, bo, town, ["holds"], "both", null, 2));
      assert.deepEqual([both.lines.map(({ id }) => id), both.more], [[first, second], false]);
      const rest = value(linesConcerning(w.organisations, ann, town, ["holds"], "to", first, 1));
      assert.deepEqual([rest.lines.map(({ id }) => id), rest.more], [[second], true]);
      refusedWith(linesConcerning(w.organisations, bo, town, ["holds"], "to", hidden, 1), "position_malformed");
      refusedWith(linesConcerning(w.organisations, bo, town, ["holds"], "to", null, 0), "arguments_malformed");
      const sectors = (ctx: typeof ann) => sectorsFor(w.organisations, ctx, town).map(({ sector }) => sector);
      assert.deepEqual(sectors(ann), []);
      await wrote(w, setSector, { entity: town, sector: "government", basis: null });
      await wrote(w, setSector, { entity: town, sector: "nonprofit", basis: basis.passage });
      assert.deepEqual(sectors(ann), ["nonprofit", "government"]);
      assert.deepEqual(sectors(bo), ["government"], "those that Bo may see");
    },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "the mark of the lines moves as one is recorded, withdrawn or expunged or a sector is set, and never by a tie":
    async (s) => {
      const w = await world(s);
      const [pat, town] = [await entity(w, "person", "Pat Lee"), await entity(w, "body", "Town of Harbor")];
      const marks = [linesMark(w.organisations)];
      const moved = async (act: Promise<unknown>) => {
        await act;
        const mark = linesMark(w.organisations);
        const isNew = !marks.includes(mark);
        marks.push(mark);
        return isNew;
      };
      const post = await line(w, pat, town);
      assert.ok(await moved(Promise.resolve()));
      assert.ok(await moved(wrote(w, setSector, { entity: town, sector: "government", basis: null })));
      assert.ok(await moved(wrote(w, withdrawLine, { line: post, reason: "Misread." })));
      assert.ok(await moved(wrote(w, expunge, { item: { line: post }, ground: { ground: "unlawful_to_hold" } })));
      const mine = { entity: town, kind: "holds", capacity: "employee", note: "Mine.", attribution: "team" };
      const { line: tie } = await wrote(w, declareTie, mine);
      await wrote(w, expunge, { item: { line: tie }, ground: { ground: "unlawful_to_hold" } });
      assert.ok(!(await moved(Promise.resolve())));
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "the mark of the lines that put a body under another tells of one recorded and withdrawn between two looks, and of no other body's":
    async (s) => {
      const w = await world(s);
      const [port, town, firm] = [
        await entity(w, "body", "Port of Harbor"),
        await entity(w, "body", "Town of Harbor"),
        await entity(w, "institution", "Paving Co"),
      ];
      const marks = [linesAboveMark(w.organisations, port)];
      const moved = () => {
        const mark = linesAboveMark(w.organisations, port);
        const isNew = !marks.includes(mark);
        marks.push(mark);
        return isNew;
      };
      const under = { kind: "part_of", capacity: null };
      const over = linesAboveMark(w.organisations, town);
      const brief = await line(w, port, town, under);
      await wrote(w, withdrawLine, { line: brief, reason: "Misread." });
      assert.ok(moved());
      await wrote(w, expunge, { item: { line: brief }, ground: { ground: "unlawful_to_hold" } });
      assert.ok(moved());
      await line(w, port, firm, { kind: "contracts_with", capacity: null });
      await line(w, firm, port, { ...under, kind: "acts_for" });
      assert.ok(!moved(), "neither puts the port under another");
      assert.equal(linesAboveMark(w.organisations, town), over, "nor does a line that leads to a body move its mark");
    },
});
