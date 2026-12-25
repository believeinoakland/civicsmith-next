import assert from "node:assert/strict";
import { picturesOf, textsHeld } from "@civicsmith/intake-text";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type PdfPage, pdfOf, zipOf } from "./files.ts";
import { ENDED, ocrRead, ocrStandIn, refusal } from "./workers.ts";
import { HOUR, type World, world } from "./world.ts";

type Rect = readonly [number, number, number, number];
const UPPER: Rect = [72, 420, 540, 700];
const LOWER: Rect = [72, 100, 540, 380];
/** A page of words that shows two pictures beside them. */
const CHARTS: PdfPage = { lines: ["Spending by year."], pictures: [UPPER, LOWER] };

const shown = async (w: World, document: Id<string>) =>
  (await w.done("ann", picturesOf, { document, after: null, limit: 20 })).items;
/** The pictures beside a document's text, as a member asks for them. */
const placesOf = async (w: World, document: Id<string>) =>
  (await shown(w, document)).map(({ picture }) => picture) as unknown as readonly JsonValue[];
const askPictures = async (w: World, who: "ann" | "bo", document: Id<string>): Promise<void> => {
  const pictures = await placesOf(w, document);
  const [asked] = await w.askAgain(who, [{ document, what: { again: "pictures", pictures } }]);
  if (asked?.ok !== true) assert.fail(`not asked for: ${JSON.stringify(asked)}`);
};
const readingOf = (w: World, document: Id<string>) => {
  const [held] = textsHeld(w.text, w.whole, [document]);
  return typeof held === "object" && held !== null ? held.reading.reading : assert.fail("nothing is read");
};
/** What is told of each picture: that it was read, or why it was not. */
const told = async (w: World, document: Id<string>) =>
  (await shown(w, document)).map(({ words }) => (words.are === "read" ? "read" : [words.why, words.refusal]));

export const Cases = casesObject({
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  // canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
  // canon:arfq6z — What each level's looks record
  "pictures are read one at a time, two members' requests in turn, and nothing else of the document changes": async (
    state,
    env,
  ) => {
    const ocr = ocrStandIn((asked, n) => ocrRead(asked, `Chart ${n}.`));
    const w = await world(state, env, ocr);
    const [one, other] = [await w.bring(pdfOf([CHARTS])), await w.bring(pdfOf([CHARTS, CHARTS]))];
    const before = readingOf(w, one);
    const digest = (document: Id<string>) => w.digests.get(document);
    await askPictures(w, "ann", one);
    await askPictures(w, "bo", other);
    await w.settle();
    assert.deepEqual(
      ocr.asked.map((ask) => [ask.digest === digest(one), ask.page, ask.picture]),
      [
        [true, 0, { rect: UPPER }],
        [false, 0, { rect: UPPER }],
        [true, 0, { rect: LOWER }],
        [false, 0, { rect: LOWER }],
        [false, 1, { rect: UPPER }],
        [false, 1, { rect: LOWER }],
      ],
    );
    assert.deepEqual([...w.found(one)].sort(), ["Chart 1.", "Chart 3.", "Spending by year."]);
    assert.equal(readingOf(w, one), before);
    const [first] = await shown(w, one);
    if (first?.words.are !== "read") assert.fail("its words are not told");
    assert.deepEqual([first.words.asked.by, first.words.digestChecked], ["ann", false]);
    assert.equal(w.rowsOf("work").length, 0);
    assert.deepEqual(
      w.rowsOf("told").map(({ member, short }) => [member, short]),
      [
        ["ann", 0],
        ["bo", 0],
      ],
    );
    const { entries } = await w.done("ann", readFrontier, { level: "content", part: "looked", after: null, limit: 10 });
    const values = entries.items.map((item) => (item as never as { latest: { detail: object } }).latest.detail);
    const detail = (read: number, pictures: number) => ({
      code: "text_tried",
      values: { stands: "whole", read, unread: 0, pictures },
    });
    assert.deepEqual(
      values.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
      [detail(1, 2), detail(2, 4)],
    );
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "each picture that gives no words says why, and a worker that answers nothing is waited for once in a request":
    async (state, env) => {
      const ocr = ocrStandIn((asked, n) => {
        if (n === 1) return ocrRead(asked, "The first chart.");
        if (n === 2) return ocrRead(asked, "By another engine.", "6.0");
        if (n === 3) return refusal("nothing-read", { digestChecked: false });
        if (n === 4) return refusal("picture-not-taken", { why: "several-there" });
        return ENDED;
      });
      const w = await world(state, env, ocr);
      const document = await w.bring(pdfOf([CHARTS, CHARTS, CHARTS]));
      ocr.isThere = false;
      await askPictures(w, "ann", document);
      await w.settle();
      await w.pass(HOUR);
      assert.equal(ocr.asked.length, 8);
      assert.deepEqual(await told(w, document), [
        "read",
        ["engine-differs", null],
        ["nothing-read", "nothing-read"],
        ["refused", "picture-not-taken"],
        ["worker-failed", "worker-unreachable"],
        ["worker-failed", "worker-unreachable"],
      ]);
      assert.deepEqual([w.rowsOf("work").length, w.rowsOf("told")[0]?.short], [0, 1]);
    },
  "a picture of an office file is asked for by the digest of its part": async (state, env) => {
    const ocr = ocrStandIn((asked) => ocrRead(asked, "A plan of the park."));
    const w = await world(state, env, ocr);
    const picture = "a picture, as its bytes stand in the file";
    const document = await w.bring(docxOf("The park is planned.", picture));
    await askPictures(w, "ann", document);
    await w.settle();
    assert.deepEqual(
      ocr.asked.map(({ page, picture: named }) => [page, named]),
      [[0, { part: sha256(new TextEncoder().encode(picture)) }]],
    );
    assert.deepEqual(await told(w, document), ["read"]);
  },
  // canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
  "a request for pictures says about when it ends": async (state, env) => {
    const ocr = ocrStandIn((asked) => {
      w.clock.advance(10_000);
      return ocrRead(asked, "A chart.");
    });
    const w = await world(state, env, ocr);
    const document = await w.bring(pdfOf(Array(5).fill(CHARTS)));
    await askPictures(w, "ann", document);
    await w.once();
    const progress = (await w.standing(document)).again?.progress ?? assert.fail("nothing is asked of it");
    const { about, read, total } = progress;
    assert.ok(read > 0 && total === 10);
    assert.equal(Date.parse(String(about)) - w.clock.now(), (total - read) * 10_000);
  },
  // canon:arfq6z — What each level's looks record
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a request for pictures ends short once the bytes are found to be others, and whoever asked is told": async (
    state,
    env,
  ) => {
    const ocr = ocrStandIn(({ digest }) => {
      w.altered.add(digest);
      return refusal("digest-mismatch");
    });
    const w = await world(state, env, ocr);
    const document = await w.bring(pdfOf([CHARTS]));
    await askPictures(w, "ann", document);
    await w.settle();
    assert.deepEqual([textsHeld(w.text, w.whole, [document])[0], w.index.units.size], ["held", 0]);
    assert.deepEqual(
      w.rowsOf("told").map(({ member, short, what }) => [member, short, what]),
      [["ann", 1, "pictures"]],
    );
    assert.equal(w.rowsOf("work").length, 0);
    await w.mend(document);
    const { entries } = await w.done("ann", readFrontier, { level: "content", part: "looked", after: null, limit: 10 });
    assert.equal(entries.items.length, 1);
  },
});

/** A word-processing file of one paragraph and one picture. */
function docxOf(words: string, picture: string): Uint8Array {
  const types = "http://schemas.openxmlformats.org/package/2006/content-types";
  const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const relations = "http://schemas.openxmlformats.org/package/2006/relationships";
  const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const drawing = "http://schemas.openxmlformats.org/drawingml/2006/main";
  const main = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
  const xml = '<?xml version="1.0" encoding="UTF-8"?>';
  return zipOf({
    "[Content_Types].xml": `${xml}<Types xmlns="${types}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${main}"/></Types>`,
    "_rels/.rels": `${xml}<Relationships xmlns="${relations}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `${xml}<w:document xmlns:w="${word}" xmlns:r="${office}" xmlns:a="${drawing}"><w:body><w:p><w:r><w:t>${words}</w:t></w:r></w:p><w:p><w:r><w:drawing><a:blip r:embed="rId1"/></w:drawing></w:r></w:p></w:body></w:document>`,
    "word/_rels/document.xml.rels": `${xml}<Relationships xmlns="${relations}"><Relationship Id="rId1" Type="${office}/image" Target="media/image1.png"/></Relationships>`,
    "word/media/image1.png": picture,
  });
}
