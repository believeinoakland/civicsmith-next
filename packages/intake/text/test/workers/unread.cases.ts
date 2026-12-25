// Where a document's text stands, and what of it was not read: listed, summed up, and told of its pages, its pictures
// and the readings it has had, each as the others say it.
import assert from "node:assert/strict";
import { derivationCap } from "@civicsmith/found-text-chain";
import { recordUncaptured } from "@civicsmith/intake-gathering";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  heldForReading,
  pagesOf,
  picturesOf,
  pictureTriesOf,
  readingsOf,
  registerRegisterFiles,
  type TextHeld,
  textsHeld,
  type UnreadItem,
  unreadOf,
} from "../../contract.ts";
import { engine, pdfOf, readFile } from "./files.ts";
import { CUT, ENCRYPTED, FILE, one, readOf, runs } from "./one.ts";
import { asked, OTHER, officeFile, PLACE, painted, pictures, type Read, read } from "./pictures.ts";
import { chainOf, MAIN, OCR, PICTURE_CHAIN, PROFILE, reading } from "./pieces.ts";
import { type CallerName, codeOf, value } from "./world.ts";

/** What a member is told of the one document, whole lists at once. */
function told({ w, document }: Read) {
  const all = { document, after: null, limit: 200 };
  const held = async (who: CallerName = "ann") => textsHeld(w.text, await w.as(who), [document])[0];
  return {
    all,
    held,
    /** How it stands, how whole it is, and whether pictures are unread, are all that is, and a limit was met. */
    stands: async () => {
      const { stands, complete, picturesUnread, onlyPictures, overLimit } = (await held()) as TextHeld;
      return [stands, complete, picturesUnread, onlyPictures, overLimit];
    },
    unread: async () => (await w.done("ann", unreadOf, all)).items,
    pictures: async () => (await w.done("ann", picturesOf, all)).items,
    readings: async () => (await w.done("ann", readingsOf, all)).items,
  };
}
const inPart = (page: number, more: Partial<UnreadItem & { readonly of: "page_in_part" }>): UnreadItem => ({
  of: "page_in_part",
  page,
  unreadPictures: 0,
  picturesUndetermined: false,
  partlyLegible: false,
  undecoded: false,
  ...more,
});
const MARK = { font: null, codes: "", count: 1 } as const;

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a document whose text can't be given says why, and one the call may not see answers nothing": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, whole, end } = r;
    const { all, held, stands } = told(r);
    const unread = async () => codeOf(await w.ask("ann", unreadOf, all));
    assert.deepEqual([await held(), await unread()], ["waiting", "text_waiting"]);
    const { document: cited } = await w.done("ann", recordUncaptured, {
      source: { words: "a letter the clerk read out" },
      why: "nobody may copy it",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
    });
    const none = "INFO-2026-0099" as Id<string>;
    for (const who of ["ann", "away", "scheduler"] as const)
      assert.deepEqual(textsHeld(w.text, await w.as(who), [none, cited, document]), [null, "no_capture", "waiting"]);
    assert.equal(codeOf(await w.ask("ann", unreadOf, { ...all, document: cited })), "nothing_captured");
    assert.deepEqual(await w.done("ann", readingsOf, { ...all, document: cited }), { items: [], next: null });
    assert.equal(codeOf(await w.ask("ann", readingsOf, { ...all, document: none })), "document_unknown");

    const refused = value(begin("first"));
    value(end(refused, reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null }), PROFILE));
    const { why, reading: said } = (await held()) as TextHeld;
    assert.deepEqual([await stands(), why], [["refused", null, false, false, false], ENCRYPTED]);
    assert.deepEqual([said.reading, said.chain, said.noChain, said.cap], [refused, null, "never_read", null]);
    assert.equal(await unread(), "text_not_read");

    const id = value(begin("first"));
    whole(id, reading(2).piece({ 0: { words: ["zero"], by: OCR } }));
    const landing = ((await held()) as TextHeld).reading;
    assert.deepEqual(
      [await stands(), landing.words],
      [["landing", null, false, false, false], { read: 1, total: null }],
    );
    assert.deepEqual([landing.tier, landing.machineRead, landing.compared], [3, true, null]);

    await w.alter(FILE, document);
    assert.equal(await held(), "held");
    const outOfUse = await w.ask("ann", readingsOf, all);
    assert.deepEqual(outOfUse, { ok: false, code: "document_not_in_use", items: [document], heldFor: "file_altered" });
    // What was read of the bytes that were there before is not given, though nobody has cleared it.
    await w.mend(FILE, document);
    assert.deepEqual([await held(), await unread()], ["waiting", "text_waiting"]);
    value(registerRegisterFiles(w.text, (asked) => asked === document));
    assert.deepEqual([await held(), await unread()], ["register_rows", "text_not_read"]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "what was not read is listed in the document's order, page by page, and sums up alike": async (state, env) => {
    const r = await one(state, env);
    const { w, begin, whole, giveUp } = r;
    const { all, stands, unread } = told(r);
    const id = value(begin("first"));
    const gap = { ...MARK, reason: "word-gap-undetermined" } as const;
    const lost = { ...MARK, reason: "unmapped-code" } as const;
    const ladder = reading(9);
    whole(
      id,
      ladder.piece({
        0: { words: ["zero"], pictures: [PLACE, OTHER] },
        1: { unread: "not-reached" },
        2: { words: ["two"], more: { marks: [{ ...gap, page: 2 }] } },
        3: { words: ["three"], more: { marks: [{ ...lost, page: 3 }], partlyLegible: true } },
        4: { unread: "page-over-bound" },
        5: { words: ["five"], more: { pictures: null } },
        6: { words: ["six"], more: { noPdfWorker: true } },
      }),
    );
    const pages: readonly UnreadItem[] = [
      inPart(0, { unreadPictures: 2 }),
      { of: "page", page: 1, why: "not-reached", refusal: null, owed: true },
      inPart(3, { partlyLegible: true, undecoded: true }),
      { of: "page", page: 4, why: "page-over-bound", refusal: null, owed: false },
      inPart(5, { picturesUndetermined: true }),
      { of: "page", page: 6, why: "no-pdf-worker", refusal: null, owed: true },
    ];
    // A page not come to is on no list while the reading goes on.
    assert.deepEqual(await unread(), pages);
    value(r.land(id, ladder.piece({ 7: { words: runs(7, 300) } })));
    value(giveUp(id));
    const half: UnreadItem = { of: "page", page: 7, why: "reader-ended", refusal: null, owed: true };
    const items: readonly UnreadItem[] = [...pages, half, { of: "rest", code: CUT.code as never }];
    assert.deepEqual(await unread(), items);
    assert.deepEqual(await stands(), ["read", "partial", true, false, true]);

    const oneByOne: UnreadItem[] = [];
    let after: string | null = null;
    do {
      const page: { items: readonly UnreadItem[]; next: string | null } = await w.done("ann", unreadOf, {
        ...all,
        after,
        limit: 1,
      });
      assert.equal(page.items.length, 1);
      oneByOne.push(...page.items);
      after = page.next;
    } while (after !== null);
    assert.deepEqual(oneByOne, items);
    const { next } = await w.done("ann", unreadOf, { ...all, limit: 1 });
    for (const position of ["7", `${next}1`]) {
      assert.equal(codeOf(await w.ask("ann", unreadOf, { ...all, after: position })), "position_malformed");
      assert.equal(codeOf(await w.ask("ann", pagesOf, { ...all, after: position })), "position_malformed");
    }
    assert.equal(codeOf(await w.ask("ann", pagesOf, { ...all, after: next })), "position_malformed");
  },

  "a document read to its end is whole, or holds no text, whatever its readers state that is no text missing": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, ["zero"]);
    const { stands, unread } = told(r);
    const { begin, whole, end } = r;
    assert.deepEqual([await stands(), await unread()], [["read", "whole", false, false, false], []]);
    const stated = { misses: [], part: "word/numbering.xml", at: null, detail: null, count: 2 } as const;
    const id = value(begin("whole"));
    const ladder = reading(1);
    const given = ladder.piece({ 0: { more: { textSha256: null } } });
    const numbers = { ...stated, code: "list-numbers-unread", textLost: false, apart: false } as const;
    whole(id, { ...given, piece: { ...given.piece, unread: [numbers] } });
    value(end(id, ladder.finished()));
    const { apart: _, misses: __, ...said } = numbers;
    assert.deepEqual(await unread(), [{ of: "part", ...said }]);
    assert.deepEqual(await stands(), ["read", "none", false, false, false]);
  },

  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a picture beside the text is missing until its words are read, and says who asked and what each try gave": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [{ words: ["zero"], pictures: [PLACE, OTHER] }, "one"]);
    const { w, document, first } = r;
    const { land } = pictures(r);
    const { all, held, stands, unread, pictures: shown } = told(r);
    const never = { are: "unread", why: "not-reached", refusal: null, owed: true, asked: null };
    const at = { kind: "pdf-page", ref: "p. 1", page: 0 };
    const before = await shown();
    assert.deepEqual(
      before.map((one) => [one.at, one.words, one.askable]),
      [
        [at, never, true],
        [at, never, true],
      ],
    );
    assert.deepEqual(await stands(), ["read", "partial", true, true, false]);

    const picture = before[0]?.picture as unknown as JsonValue;
    const tries = async (of: JsonValue) => await w.ask("ann", pictureTriesOf, { ...all, picture: of });
    assert.deepEqual(value(await tries(picture)), { items: [], next: null });
    const refusal = "worker-unreachable";
    value(land(first, painted(0, PLACE), "once", { ok: false, unread: "worker-failed", refusal, producer: null }));
    const failed = { why: "worker-failed", refusal, owed: true, asked: asked("once") };
    assert.deepEqual((await shown())[0]?.words, { are: "unread", ...failed });
    value(land(first, painted(0, PLACE), "twice", read("a chart")));
    value(
      land(first, painted(0, PLACE), "thrice", { ok: false, unread: "nothing-read", refusal: null, producer: OCR }),
    );
    const nothing = { why: "nothing-read", refusal: null, owed: false };
    const words = (await shown())[0]?.words;
    assert.equal(words?.are, "read");
    assert.deepEqual(words, {
      are: "read",
      unit: words.unit,
      producer: OCR,
      chain: PICTURE_CHAIN,
      cap: derivationCap(PICTURE_CHAIN),
      partlyLegible: false,
      digestChecked: true,
      asked: asked("twice"),
      triedSince: { ...nothing, asked: asked("thrice") },
    });
    const gaveWords = { gave: "words", chain: PICTURE_CHAIN, digest: w.digestOf("a chart"), current: true };
    assert.deepEqual(
      value(await tries(picture)).items.map(({ asked: { reason }, producer, gave }) => [reason, producer, gave]),
      [
        ["thrice", OCR, { gave: "nothing", why: "nothing-read", refusal: null }],
        ["twice", OCR, gaveWords],
        ["once", null, { gave: "nothing", why: "worker-failed", refusal }],
      ],
    );
    assert.deepEqual(await unread(), [inPart(0, { unreadPictures: 1 })]);
    const [page] = (await w.done("ann", pagesOf, all)).items;
    assert.deepEqual([page?.unreadPictures, page?.digestChecked, page?.producers], [1, null, [MAIN]]);
    const still = ((await held()) as TextHeld).reading;
    assert.deepEqual([still.machineRead, still.tier], [true, 1]);

    // One of which too little was legible is read, and lacks words all the same.
    value(land(first, painted(0, OTHER), "the seal", { ...read("a seal"), ok: true, partlyLegible: true } as never));
    assert.deepEqual(await unread(), [inPart(0, { partlyLegible: true })]);
    assert.deepEqual(await stands(), ["read", "partial", false, false, false]);
    value(land(first, painted(0, OTHER), "again", read("the whole seal")));
    assert.deepEqual([await unread(), await stands()], [[], ["read", "whole", false, false, false]]);

    const missing = { kind: "image", ref: "", page: 1, rect: [...PLACE] };
    const elsewhere: readonly JsonValue[] = [missing, at];
    for (const place of elsewhere)
      assert.equal(codeOf(await tries({ ...(place as object), ref: "a place" })), "picture_absent");
    assert.deepEqual(await tries({ ...at, page: -1 }), {
      ok: false,
      code: "place_malformed",
      facts: [
        { name: "field", value: "page" },
        { name: "reason", code: "not_whole", owner: "@civicsmith/found-passages" },
      ],
    });
    assert.equal(document, all.document);
  },

  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  "each place of an office file that shows a picture is listed until all its pictures are read": async (state, env) => {
    const r = await one(state, env);
    const { w } = r;
    const { landed, image, member, shown } = officeFile(r);
    const { all, stands, unread } = told(r);
    const { land } = pictures(r);
    const part = { ...shown(0), code: "part-not-opened", part: "word/embeddings/a.bin", at: null } as const;
    const images = [image("seal", "image/png"), image("map", "image/png")];
    const id = landed("first", images, [shown(2), part, shown(0)]);
    const places = async () =>
      (await unread()).map((item) =>
        item.of === "part" ? [item.code, (item.at as { para?: number })?.para] : item.of,
      );
    const listed = [
      ["picture-unread", 0],
      ["picture-unread", 2],
      ["part-not-opened", undefined],
    ];
    assert.deepEqual([await places(), await stands()], [listed, ["read", "partial", true, false, false]]);
    value(land(id, member("seal"), "both", read("the seal")));
    assert.deepEqual(await places(), listed);
    value(land(id, member("map"), "both", read("the map")));
    assert.deepEqual([await places(), await stands()], [listed.slice(2), ["read", "partial", false, false, false]]);
    assert.equal((await w.done("ann", picturesOf, all)).undetermined, false);

    // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
    value(land(id, member("map"), "again", { ...read("a map"), partlyLegible: true } as never));
    const legible = listed.map(([code, at]) => [code === "picture-unread" ? "picture-partly-legible" : code, at]);
    assert.deepEqual([await places(), await stands()], [legible, ["read", "partial", false, false, false]]);

    // An unopened part that may hold more pictures leaves nobody to say that all were read.
    landed("whole", images, [shown(0), { ...part, misses: ["images"] }]);
    assert.deepEqual(await places(), [listed[0], listed[2]]);
    assert.equal((await w.done("ann", picturesOf, all)).undetermined, true);
  },

  // canon:7kjcr1 — Reading provenance
  "every reading a document has had is told, newest first, each as whole as it was and by whom it was made": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, ["zero", { unread: "not-reached" }]);
    const { w, document, first, begin, land, whole, end, giveUp } = r;
    const { all, readings } = told(r);
    const short = async () =>
      (await readings()).map((one) => [
        one.reading,
        one.complete,
        one.producers,
        one.why,
        one.current,
        one.asked?.reason,
      ]);
    const itself = [first, "partial", [MAIN], null, true, undefined];
    assert.deepEqual(await short(), [itself]);

    const tried = value(begin("whole", null, asked("again")));
    whole(tried, reading(2).piece({ 0: { unread: "page-unreadable" } }));
    assert.deepEqual(await short(), [itself]);
    value(giveUp(tried));
    const attempt = [tried, "partial", [MAIN], CUT, false, "again"];
    assert.deepEqual(await short(), [attempt, itself]);

    // A reading in place is the current one from its first words on, before it has ended.
    const place = value(begin("pages", null, asked("the scan")));
    const ladder = reading(2, { 0: { words: ["zero"] } });
    assert.equal((await readings()).length, 2);
    whole(place, ladder.piece({ 1: { words: ["one"], by: OCR } }));
    const past = [first, "partial", [MAIN], null, false, undefined];
    const inPlace = [place, "whole", [MAIN, OCR], null, true, "the scan"];
    assert.deepEqual(await short(), [inPlace, attempt, past]);
    assert.equal((await readings())[0]?.compared, null);
    value(end(place, ladder.finished()));
    const [now, , was] = await readings();
    assert.deepEqual([now?.compared === null, was?.chain], [false, chainOf(new Map([[0, { words: ["zero"] }]]))]);
    assert.deepEqual(await short(), [inPlace, attempt, past]);
    const { items, next } = await w.done("ann", readingsOf, { ...all, limit: 2 });
    const rest = await w.done("ann", readingsOf, { ...all, limit: 2, after: next });
    assert.deepEqual([...items, ...rest.items], await readings());

    // Of bytes since found altered it stays among them, and is current no longer.
    await w.alter(FILE, document);
    await w.mend(FILE, document);
    const noLonger = [inPlace.with(4, false), attempt, past];
    assert.deepEqual(await short(), noLonger);
    const anew = value(begin("first"));
    value(land(anew, reading(1).piece({ 0: { words: ["anew"] } })));
    assert.deepEqual(await short(), noLonger);
    value(end(anew, reading(1).finished()));
    const [latest] = await readings();
    assert.deepEqual([latest?.reading, latest?.current, latest?.compared], [anew, true, null]);
  },

  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  // canon:7kjcr1 — Reading provenance
  "an attempt in which an engine found nothing names the engine it was tried with": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, whole, end } = r;
    const { readings } = told(r);
    const scan = pdfOf(["zero", null]);
    const read = async (reads: "first" | "whole" | "pages", version: string, words: string | null) => {
      const id = value(begin(reads));
      const held = heldForReading(w.landing, document, [1]);
      const purpose =
        reads === "pages" && held !== null ? ({ read: "ocr-pages", pages: [1], held } as const) : undefined;
      value(end(id, await readFile(scan, (given) => whole(id, given), engine(version, words), purpose)));
      const [latest] = await readings();
      return [
        latest?.current,
        latest?.why,
        latest?.producers.map(({ program, version: of }) => (of === null ? program : of)),
      ];
    };
    const nothing = { why: "reader-failed", code: "nothing-read" };
    assert.deepEqual(await read("first", "5", "one"), [true, null, ["main", "5"]]);
    assert.deepEqual(await read("whole", "6", null), [false, nothing, ["main", "6"]]);
    assert.deepEqual(await read("pages", "7", null), [false, nothing, ["7"]]);
  },

  // canon:7kjcr1 — Reading provenance
  // canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
  "a reading that nobody finished says who read what, and is compared page by page as any other": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { begin, land, whole, end, giveUp } = r;
    const { readings } = told(r);
    const latest = async () => (await readings())[0]?.compared;
    const page = (number: number, before: unknown, now: unknown) => ({ pages: [number], before, now });
    const [zero, one2, two] = [{ words: ["zero"] }, { words: ["one"] }, { words: ["two"], by: OCR }];
    // Refused whole after an engine had read a page of it.
    const refused = value(begin("first"));
    whole(refused, reading(3).piece({ 0: two }));
    value(end(refused, reading(3).finished({ stated: ENCRYPTED, chain: null, facts: null })));
    assert.deepEqual((await readings())[0]?.producers, [OCR]);
    const first = value(begin("first"));
    whole(first, reading(3).piece({ 0: zero, 1: one2 }));
    value(giveUp(first));
    // Given up beside it, and then ended in its place.
    const beside = value(begin("whole"));
    whole(beside, reading(3).piece({ 0: zero }));
    value(giveUp(beside));
    assert.deepEqual(await latest(), { compared: "differs", changed: [page(1, [MAIN], null)] });
    const over = value(begin("whole"));
    const ladder = reading(3);
    whole(over, ladder.piece({ 0: zero, 1: one2, 2: two }));
    value(end(over, ladder.finished()));
    assert.deepEqual(await latest(), { compared: "differs", changed: [page(2, null, [OCR])] });

    // In place: one page alike, one half landed, and then that one whole.
    const pages = value(begin("pages"));
    const some = reading(3, { 0: zero, 1: one2, 2: two });
    whole(pages, some.piece({ 1: one2 }));
    value(land(pages, some.piece({ 2: { words: runs(2, 300), by: OCR } })));
    value(giveUp(pages));
    assert.deepEqual(await latest(), { compared: "differs", changed: [page(2, [OCR], [OCR])] });
    const same = value(begin("pages"));
    whole(same, reading(3, {}).piece({ 1: one2 }));
    value(giveUp(same));
    assert.deepEqual(await latest(), { compared: "agrees" });
  },

  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  "a scan that no engine read is never said to hold no text": async (state, env) => {
    const r = await readOf(state, env, [{ unread: "no-ocr-worker" }]);
    const { held } = told(r);
    const noChain = async () => ((await held()) as TextHeld).reading.noChain;
    assert.equal(await noChain(), "not_transcribed");
    const id = value(r.begin("whole"));
    const ladder = reading(1);
    r.whole(id, ladder.piece({ 0: {} }));
    value(r.end(id, ladder.finished()));
    assert.equal(await noChain(), "no_text");
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a page half landed tells of the pictures it shows": async (state, env) => {
    const r = await one(state, env);
    const { held, unread, pictures: shown } = told(r);
    const id = value(r.begin("first"));
    value(r.land(id, reading(1).piece({ 0: { words: runs(0, 300), pictures: [PLACE] } })));
    value(r.giveUp(id));
    const half: UnreadItem = { of: "page", page: 0, why: "reader-ended", refusal: null, owed: true };
    assert.deepEqual(await unread(), [half, inPart(0, { unreadPictures: 1 })]);
    const { picturesUnread, onlyPictures } = (await held()) as TextHeld;
    assert.deepEqual([(await shown()).length, picturesUnread, onlyPictures], [1, true, false]);
  },

  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "the assistant is answered fewer at once than a member, and reads on from there": async (state, env) => {
    const r = await readOf(
      state,
      env,
      Array.from({ length: 60 }, (_, page) => `page ${page}`),
    );
    const { all } = told(r);
    assert.equal((await r.w.done("ann", pagesOf, all)).items.length, 60);
    const { items, next } = await r.w.done("assistant", pagesOf, all);
    assert.equal(items.length, 50);
    assert.equal((await r.w.done("assistant", pagesOf, { ...all, after: next })).items[0]?.page, 50);
  },
});
