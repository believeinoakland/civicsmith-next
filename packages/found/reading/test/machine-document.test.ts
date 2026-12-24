import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type DocumentHead,
  type FormatKey,
  type StructureCursor,
  type StructurePiece,
  type Unit,
  type UnitKind,
  type UnitsCursor,
  type UnitsPiece,
  type Unread,
  type UnreadCode,
} from "@civicsmith/found-formats";
import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import { flattenText } from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import {
  answerStep,
  nextStep,
  type PieceAnswer,
  type PieceStep,
  type ReadingInput,
  type StructureStep,
} from "../contract.ts";
import { answered, begun, detected, drive, failed, type Readers, told } from "./machine-support.ts";

const unit = (seq: number, text: string, place: Extent, kind: UnitKind = "body"): Unit => ({
  seq,
  kind,
  place,
  text,
  lead: "",
  words: text.split(/\s+/).filter(Boolean).length,
  hidden: false,
  level: null,
  cell: null,
  anchor: null,
  lineRows: null,
});
const para = (n: number, text: string, run?: number): Unit =>
  unit(n, text, {
    kind: "doc-para",
    ref: `paragraph ${n + 1}`,
    para: n,
    ...(run === undefined ? {} : { run }),
  } as Extent);

const facts = (more: Partial<DocumentFacts> = {}): DocumentFacts => ({
  container: "word-processing",
  pages: null,
  pageBoxes: null,
  paragraphs: 4,
  slides: null,
  shapes: null,
  tables: 0,
  sheets: null,
  parts: ["word/footnotes.xml"],
  pageImages: null,
  ...more,
});
const lists = { tables: [], named: [], images: [], links: [], envelope: [], active: [], unread: [] };
/** A structure of one piece. */
const structure = (of: DocumentFacts = facts()) =>
  ({
    ok: true,
    lists,
    next: null,
    end: { facts: of, imagesWhy: null, properties: null, unestablished: [] },
  }) as const satisfies StructurePiece;
const landedOf = ({ next: _, ...read }: StructurePiece) => read;
const headOf = (format: DocumentHead["format"], head: string | null = null): DocumentHead => ({
  format,
  variant: null,
  title: "Minutes",
  dialect: null,
  encoding: null,
  head,
});

/** A document of these pieces, 100 bytes each. */
const documentOf = (
  format: DocumentHead["format"],
  pieces: readonly {
    readonly units: readonly Unit[];
    readonly unread?: readonly Pick<Unread, "code" | "textLost">[];
  }[],
  { head = headOf(format), holds = structure() as PieceAnswer["structure"], totals = {} } = {},
): Readers => ({
  format: () => detected(format),
  piece: ({ cursor }): PieceAnswer => {
    const at = cursor === null ? 0 : Number(cursor);
    const { units, unread = [] } = pieces[at] ?? assert.fail();
    const last = at === pieces.length - 1;
    const words = pieces.flatMap((of) => of.units).reduce((n, of) => n + of.words, 0);
    const piece: UnitsPiece = {
      ok: true,
      units,
      next: last ? null : (`${at + 1}` as UnitsCursor),
      through: (at + 1) * 100,
      total: pieces.length * 100,
      unread: unread.map(({ code, textLost }) => ({
        ...{ code, textLost, apart: false, misses: [] },
        ...{ part: null, at: null, detail: null, count: null },
      })),
      totals: last ? { paragraphs: 4, rows: null, words, setAside: 0, ...totals } : null,
    };
    return { ok: true, head: at === 0 ? head : null, structure: at === 0 ? holds : null, piece };
  },
});

const three = [
  { units: [para(0, "one two"), para(1, "three")] },
  { units: [para(2, "four")] },
  { units: [para(3, "five")] },
];

test("a document is read a piece at a time, each landed, and finishes with the counts its reader gave", async () => {
  const { pieces, finished, asks } = await drive(told(), documentOf("docx", three));
  assert.deepEqual(asks, ["format", "piece", "piece", "piece"]);
  assert.deepEqual(
    pieces.map((piece) => [
      piece.units.map(({ seq }) => seq),
      piece.progress.read,
      piece.progress.total,
      piece.counters.written,
    ]),
    [
      [[0, 1], 100, 300, 2],
      [[2], 200, 300, 3],
      [[3], 300, 300, 4],
    ],
  );
  assert.deepEqual(pieces[0]?.first, {
    detection: detected("docx"),
    title: "Minutes",
    head: headOf("docx"),
    pageCount: null,
    notes: [],
  });
  assert.deepEqual(
    pieces.map((piece) => piece.structure),
    [landedOf(structure()), null, null],
  );
  assert.deepEqual(pieces[0]?.classify, {
    text: {
      paragraphs: [
        { para: 0, text: "one two" },
        { para: 1, text: "three" },
      ],
    },
    scope: { of: "units", from: 0, to: 2 },
  });
  assert.equal(finished.completeness, "whole");
  assert.deepEqual(finished.words, { read: 5, total: 5 });
  assert.deepEqual(finished.provenance.producers, [
    { producer: { tier: 1, program: "main", build: "b1", engine: null, version: null }, pages: null },
  ]);
  assert.equal(finished.provenance.pages, null);
  const { pageImages: _, ...rest } = facts();
  assert.deepEqual(finished.facts, rest);
  assert.deepEqual(finished.totals, { paragraphs: 4, rows: null, words: 5, setAside: 0 });
  assert.deepEqual(
    finished.chain?.map(({ step, tier, container }) => [step, tier, container]),
    [["layer", 1, "docx"]],
  );
});

// canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
test("text this program reads as text is on no tier, and an empty one is not digested", async () => {
  const page = documentOf("html", [{ units: [para(0, "a notice")] }], { head: headOf("html", "<p>a notice</p>") });
  const { finished } = await drive(told(), page);
  assert.equal(finished.tier, null);
  assert.deepEqual(finished.provenance.producers[0]?.producer.tier, null);
  assert.deepEqual(
    finished.chain?.map(({ step, tier }) => [step, tier]),
    [["layer", null]],
  );
  const empty = await drive(told(), documentOf("text", [{ units: [] }], { head: headOf("text", "") }));
  assert.equal(empty.pieces.length, 1);
  assert.equal(empty.finished.completeness, "none");
  assert.equal(empty.finished.chain, null);
  assert.equal(empty.finished.provenance.textSha256, null);
  assert.equal(empty.finished.provenance.noDigest, "text-empty");
});

test("a step says what of the file it needs: a window where a text is read by windows, ranges elsewhere", async () => {
  const steps: PieceStep[] = [];
  const size = readBounds.reading.window_bytes.standard + 50;
  const noting = (readers: Readers): Readers => ({
    ...readers,
    piece: (step) => {
      steps.push(step);
      return readers.piece?.(step) ?? assert.fail();
    },
  });
  const input: Partial<ReadingInput> = { size, charset: "windows-1252" };
  await drive(told(input), noting(documentOf("text", three.slice(0, 2), { head: headOf("text", "one") })));
  await drive(told(input), noting(documentOf("docx", three.slice(0, 1))));
  assert.deepEqual(
    steps.map(({ needs }) => needs),
    [
      { bytes: "window", offset: 0, length: size - 50 },
      { bytes: "window", offset: 100, length: size - 100 },
      { bytes: "ranges" },
    ],
  );
  assert.equal(steps[0]?.charset, "windows-1252");
  assert.deepEqual(steps[0]?.budget, {
    units: readBounds.reading.piece_units.standard,
    bytes: readBounds.reading.piece_bytes.standard,
  });
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("a recognizer is given the document's own body, its long paragraphs joined, and not its envelope", async () => {
  const part = (element: string): Extent => ({ kind: "doc-part", ref: element, part: "p.xml", element }) as Extent;
  const units = [
    para(0, "long ", 0),
    para(0, "paragraph", 1),
    para(1, "next"),
    unit(2, "a private remark", part("comment 1"), "comment"),
    unit(3, "page header", part("header 1"), "header"),
  ];
  const { pieces } = await drive(told(), documentOf("docx", [{ units }]));
  assert.deepEqual(pieces[0]?.classify, {
    text: {
      paragraphs: [
        { para: 0, text: "long paragraph" },
        { para: 1, text: "next" },
      ],
    },
    scope: null,
  });
  const rows = (seq: number, sheet: string, text: string): Unit =>
    unit(
      seq,
      text,
      { kind: "sheet-range", ref: sheet, sheet, range: `A${seq + 1}:B${seq + 1}` } as Extent,
      "sheet-rows",
    );
  const book = [rows(0, "Fees", "item\tfee"), rows(1, "Fees", "dog\t5"), rows(2, "Notes", "none")];
  const sheets = await drive(told(), documentOf("xlsx", [{ units: book }]));
  assert.deepEqual(sheets.pieces[0]?.classify?.text, {
    document: "item\tfee\ndog\t5\nnone",
    sheets: [{ text: "item\tfee\ndog\t5" }, { text: "none" }],
  });
});

test("the digest is of the text a recognizer reads, and moves with it alone", async () => {
  const { pieces, finished } = await drive(told(), documentOf("docx", three));
  const given = flattenText(pieces[0]?.classify?.text);
  assert.equal(finished.provenance.chars, given.text.length);
  const other = await drive(
    told(),
    documentOf("docx", [{ units: [para(0, "one TWO"), para(1, "three")] }, ...three.slice(1)]),
  );
  assert.notEqual(other.finished.provenance.textSha256, finished.provenance.textSha256);
  assert.equal(
    (await drive(told(), documentOf("docx", three))).finished.provenance.textSha256,
    finished.provenance.textSha256,
  );
});

test("what a reader stated unread is counted by whether text may be missing for it, never by its code", async () => {
  const counted = async (textLost: boolean, codes: readonly UnreadCode[]) => {
    const unread = codes.map((code) => ({ code, textLost }));
    const { finished, pieces } = await drive(told(), documentOf("pptx", [{ units: [para(0, "x")], unread }]));
    assert.deepEqual(
      pieces[0]?.unread.map((item) => ({ code: item.code, textLost: item.textLost })),
      unread,
    );
    const { skipped, owed } = finished.counters;
    return [skipped, owed, finished.completeness, finished.words.total];
  };
  const either = ["part-malformed", "tag-over-limit", "links-unread"] as const;
  assert.deepEqual(await counted(true, either), [3, 0, "partial", null]);
  assert.deepEqual(await counted(false, either), [0, 0, "whole", 1]);
  assert.deepEqual(await counted(true, ["picture-unread"]), [0, 1, "partial", null], "a picture may be read later");
  assert.deepEqual(
    await counted(false, ["list-numbers-unread", "symbols-unread", "slide-order-unread", "hidden-words-untold"]),
    [0, 0, "whole", 1],
  );
});

test("a structure that cannot be read does not lose the text, and the paragraphs counted at the end stand", async () => {
  const absent = { ok: false, code: "part-malformed", part: "x.xml", detail: null } as const;
  const { pieces, finished } = await drive(told(), documentOf("docx", three, { holds: absent }));
  assert.deepEqual(pieces[0]?.structure, absent, "why it is not known is said");
  assert.equal(finished.completeness, "whole");
  assert.equal(finished.facts?.container, "word-processing");
  assert.equal(finished.facts?.paragraphs, 4);
  assert.equal(finished.facts?.parts, null);
});

test("a document's facts come through the state as its reader gave them", async () => {
  const deck = facts({
    container: "presentation",
    slides: 2,
    shapes: new Map([
      [1, 4],
      [2, 0],
    ]),
    sheets: new Map([["__proto__", { formatRows: 10, formatColumns: null, usedRange: "A1:B2" }]]),
    pageImages: new Map([[0, [[0, 0, 1, 1]]]]),
  });
  const { pieces, finished } = await drive(
    told(),
    documentOf("pptx", [{ units: [para(0, "x")] }], { holds: structure(deck) }),
  );
  assert.deepEqual(pieces[0]?.structure, landedOf(structure(deck)));
  assert.deepEqual(finished.facts?.shapes, deck.shapes);
  assert.deepEqual(finished.facts?.sheets, deck.sheets);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a document refused at any piece is refused whole; one whose reader failed later keeps what was read", async () => {
  const good = documentOf("docx", three);
  const breaking = (at: number, answer: ReturnType<NonNullable<Readers["piece"]>>): Readers => {
    let calls = 0;
    return { ...good, piece: (step) => (calls++ === at ? answer : (good.piece?.(step) ?? assert.fail())) };
  };
  const refusal = { ok: false, code: "part-malformed", part: "word/document.xml", detail: null } as const;
  for (const at of [0, 1]) {
    const { pieces, finished } = await drive(told(), breaking(at, refusal));
    assert.equal(pieces.length, at);
    assert.deepEqual(finished.stated, { why: "refused", refusal });
    assert.equal(finished.completeness, "stated");
    assert.equal(finished.chain, null);
    assert.deepEqual(finished.counters, { written: 0, skipped: 0, owed: 0, failed: 0 });
  }
  assert.deepEqual((await drive(told(), breaking(0, failed({ ended: true })))).finished.stated, {
    why: "reader-ended",
  });
  assert.deepEqual((await drive(told(), breaking(0, failed()))).finished.stated, {
    why: "reader-failed",
    code: "lost",
  });
  // A document reader's own defect is no fault of the file.
  const defect = { ok: false, code: "reader-failed", detail: null } as const;
  const why = { why: "reader-failed", code: "reader-failed" };
  assert.deepEqual((await drive(told(), breaking(0, defect))).finished.stated, why);
  assert.deepEqual((await drive(told(), breaking(1, defect))).finished.cut, why);
  const cut = await drive(told(), breaking(1, failed({ ended: true })));
  assert.equal(cut.finished.stated, null);
  assert.equal(cut.finished.completeness, "partial");
  assert.deepEqual(cut.finished.cut, { why: "reader-ended" });
  assert.deepEqual((await drive(told(), breaking(1, failed()))).finished.cut, { why: "reader-failed", code: "lost" });
  assert.equal((await drive(told(), good)).finished.cut, null);
  assert.deepEqual(cut.finished.counters, { written: 2, skipped: 0, owed: 0, failed: 1 });
  assert.deepEqual(cut.finished.words, { read: 3, total: null });
  assert.ok(cut.finished.chain);
  for (const answer of [failed({ again: true }), { ok: false, code: "source-unreadable", detail: null } as const])
    assert.equal(
      (await drive(told(), breaking(1, answer))).finished.completeness,
      "whole",
      "the piece was asked for again",
    );
});

test("a structure whose source could not be read just then is asked for again with its piece", async () => {
  const lost = { ok: false, code: "source-unreadable", detail: null } as const;
  let calls = 0;
  const { asks, pieces } = await drive(told(), {
    ...documentOf("docx", three),
    piece: (step) =>
      documentOf("docx", three, { holds: calls++ === 0 ? lost : structure() }).piece?.(step) ?? assert.fail(),
  });
  assert.deepEqual(asks, ["format", "piece", "piece", "piece", "piece"]);
  assert.deepEqual(pieces[0]?.structure, landedOf(structure()));
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a structure of many pieces is read on after the text, each piece landed, its facts with the last", async () => {
  const link = (url: string) => ({ ...lists, links: [{ from: null, partition: "deferred", url }] as const });
  const more = (url: string, next: string): StructurePiece => ({
    ok: true,
    lists: link(url),
    next: next as StructureCursor,
    end: null,
  });
  const last = { ...structure(), lists: link("c") } as StructurePiece;
  const answers: Readonly<Record<string, StructurePiece>> = { s1: more("b", "s2"), s2: last };
  const steps: StructureStep[] = [];
  const readers = (own: (step: StructureStep, asked: number) => ReturnType<NonNullable<Readers["structure"]>>) => ({
    ...documentOf("docx", three, { holds: more("a", "s1") }),
    structure: (step: StructureStep) => own(step, steps.push(step)),
  });
  const given = ({ cursor }: StructureStep) => answers[cursor] ?? assert.fail(cursor);
  const { asks, pieces, finished } = await drive(told({ charset: "utf-8" }), readers(given));
  assert.deepEqual(asks, ["format", "piece", "piece", "piece", "structure", "structure"]);
  assert.deepEqual(
    pieces.map((piece) => [piece.units.length, piece.structure]),
    [
      [2, landedOf(more("a", "s1"))],
      [1, null],
      [1, null],
      [0, landedOf(answers.s1 ?? assert.fail())],
      [0, landedOf(last)],
    ],
  );
  assert.deepEqual(steps[0], {
    ask: "structure",
    needs: { bytes: "ranges" },
    format: "docx",
    charset: "utf-8",
    cursor: "s1",
    budget: {
      units: readBounds.reading.piece_units.standard,
      bytes: readBounds.reading.piece_bytes.standard,
    },
  });
  assert.equal(finished.completeness, "whole");
  assert.deepEqual(finished.facts?.parts, ["word/footnotes.xml"]);
  assert.deepEqual(finished.words, { read: 5, total: 5 });

  // A failure that may pass leaves the step pending; one that will not costs the rest of the structure and no text.
  steps.length = 0;
  const lost = { ok: false, code: "source-unreadable", detail: null } as const;
  const passing = readers((step, asked) => (asked === 1 ? lost : asked === 2 ? failed({ again: true }) : given(step)));
  assert.deepEqual((await drive(told(), passing)).pieces.at(-1)?.structure, landedOf(last));
  const broken = { ok: false, code: "part-malformed", part: "x.xml", detail: null } as const;
  for (const [answer, stated] of [
    [broken, broken],
    [failed(), { ok: false, code: "reader-failed", detail: "lost" }],
    [failed({ ended: true }), { ok: false, code: "reader-failed", detail: "reader-ended" }],
  ] as const) {
    const cut = await drive(
      told(),
      readers(() => answer),
    );
    assert.deepEqual(cut.pieces.at(-1)?.structure, stated);
    assert.equal(cut.pieces.length, 4);
    assert.equal(cut.finished.completeness, "whole");
    assert.equal(cut.finished.facts?.paragraphs, 4);
    assert.equal(cut.finished.facts?.parts, null);
  }
});

test("a piece of a structure given twice is no answer, and is not landed again", async () => {
  const piece = (next: string): StructurePiece => ({ ok: true, lists, next: next as StructureCursor, end: null });
  const made = documentOf("docx", three.slice(0, 1), { holds: piece("s1") });
  let state = await answered(begun(told()), { to: "format", answer: detected("docx") });
  const first = made.piece?.({ cursor: null } as PieceStep) ?? assert.fail();
  state = await answered(await answered(state, { to: "piece", answer: first }), { to: "land", n: 0 });
  const second = { to: "structure", answer: piece("s2") } as const;
  state = await answered(await answered(state, second), { to: "land", n: 1 });
  assert.deepEqual(await answerStep(state, second), { ok: false, code: "answer-mismatch" });
  assert.equal(nextStep(state).ask, "structure");
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a piece given twice, or in another's place, is no answer, and is not landed again", async () => {
  const made = documentOf("docx", three);
  const pieceAt = (cursor: string | null) =>
    ({ to: "piece", answer: made.piece?.({ cursor } as PieceStep) ?? assert.fail() }) as const;
  const mismatch = { ok: false, code: "answer-mismatch" };
  let state = await answered(begun(told()), { to: "format", answer: detected("docx") });
  assert.deepEqual(await answerStep(state, pieceAt("1")), mismatch, "a later piece first");
  for (const n of [0, 1]) {
    state = await answered(state, pieceAt(n === 0 ? null : "1"));
    state = await answered(state, { to: "land", n });
    assert.deepEqual(await answerStep(state, pieceAt(n === 0 ? null : "1")), mismatch, `piece ${n} again`);
  }
  assert.deepEqual(await answerStep(state, pieceAt(null)), mismatch, "the first piece, two later");
  assert.equal(nextStep(await answered(state, pieceAt("2"))).ask, "land");
});

// canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a file with no reading is stated with why, and nothing more is asked", async () => {
  const stated = async (answer: ReturnType<NonNullable<Readers["format"]>>, more: Partial<ReadingInput> = {}) => {
    const { finished, asks, pieces } = await drive(told(more), { format: () => answer });
    assert.deepEqual([asks, pieces, finished.completeness], [["format"], [], "stated"]);
    return finished.stated;
  };
  assert.deepEqual(await stated({ ok: true, format: null, unread: "gif", by: "signature", declared: "none" }), {
    why: "no-reader",
    format: "gif",
  });
  assert.deepEqual(await stated(detected("zip")), { why: "archive" });
  assert.deepEqual(await stated({ ok: false, code: "format-undetermined", detail: "no-evidence" }), {
    why: "format-undetermined",
    detail: "no-evidence",
  });
  assert.deepEqual(await stated({ ok: false, code: "empty" }), {
    why: "refused",
    refusal: { ok: false, code: "empty", detail: null },
  });
  assert.deepEqual(await stated(failed({ ended: true })), { why: "reader-ended" });
  assert.deepEqual(await stated(failed({ code: "store-gone" })), { why: "reader-failed", code: "store-gone" });
  assert.deepEqual(await stated(detected("later" as FormatKey)), {
    why: "reader-failed",
    code: "format-unknown",
  });
  for (const format of ["docx", "png", "text"] as const) {
    const size = 2 ** 31;
    const why = await stated(detected(format), { size });
    assert.ok(why?.why === "refused" && why.refusal.code === "over-limit" && why.refusal.size === size, format);
  }
});
