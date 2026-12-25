import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { openDocument } from "@civicsmith/found-formats";
import { crc32, type RangeSource } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import {
  type LocalReader,
  type LocalStep,
  localReader,
  nextStep,
  type PagesStep,
  type PieceStep,
  type ReadingPiece,
} from "../contract.ts";
import {
  answered,
  begun,
  failed,
  heldRecords,
  heldUnits,
  stored,
  textOf,
  told,
  workerRead,
} from "./machine-support.ts";

const latin = (text: string): Uint8Array => new Uint8Array(Buffer.from(text, "latin1"));

/** A PDF of these pages, each one line in a font whose codes are its characters; `more` adds to its catalog, its first
 *  page, that page's content, its trailer and its objects, which follow the pages'. */
function pdfOf(
  pages: readonly string[],
  more: {
    readonly catalog?: string;
    readonly page?: string;
    readonly content?: string;
    readonly trailer?: string;
    readonly objects?: readonly string[];
  } = {},
): Uint8Array {
  const map =
    "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange " +
    "1 beginbfrange <20> <7E> <0020> endbfrange end";
  const stream = (data: string): string => `<< /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const objects = [
    `<< /Type /Catalog /Pages 2 0 R ${more.catalog ?? ""} >>`,
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + 2 * i} 0 R`).join(" ")}] >>`,
    `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${"500 ".repeat(95)}] /ToUnicode 4 0 R >>`,
    stream(map),
    ...pages.flatMap((text, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 3 0 R >> >> /Contents ${6 + 2 * i} 0 R ${i === 0 ? (more.page ?? "") : ""} >>`,
      stream(`BT /F1 12 Tf 50 700 Td (${text}) Tj ET ${i === 0 ? (more.content ?? "") : ""}`),
    ]),
    ...(more.objects ?? []),
  ];
  const body = objects.map((object, i) => `${i + 1} 0 obj\n${object}\nendobj\n`).join("");
  return latin(`%PDF-1.7\n${body}trailer\n<< /Root 1 0 R ${more.trailer ?? ""} >>\n%%EOF\n`);
}

/** A ZIP of these parts, stored. */
function zipOf(parts: readonly (readonly [string, string])[]): Uint8Array {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const [name, text] of parts) {
    const data = Buffer.from(text);
    const shared = Buffer.alloc(26);
    shared.writeUInt16LE(20, 0);
    shared.writeUInt16LE(0x21, 8);
    shared.writeUInt32LE(crc32(data), 10);
    shared.writeUInt32LE(data.length, 14);
    shared.writeUInt32LE(data.length, 18);
    shared.writeUInt16LE(name.length, 22);
    const end = Buffer.alloc(14);
    end.writeUInt32LE(at, 10);
    const entry = [Buffer.from("PK\x03\x04"), shared, Buffer.from(name), data];
    local.push(...entry);
    central.push(Buffer.from("PK\x01\x02\x14\x00"), shared, end, Buffer.from(name));
    at += entry.reduce((n, of) => n + of.length, 0);
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  end.writeUInt16LE(parts.length, 8);
  end.writeUInt16LE(parts.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...local, directory, end]));
}

/** A Word document of one paragraph making this many links, and the names they lead to. */
function docxOfLinks(count: number): { readonly bytes: Uint8Array; readonly targets: readonly string[] } {
  const targets = Array.from({ length: count }, (_, i) => `b${i}`);
  const links = targets.map((name) => `<w:hyperlink w:anchor="${name}"><w:r><w:t>x</w:t></w:r></w:hyperlink>`);
  const types = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
  const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
  const bytes = zipOf([
    [
      "[Content_Types].xml",
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${types}"/></Types>`,
    ],
    [
      "_rels/.rels",
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${office}" Target="word/document.xml"/></Relationships>`,
    ],
    [
      "word/document.xml",
      `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p>${links.join("")}</w:p></w:body></w:document>`,
    ],
  ]);
  return { bytes, targets };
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
    structure: await opened.structurePiece(null, {}),
    piece: await opened.units(null, {}),
  });
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a document that holds more beside its text than one piece is read to its end, every item once", async () => {
  const links = readBounds.reading.piece_units.standard + 10;
  const { bytes, targets } = docxOfLinks(links);
  const reader = localReader(served(bytes));
  let state = begun(told({ size: bytes.length }));
  const pieces: ReadingPiece[] = [];
  const asks: string[] = [];
  let step = nextStep(state);
  for (; step.ask !== "nothing" && asks.length < 40; step = nextStep(state)) {
    asks.push(step.ask);
    if (step.ask === "land") pieces.push(step.piece);
    state = await answered(
      state,
      step.ask === "land" ? { to: "land", n: step.piece.n } : await reader.answer(step as LocalStep),
    );
  }
  assert.ok(step.ask === "nothing", asks.join());
  assert.equal(step.finished.completeness, "whole");
  assert.ok(asks.filter((ask) => ask === "structure").length >= 1, asks.join());
  const held = pieces.flatMap(({ structure }) => (structure === null ? [] : [structure]));
  assert.deepEqual(
    held.flatMap((of) =>
      of.ok
        ? of.lists.links.map((link) => (link.partition === "undetermined" ? link.target : null))
        : assert.fail(of.code),
    ),
    targets,
  );
  assert.deepEqual(
    held.map((of) => of.ok && of.end !== null),
    held.map((_, i) => i === held.length - 1),
  );
  assert.equal(step.finished.facts?.paragraphs, 1);
  // The document is kept open for what is left of its structure, and let go when that is read.
  const reads: [number, number][] = [];
  const kept = localReader(served(bytes, reads));
  const first = await kept.answer({ ...pieceStep("docx"), budget: { units: links } });
  assert.ok(first.to === "piece" && first.answer.ok && "structure" in first.answer && first.answer.structure?.ok);
  const { next } = first.answer.structure;
  assert.ok(next !== null && first.answer.piece.next === null);
  const directory = ([offset, length]: [number, number]): boolean => offset + length === bytes.length;
  const opened = reads.filter(directory).length;
  const rest = { ...pieceStep("docx"), ask: "structure", cursor: next } as const;
  assert.ok((await kept.answer(rest)).to === "structure");
  assert.equal(reads.filter(directory).length, opened);
  await kept.answer(rest);
  assert.ok(reads.filter(directory).length > opened);
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:8k2bkb — The forms content takes
test("a PDF's links, attached files, active parts and properties come once, with what was not looked for", async () => {
  // Read through, the PDF worker ending on more than a page at once, so that both pages are asked for a second time.
  const beside = async (bytes: Uint8Array) => {
    const reader = localReader(served(bytes));
    let state = begun(told({ size: bytes.length }));
    const pieces: ReadingPiece[] = [];
    const asks: string[] = [];
    for (let step = nextStep(state); step.ask !== "nothing"; step = nextStep(state)) {
      asks.push("from" in step ? `${step.ask} ${step.from}+${step.count}` : step.ask);
      assert.ok(asks.length < 40, asks.join());
      if (step.ask === "land") pieces.push(step.piece);
      state = stored(
        await answered(
          state,
          step.ask === "land"
            ? { to: "land", n: step.piece.n }
            : step.ask === "pdf-worker"
              ? { to: "pdf-worker", answer: step.count > 1 ? failed({ ended: true }) : workerRead(step) }
              : await reader.answer(step as LocalStep),
        ),
      );
    }
    const held = pieces.flatMap(({ structure }) => (structure === null ? [] : [structure]));
    const read = held.map((of) => (of.ok ? of : assert.fail(of.code)));
    assert.deepEqual(
      read.map(({ end }) => end !== null),
      read.map((_, i) => i === read.length - 1),
    );
    return {
      asks,
      links: read.flatMap(({ lists }) => lists.links),
      active: read.flatMap(({ lists }) => lists.active),
      properties: read.at(-1)?.end?.properties,
      unestablished: read.at(-1)?.end?.unestablished,
    };
  };
  const more = {
    catalog:
      "/OpenAction << /S /JavaScript /JS (app.alert\\(1\\)) >> /Names << /EmbeddedFiles << /Names [(a.txt) 10 0 R] >> >>",
    page: "/Annots [9 0 R]",
    // Text in a font that the page does not have.
    content: "BT /F9 12 Tf 50 600 Td (x) Tj (y) Tj (z) Tj (x) Tj (y) Tj (z) Tj (x) Tj (y) Tj (z) Tj ET",
    objects: [
      "<< /Type /Annot /Subtype /Link /Rect [40 690 200 720] /A << /S /URI /URI (https://port-ellery.example/a) >> >>",
      "<< /Type /Filespec /F (a.txt) /EF << /F 11 0 R >> >>",
      "<< /Type /EmbeddedFile /Length 5 >>\nstream\nhello\nendstream",
      "<< /Title (Agenda) /Author (Clerk) /CreationDate (D:20260131120000Z) >>",
    ],
    trailer: "/Info 12 0 R",
  };
  const open = await beside(pdfOf(["a", "b"], more));
  assert.deepEqual(
    open.asks.filter((ask) => ask.startsWith("pages")),
    ["pages 0+100", "pages 0+1", "pages 1+1"],
  );
  assert.deepEqual(open.links, [
    {
      from: { kind: "pdf-page", ref: "page 1", page: 0, rect: [40, 690, 200, 720], space: "user" },
      partition: "deferred",
      url: "https://port-ellery.example/a",
    },
    {
      from: null,
      partition: "intra",
      sha256: createHash("sha256").update("hello").digest("hex"),
      part: "a.txt",
      name: "a.txt",
    },
  ]);
  assert.deepEqual(open.active, [
    { kind: "open-action", part: "1/OpenAction" },
    { kind: "javascript", part: "1/S" },
    { kind: "embedded-file", part: "1/Names" },
  ]);
  const said = { creator: "Clerk", created: "D:20260131120000Z", title: "Agenda" };
  assert.deepEqual(open.properties, { ...said, lastModifiedBy: null, modified: null, revision: null });
  const never = ["tables", "named", "images", "envelope"];
  assert.deepEqual(open.unestablished, never);

  const encrypted = `${more.trailer} /Encrypt << /Filter /Standard /V 1 /R 2 /O (o) /U (u) /P -4 >>`;
  const closed = await beside(pdfOf(["a", "b"], { ...more, trailer: encrypted }));
  assert.deepEqual([closed.links, closed.properties], [[], null]);
  assert.deepEqual(closed.active, [...open.active, { kind: "unread", part: "", code: "encrypted" }]);
  assert.deepEqual(closed.unestablished, [...never, "links"]);

  // What the file says is there and no reader finds is not told as none.
  for (const lost of [
    { page: "/Annots 99 0 R" },
    { page: "/Annots [99 0 R]" },
    { catalog: "/Names << /EmbeddedFiles 99 0 R >>" },
  ])
    assert.deepEqual((await beside(pdfOf(["a", "b"], lost))).unestablished, [...never, "links"]);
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
  const lost = { ok: false, code: "source-unreadable", again: true, ended: false, unavailable: true };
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
