// Where the lines of a page's text stand: as the engine's reading tells it, and as the client takes it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type PageText, pdfWorker } from "../contract.ts";
import { readPages } from "../src/read.ts";
import { pdfOf } from "./workers/pdf.ts";

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("each line that the engine reads has the rectangle it stands in, a turned one the box around it", async () => {
  const shows = "BT /F1 10 Tf 72 700 Td (first ) Tj 0 -14 Td (last) Tj 0 1 -1 0 300 100 Tm (first) Tj ET";
  const file = pdfOf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [4 0 R] /Count 1 >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents 5 0 R >>",
    new TextEncoder().encode(shows),
  ]);
  const read = await readPages(
    async (room) => ({ bytes: new Uint8Array([...file, ...new Uint8Array(room)]), kept: file.length }),
    {
      from: 0,
      count: null,
    },
  );
  assert.ok(typeof read !== "string");
  // By the widths of Helvetica, "first" is 1.611 times its size long and "last" 1.556 times.
  assert.deepEqual(read.pages, [
    {
      page: 0,
      text: "first\nlast\nfirst",
      lines: [
        [72, 697.5, 88.11, 707.5],
        [72, 683.5, 87.56, 693.5],
        [292.5, 100, 302.5, 116.11],
      ],
      unread: null,
      undetermined: 0,
    },
  ]);
});

test("places that aren't those of the lines beside them are never passed on", async () => {
  const place = [72, 697.5, 88.11, 707.5] as const;
  const takes = async (lines: unknown): Promise<PageText["lines"] | "refused"> => {
    const pages = [{ page: 0, text: "first\n \nlast", lines, unread: null, undetermined: 0 }];
    const answer = { ok: true, build: "1.2.3", pageCount: 1, from: 0, pages, cutShort: false };
    const binding = { fetch: async () => ({ status: 200, json: async () => structuredClone(answer) }) };
    const read = await pdfWorker(binding).readText({ key: "oakland/captured/a", digest: "a".repeat(64) });
    return read.ok ? read.pages[0]?.lines : "refused";
  };
  assert.deepEqual(await takes([place, null, place]), [place, null, place]);
  // A worker of an earlier build tells of none.
  assert.equal(await takes(undefined), undefined);
  for (const lines of [
    [place, null],
    [place, place, place],
    [place, null, null],
    [place, null, [72, 697.5, 88.11]],
  ])
    assert.equal(await takes(lines), "refused", JSON.stringify(lines));
});
