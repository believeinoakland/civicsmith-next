// The text at a place, for whoever cites it: which words stand there, how much of the place was read, and what a citation
// is judged against.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { derivationCap } from "@civicsmith/found-text-chain";
import { captureHold, documentsSeen } from "@civicsmith/intake-capture";
import { recordUncaptured } from "@civicsmith/intake-gathering";
import { MACHINE_BEGINS, MACHINE_ENDS, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginBody,
  citedFacts,
  endBody,
  landPiece,
  pagesOf,
  passageParts,
  passageText,
  registerRegisterFiles,
  textReader,
} from "../../contract.ts";
import { cell, cells, landed, madeOf, para, part, slide, unit, unread } from "./office.ts";
import { CUT, ENCRYPTED, FILE, one, readOf } from "./one.ts";
import { OTHER, officeFile, PLACE, painted, pictures, type Read, read } from "./pictures.ts";
import { chainOf, OCR, PICTURE_CHAIN, PROFILE, paragraphs, reading } from "./pieces.ts";
import { codeOf, value, type World, world } from "./world.ts";

const page = (at: number, more = {}): Extent => ({ kind: "pdf-page", ref: `p. ${at + 1}`, page: at, ...more });
const asText = (picture: Extent): Extent => ({ ...picture, ref: "a picture", citedAs: "text" }) as Extent;
const WHOLE: Extent = { kind: "document", ref: "the document" };

/** The words at a place, and how much of it was read. */
async function reader({ w, document }: { readonly w: World; readonly document: Id<string> }) {
  const ctx = await w.as("ann");
  const at = (place: Extent) => passageText(w.text, ctx, document, place);
  return {
    at,
    words: (place: Extent) => {
      const { parts, read: stands } = value(at(place));
      const pieces = value(passageParts(w.text, ctx, document, place));
      assert.deepEqual(
        [[...pieces].map(({ hidden: _hidden, ...piece }) => piece), pieces.read],
        [parts.map(({ legibility: _legibility, ...part }) => part), stands],
      );
      return [parts.map(({ text }) => text), stands];
    },
  };
}
const line = (text: string, rect: readonly number[], space = "user") =>
  ({ text, confidence: 0.9, source: { kind: "pdf-page", page: 0, rect, space } }) as never;

export const Cases = casesObject({
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "words that a machine read in a letter sent read as a machine's in the copy that its file gave way to, across batches, and none beside them":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, letter] = [await w.brought("a line of the lease"), await w.brought("the letter with its scan")];
      value(registerSentLetters(w.withholding, (document) => document === letter));
      await w.expunged(lease);
      const scan = Array.from({ length: 450 }, (_, n) => `scanned ${n}`);
      const words = [`Dear clerk. ${MACHINE_BEGINS}`, { of: lease }, { machineRead: scan.join("\n\n") }, "Yours."];
      const ctx = await w.as("scheduler");
      value(await removePassage(w.withholding, ctx, { document: letter as never, words }));
      await w.settle();

      const [seen] = documentsSeen(captureHold(w.capturing), await w.as("ann"), [letter]);
      const capture = seen?.capture ?? assert.fail("no copy");
      const copy = new TextDecoder().decode(value(await w.files.read(capture, 0, 100_000)));
      const lines = copy.split(/\n\s*\n/).filter((text) => text.trim() !== "");
      const { piece, finished } = madeOf("txt" as never, { units: paragraphs(0, lines, 0, 1000).piece.units });
      const begun = { reads: "first", capture, build: "b1", asked: null, again: null } as const;
      const id = value(w.inTx((tx) => beginBody(w.landing, tx, ctx, letter, begun)));
      let landings = 1;
      while (!value(w.inTx((tx) => landPiece(w.landing, tx, ctx, letter, id, piece))).whole) landings += 1;
      assert.ok(landings > 1);
      value(w.inTx((tx) => endBody(w.landing, tx, ctx, letter, id, finished, null)));

      const read = value(passageText(w.text, await w.as("ann"), letter, WHOLE));
      assert.deepEqual(
        read.parts.filter(({ machineRead }) => machineRead).map(({ text }) => text),
        scan,
      );
      assert.equal(read.parts.length, scan.length + 5);
      assert.deepEqual([read.parts.at(-1)?.text, read.parts.at(-2)?.text], ["Yours.", MACHINE_ENDS]);
      const marked = w.indexed(letter).filter(({ machineRead }) => machineRead);
      assert.equal(marked.length, scan.length, "a search is told the same");
    },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
  "a page gives its own words, a picture its own at its place alone, and each says how much of it was read": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [
      { words: ["zero"], pictures: [PLACE] },
      { words: ["one"], by: OCR, more: { legible: 0.5, partlyLegible: true } },
      { unread: "not-reached" },
      { words: ["three a ", "three b"] },
      {},
      { words: ["five"], by: OCR },
    ]);
    const { w, first } = r;
    const { at, words } = await reader(r);
    // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
    const shown = (await w.done("ann", pagesOf, { document: r.document, after: null, limit: 9 })).items;
    const { legible, partlyLegible } = shown[1] ?? assert.fail("no page");
    const told = value(at(WHOLE)).parts.map(({ text, legibility }) => [text, legibility]);
    // Of the last page an engine rated no word, which is told as not known.
    const [zero, ...others] = ["zero", "three a ", "three b", "five"].map((text) => [text, null]);
    assert.deepEqual(told, [zero, ["one", { legible, partlyLegible }], ...others]);
    assert.deepEqual([legible, partlyLegible], [0.5, true]);
    assert.deepEqual(words(page(0)), [["zero"], "in_part"]);
    // A rectangle that the unread picture stands apart from lacks nothing; the words there are the whole page's.
    assert.deepEqual(words(page(0, { rect: [200, 200, 300, 300] })), [["zero"], "whole"]);
    assert.deepEqual(words(page(0, { rect: [0, 0, 50, 50] })), [["zero"], "in_part"]);
    assert.deepEqual(words(page(2)), [[], "not_read"]);
    assert.deepEqual(words(page(3)), [["three a ", "three b"], "whole"]);
    assert.deepEqual(words(page(3, { run: 1 })), [["three b"], "whole"]);
    assert.deepEqual(words(page(4)), [[], "whole"]);
    assert.deepEqual(words(WHOLE), [["zero", "one", "three a ", "three b", "five"], "in_part"]);

    const chain = chainOf(
      new Map([
        [0, { words: ["zero"] }],
        [1, { words: ["one"], by: OCR }],
        [3, { words: ["three"] }],
        [5, { words: ["five"], by: OCR }],
      ]),
    );
    assert(chain !== null);
    for (const [place, isMachines] of [
      [page(0), false],
      [page(1), true],
      [WHOLE, true],
    ] as const) {
      const { cap, machineRead, reading: of } = value(at(place));
      assert.deepEqual([cap, machineRead, of], [derivationCap(chain, place), isMachines, first]);
    }

    const picture = asText(painted(0, PLACE));
    const ctx = await w.as("ann");
    const pieces = () => {
      const parts = value(passageParts(w.text, ctx, r.document, picture));
      return [[...parts].map(({ text }) => text), parts.read];
    };
    assert.deepEqual([codeOf(at(picture)), pieces()], ["place_not_text", [[], "not_read"]]);
    assert.equal(codeOf(at({ ...painted(0, PLACE), ref: "a picture" })), "place_not_text");
    value(pictures(r).land(first, painted(0, PLACE), "ask", read("a chart")));
    assert.deepEqual(words(picture), [["a chart"], "whole"]);
    assert.deepEqual(value(at(picture)).cap, derivationCap(PICTURE_CHAIN));
    // Of a place that shows it, how much was read alone has changed.
    assert.deepEqual([words(page(0)), value(at(page(0))).machineRead], [[["zero"], "whole"], false]);
    assert.deepEqual(words(WHOLE)[0], ["zero", "one", "three a ", "three b", "five"]);

    // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
    const past = { ok: false, code: "extent_outside", field: "page", value: 9, figure: 6 };
    assert.deepEqual(at(page(9)), { ok: false, code: "place_outside", bounds: past });
    for (const place of [asText(painted(0, OTHER)), para(0), { kind: "page", ref: "x" } as never])
      assert.equal(codeOf(at(place)), "place_outside");
  },

  // canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
  "a rectangle of a page an engine read gives the lines inside it, and the page's text where none is": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { begin, whole, end } = r;
    const id = value(begin("first"));
    const ladder = reading(2);
    const given = ladder.piece({ 0: { words: ["fees\nforty\nseal"], by: OCR } });
    const lines = [
      line("fees", [10, 10, 60, 20]),
      line("forty", [10, 30, 200, 40]),
      line("seal", [10, 12, 20, 18], "px"),
    ];
    const next = ladder.piece({ 1: { words: ["fees\nforty"], by: OCR } });
    const onNext = [line("fees", [10, 10, 60, 20]), line("forty", [10, 30, 200, 40])].map(
      (one: { source: object }) => ({ ...one, source: { ...one.source, page: 1 } }) as never,
    );
    whole(id, { ...given, piece: { ...given.piece, lines } });
    whole(id, { ...next, piece: { ...next.piece, lines: onNext } });
    value(end(id, ladder.finished()));
    const { at, words } = await reader(r);
    const all = page(0, { rect: [0, 100, 300, 0] });
    // Nobody can say whether the line in another space stands there, nor is one that crosses the edge given.
    assert.deepEqual(words(all), [["fees", "forty"], "in_part"]);
    assert.deepEqual(
      value(at(all)).parts.map(({ place, machineRead }) => [(place as { rect?: unknown }).rect, machineRead]),
      [
        [[10, 10, 60, 20], true],
        [[10, 30, 200, 40], true],
      ],
    );
    assert.deepEqual(words(page(0, { rect: [0, 0, 100, 50] })), [["fees"], "in_part"]);
    assert.deepEqual(words(page(0, { rect: [0, 60, 100, 90] })), [["fees\nforty\nseal"], "whole"]);
    assert.deepEqual(words(page(1, { rect: [0, 0, 100, 25] })), [["fees"], "whole"]);
    assert.deepEqual(words(page(1, { rect: [0, 0, 100, 50] })), [["fees"], "in_part"]);
  },

  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the cells of a sheet are cut out of its rows, each under its own column and row": async (state, env) => {
    const r = await one(state, env);
    const rows = (lineRows: readonly number[]) => ({ kind: "sheet-rows", lineRows }) as const;
    const run = (range: string, n: number): Extent => ({ ...cells(range), run: n }) as Extent;
    landed(r, "xlsx", {
      units: [
        unit(0, cells("B1:D3"), "h1\th2\th3\n\tx\ny\tz", rows([1, 3, 3])),
        // A row longer than a unit goes on in the next, in the middle of a cell.
        unit(1, run("B4:D5", 0), "a\tlong ", rows([4])),
        unit(1, run("B4:D5", 1), "words\tc\nd", rows([4, 5])),
        unit(2, cells("A1:A1", "Notes"), "n", rows([1])),
        // Three cells where the block has two columns: a tab stands inside one, and nobody can tell in which.
        unit(3, cells("A3:B4", "Notes"), "a\tx\ty\nc\td", rows([3, 4])),
      ],
      facts: {
        container: "spreadsheet",
        sheets: new Map(
          ["Fees", "Notes"].map((name) => [name, { formatRows: null, formatColumns: null, usedRange: null }]),
        ),
      },
    });
    const { at, words } = await reader(r);
    for (const [place, text] of [
      [cell("B1"), ["h1"]],
      [cell("C3"), ["x\ny"]],
      [cell("D3"), ["z"]],
      [cell("C4"), ["long words"]],
      [cell("D4"), ["c"]],
      [cell("B5"), ["d"]],
      [cells("B1:C1"), ["h1\th2"]],
      [cells("C3:D3"), ["x\ny\tz"]],
      [cells("C3:C5"), ["x\ny", "long words"]],
      // Rows with none between them are told apart by the place of each piece.
      [cells("A1:Z9"), ["h1\th2\th3", "\tx\ny\tz", "a\tlong ", "words\tc\nd"]],
      [cells("D1:D3"), ["h3", "z"]],
      [cell("A1", "Notes"), ["n"]],
      [cell("B3", "Notes"), ["a\tx\ty\nc\td"]],
      [cell("B4", "Notes"), ["d"]],
      // Read whole, and nothing in it.
      [cell("B3"), []],
      [cell("C5"), []],
      [cell("B2"), []],
    ] as const)
      assert.deepEqual(words(place), [text, "whole"], JSON.stringify(place));
    const [first] = value(at(cell("$c$3"))).parts;
    assert.deepEqual(first?.place, { kind: "sheet-cell", ref: "Fees!C3", sheet: "Fees", cell: "C3" });
    const ranges = (range: string) =>
      value(at(cells(range))).parts.map(({ place }) => (place as { range?: string }).range);
    assert.deepEqual(
      [ranges("C3:C5"), ranges("D1:D3")],
      [
        ["C3", "C4"],
        ["D1", "D3"],
      ],
    );
    const { bounds } = at(cell("A1", "Costs")) as { readonly bounds?: { readonly field?: string } };
    assert.equal(bounds?.field, "sheet");
  },

  // canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  "a place of an office file gives what stands there, whichever way its reader divided the text": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const of = (at: string) => ({ kind: "doc-table", ref: "table 1", table: 0, cell: at }) as const;
    const comment = {
      kind: "envelope",
      ref: "a",
      item: "comment",
      part: "word/comments.xml",
      at: para(0),
      name: null,
      n: 0,
    };
    const insertion = { ...comment, item: "tracked-change", part: "word/document.xml" };
    const said = { at: para(0), author: null, date: null, initials: null };
    const units = [
      unit(0, para(0, 0), "a long "),
      unit(0, para(0, 1), "paragraph"),
      unit(1, para(1), "b2", { kind: "table-cell", cell: of("B2") }),
      unit(2, para(2), "c1", { kind: "table-cell", cell: of("C1") }),
      unit(3, part("footnote 3, part 1"), "a long ", { kind: "footnote" }),
      unit(4, part("footnote 3, part 2"), "note", { kind: "footnote" }),
      unit(5, part("comment 0", "word/comments.xml"), "check this", { kind: "comment", hidden: true }),
    ];
    const envelope = [
      { item: "comment", place: comment, ...said, text: "check this" },
      { item: "tracked-change", change: "insertion", place: insertion, ...said, text: "long" },
    ];
    landed(r, "docx", {
      units,
      lists: { envelope, unread: [unread({}), unread({ part: "word/b.bin", at: para(2) })] },
      facts: { container: "word-processing", paragraphs: 9 },
    });
    const { at, words } = await reader(r);
    assert.deepEqual(words(para(0)), [["a long ", "paragraph"], "whole"]);
    assert.deepEqual(words(para(0, 1)), [["paragraph"], "whole"]);
    // A run of what is one unit now is told by the unit it stands in.
    assert.deepEqual(words(para(1, 2)), [["b2"], "whole"]);
    assert.deepEqual(words(para(2)), [["c1"], "in_part"]);
    // What nobody can place may be all there is of a paragraph without words.
    assert.deepEqual(words(para(7)), [[], "not_read"]);
    assert.deepEqual(words(of("B2")), [["b2"], "whole"]);
    assert.deepEqual(words({ kind: "doc-table", ref: "table 1", table: 0 })[0], ["b2", "c1"]);
    assert.deepEqual(words(part("footnote 3"))[0], ["a long ", "note"]);
    assert.deepEqual(words(part("footnote 3, part 2"))[0], ["note"]);
    assert.deepEqual(
      words(WHOLE)[0],
      units.map(({ text }) => text),
    );
    const kinds = (place: object) => value(at(place as Extent)).parts.map(({ kind, says, text }) => [kind, says, text]);
    assert.deepEqual(kinds(comment), [["comment", "envelope", "check this"]]);
    assert.deepEqual(kinds(insertion), [["body", "document", "long"]]);
    assert.deepEqual(kinds({ ...comment, n: 4 }), []);
    const hidden = [
      ...value(passageParts(r.w.text, await r.w.as("ann"), r.document, part("comment 0", "word/comments.xml"))),
    ];
    assert.deepEqual(
      hidden.map((piece) => piece.hidden),
      [true],
    );
  },

  "a shape's words are its own where its reader told them apart, and else its slide's": async (state, env) => {
    const r = await one(state, env);
    landed(r, "pptx", {
      units: [unit(0, slide(1), "one"), unit(1, slide(1, 4), "behind", { hidden: true }), unit(2, slide(2), "two")],
      facts: { container: "presentation", slides: 2 },
    });
    const { words } = await reader(r);
    assert.deepEqual(words(slide(1)), [["one", "behind"], "whole"]);
    assert.deepEqual(words(slide(1, 4)), [["behind"], "whole"]);
    assert.deepEqual(words(slide(2, 1)), [["two"], "whole"]);
  },

  "no place is whole while a document is first read, and one cut short is whole as far as it came": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { begin, whole, giveUp } = r;
    const id = value(begin("first"));
    whole(id, paragraphs(0, ["a", "b"], 0, 400));
    const { words } = await reader(r);
    assert.deepEqual(
      [words(para(0)), words(para(5))],
      [
        [["a"], "in_part"],
        [[], "not_read"],
      ],
    );
    value(giveUp(id));
    assert.deepEqual(
      [words(para(0)), words(para(5))],
      [
        [["a"], "whole"],
        [[], "not_read"],
      ],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "of a text cut short a place is whole where the reading went past it, and lacks what may follow elsewhere": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { begin, whole, end } = r;
    const cutShort = async (
      reads: "first" | "whole",
      format: Parameters<typeof madeOf>[0],
      given: Parameters<typeof madeOf>[1],
    ) => {
      const id = value(begin(reads));
      const { piece, finished } = madeOf(format, given);
      whole(id, piece);
      assert.equal(value(end(id, { ...finished, cut: CUT })).took, true);
      const { words } = await reader(r);
      return (place: Extent) => words(place)[1];
    };
    const rows = { kind: "sheet-rows", lineRows: [1, 2, 3] } as const;
    const sheet = await cutShort("first", "xlsx", { units: [unit(0, cells("A1:B3"), "a\tb\nc\ne\tf", rows)] });
    const stands = ["B2", "A1:B2", "A2:C9", "B1:B9", "A1:Z99", "A7"].map((range) => sheet(cells(range)));
    assert.deepEqual(stands, ["whole", "whole", "in_part", "in_part", "in_part", "not_read"]);
    const deck = await cutShort("whole", "pptx", {
      units: [unit(0, slide(1), "one"), unit(1, slide(3), "three"), unit(2, slide(3, 4), "box")],
      facts: { container: "presentation" },
    });
    assert.deepEqual([slide(1), slide(2), slide(3), slide(3, 4), slide(3, 5), slide(4)].map(deck), [
      "whole",
      "whole",
      "in_part",
      "whole",
      "in_part",
      "not_read",
    ]);
    const of = (at: string) => ({ kind: "doc-table", ref: "table 1", table: 0, cell: at }) as const;
    const text = await cutShort("whole", "docx", {
      units: [
        unit(0, para(0), "a"),
        unit(1, para(2), "b1", { kind: "table-cell", cell: of("B1") }),
        unit(2, para(3), "b2", { kind: "table-cell", cell: of("B2") }),
      ],
      facts: { container: "word-processing" },
    });
    // An empty paragraph, and an empty cell, before the last words read; and what follows them.
    assert.deepEqual([para(1), para(3), para(4), of("A2"), of("B2"), of("C2"), part("footnote 3")].map(text), [
      "whole",
      "whole",
      "not_read",
      "whole",
      "in_part",
      "not_read",
      "not_read",
    ]);
  },

  // canon:2j973e — A container's extents have three states, and are never zero
  "what stands outside the body is never told to be empty where it may be lost or was not looked for": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const comment = {
      kind: "envelope",
      ref: "a",
      item: "comment",
      part: "word/comments.xml",
      at: para(0),
      name: null,
      n: 0,
    } as Extent;
    const notes = (unreadThere: readonly ReturnType<typeof unread>[]) => ({
      units: [unit(0, para(0), "a"), unit(1, part("footnote 1"), "a note", { kind: "footnote" })],
      lists: { unread: unreadThere },
      facts: { container: "word-processing", paragraphs: 9 } as const,
    });
    // The relationships of the body name the notes and the comments, and could not be read.
    landed(r, "docx", notes([unread({ code: "links-unread", apart: false, part: "word/document.xml" })]));
    const { words } = await reader(r);
    assert.deepEqual(
      [words(part("footnote 3")), words(comment), words(part("footnote 1"))],
      [
        [[], "not_read"],
        [[], "not_read"],
        [["a note"], "whole"],
      ],
    );
    const id = value(r.begin("whole"));
    const { piece, finished } = madeOf("docx", notes([]));
    r.whole(id, piece);
    value(r.end(id, finished));
    assert.deepEqual(
      [words(part("footnote 3")), words(comment)],
      [
        [[], "whole"],
        [[], "whole"],
      ],
    );
    // Nobody looks for a comment, or for another part, in a PDF.
    const pdf = value(r.begin("whole"));
    const ladder = reading(1);
    r.whole(pdf, ladder.piece({ 0: { words: ["zero"] } }));
    value(r.end(pdf, ladder.finished({ facts: null })));
    assert.deepEqual(
      [words({ ...comment, at: null } as Extent), words(part("footnote 3"))],
      [
        [[], "not_read"],
        [[], "not_read"],
      ],
    );
  },

  "more text than an answer carries is refused with its length, and its pieces are given all the same": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [{ words: ["é".repeat(300_000), "é".repeat(300_000)] }, "one"]);
    const { at, words } = await reader(r);
    assert.deepEqual(at(page(0)), { ok: false, code: "passage_over", characters: 600_000 });
    const pieces = value(passageParts(r.w.text, await r.w.as("ann"), r.document, WHOLE));
    // It may be walked more than once.
    for (let i = 0; i < 2; i += 1) assert.equal([...pieces].length, 3);
    assert.deepEqual(words(page(1)), [["one"], "whole"]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a value is told to be held, not held, or not to be known, as far as the text was read": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, land, whole, end } = r;
    const holds = async (what: string) => await textReader(w.text)(await w.as("scheduler"), document, what);
    assert.equal(await holds("forty"), null);
    const id = value(begin("first"));
    const ladder = reading(2);
    const given = ladder.piece({ 0: { words: ["the fee is for", "ty dollars"], pictures: [PLACE] } });
    value(land(id, given));
    assert.deepEqual([await holds("forty dollars"), await holds("fifty")], [true, null]);
    whole(id, ladder.piece({ 1: { words: ["is new"] } }));
    value(end(id, ladder.finished()));
    // Nobody read the picture, so what isn't found may stand there; what follows on another page is no part of a value.
    assert.deepEqual([await holds("dollarsis"), await holds("Forty")], [null, null]);
    value(pictures(r).land(id, painted(0, PLACE), "ask", read("a chart of fees")));
    assert.deepEqual([await holds("chart of"), await holds("dollarsis"), await holds("Forty")], [true, false, false]);
    await w.alter(FILE, document);
    assert.equal(await holds("forty"), null);
  },

  // canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
  "what a citation is judged against stands once a first reading has ended": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, land, whole, end } = r;
    const facts = (of: Id<string> = document) => citedFacts(w.text, of);
    assert.equal(codeOf(facts()), "text_waiting");
    const { document: cited } = await w.done("ann", recordUncaptured, {
      source: { words: "a letter the clerk read out" },
      why: "nobody may copy it",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
    });
    assert.equal(codeOf(facts(cited as Id<string>)), "nothing_captured");
    const refused = value(begin("first"));
    value(end(refused, reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null }), PROFILE));
    assert.equal(codeOf(facts()), "text_not_read");

    const id = value(begin("first"));
    const ladder = reading(2);
    value(land(id, ladder.piece({ 0: { words: ["zero"], pictures: [PLACE, OTHER] } })));
    assert.equal(codeOf(facts()), "reading_under_way");
    whole(id, ladder.piece({ 1: { words: ["one"], more: { pictures: null } } }));
    value(end(id, ladder.finished()));
    value(pictures(r).land(id, painted(0, PLACE), "ask", read("a chart")));
    const known = value(facts());
    assert.deepEqual([known.capture, known.reading], [w.digestOf(FILE), id]);
    assert.deepEqual(
      known.chain,
      chainOf(
        new Map([
          [0, { words: ["zero"] }],
          [1, { words: ["one"] }],
        ]),
      ),
    );
    const { container, pages, pageBoxes, pageImages } = known.facts;
    assert.deepEqual([container, pages, pageBoxes], ["pdf", 2, new Map([[0, [0, 0, 612, 792]]])]);
    // Of the second page nobody could list the pictures.
    assert.deepEqual(pageImages, new Map([[0, [[...PLACE], [...OTHER]]]]));
    const place = { ...painted(0, PLACE), ref: "image on page 1", space: "user", citedAs: "text" };
    assert.deepEqual(known.pictures, [{ place, chain: PICTURE_CHAIN }]);
    // It says nothing of whether the document is in use, which whoever cites asks elsewhere.
    await w.alter(FILE, document);
    assert.equal(value(facts()).reading, id);
    await w.mend(FILE, document);
    assert.equal(codeOf(facts()), "text_waiting");
    value(registerRegisterFiles(w.text, (asked) => asked === document));
    assert.equal(codeOf(facts()), "text_not_read");
  },

  "a document whose reading was given up is judged by what its reader told of it": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, whole, giveUp } = r;
    const id = value(begin("first"));
    whole(id, reading(9).piece({ 0: { words: ["zero"] } }));
    value(giveUp(id));
    const { facts } = value(citedFacts(w.text, document));
    assert.deepEqual([facts.container, facts.pages, facts.paragraphs], ["pdf", 9, null]);
    const { at, words } = await reader(r);
    assert.deepEqual([words(page(3)), codeOf(at(page(9)))], [[[], "not_read"], "place_outside"]);
  },

  // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
  "a picture of an office file is cited by the part it is, once an engine has read it": async (state, env) => {
    const r: Read = await one(state, env);
    const { landed: office, image, member, shown } = officeFile(r);
    const id = office("first", [image("seal", "image/png")], [shown(1)]);
    const { at, words } = await reader(r);
    const seal = asText({ ...member("seal"), ref: "seal" } as Extent);
    assert.deepEqual([codeOf(at(seal)), words(para(1))], ["place_not_text", [["b"], "in_part"]]);
    value(pictures(r).land(id, member("seal"), "ask", read("the seal")));
    assert.deepEqual(
      [words(seal), words(para(1))],
      [
        [["the seal"], "whole"],
        [["b"], "whole"],
      ],
    );
  },
});
