// A part of a document as a picture, and a passage in a member's language.
import assert from "node:assert/strict";
import { decodePng } from "@civicsmith/found-images";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  markCitable,
  pictureOf,
  registerTranslator,
  type TranslationAsk,
  type Translator,
  translateContent,
  typePart,
} from "../../contract.ts";
import { photo } from "./images.ts";
import { docx, pdf, SCAN } from "./made.ts";
import { bytesOf, DUES, everyRow, id, sha256Of, TIPS, value, type World, world } from "./support.ts";

const PAGE = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const WHOLE = { kind: "document", ref: "document" };
const PICTURE = { kind: "image", ref: "the picture", page: 0, rect: [0, 0, 600, 800] };

async function pictured(w: World, document: string, place: JsonValue, who: "ann" | "run" | "away" = "ann") {
  return pictureOf(w.contents, await w.as(who), id(document), place);
}
async function refused(w: World, document: string, place: JsonValue, who: "ann" | "run" | "away" = "ann") {
  const answer = await pictured(w, document, place, who);
  return answer.ok ? "accepted" : (answer.why ?? answer.code);
}

export const Cases = casesObject({
  // canon:xsda2k — A crop shown to a member is a derived rendition and says so
  // canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
  "a scan, a region of it, the picture on it, a photo and a picture in a file are shown, each said to be derived":
    async (state, env) => {
      const w = await world(state, env);
      const bytes = pdf([SCAN, { text: ["Words of its own"] }]);
      const document = await w.read(bytes);
      const page = value(await pictured(w, document, PAGE(0)));
      assert.deepEqual([page.shown.width, page.shown.height, page.shown.upright], [60, 40, true]);
      assert.deepEqual(page.shown.of, { capture: sha256Of(bytes), place: PAGE(0) });
      assert.deepEqual([page.shown.derived, page.shown.digest], [true, sha256(page.file)]);
      assert.equal(page.shown.bytes, page.file.length);
      // The picture is painted over the whole page: a quarter of the page is a quarter of the picture.
      const region = value(await pictured(w, document, { ...PAGE(0), rect: [300, 400, 600, 800] }));
      assert.deepEqual([region.shown.width, region.shown.height, region.shown.mediaType], [30, 20, "image/png"]);
      assert.equal((await decodePng(region.file)).ok, true);
      assert.equal(value(await pictured(w, document, PICTURE)).shown.width, 60);
      const shot = await photo(40, 20);
      const own = await w.read(shot);
      const shown = value(await pictured(w, own, WHOLE)).shown;
      assert.deepEqual([shown.width, shown.height, shown.upright], [40, 20, true]);
      const holder = await w.read(docx(["A letter"], [], shot));
      const part = { kind: "image", ref: "image1.png", part: "word/media/image1.png" };
      assert.equal(value(await pictured(w, holder, part)).shown.width, 40);
      assert.ok(!everyRow(w).includes(shown.digest));
    },
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "no picture is given of text, of a place outside, of a file out of use, nor to anyone but a member in session":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(pdf([{ text: ["Words"] }, SCAN]));
      assert.equal(await refused(w, document, PAGE(0)), "place_not_a_picture");
      assert.equal(await refused(w, document, WHOLE), "place_not_a_picture");
      assert.equal(await refused(w, document, { ...PICTURE, page: 1, rect: [0, 0, 5, 5] }), "place_outside");
      assert.equal(await refused(w, document, PAGE(7)), "place_outside");
      assert.equal(await refused(w, document, { kind: "page" }), "place_malformed");
      assert.equal(await refused(w, await w.read("Words."), WHOLE), "place_not_a_picture");
      assert.equal(await refused(w, "INFO-none", WHOLE), "document_unknown");
      assert.equal(await refused(w, await w.bring("ann", "Unscanned."), WHOLE), "document_not_in_use");
      for (const who of ["run", "away"] as const)
        assert.equal(await refused(w, document, PAGE(1), who), "not_a_session");
      assert.equal(await refused(w, document, PAGE(1)), "accepted");
    },
  // canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "a passage is translated by the one translator, labeled with the model, beside the original, and kept nowhere":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("The lease ends in May.\n\nIt may be renewed.\n");
      const place = { kind: "doc-para", ref: "¶1", para: 0 };
      const { address } = await w.done("ann", markCitable, { document, place, quote: null });
      const asked = { document, address, to: "es", project: TIPS, account: "ann's own" };
      const told = (more: object = {}) => w.refused("ann", translateContent, { ...asked, ...more } as never);
      assert.equal(await told(), "no_translator");
      const given: TranslationAsk[] = [];
      let isKeptAway = false;
      const translator: Translator = async (_ctx, ask) => {
        given.push(ask);
        if (isKeptAway) return { ok: false, code: "kept_away" as ForeignCode };
        return { ok: true, value: { text: "El arriendo vence en mayo.", from: "en", model: "reader", version: "9" } };
      };
      value(registerTranslator(w.contents, translator));
      const twice = registerTranslator(w.contents, translator);
      assert.equal(!twice.ok && twice.code, "translator_registered");
      assert.deepEqual(await w.done("ann", translateContent, asked), {
        machine: { model: "reader", version: "9" },
        from: "en",
        to: "es",
        text: "El arriendo vence en mayo.",
        original: "The lease ends in May.",
        of: sha256("The lease ends in May."),
      });
      assert.deepEqual(given, [
        { words: "The lease ends in May.", to: "es", document, project: TIPS, account: "ann's own" },
      ]);
      assert.ok(!everyRow(w).includes("arriendo"));
      isKeptAway = true;
      assert.equal(await told(), "kept_away");
      assert.equal(await told({ to: "not a language" }), "language_malformed");
      assert.equal(await told({ address: "0".repeat(64) }), "content_unknown");
      assert.equal(await w.refused("bo", translateContent, { ...asked, project: DUES }), "project_not_joined");
      assert.equal(await w.refused("run", translateContent, asked), "assistant_fenced");
      const scan = await w.read(pdf([SCAN]));
      const image = await w.done("ann", markCitable, { document: scan, place: PICTURE, quote: null });
      assert.equal(await told({ document: scan, address: image.address }), "nothing_to_translate");
      const typed = await w.done("ann", typePart, { document: scan, place: PAGE(0), typed: "x ".repeat(10_001) });
      assert.equal(await told({ document: scan, address: typed.address }), "translation_over");
      await w.hold(sha256Of(bytesOf("The lease ends in May.\n\nIt may be renewed.\n")));
      assert.equal(await told(), "document_not_in_use");
    },
});
