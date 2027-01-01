// The lines of a PDF's page by where each stands, for whoever cites one.
import assert from "node:assert/strict";
import type { Extent, Rect } from "@civicsmith/found-passages";
import type { OcrLine } from "@civicsmith/found-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { linesOf, passageText } from "../../contract.ts";
import { one } from "./one.ts";
import { OCR, reading } from "./pieces.ts";
import { value } from "./world.ts";

const AGREEMENT: Rect = [72, 697.5, 140, 709.5];
const PRICE: Rect = [72, 672, 250, 684];
/** Set so close under the price that the two overlap by a point. */
const DUE: Rect = [72, 661, 200, 673];
const LEFT: readonly Rect[] = [
  [72, 700, 120, 712],
  [72, 686, 120, 698],
];
const RIGHT: Rect = [300, 700, 360, 712];
const own = (page: number, text: string, rect: Rect): OcrLine => ({
  text,
  confidence: "none",
  source: { kind: "pdf-page", page, rect, space: "user" },
});

export const Cases = casesObject({
  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  "a rectangle of a page of text reads as the lines that stand in it, and as the page where these don't follow each other":
    async (state, env) => {
      const r = await one(state, env);
      const { w, document, begin, whole, end } = r;
      const id = value(begin("first"));
      const ladder = reading(3);
      const first = "Agreement\n \nThe price is £72,000.\nIt is due in May.";
      const second = "left one\nright one\nleft two";
      const given = ladder.piece({ 0: { words: [first] }, 1: { words: [second] }, 2: { words: [second], by: OCR } });
      const lines = [
        own(0, "Agreement", AGREEMENT),
        own(0, "The price is £72,000.", PRICE),
        own(0, "It is due in May.", DUE),
        own(1, "left one", LEFT[0] as Rect),
        own(1, "right one", RIGHT),
        own(1, "left two", LEFT[1] as Rect),
      ];
      // The same page, scanned, and its lines read by an engine.
      const scanned = lines.slice(3).map((one): OcrLine => {
        return { ...one, confidence: { basis: "engine", value: 0.9 }, source: { ...one.source, page: 2 } };
      });
      whole(id, { ...given, piece: { ...given.piece, lines: [...lines, ...scanned] } });
      value(end(id, ladder.finished()));
      const ofPage = async (page: number) =>
        (await w.done("ann", linesOf, { document, of: { page }, after: null, limit: 50 })).items;
      assert.deepEqual([...(await ofPage(0)), ...(await ofPage(1))], lines);

      const ctx = await w.as("ann");
      const at = (page: number, rect: Rect) => {
        const place: Extent = { kind: "pdf-page", ref: "a region", page, rect, space: "user" };
        const { parts, read, machineRead } = value(passageText(w.text, ctx, document, place));
        assert.equal(machineRead, page === 2);
        return [parts.map(({ text, place }) => [text, (place as { rect?: Rect }).rect ?? null]), read];
      };
      const price = ["The price is £72,000.", PRICE];
      assert.deepEqual(at(0, PRICE), [[price], "whole"], "the line below reaches into it by a hair");
      assert.deepEqual(at(0, [72, 661, 250, 684]), [[price, ["It is due in May.", DUE]], "whole"]);
      // Another reader sets its edges a little otherwise: it is the same line, and no more of it than lies there.
      assert.deepEqual(at(0, [72.2, 672.3, 249.7, 684.2]), [[[price[0], [72.2, 672.3, 249.7, 684]]], "whole"]);
      assert.deepEqual(at(0, [72, 672, 250, 705]), [[price], "in_part"], "the title crosses its edge");
      assert.deepEqual(at(0, [60, 650, 150, 690]), [[[first, null]], "whole"], "no line stands in it whole");
      for (const page of [1, 2]) {
        assert.deepEqual(at(page, [70, 680, 130, 715]), [[[second, null]], "whole"], "another stands between the two");
        assert.deepEqual(at(page, RIGHT), [[["right one", RIGHT]], "whole"]);
      }
    },
});
