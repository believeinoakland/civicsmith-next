import assert from "node:assert/strict";
import type { Unread } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import { type Chain, readChain } from "@civicsmith/found-text-chain";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, TIPS } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import type * as C from "../../contract.ts";
import {
  besideText,
  citedFacts,
  linesOf,
  passageParts,
  passageText,
  picturesOf,
  pictureTriesOf,
  readAgain,
  readText,
  registerTranscriber,
  rereadCost,
  textOf,
  textReader,
  transcribePages,
  transcriptionCost,
  unitsNamed,
  unreadOf,
} from "../../contract.ts";
import { putAbout, putPage, putUnread } from "../../src/body.ts";
import { judgeComplete } from "../../src/coverage.ts";
import { documentRow } from "../../src/documents.ts";
import { addPictureTry, pictureName, putPicture } from "../../src/pictures.ts";
import { partUnread } from "../../src/reading/pages.ts";
import { requestOf } from "../../src/requests.ts";
import { State } from "../../src/state.ts";
import { landUnits, type NewUnit } from "../../src/units.ts";
import { accept } from "../../src/values.ts";
import { came, landed, type Own, paragraph, place, world } from "./world.ts";

const chainOf = (steps: readonly object[]): Chain => {
  const read = readChain(steps);
  return read.ok ? read.chain : assert.fail("a chain of the test does not read");
};
const LAYER = chainOf([{ step: "layer", tier: 1, container: "pdf", cap: "B" }]);
const PICTURE_CHAIN = chainOf([{ step: "pixels" }, { step: "ocr", engine: "tesseract", version: "5" }]);
const ENGINE = { tier: 3, program: "ocr-worker", build: "ocr-1", engine: "tesseract", version: "5" } as const;
const OWN = { tier: 1, program: "main", build: "build-1", engine: null, version: null } as const;
const ASKED = { by: "ann", at: "2026-12-01T09:00:00.000Z", reason: "The photograph shows a sign." } as never;

const pageAt = (page: number): Extent => place({ kind: "pdf-page", page } as never);
const pictureOn = (page: number, citedAs: "text" | "bytes" = "text"): Extent =>
  place({ kind: "image", page, rect: [10, 10, 90, 90], citedAs } as never);
const pageText = (page: number, text: string): NewUnit =>
  paragraph(page, text, { place: pageAt(page), producers: [OWN] });

/** Lands a PDF by hand: its pages' texts, `null` for a page nobody read, which is then owed; and a picture on some, whose
 *  words are given, or `null` where nobody read them. */
function pdf(
  w: Own,
  document: Id<string>,
  pages: readonly (string | null)[],
  pictures: Readonly<Record<number, string | null>> = {},
): C.ReadingId {
  const pageImages = new Map(pages.map((_, page) => [page, page in pictures ? [[10, 10, 90, 90] as const] : []]));
  const units = pages.flatMap((text, page) => (text === null ? [] : [pageText(page, text)]));
  const reading = landed(w, document, units, {
    chain: LAYER,
    facts: { container: "pdf", pages: pages.length, paragraphs: null, pageImages },
  });
  const state = State.of(w.acquiring);
  state.transact(null, (tx) => {
    const body = documentRow(state, document)?.body ?? assert.fail("nothing landed");
    const of = { document: document as never, body };
    for (const [page, text] of pages.entries()) {
      const record = {
        page,
        producers: text === null ? [] : [OWN],
        chars: text?.length ?? 0,
        glyphs: text?.length ?? 0,
        textSha256: null,
        marks: text === null ? [{ page, reason: "no-text-layer", font: null, codes: "", count: 1 }] : [],
        unread: text === null ? "not-reached" : null,
        refusal: null,
        pictures: pageImages.get(page) ?? [],
        unreadPictures: pictures[page] === null ? 1 : 0,
        legible: null,
        partlyLegible: false,
      } as never;
      putPage(state, tx, of, { record, units: 1, words: 1, ownText: null, digestChecked: null });
      if (text === null) {
        const item = { of: "page", page, why: "not-reached", refusal: null, owed: true } as const;
        putUnread(tx, of, [{ seq: page, item, overLimit: false, isAnywhere: false, isApart: false, misses: [] }]);
      }
      const words = pictures[page];
      if (words === undefined) continue;
      const at = pictureOn(page);
      const picture = pictureName(at);
      const base = {
        picture,
        order: [page, 0],
        place: at,
        anchor: pageAt(page),
        hidden: false,
        readable: true,
      } as const;
      if (words === null) {
        const unread = { why: "not-reached", refusal: null, owed: true, asked: null } as const;
        putPicture(tx, of, { ...base, unit: null, words: null, wordsTry: null, unread, triedSince: null });
        const item = {
          of: "page_in_part",
          page,
          unreadPictures: 1,
          picturesUndetermined: false,
          partlyLegible: false,
          undecoded: false,
        } as const;
        putUnread(tx, of, [{ seq: page, item, overLimit: false, isAnywhere: false, isApart: false, misses: [] }]);
        continue;
      }
      const made = { order: [page, 1, 0], kind: "picture-words", place: at, anchor: pageAt(page) } as const;
      const [unit = null] = landUnits(state, tx, { ...of, reading }, [
        paragraph(page, words, { ...made, producers: [ENGINE] }),
      ]);
      const gave = { gave: "words", chain: PICTURE_CHAIN, digest: "0".repeat(64) } as never;
      const wordsTry = addPictureTry(tx, document, picture, {
        asked: ASKED,
        ended: state.instant(),
        producer: ENGINE,
        gave,
      });
      const how = {
        producer: ENGINE,
        chain: PICTURE_CHAIN,
        partlyLegible: false,
        digestChecked: true,
        asked: ASKED,
      };
      putPicture(tx, of, { ...base, unit, words: how, wordsTry, unread: null, triedSince: null });
    }
    judgeComplete(state, tx, document);
    return accept(true);
  });
  return reading;
}
const textsOf = (page: { readonly items: readonly C.UnitShown[] }): readonly string[] =>
  page.items.map(({ text }) => text);
const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string | undefined => outcome.code;

export const Cases = casesObject({
  "the assistant reads five pages at a time, a picture's words with the page that shows it": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    pdf(w, document, ["p0", "p1", "p2", "p3", "p4", "p5", "p6"], { 1: "on the sign", 4: "on the map" });
    const ai = aiIn(TIPS);
    const first = await w.done(ai, readText, { document, from: null, limit: 200 });
    assert.deepEqual(textsOf(first), ["p0", "p1", "on the sign", "p2", "p3", "p4", "on the map"]);
    assert.equal(first.items[2]?.machineRead, true);
    const rest = await w.done(ai, readText, { document, from: { after: first.next ?? "" }, limit: 200 });
    assert.deepEqual([textsOf(rest), rest.next, rest.stillReading], [["p5", "p6"], null, false]);
    const member = await w.done("ann", readText, { document, from: null, limit: 200 });
    assert.equal(member.items.length, 9);

    const long = await came(w, "two", "text/plain");
    landed(w, long, [paragraph(0, "a".repeat(40_000)), paragraph(1, "b")]);
    const alone = await w.done(ai, readText, { document: long, from: null, limit: 200 });
    assert.deepEqual([alone.items.length, alone.next === null], [1, false]);
    assert.equal(
      await w.refused(ai, readText, { document, from: { after: alone.next ?? "" }, limit: 9 }),
      "position_malformed",
    );
  },

  "a read begins at a place, and where no text stands there at what follows it": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    pdf(w, document, ["p0", null, "p2"], { 0: "on the sign" });
    const from = async (at: Extent) =>
      textsOf(await w.done("ann", readText, { document, from: { place: at as unknown as JsonValue }, limit: 9 }));
    assert.deepEqual(await from(pageAt(1)), ["p2"]);
    assert.deepEqual(await from(pictureOn(0)), ["on the sign", "p2"]);
    assert.deepEqual(await from(pageAt(0)), ["p0", "on the sign", "p2"]);
    const past = { document, from: { place: pageAt(3) as unknown as JsonValue }, limit: 9 };
    assert.equal(await w.refused("ann", readText, past), "place_outside");

    const text = await came(w, "two", "text/plain");
    landed(w, text, [paragraph(0, "first"), paragraph(2, "third")], { facts: { paragraphs: 4 } });
    const at = (para: number) => ({ place: place({ kind: "doc-para", para } as never) as unknown as JsonValue });
    const read = async (para: number) =>
      textsOf(await w.done("ann", readText, { document: text, from: at(para), limit: 9 }));
    assert.deepEqual([await read(1), await read(3)], [["third"], []]);
  },

  "a passage gives a picture's words at the picture's own place and at no other": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    pdf(w, document, ["p0", "p1", null], { 0: "on the sign", 1: null });
    const ann = await w.as("ann");
    const at = (extent: Extent) => passageText(w.acquiring, ann, document, extent);
    const page = at(pageAt(0));
    assert.ok(page.ok);
    assert.deepEqual([page.value.parts.map(({ text }) => text), page.value.machineRead], [["p0"], false]);
    assert.deepEqual(page.value.cap, { letter: "B" });
    const all = at(place({ kind: "document" } as never));
    assert.deepEqual(all.ok && all.value.parts.map(({ text }) => text), ["p0", "p1"]);
    // Nothing places a line in a rectangle of the page, so the page is given and says so by its place.
    const part = at(place({ kind: "pdf-page", page: 0, rect: [0, 0, 5, 5] } as never));
    assert.deepEqual(part.ok && part.value.parts.map(({ place: where }) => where), [pageAt(0)]);
    // The picture nobody read on the next page is missing of a rectangle that shows it, and of no other.
    const read = ([0, 85] as const).map((x) => {
      const beside = at(place({ kind: "pdf-page", page: 1, rect: [x + 10, 5, x, 200] } as never));
      return beside.ok && beside.value.read;
    });
    const clear = at(place({ kind: "pdf-page", page: 1, rect: [100, 5, 200, 200] } as never));
    assert.deepEqual([...read, clear.ok && clear.value.read], ["in_part", "in_part", "whole"]);
    const sign = at(pictureOn(0));
    assert.ok(sign.ok);
    assert.deepEqual([sign.value.parts.map(({ text }) => text), sign.value.machineRead], [["on the sign"], true]);
    assert.equal(sign.value.cap?.letter, null);
    assert.equal(codeOf(at(pictureOn(0, "bytes"))), "place_not_text");
    assert.equal(codeOf(at(pictureOn(1))), "place_not_text");
    const parts = passageParts(w.acquiring, ann, document, pictureOn(1));
    assert.deepEqual(parts.ok && [...parts.value], []);
    const unread = at(pageAt(2));
    assert.deepEqual(unread.ok && unread.value.parts, []);
    const outside = at(pageAt(9));
    assert.ok(!outside.ok && outside.code === "place_outside" && outside.bounds !== undefined);

    const facts = citedFacts(w.acquiring, document);
    assert.ok(facts.ok);
    assert.deepEqual(facts.value.pictures, [{ place: pictureOn(0), chain: PICTURE_CHAIN }]);
    assert.deepEqual(facts.value.facts.pageImages?.get(0), [[10, 10, 90, 90]]);
  },

  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a part that was not read may hold beside the text, and which passages rest on it, are told as its reader says":
    async (state, env) => {
      const w = world(state, env);
      const document = await came(w, "one", "text/plain");
      landed(w, document, [paragraph(0, "one")]);
      const held = State.of(w.acquiring);
      const of = () => ({
        document: document as never,
        body: documentRow(held, document)?.body ?? assert.fail("nothing landed"),
      });
      held.transact(null, (tx) => {
        putAbout(held, tx, of(), { lookedFor: ["name", "link"] });
        return accept(true);
      });
      const table = String(
        state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%\\_\\_unread' ESCAPE '\\'").one().name,
      );
      /** What is told where one part was not read, of which its reader says this. */
      const told = async (says: Pick<Unread, "textLost" | "apart" | "misses">) => {
        const stated = { code: "part-unreadable", part: "xl/a.xml", at: null, detail: null, count: null } as const;
        state.storage.sql.exec(`DELETE FROM "${table}"`);
        held.transact(null, (tx) => {
          putUnread(tx, of(), [{ seq: 0, ...partUnread({ ...stated, ...says }) }]);
          judgeComplete(held, tx, document);
          return accept(true);
        });
        const looked: boolean[] = [];
        for (const what of ["name", "link"] as const)
          looked.push((await w.done("ann", besideText, { document, what, after: null, limit: 1 })).lookedFor);
        const at = passageText(w.acquiring, await w.as("ann"), document, place({ kind: "doc-para", para: 0 } as never));
        const { items } = await w.done("ann", unreadOf, { document, after: null, limit: 5 });
        assert.deepEqual(items, [{ of: "part", ...stated, textLost: says.textLost }]);
        const { state: stands } = await w.done("ann", textOf, { document });
        return [...looked, at.ok && at.value.read, stands.text === "read" && stands.complete];
      };
      assert.deepEqual(await told({ textLost: false, apart: false, misses: [] }), [true, true, "whole", "whole"]);
      assert.deepEqual(await told({ textLost: false, apart: false, misses: ["links"] }), [
        ...[true, false],
        ...["whole", "whole"],
      ]);
      assert.deepEqual(await told({ textLost: true, apart: true, misses: ["named"] }), [
        ...[false, true],
        ...["whole", "partial"],
      ]);
      assert.deepEqual(await told({ textLost: true, apart: false, misses: ["named", "links"] }), [
        ...[false, false],
        ...["in_part", "partial"],
      ]);
    },

  "a passage longer than one answer is counted and not given": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    landed(w, document, [paragraph(0, "é".repeat(300_000)), paragraph(1, "é".repeat(300_000))]);
    const whole = place({ kind: "document" } as never);
    const over = passageText(w.acquiring, await w.as("ann"), document, whole);
    assert.ok(!over.ok && over.code === "passage_over");
    assert.equal(over.characters, 600_000);
    const parts = passageParts(w.acquiring, await w.as("ann"), document, whole);
    assert.equal(parts.ok && [...parts.value].length, 2);
  },

  "whether a text holds a value is told only of what was read to its end": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    const holds = async (value: string, who = "ann") =>
      textReader(w.acquiring)(await w.as(who), document as never, value);
    pdf(w, document, ["Case 24-117"], { 0: null });
    assert.deepEqual([await holds("24-117"), await holds("24-118"), await holds(" ")], [true, null, null]);
    pdf(w, document, ["Case 24-117"], { 0: "Lot 9" });
    assert.deepEqual([await holds("Lot 9"), await holds("24-118")], [true, false]);
    await limit(w, document, [TIPS]);
    assert.equal(await holds("24-117", "cy"), null);
  },

  "a document the call may not see answers as one not held, in each read": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "one", "text/plain");
    pdf(w, document, ["p0"], { 0: "on the sign" });
    const read = await w.done("ann", readText, { document, from: null, limit: 1 });
    const unit = read.items[0]?.unit ?? assert.fail("no unit");
    await limit(w, document, [TIPS]);
    const page = { document, after: null, limit: 9 };
    const picture = pictureOn(0) as unknown as JsonValue;
    assert.equal(await w.refused("cy", readText, { document, from: null, limit: 9 }), "document_unknown");
    assert.equal(await w.refused("cy", unreadOf, page), "document_unknown");
    assert.equal(await w.refused("cy", picturesOf, page), "document_unknown");
    assert.equal(await w.refused("cy", pictureTriesOf, { ...page, picture }), "document_unknown");
    assert.equal(await w.refused("cy", linesOf, { ...page, of: { picture } }), "document_unknown");
    assert.deepEqual(unitsNamed(w.acquiring, await w.as("cy"), [{ document, unit }]), [null]);
    assert.equal(unitsNamed(w.acquiring, await w.as("bo"), [{ document, unit }])[0]?.text, "p0");
    const passage = passageText(w.acquiring, await w.as("cy"), document, pageAt(0));
    assert.equal(codeOf(passage), "document_unknown");
    const shown = await w.done("bo", picturesOf, page);
    assert.deepEqual(
      [shown.items[0]?.words.are, shown.items[0]?.askable, shown.undetermined],
      ["read", "no_ocr_worker", false],
    );
    const tries = await w.done("bo", pictureTriesOf, { ...page, picture });
    assert.equal(tries.items[0]?.gave.gave === "words" && tries.items[0].gave.current, true);
  },

  "a request on several documents answers of each, and begins all that was shown or none": async (state, env) => {
    const w = world(state, env, { ocr: () => ({ ok: false, code: "worker-unreachable", status: null }) });
    const [one, two, hidden] = [
      await came(w, "one", "text/plain"),
      await came(w, "two", "text/plain"),
      await came(w, "three", "text/plain"),
    ];
    pdf(w, one, ["p0", "p1"], { 0: null, 1: null });
    pdf(w, two, ["p0"], { 0: "on the sign" });
    pdf(w, hidden, ["p0"], { 0: null });
    await limit(w, hidden, [DUES]);
    const what = { again: "pictures", pictures: "unread" } as const;
    const documents = [hidden, one, two, "no id"].map((document) => ({ document, what }));
    const cost = await w.done("bo", rereadCost, { documents });
    const codes = cost.each.map(({ item, outcome }) => [item, outcome.ok ? outcome.value.pictures : outcome.code]);
    assert.deepEqual(codes, [
      [hidden, "document_unknown"],
      [one, 2],
      [two, "nothing_unread"],
      ["no id", "document_unknown"],
    ]);
    assert.deepEqual(cost.all, { pages: 0, ocrPages: 0, pictures: 2, about: null, stales: false });
    const held = State.of(w.acquiring);
    const ask = { documents, seen: cost.seen, reason: "The signs are cited." };
    assert.equal(await w.refused("bo", readAgain, { ...ask, reason: " " }), "words_malformed");
    assert.equal(await w.refused("ann", readAgain, ask), "cost_changed");
    assert.equal(await w.refused("bo", readAgain, { ...ask, documents: documents.slice(1) }), "cost_changed");
    assert.equal(
      await w.refused("bo", readAgain, { ...ask, documents: [...documents, ...documents] }),
      "documents_malformed",
    );
    assert.equal(requestOf(held, one), null);
    const done = await w.done("bo", readAgain, ask);
    assert.deepEqual(
      done.map(({ outcome }) => (outcome.ok ? outcome.value.again?.reason : outcome.code)),
      ["document_unknown", "The signs are cited.", "nothing_unread", "document_unknown"],
    );
    // Asked twice, it finds what it began, and begins nothing more.
    assert.equal(await w.refused("bo", readAgain, ask), "cost_changed");
    const contributes = w.here.members.get("bo");
    assert.ok(contributes);
    contributes.contributes = false;
    assert.equal(await w.refused("bo", readAgain, ask), "capability_missing");
  },

  "a transcription is judged here before a model's package is asked, and again as it is written": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    let price = 5;
    let quoted = 0;
    const transcriber = {
      quote: async () => {
        quoted += 1;
        return { ok: true, value: { cents: price } } as const;
      },
      transcribe: async () => assert.fail("nothing is transcribed here"),
    } as unknown as C.Transcriber;
    const document = await came(w, "one", "text/plain");
    pdf(w, document, ["p0", null]);
    const ask = { document, pages: [1], project: null as string | null, account: "team" };
    assert.equal(await w.refused("bo", transcriptionCost, ask), "no_transcriber");
    assert.ok(registerTranscriber(w.acquiring, transcriber).ok);
    assert.equal(await w.refused("bo", transcriptionCost, { ...ask, pages: [0] }), "page_has_text");
    assert.equal(await w.refused("bo", transcriptionCost, { ...ask, project: DUES }), "project_not_joined");
    assert.equal(await w.refused("bo", transcriptionCost, { ...ask, project: MINE }), "project_not_joined");
    assert.equal(quoted, 0);
    const cost = await w.done("bo", transcriptionCost, { ...ask, project: TIPS });
    assert.deepEqual([cost.pages, cost.quote], [1, { cents: 5 }]);
    const act = { ...ask, project: TIPS, seen: cost.seen, reason: "The page is a photograph." };
    price = 6;
    assert.equal(await w.refused("bo", transcribePages, act), "cost_changed");
    assert.equal(requestOf(State.of(w.acquiring), document), null);
    price = 5;
    const shown = await w.done("bo", transcribePages, act);
    assert.equal(shown.again?.what, "transcription");
    assert.equal(JSON.stringify(shown).includes(TIPS), false);
  },
});
