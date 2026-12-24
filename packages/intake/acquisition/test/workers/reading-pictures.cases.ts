import assert from "node:assert/strict";
import type { Extent, Rect } from "@civicsmith/found-passages";
import type { PageRecord } from "@civicsmith/found-reading";
import type { Id } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import { fileKey } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  interpretedParts,
  openPart,
  readingsOf,
  readText,
  registerTranscriber,
  textOf,
  unitsHeld,
} from "../../contract.ts";
import { type PageRow, putPage, putUnread, unreadAfter } from "../../src/body.ts";
import { documentRow } from "../../src/documents.ts";
import { type PictureRow, pictureAt, pictureName, pictureTriesBefore, putPicture } from "../../src/pictures.ts";
import { disownAll, isOwed } from "../../src/queue.ts";
import { judgeReread, judgeTranscription } from "../../src/reading/index.ts";
import { transcribed } from "../../src/reading/transcription.ts";
import { putRequest, type RequestRow, requestOf } from "../../src/requests.ts";
import { type InUse, standing, textHeld } from "../../src/standing.ts";
import { State } from "../../src/state.ts";
import { accept, DAY, must } from "../../src/values.ts";
import { pdf } from "./reading-ladder.files.ts";
import { came, type Fleet, landed, type Own, paragraph, searchedIn, UNREACHABLE, world } from "./world.ts";

const FIGURE: Rect = [100, 200, 400, 500];
const OTHER: Rect = [450, 200, 550, 300];
const picture = (rect: Rect): Extent => ({ kind: "image", ref: "page 1", page: 0, rect, citedAs: "text" });
const engine = { name: "tesseract", version: "5", model: "eng", coreSha256: "", modelSha256: "" };
/** What the OCR worker answers of a picture that shows these words. */
const words =
  (text: string): NonNullable<Fleet["ocr"]> =>
  ({ page }) =>
    ({
      ok: true,
      build: "ocr-1",
      engine,
      page,
      kind: "picture",
      digestChecked: true,
      lines: [
        {
          text,
          confidence: { basis: "engine", value: 0.9 },
          source: { kind: "pdf-page", page, rect: [0, 0, 10, 10], space: "pixels" },
        },
      ],
      dropped: { blank: 0, unanchored: 0 },
      image: {},
      legibility: { words: 2, read: 2 },
      notes: [],
      cap: null,
      measuredBy: null,
    }) as never;
const NOTHING = (() => ({
  ok: false,
  code: "nothing-read",
  build: "ocr-1",
  engine,
  kind: "picture",
  digestChecked: true,
  dropped: { blank: 0, unanchored: 0 },
  notes: [],
})) as unknown as NonNullable<Fleet["ocr"]>;

const record = (page: number, more: Partial<PageRecord>): PageRow => ({
  record: {
    page,
    producers: [{ tier: 1, program: "main", build: "build-1", engine: null, version: null }],
    chars: 10,
    glyphs: 9,
    textSha256: null,
    marks: [],
    unread: null,
    refusal: null,
    pictures: [],
    unreadPictures: 0,
    legible: null,
    partlyLegible: false,
    ...more,
  },
  units: 1,
  words: 2,
  ownText: null,
  digestChecked: null,
});
/** A page of text that shows two pictures, and a scan nobody read, as a reading would have landed them. */
async function report(
  w: Own,
): Promise<{ readonly document: Id<string>; readonly state: State; readonly held: () => ReturnType<typeof textOfIt> }> {
  // Its picture's samples stand as they are, each byte where it was: no decoder of pictures takes them in hexadecimal.
  const drawn = new TextDecoder().decode(pdf([{ lines: ["Budget report"], figure: true }, { scan: true }]));
  const file = drawn.replace("/Filter /ASCIIHexDecode", " ".repeat("/Filter /ASCIIHexDecode".length));
  const document = await came(w, file, "application/pdf");
  landed(w, document, [paragraph(0, "Budget report", { place: { kind: "pdf-page", ref: "page 1", page: 0 } })], {
    facts: { container: "pdf", pages: 2 },
  });
  const state = State.of(w.acquiring);
  const held = () => textOfIt(state, document);
  state.transact(null, (tx) => {
    const of = held();
    putPage(state, tx, of, record(0, { pictures: [FIGURE, OTHER], unreadPictures: 2 }));
    const marks = [{ page: 1, reason: "no-text-layer", font: null, codes: null }] as never;
    const scan = { producers: [], chars: 0, glyphs: 0, marks, unread: "not-reached", pictures: [[0, 0, 612, 792]] };
    putPage(state, tx, of, { ...record(1, scan as never), units: 0, words: 0 });
    const item: C.UnreadItem = {
      of: "page_in_part",
      page: 0,
      unreadPictures: 2,
      picturesUndetermined: false,
      partlyLegible: false,
      undecoded: false,
    } as never;
    putUnread(tx, of, [{ seq: 0, item, overLimit: false, isAnywhere: false, isApart: false, misses: [] }]);
    for (const [at, rect] of [FIGURE, OTHER].entries())
      putPicture(tx, of, {
        picture: pictureName(picture(rect)),
        order: [0, at],
        place: picture(rect),
        anchor: { kind: "pdf-page", ref: "page 1", page: 0 },
        hidden: false,
        readable: true,
        unit: null,
        words: null,
        wordsTry: null,
        unread: { why: "not-reached", refusal: null, owed: true, asked: null },
        triedSince: null,
      });
    return accept(true);
  });
  return { document, state, held };
}
const textOfIt = (state: State, document: string) => must(textHeld(state, document), "the text");
const asked = { by: "ann", at: "2026-12-24T08:00:00.000Z", reason: "The chart holds the figures." } as never;
async function ask(w: Own, state: State, document: Id<string>, rects: readonly Rect[]): Promise<void> {
  const request: RequestRow = { document, what: "pictures", asked, detail: {} };
  state.transact(null, (tx) => {
    putRequest(
      state,
      tx,
      request,
      rects.map((rect) => ({ picture: pictureName(picture(rect)) })),
    );
    return accept(true);
  });
  await arm(state.given.scheduler);
  await w.settle();
}
const pictureIn = (state: State, of: ReturnType<typeof textOfIt>, rect: Rect): PictureRow =>
  pictureAt(state, of, picture(rect)) ?? assert.fail("the picture is held");

export const Cases = casesObject({
  "a picture's words are searched under its own chain, and stand when a later try gives none": async (it, env) => {
    const w = world(it, env, { ocr: words("Parks 40%") });
    const { document, state, held } = await report(w);
    const why = async () => {
      const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 10 });
      return items.flatMap(({ kinds }) => kinds.map((one) => one.state.stands === "not_done" && one.state.why));
    };
    await w.done("ann", openPart, { document, part: picture(FIGURE) as never });
    await w.settle();
    assert.deepEqual(await why(), ["no_text"]);
    await ask(w, state, document, [FIGURE]);
    assert.deepEqual(await why(), ["no_reader"], "text was read there since");
    const read = pictureIn(state, held(), FIGURE);
    assert.deepEqual(searchedIn(w.told, document), ["Budget report", "Parks 40%"]);
    assert.equal(
      read.words?.chain.some(({ step }) => step === "ocr"),
      true,
    );
    assert.equal(requestOf(state, document), null);
    assert.equal(isOwed(state, document, "pictures"), false);
    const [item] = unreadAfter(state, held(), null, 10);
    assert.equal(item?.item.of === "page_in_part" && item.item.unreadPictures, 1);
    const [changed] = w.told.changes.slice(-1);
    assert.equal(changed?.before?.reading, changed?.now.reading);
    assert.deepEqual(changed?.pages, []);
    assert.deepEqual(
      changed?.pictures.map(({ before }) => before),
      [null],
    );

    w.fleet.ocr = NOTHING;
    await ask(w, state, document, [FIGURE]);
    const tried = pictureIn(state, held(), FIGURE);
    assert.equal(tried.unit, read.unit);
    assert.equal(tried.triedSince?.why, "nothing-read");
    assert.equal(tried.triedSince?.owed, false);
    assert.equal(pictureTriesBefore(state, document, tried.picture, Number.MAX_SAFE_INTEGER, 10).length, 2);

    // Read again, the new words take the old ones' place in the search.
    w.fleet.ocr = words("Parks 41%");
    await ask(w, state, document, [FIGURE, OTHER]);
    assert.deepEqual(searchedIn(w.told, document), ["Budget report", "Parks 41%", "Parks 41%"]);
    assert.equal(pictureIn(state, held(), FIGURE).triedSince, null);
    assert.equal(documentRow(state, document)?.picturesUnread, false);
  },

  "a worker that doesn't answer is waited for once, and every picture left says so": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const { document, state, held } = await report(w);
    await ask(w, state, document, [FIGURE, OTHER]);
    await w.pass(60 * 60_000);
    assert.equal(w.fleet.ocrAsked.filter((one) => one.picture !== undefined).length, 3);
    for (const rect of [FIGURE, OTHER]) {
      const { unread } = pictureIn(state, held(), rect);
      assert.deepEqual([unread?.why, unread?.refusal, unread?.owed], ["worker-failed", "worker-unreachable", true]);
    }
    assert.equal(requestOf(state, document), null);
  },

  // canon:arfq6z — What each level's looks record
  "a request of which a picture was tried in vain as often as it may be is told as stopped short": async (it, env) => {
    const w = world(it, env, {
      ocr: (one) =>
        one.picture !== undefined && "rect" in one.picture && one.picture.rect[0] === FIGURE[0]
          ? words("Parks 40%")(one)
          : ({ ok: false, code: "reading-failed" } as never),
    });
    const { document, state } = await report(w);
    await ask(w, state, document, [FIGURE, OTHER]);
    await w.pass(60 * 60_000);
    const items = await w.items("ann", ACQUISITION_PACKAGE);
    assert.deepEqual(
      items.map(({ summary, detail }) => [summary.code, detail.code]),
      [["pictures_unread", "stopped_short"]],
    );
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a document whose stored bytes are altered gives no text until they are back, and is then read from its start":
    async (it, env) => {
      const w = world(it, env, { ocr: () => ({ ok: false, code: "digest-mismatch" }) as never });
      const { document } = await report(w);
      const before = await w.done("ann", textOf, { document });
      const key = fileKey(w.filesName, "captured", before.capture ?? assert.fail("it was captured"));
      const captured = (await (await env.FILES.get(key))?.arrayBuffer()) ?? assert.fail("its file is held");
      const altered = new Uint8Array(captured.slice(0));
      altered[altered.length - 1] = 0;
      await env.FILES.put(key, altered);
      await w.done("ann", openPart, { document, part: { kind: "document", ref: "all" } });
      await ask(w, State.of(w.acquiring), document, [FIGURE]);
      const held = await w.done("ann", textOf, { document });
      assert.deepEqual([held.state.text === "held" && held.state.why, held.reading], ["file_altered", null]);
      assert.equal(await w.refused("ann", readText, { document, from: null, limit: 1 }), "document_not_in_use");
      const index = unitsHeld(w.acquiring, document, null, 10);
      assert.equal(index.ok ? null : index.code, "document_not_in_use");
      assert.deepEqual(searchedIn(w.told, document), []);
      await w.pass(DAY);
      assert.equal((await w.done("ann", textOf, { document })).state.text, "held");
      assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "Budget report"), []);

      await env.FILES.put(key, captured);
      w.fleet.ocr = words("Parks 40%");
      await w.pass(DAY);
      assert.deepEqual(searchedIn(w.told, document), ["Budget report", "Parks 40%"]);
      const readings = (await w.done("ann", readingsOf, { document, after: null, limit: 10 })).items;
      assert.deepEqual(
        readings.map(({ reading, current, asked: by }) => [reading === before.reading?.reading, current, by?.by]),
        [
          [false, true, "ann"],
          [true, false, undefined],
        ],
      );
      assert.equal(w.told.changes.at(-1)?.before?.reading, before.reading?.reading, "what cites the old one is told");
      const items = await w.items("ann", ACQUISITION_PACKAGE);
      assert.deepEqual(
        items.map(({ detail }) => detail.code),
        ["stopped_short"],
        "a picture beside the text was asked for, and is still unread",
      );
    },

  "what a worker read of a document whose work went meanwhile lands nowhere": async (it, env) => {
    const w = world(it, env, { ocr: words("Parks 40%") });
    const { document, state, held } = await report(w);
    w.fleet.ocr = (request) => {
      state.transact(null, (tx) => {
        disownAll(tx, document);
        return accept(true);
      });
      return words("Parks 40%")(request);
    };
    await ask(w, state, document, [FIGURE]);
    assert.equal(w.fleet.ocrAsked.filter((one) => one.picture !== undefined).length, 1);
    assert.equal(pictureIn(state, held(), FIGURE).words, null);
    assert.deepEqual(searchedIn(w.told, document), ["Budget report"]);
  },

  "a request for pictures is refused by what each place names": async (it, env) => {
    const w = world(it, env, { ocr: NOTHING });
    const { document, state } = await report(w);
    const one = standing(state, await w.as("ann"), document) as InUse;
    const judged = (pictures: C.RereadWhat & { readonly again: "pictures" }) => judgeReread(state, one, pictures);
    const code = (...pictures: readonly unknown[]) => {
      const answer = judged({ again: "pictures", pictures: pictures as never });
      return answer.ok ? null : answer.code;
    };
    assert.equal(code(), "pictures_malformed");
    assert.equal(code(picture(FIGURE), { ...picture(FIGURE), citedAs: "bytes" }), "pictures_malformed");
    assert.equal(code({ kind: "image" }), "place_malformed");
    assert.equal(code(picture([1, 1, 2, 2])), "picture_absent");
    assert.equal(code({ ...picture([0, 0, 612, 792]), page: 1 }), "picture_is_page");
    const all = judged({ again: "pictures", pictures: "unread" });
    assert.deepEqual(all.ok && [all.value.pictures.length, all.value.stales], [2, false]);
    // One an engine finds no text in is asked for again by its place alone.
    await ask(w, state, document, [FIGURE, OTHER]);
    const none = judged({ again: "pictures", pictures: "unread" });
    assert.equal(none.ok ? null : none.code, "nothing_unread");
    assert.equal(code(picture(FIGURE)), null);
  },

  "a model is given the picture of a page no reader has text of, and nothing else": async (it, env) => {
    const w = world(it, env);
    const given: { readonly ask: unknown; readonly pictures: readonly C.PagePicture[] }[] = [];
    const { document, state, held } = await report(w);
    must(
      registerTranscriber(w.acquiring, {
        quote: async () => accept(null),
        transcribe: async (_ctx, ask, pictures) => {
          given.push({ ask, pictures });
          const pages = [0, 1].map((page) => ({ page, text: "Minutes" }));
          return accept({ model: "claude", version: "5", pages });
        },
      }),
      "the transcriber",
    );
    const code = (...pages: readonly number[]) => {
      const judged = judgeTranscription(state, held(), pages);
      return judged.ok ? judged.value.pages : judged.code;
    };
    assert.equal(code(0), "page_has_text");
    assert.equal(code(1, 7), "page_absent");
    assert.deepEqual(code(1, 1), [1]);

    const detail = { project: null, account: "team" };
    const request: RequestRow = { document, what: "transcription", asked, detail };
    const gave = await transcribed(state, await w.as("ann"), request, { ask: "transcriber", pages: [1] });
    const pages = [{ page: 1, text: "Minutes" }];
    assert.deepEqual(gave, { ok: true, model: "claude", version: "5", pages });
    assert.deepEqual(given[0]?.ask, { document, pages: [1], project: null, account: "team", member: "ann" });
    assert.deepEqual(
      given[0]?.pictures.map(({ page, mediaType }) => [page, mediaType]),
      [[1, "image/png"]],
    );
  },
});
