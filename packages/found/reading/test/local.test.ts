import assert from "node:assert/strict";
import { test } from "node:test";
import { openDocument } from "@civicsmith/found-formats";
import type { RangeSource } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import {
  type LocalReader,
  type LocalStep,
  localReader,
  nextStep,
  type PagesStep,
  type PieceStep,
} from "../contract.ts";
import { answered, begun, heldRecords, heldUnits, textOf, told } from "./machine-support.ts";

const latin = (text: string): Uint8Array => new Uint8Array(Buffer.from(text, "latin1"));

/** A PDF of these pages, each one line in a font whose codes are its characters. */
function pdfOf(pages: readonly string[]): Uint8Array {
  const map =
    "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange " +
    "1 beginbfrange <20> <7E> <0020> endbfrange end";
  const stream = (data: string): string => `<< /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + 2 * i} 0 R`).join(" ")}] >>`,
    `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${"500 ".repeat(95)}] /ToUnicode 4 0 R >>`,
    stream(map),
    ...pages.flatMap((text, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 3 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`,
      stream(`BT /F1 12 Tf 50 700 Td (${text}) Tj ET`),
    ]),
  ];
  const body = objects.map((object, i) => `${i + 1} 0 obj\n${object}\nendobj\n`).join("");
  return latin(`%PDF-1.7\n${body}trailer\n<< /Root 1 0 R >>\n%%EOF\n`);
}

/** The file served by ranges, noting each read. */
const served = (bytes: Uint8Array, reads: [number, number][] = []): RangeSource => ({
  size: bytes.length,
  read: async (offset, length) => {
    reads.push([offset, length]);
    return bytes.slice(offset, offset + length);
  },
});

const pagesStep = (from: number, count: number): PagesStep => ({
  ask: "pages",
  needs: { bytes: "whole" },
  from,
  count,
  maxBytes: readBounds.reading.pdf_range_bytes.standard,
});
const wholeReads = (reads: readonly [number, number][], size: number): number =>
  reads.filter(([, length]) => length === size).length;

test("a PDF is read to its end from the file alone, by the steps the reading asks for", async () => {
  const texts = Array.from({ length: 103 }, (_, i) => `Item ${i} heard`);
  const bytes = pdfOf(texts);
  const reads: [number, number][] = [];
  let yields = 0;
  const reader = localReader(served(bytes, reads), {
    yieldNow: () => {
      yields++;
    },
  });
  let state = begun(told({ size: bytes.length }));
  const pieces = [];
  for (let i = 0; i < 20; i++) {
    const step = nextStep(state);
    if (step.ask === "nothing") break;
    if (step.ask === "land") {
      pieces.push(step.piece);
      state = await answered(state, { to: "land", n: step.piece.n });
    } else {
      state = await answered(state, await reader.answer(step as LocalStep));
      // Telling what the file is reads its ends, which are all of a file this small.
      if (step.ask === "format") reads.length = 0;
    }
  }
  const done = nextStep(state);
  assert.ok(done.ask === "nothing");
  assert.equal(done.finished.completeness, "whole");
  assert.deepEqual(
    textOf(heldUnits(pieces)),
    texts.map((text, i) => [i, text]),
  );
  assert.equal(heldRecords(pieces).length, 103);
  assert.equal(wholeReads(reads, bytes.length), 1, "the file is read whole once for both ranges");
  assert.ok(yields > 0);
});

test("the document kept open is let go when asked and at its last page, and opens again when next asked", async () => {
  const bytes = pdfOf(["one", "two", "three"]);
  const reads: [number, number][] = [];
  const reader = localReader(served(bytes, reads));
  const read = async (from: number) => {
    const { answer } = (await reader.answer(pagesStep(from, 1))) as { answer: { ok: boolean } };
    assert.ok(answer.ok);
    return wholeReads(reads, bytes.length);
  };
  assert.equal(await read(0), 1);
  assert.equal(await read(1), 1);
  reader.release();
  assert.equal(await read(0), 2);
  assert.equal(await read(2), 2, "the last page");
  assert.equal(await read(0), 3);
  const asked = reader.answer(pagesStep(0, 1));
  reader.release();
  assert.ok((await asked).to === "pages", "a release does not cut short what is being read");
});

test("steps asked for at once are answered in turn, over one opened document", async () => {
  const bytes = pdfOf(["one", "two", "three"]);
  const reads: [number, number][] = [];
  const reader = localReader(served(bytes, reads));
  const answers = await Promise.all([0, 1].map((from) => reader.answer(pagesStep(from, 1))));
  assert.deepEqual(
    answers.map((of) =>
      of.to === "pages" && of.answer.ok && "range" in of.answer ? of.answer.range.text.pages[0]?.text : null,
    ),
    ["one", "two"],
  );
  assert.equal(wholeReads(reads, bytes.length), 1);
});

const pieceStep = (format: PieceStep["format"], charset: string | null = null): PieceStep => ({
  ask: "piece",
  needs: { bytes: "ranges" },
  format,
  charset,
  cursor: null,
  budget: {},
});

test("a document's piece is what its own reader gives, with its head and what it holds beside its text", async () => {
  const bytes = latin("First line.\n\nSecond line.\n");
  const { to, answer } = (await localReader(bytes).answer(pieceStep("text"))) as Extract<
    Awaited<ReturnType<LocalReader["answer"]>>,
    { readonly to: "piece" }
  >;
  assert.equal(to, "piece");
  const opened = await openDocument(bytes, "text", { charset: null });
  if (!opened.ok) return assert.deepEqual(answer, opened);
  assert.deepEqual(answer, {
    ok: true,
    head: opened.head,
    structure: await opened.structure(),
    piece: await opened.units(null, {}),
  });
});

test("a refusal of the file's own is given as its reader gives it", async () => {
  const answer = async (bytes: Uint8Array, step: LocalStep) =>
    (await localReader(bytes).answer(step)) as { answer: unknown };
  assert.deepEqual((await answer(latin("no pdf"), pagesStep(0, 1))).answer, { ok: false, code: "not-a-pdf" });
  assert.deepEqual(
    (await answer(latin(""), { ask: "format", needs: { bytes: "ranges" }, declaredType: null })).answer,
    {
      ok: false,
      code: "empty",
    },
  );
  assert.deepEqual((await answer(latin("%PDF-1.7 not a docx"), pieceStep("docx"))).answer, {
    ok: false,
    code: "format-differs",
    detail: "pdf",
  });
});

test("a source that does not give the file, or one over a PDF's limit, is a failure and never a rejection", async () => {
  const ask = async (source: RangeSource, step: LocalStep = pagesStep(0, 1)) =>
    ((await localReader(source).answer(step)) as { answer: unknown }).answer;
  const lost = { ok: false, code: "source-unreadable", again: true, ended: false };
  assert.deepEqual(await ask({ size: 9, read: () => Promise.reject(new Error("gone")) }), lost);
  assert.deepEqual(await ask({ size: 9, read: () => new Uint8Array(3) }), lost);
  const { standard } = readBounds.pdf.bytes;
  assert.deepEqual(await ask({ size: standard + 1, read: () => assert.fail("read") }), {
    ok: false,
    code: "limit.pdf.bytes",
    again: false,
    ended: false,
  });
  const broken = {
    get size(): number {
      throw new Error("defect");
    },
    read: () => new Uint8Array(0),
  };
  assert.deepEqual(await ask(broken), { ok: false, code: "reader-failed", again: false, ended: false });
});
