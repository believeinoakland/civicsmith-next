// Pictures that stand beside a document's text: told of, read one by one at a member's request, and given at their own
// place alone.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  besideText,
  citedFacts,
  contentOf,
  contentRead,
  linesOf,
  passageText,
  picturesOf,
  pictureTriesOf,
  type RereadWhat,
  readAgain,
  readingsAfter,
  readingsOf,
  readText,
  rereadCost,
  textReader,
  unreadOf,
} from "../../contract.ts";
import { docx, pdf } from "./made.ts";
import { fakeOcr, HOUR, sha256Of, value, type World, world } from "./support.ts";

const page = { after: null, limit: 200 };
const BIG = [60, 100, 460, 400] as const;
const SMALL = [100, 450, 400, 700] as const;
const REPORT = pdf([
  { text: ["The bridge report of the engineer", "The cracks are shown below"], pictures: [BIG, SMALL] },
  { text: ["The second page has words alone and no picture"] },
]);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

async function again(w: World, document: string, what: RereadWhat): Promise<void> {
  const documents = [{ document, what }];
  const { seen } = await w.done("ann", rereadCost, { documents });
  const [asked] = await w.done("ann", readAgain, { documents, seen, reason: "the sign in it matters" });
  if (asked === undefined || !asked.outcome.ok) assert.fail(JSON.stringify(asked));
}
const picturesIn = async (w: World, document: string) => (await w.done("ann", picturesOf, { document, ...page })).items;

export const Cases = casesObject({
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  "a picture beside a page's text is read when asked for, as a unit of its own that moves nothing else": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say(`rect ${BIG}`, ["WEIGHT LIMIT 3 TONS"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(REPORT);
    assert.deepEqual(await w.stands(document), {
      text: "read",
      complete: "partial",
      picturesUnread: true,
      onlyPictures: true,
      overLimit: false,
    });
    assert.deepEqual(ocr.asked, [], "nothing is asked of the engine by itself");
    assert.deepEqual((await w.items("ann")).length, 0, "pictures unread are no stopping short");
    const [first, second] = await picturesIn(w, document);
    assert.deepEqual(first?.words, { are: "unread", why: "not-reached", refusal: null, owed: true, asked: null });
    assert.equal(first?.askable, true);
    assert.deepEqual((await w.shown(document)).better, ["pictures_now_readable"]);
    const before = await w.shown(document);
    const facts = value(citedFacts(w.acquiring, document));
    const cost = await w.done("ann", rereadCost, {
      documents: [{ document, what: { again: "pictures", pictures: "unread" } }],
    });
    assert.deepEqual([cost.all.pictures, cost.all.pages, cost.all.stales], [2, 0, false]);
    await again(w, document, { again: "pictures", pictures: [first?.picture as never] });
    assert.equal((await w.shown(document)).again?.what, "pictures");
    await w.settle();
    assert.deepEqual(ocr.asked, [`rect ${BIG}`]);
    const [read] = await picturesIn(w, document);
    if (read?.words.are !== "read") assert.fail(JSON.stringify(read));
    assert.deepEqual(
      read.words.chain.map(({ step }) => step),
      ["pixels", "ocr"],
    );
    assert.equal(read.words.cap.letter, null);
    assert.deepEqual([read.words.digestChecked, read.words.asked.by, read.words.triedSince], [true, "ann", null]);
    const units = (await w.done("ann", readText, { document, from: null, limit: 9 })).items;
    assert.deepEqual(
      units.map(({ kind, machineRead }) => [kind, machineRead]),
      [
        ["body", false],
        ["picture-words", true],
        ["body", false],
      ],
    );
    assert.ok(w.index.texts(document).includes("WEIGHT LIMIT 3 TONS"));
    // Its words are given at its own place, and at no other.
    const ann = await w.as("ann");
    const at = (place: object) => passageText(w.acquiring, ann, document as never, place as never);
    const own = value(at(read.picture));
    assert.deepEqual(
      [own.parts.map(({ text }) => text), own.machineRead, own.cap?.letter],
      [["WEIGHT LIMIT 3 TONS"], true, null],
    );
    for (const place of [
      { kind: "document", ref: "it" },
      { kind: "pdf-page", ref: "page 1", page: 0 },
    ]) {
      const other = value(at(place));
      assert.equal(other.machineRead, false);
      assert.ok(other.parts.every(({ text }) => !text.includes("TONS")));
    }
    const bytes = { kind: "image", ref: "it", page: 0, rect: BIG };
    assert.deepEqual(at(bytes), { ok: false, code: "place_not_text" });
    assert.deepEqual(at({ ...bytes, rect: SMALL, citedAs: "text" }), { ok: false, code: "place_not_text" });
    const after = await w.shown(document);
    assert.equal(after.reading?.reading, before.reading?.reading);
    assert.deepEqual(after.reading?.chain, before.reading?.chain);
    const now = value(citedFacts(w.acquiring, document));
    assert.deepEqual([now.chain, now.pictures.length, facts.pictures.length], [facts.chain, 1, 0]);
    const told = w.heard.at(-1);
    assert.deepEqual([told?.pages, told?.pictures.map((one) => [one.before, one.now?.length])], [[], [[null, 2]]]);
    assert.deepEqual(
      readingsAfter(w.acquiring, null, 9).readings.map((one) => one.reading === one.before),
      [false, true],
    );
    assert.equal((await w.done("ann", readingsOf, { document, ...page })).items.length, 1);
    assert.deepEqual(
      (await w.done("ann", linesOf, { document, of: { picture: read.picture }, ...page })).items.map(
        ({ text }) => text,
      ),
      ["WEIGHT LIMIT 3 TONS"],
    );
    // The other is still unread, so the document is read in part.
    assert.deepEqual(
      (await w.done("ann", unreadOf, { document, ...page })).items.map(
        (one) => one.of === "page_in_part" && one.unreadPictures,
      ),
      [1],
    );
    await again(w, document, { again: "pictures", pictures: [second?.picture as never] });
    await w.settle();
    // One the engine found nothing in stays unread for that, and is offered no more.
    const [, tried] = await picturesIn(w, document);
    assert.deepEqual(tried?.words.are === "unread" && [tried.words.why, tried.words.owed, tried.words.asked?.by], [
      "nothing-read",
      false,
      "ann",
    ]);
    assert.deepEqual((await w.shown(document)).better, []);
    assert.equal(after.state.text === "read" && after.state.complete, "partial");
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  "words once read stand until words are read there again, and every request is told": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say(`rect ${BIG}`, ["WEIGHT LIMIT 3 TONS"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(REPORT);
    const [first] = await picturesIn(w, document);
    const picture = first?.picture as never;
    await again(w, document, { again: "pictures", pictures: [picture] });
    await w.settle();
    ocr.say(`rect ${BIG}`, { code: "picture-not-taken", why: "encrypted" });
    await again(w, document, { again: "pictures", pictures: [picture] });
    await w.settle();
    const [kept] = await picturesIn(w, document);
    if (kept?.words.are !== "read") assert.fail(JSON.stringify(kept));
    assert.deepEqual([kept.words.triedSince?.why, kept.words.triedSince?.refusal], ["refused", "picture-not-taken"]);
    ocr.say(`rect ${BIG}`, ["WEIGHT LIMIT 5 TONS"]);
    const cost = await w.done("ann", rereadCost, {
      documents: [{ document, what: { again: "pictures", pictures: [picture] } }],
    });
    assert.equal(cost.all.stales, true);
    await again(w, document, { again: "pictures", pictures: [picture] });
    await w.settle();
    const tries = (await w.done("ann", pictureTriesOf, { document, picture, ...page })).items;
    assert.deepEqual(
      tries.map(({ gave }) => (gave.gave === "words" ? gave.current : gave.why)),
      [true, "refused", false],
    );
    assert.deepEqual(
      w.index.texts(document).filter((text) => text.includes("TONS")),
      ["WEIGHT LIMIT 5 TONS"],
    );
    assert.notEqual(w.heard.at(-1)?.pictures[0]?.before, null);
    assert.equal(
      await w.refused("ann", pictureTriesOf, { document, picture: { kind: "image", ref: "x", page: 1 }, ...page }),
      "picture_absent",
    );
    // Read again whole, the document still shows it there, and keeps its words with their chain.
    await again(w, document, { again: "whole" });
    await w.settle();
    const [carried] = await picturesIn(w, document);
    assert.equal(carried?.words.are, "read");
    assert.deepEqual(
      w.index.texts(document).filter((text) => text.includes("TONS")),
      ["WEIGHT LIMIT 5 TONS"],
    );
    assert.deepEqual(w.heard.at(-1)?.pictures, []);
  },

  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an office file's picture is asked for by its member, and the document is whole once each is read": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const part = sha256Of(PNG);
    ocr.say(`part ${part}`, ["ORG CHART OF THE CLERK"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(docx(["The clerk's office."], [], PNG));
    const reader = textReader(w.acquiring);
    const ann = await w.as("ann");
    assert.equal(await reader(ann, document as never, "CHART"), null, "a picture unread may hold it");
    assert.equal(await reader(ann, document as never, "clerk"), true);
    const [shown] = await picturesIn(w, document);
    assert.deepEqual([shown?.at, shown?.picture.kind === "image" && shown.picture.part], [null, part]);
    assert.deepEqual(
      (await w.done("ann", unreadOf, { document, ...page })).items.map((one) => one.of === "part" && one.code),
      ["picture-unread"],
    );
    await again(w, document, { again: "pictures", pictures: "unread" });
    await w.settle();
    assert.deepEqual(await w.stands(document), {
      text: "read",
      complete: "whole",
      picturesUnread: false,
      onlyPictures: false,
      overLimit: false,
    });
    assert.deepEqual((await w.done("ann", unreadOf, { document, ...page })).items, []);
    assert.equal(await reader(ann, document as never, "CHART"), true);
    assert.equal(await reader(ann, document as never, "sheriff"), false);
    const content = await w.done("ann", contentOf, { document, ...page });
    assert.equal(content.ofPart, false);
    // The read a package makes where no op is reached answers the same.
    const read = contentRead(w.acquiring, ann, { document: document as never, ...page });
    assert.deepEqual(read, { ok: true, value: content });
    const images = await w.done("ann", besideText, { document, what: "image", ...page });
    assert.deepEqual(
      images.items.map((one) => one.of === "image" && one.digest),
      [part],
    );
  },

  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  "without an engine no picture can be asked for, and one that stops answering is waited for once": async (
    state,
    env,
  ) => {
    const without = await world(state, env);
    const document = await without.read(REPORT);
    const [first] = await picturesIn(without, document);
    assert.deepEqual(
      [first?.askable, first?.words.are === "unread" && first.words.why],
      ["no_ocr_worker", "no-ocr-worker"],
    );
    assert.deepEqual((await without.shown(document)).better, []);
    const ask = { documents: [{ document, what: { again: "pictures", pictures: "unread" } as const }] };
    assert.deepEqual(
      (await without.done("ann", rereadCost, ask)).each.map(({ outcome }) => !outcome.ok && outcome.code),
      ["no_ocr_worker"],
    );
    const ocr = fakeOcr();
    ocr.state.down = true;
    const w = await world(state, env, { ocr });
    await again(w, document, { again: "pictures", pictures: "unread" });
    await w.settle();
    assert.equal((await w.shown(document)).again?.stalled?.code, "worker-unreachable");
    await w.pass(HOUR);
    assert.deepEqual(ocr.asked.length, 3);
    assert.deepEqual(
      (await picturesIn(w, document)).map(({ words }) => words.are === "unread" && [words.why, words.owed]),
      [
        ["worker-failed", true],
        ["worker-failed", true],
      ],
    );
    assert.equal((await w.shown(document)).again, null);
  },
});
