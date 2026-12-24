import assert from "node:assert/strict";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { registerPassageReader } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  besideText,
  citedFacts,
  compareCaptures,
  contentOf,
  interpretedParts,
  kindsTold,
  openPart,
  passageParts,
  passageText,
  picturesOf,
  readingsOf,
  readText,
  registerRegisterFiles,
  registerTranscriber,
  textOf,
  textReader,
  unreadOf,
} from "../../contract.ts";
import { pageRow } from "../../src/body.ts";
import { contentRow, putContent } from "../../src/names.ts";
import { partsAfterReading } from "../../src/parts/index.ts";
import { picturesUnread } from "../../src/pictures.ts";
import { factsHeld } from "../../src/places.ts";
import { isOwed } from "../../src/queue.ts";
import { judgeReread } from "../../src/reading/index.ts";
import { ladderRow, putRequest, type RequestRow, requestOf } from "../../src/requests.ts";
import { standing, textHeld } from "../../src/standing.ts";
import { runIn, State } from "../../src/state.ts";
import { DOCUMENT, LADDER_PART, TRY, UNIT, WORK } from "../../src/tables.ts";
import { accept, must } from "../../src/values.ts";
import { DOCX, docx, PPTX, pdf, pptx, workbook, XLSX } from "./reading-ladder.files.ts";
import { came, cameLarge, type Fleet, type Own, searchedIn, UNREACHABLE, world } from "./world.ts";

const PDF = "application/pdf";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
type Ocr = NonNullable<Fleet["ocr"]>;
const engine = { name: "tesseract", version: "5", model: "eng", coreSha256: "", modelSha256: "" };
const reads =
  (words: string): Ocr =>
  ({ page, picture }) =>
    ({
      ok: true,
      build: "ocr-1",
      engine,
      page,
      kind: picture === undefined ? "page" : "picture",
      digestChecked: true,
      lines: [
        {
          text: `${words} ${page}`,
          confidence: { basis: "engine", value: 0.9 },
          source: { kind: "pdf-page", page, rect: [0, 0, 10, 10], space: "pixels" },
        },
      ],
      dropped: { blank: 0, unanchored: 0 },
      image: {},
      legibility: { words: 2, read: 2 },
      notes: [],
      cap: "B",
      measuredBy: "a bench",
    }) as never;
const AGENDA = "The Board met on Monday and approved the whole budget for the coming year.";
/** Has a step's tries be spent as the platform leaves them, which gives a program it ends no chance to say so. */
const ended =
  (w: Own, document: string, steps: readonly string[]) =>
  (tx: Transaction): void => {
    const began = stateOf(w).instant();
    for (const step of steps)
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${TRY} (work, step, document, tries, began) SELECT work, ${step}, document, 3, ${began} FROM ${WORK} WHERE document = ${document}`,
      );
  };
/** Has a member bring in a file whose first reading is stopped before anything of it lands, and has these steps of it be
 *  spent by then as the platform leaves them. */
async function cameEnded(w: Own, file: Uint8Array, steps: readonly string[], given: object = {}): Promise<Id<string>> {
  const state = stateOf(w);
  const { index } = state;
  state.index = index && {
    ...index,
    take: () => {
      throw new Error("the program was ended");
    },
  };
  await assert.rejects(came(w, file, PDF, given));
  state.index = index;
  const [row] = state.rows(sql`SELECT document FROM ${DOCUMENT} ORDER BY rowid DESC LIMIT 1`);
  const document = String(row?.document) as Id<string>;
  state.transact(null, (tx) => {
    ended(w, document, steps)(tx);
    return accept(true);
  });
  await w.pass(HOUR);
  return document;
}
/** A page of text, a scan, and a scan that shows its page number as text. */
const MIXED = pdf([{ lines: [AGENDA] }, { scan: true }, { scan: true, lines: ["3"] }]);

const OFFICERS = [
  ...["List of Officers", "Ann Ash, Town Reeve", "Bo Birch, Harbour Master", "Cy Cole, Deputy Clerk"],
  ...["Dee Dale, Harbour Master", "Eve Elm, Deputy Clerk", "Fay Fir, Deputy Clerk", "Gus Gum, Harbour Master"],
];

const stateOf = (w: Own): State => State.of(w.acquiring);
const textIn = (w: Own, document: string) => must(textHeld(stateOf(w), document), "the text");
const shown = async (w: Own, document: string): Promise<C.TextShown> => w.done("ann", textOf, { document });
const pagesAsked = (w: Own): readonly number[] => w.fleet.ocrAsked.map(({ page }) => page);
const textsOf = async (w: Own, document: string): Promise<readonly string[]> =>
  (await w.done("ann", readText, { document, from: null, limit: 50 })).items.map(({ text }) => text);
const missing = async (w: Own, document: string): Promise<readonly C.UnreadItem[]> =>
  (await w.done("ann", unreadOf, { document, after: null, limit: 50 })).items;
const past = async (w: Own, document: string): Promise<readonly C.ReadingPast[]> =>
  (await w.done("ann", readingsOf, { document, after: null, limit: 50 })).items;
const heldBodies = (w: Own, document: string): readonly number[] =>
  stateOf(w)
    .rows(sql`SELECT DISTINCT body FROM ${UNIT} WHERE document = ${document} ORDER BY body`)
    .map(({ body }) => Number(body));

/** The same file in other bytes. */
const changedEnd = (file: Uint8Array): Uint8Array => new Uint8Array([...file, 10]);

async function ask(
  w: Own,
  document: Id<string>,
  what: RequestRow["what"],
  items: readonly ({ readonly page: number } | { readonly picture: string })[] = [],
  also: (tx: Transaction) => void = () => undefined,
): Promise<void> {
  const state = stateOf(w);
  const asked = { by: "ann", at: state.instant(), reason: "It reads badly." } as never;
  state.transact(null, (tx) => {
    putRequest(state, tx, { document, what, asked, detail: {} }, items);
    also(tx);
    return accept(true);
  });
  await arm(state.given.scheduler);
  await w.settle();
}

export const Cases = casesObject({
  "a text, a delimited file, a web page and a document of paragraphs are each read whole": async (it, env) => {
    const w = world(it, env);
    const text = await came(w, "The Board met.\n\nIt adjourned.\n", "text/plain");
    assert.deepEqual(await textsOf(w, text), ["The Board met.", "It adjourned."]);
    const { state, reading } = await shown(w, text);
    assert.deepEqual([state.text, state.text === "read" && state.complete], ["read", "whole"]);
    assert.deepEqual(
      [reading?.words, reading?.totals?.paragraphs, reading?.machineRead],
      [{ read: 5, total: 5 }, 2, false],
    );
    assert.equal(ladderRow(stateOf(w), text), null);

    const table = await came(w, "vendor,amount\nAcme,10\nBolt,20\n", "text/csv");
    const listed = await shown(w, table);
    assert.deepEqual([listed.reading?.totals?.rows, listed.reading?.dialect?.delimiter !== null], [3, true]);

    const page = await came(
      w,
      "<html><head><title>Notices</title></head><body><p>Hearing on <a href='https://port.example/when'>Monday</a></p></body></html>",
      "text/html",
    );
    assert.equal((await shown(w, page)).reading?.title, "Notices");
    // Nobody looked for a page's links here: that is said, and never that it has none.
    const links = await w.done("ann", besideText, { document: page, what: "link", after: null, limit: 10 });
    assert.deepEqual([links.items, links.lookedFor], [[], false]);
    // Of a tag too long to judge no text is missing.
    const state_ = "x".repeat(90_000);
    const stateful = await came(
      w,
      `<html><body><p>Hearing</p><div data-state="${state_}"></div></body></html>`,
      "text/html",
    );
    const { state: is } = await shown(w, stateful);
    assert.deepEqual(is.text === "read" && [is.complete, is.overLimit], ["whole", false]);
    assert.deepEqual(
      (await missing(w, stateful)).map((one) => one.of === "part" && [one.code, one.textLost]),
      [["tag-over-limit", false]],
    );

    const letter = await came(w, docx(["Dear Clerk", "Please find the seal"], ["held"]), DOCX);
    assert.deepEqual(await textsOf(w, letter), ["Dear Clerk", "Please find the seal"]);
    const stands = (await shown(w, letter)).state;
    assert.deepEqual(stands.text === "read" && [stands.complete, stands.onlyPictures], ["partial", true]);
    const { items } = await w.done("ann", picturesOf, { document: letter, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ at, words, askable }) => [at?.kind, words.are, askable]),
      [["doc-para", "unread", "no_ocr_worker"]],
    );
  },

  "what a workbook hides is told beside its text once its file could be read for it, however long that took": async (
    it,
    env,
  ) => {
    const files = { isDown: false };
    const FILES = new Proxy(env.FILES, {
      get: (bucket, name) => {
        const is = Reflect.get(bucket, name) as unknown;
        if (typeof is !== "function") return is;
        return (...given: unknown[]) => {
          if (name === "get" && files.isDown) throw new Error("the storage does not answer");
          return is.apply(bucket, given);
        };
      },
    });
    const w = world(it, { ...env, FILES });
    const beside = (document: string) =>
      w.done("ann", besideText, { document, what: "envelope", after: null, limit: 10 });
    const state = stateOf(w);
    const { index } = state;
    // The storage fails once the text has landed, before what is hidden is looked for.
    state.index = index && {
      ...index,
      take: (...given) => {
        files.isDown = true;
        index.take(...given);
      },
    };
    const document = await came(w, workbook(30), XLSX);
    const during = await shown(w, document);
    assert.deepEqual(during.state.text === "reading" && during.state.stalled?.code, "files_unavailable");
    assert.equal((await beside(document)).lookedFor, false);
    files.isDown = false;
    await w.pass(6 * MINUTE);
    const { items, lookedFor } = await beside(document);
    assert.equal(lookedFor, true);
    assert.deepEqual(
      items.map((one) => one.of === "envelope" && [one.item, one.at?.ref]),
      [
        ["hidden-columns", "Budget!B:C"],
        ["hidden-rows", "Budget!2:2"],
        ["hidden-sheet", "Notes"],
      ],
    );
    // Where it never answers the text stands whole: what nobody could look for is said to be so, and its kind unread.
    const never = await came(w, workbook(40), XLSX);
    await w.pass(2 * HOUR);
    const { state: stands, reading } = await shown(w, never);
    assert.deepEqual([stands.text === "read" && stands.complete, reading?.words.read], ["whole", 3]);
    assert.equal((await beside(never)).lookedFor, false);
    const content = await w.done("ann", contentOf, { document: never, after: null, limit: 5 });
    assert.equal(content.why, "reader_failed");
  },

  "an office file's pictures are unread until every one it holds is read, and one it only leads to never is": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Seal") });
    const stands = async (document: string) => {
      const { state } = await shown(w, document);
      return state.text === "read" && state.complete;
    };
    const asked = async (document: Id<string>) =>
      picturesUnread(stateOf(w), textIn(w, document)).map(({ picture }) => ({ picture }));
    const two = await came(w, docx(["Dear Clerk", "The seal", "The map"], ["held", "held"]), DOCX);
    assert.equal((await missing(w, two)).length, 2);
    const [first, second] = await asked(two);
    await ask(w, two, "pictures", first === undefined ? [] : [first]);
    assert.deepEqual([(await missing(w, two)).length, await stands(two)], [2, "partial"]);
    await ask(w, two, "pictures", second === undefined ? [] : [second]);
    assert.deepEqual([(await missing(w, two)).length, await stands(two)], [0, "whole"]);
    await ask(w, two, "whole");
    await w.settle();
    assert.deepEqual([(await missing(w, two)).length, await stands(two)], [0, "whole"]);

    const linked = await came(w, docx(["The seal", "The map"], ["held", "linked"]), DOCX);
    await ask(w, linked, "pictures", await asked(linked));
    assert.deepEqual([(await missing(w, linked)).length, await stands(linked)], [2, "partial"]);
  },

  // canon:vkfdk1 — What the envelope adds
  "a picture's words stand where the file shows it, though no text does, and are hidden where the file hides it":
    async (it, env) => {
      const w = world(it, env, { ocr: reads("Seal") });
      const slides = [{ text: "First" }, { text: null, shows: true, hidden: true }, { text: "Last" }];
      const deck = await came(w, pptx(slides), PPTX);
      const asked = picturesUnread(stateOf(w), textIn(w, deck)).map(({ picture }) => ({ picture }));
      await ask(w, deck, "pictures", asked);
      // Read again whole, what was read of the picture is carried to the new text.
      for (const again of [false, true]) {
        if (again) await ask(w, deck, "whole");
        const { items } = await w.done("ann", readText, { document: deck, from: null, limit: 10 });
        assert.deepEqual(
          items.map(({ text, hidden }) => [text, hidden]),
          [
            ["First", false],
            ["Seal 0", true],
            ["Last", false],
          ],
        );
      }
      assert.equal(w.told.taken.findLast(({ unit }) => unit.text === "Seal 0")?.unit.hidden, true);
      const from = { place: { kind: "slide-shape", ref: "slide 2", slide: 2 } } as const;
      assert.equal((await w.done("ann", readText, { document: deck, from, limit: 1 })).items[0]?.text, "Seal 0");
    },

  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  "a PDF too large to hold is read from a copy without its pictures, whose places and attached files are told": async (
    it,
    env,
  ) => {
    const most = boundOf("pdf", "bytes");
    let ranged = 0;
    const FILES = new Proxy(env.FILES, {
      get: (bucket, name) => {
        const is = Reflect.get(bucket, name) as unknown;
        if (typeof is !== "function") return is;
        return (...given: readonly [string, { readonly range?: { readonly length?: number } }?]) => {
          if (name === "get") ranged += given[1]?.range?.length ?? 0;
          return is.apply(bucket, given);
        };
      },
    });
    const w = world(it, { ...env, FILES });
    const file = pdf([{ lines: [AGENDA], figure: true }, { lines: ["Adjourned."] }], {
      attached: "fees.txt",
      padded: most,
    });
    const document = await cameLarge(w, file);
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Adjourned."]);
    const { state } = await shown(w, document);
    assert.deepEqual(state.text === "read" && [state.complete, state.onlyPictures], ["partial", true]);
    const pictures = await w.done("ann", picturesOf, { document, after: null, limit: 10 });
    assert.equal(pictures.items.length, 1);
    const links = await w.done("ann", besideText, { document, what: "link", after: null, limit: 10 });
    assert.deepEqual(
      [links.lookedFor, links.items.map((one) => one.of === "link" && [one.partition, one.target, one.why])],
      [true, [["intra", "fees.txt", null]]],
    );
    // Read again, when nobody but its reader asks for the file: the data of its picture is left where it is.
    ranged = 0;
    await ask(w, document, "whole");
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Adjourned."]);
    assert.ok(ranged > 0 && ranged < most);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a PDF whose opening ended the program at every try is read a page at a time, each page in its own place": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const document = await came(w, MIXED, PDF);
    const links = async () => {
      const { lookedFor } = await w.done("ann", besideText, { document, what: "link", after: null, limit: 10 });
      return lookedFor;
    };
    assert.equal(await links(), true);
    const before = textIn(w, document).reading;
    await ask(w, document, "whole", [], ended(w, document, ["open"]));
    assert.notEqual(textIn(w, document).reading, before);
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "3\nScanned 2"]);
    const { state, reading } = await shown(w, document);
    assert.deepEqual([state.text === "read" && state.complete, reading?.pages], ["whole", 3]);
    const cited = must(citedFacts(w.acquiring, document), "what a citation is judged by");
    assert.deepEqual(
      [0, 1, 2, 3].map((page) => cited.facts.pageBoxes?.get(page)),
      [[0, 0, 612, 792], [0, 0, 612, 792], [0, 0, 612, 792], undefined],
    );
    assert.equal(await links(), false);
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "text that the file says an OCR program made is told as a machine's on every page of it, however it is opened":
    async (it, env) => {
      const w = world(it, env);
      const file = pdf([{ lines: [AGENDA], scan: true }, { scan: true }], { made: "ABBYY FineReader 11" });
      const document = await came(w, file, PDF);
      const told = async () => {
        const { items } = await w.done("ann", readText, { document, from: null, limit: 10 });
        const { reading } = await shown(w, document);
        return [
          items.map(({ machineRead }) => machineRead),
          reading?.machineRead,
          reading?.chain?.map(({ step }) => step),
        ];
      };
      const machines = [[true], true, ["layer", "ocr"]];
      assert.deepEqual(await told(), machines);
      assert.deepEqual(
        w.told.taken.map(({ unit }) => unit.machineRead),
        [true],
      );
      await ask(w, document, "whole", [], ended(w, document, ["open"]));
      assert.deepEqual(await told(), machines);
    },

  // canon:2j973e — A container's extents have three states, and are never zero
  "where one page of a PDF was never opened, neither its links nor its pictures are told as looked for": async (
    it,
    env,
  ) => {
    const w = world(it, env);
    const file = pdf([{ lines: [AGENDA] }, { lines: ["Two"], figure: true }]);
    const looked = async (document: Id<string>) => {
      const kinds: boolean[] = [];
      for (const what of ["link", "image"] as const)
        kinds.push((await w.done("ann", besideText, { document, what, after: null, limit: 10 })).lookedFor);
      return kinds;
    };
    assert.deepEqual(await looked(await came(w, file, PDF)), [true, true]);
    const halved = [100, 50, 25, 12, 6, 3].map((count) => `pages 0 ${count}`);
    const document = await cameEnded(w, changedEnd(file), [...halved, "pages 1 1"]);
    assert.deepEqual(
      (await missing(w, document)).map((one) => one.of === "page" && [one.page, one.why]),
      [[1, "reader-ended"]],
    );
    assert.deepEqual(await looked(document), [false, false]);
  },

  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  "an encrypted PDF refused where there is no PDF worker is listed for one, and read by it however it is opened":
    async (it, env) => {
      const w = world(it, env);
      const document = await came(w, pdf([{ lines: [AGENDA] }, { lines: ["Two"] }], { locked: true }), PDF);
      const { state, better } = await shown(w, document);
      assert.deepEqual([state, better], [{ text: "not_read", why: { why: "encrypted" } }, []]);
      const pages = [AGENDA, "Two"].map((text, page) => ({ page, text, unread: null, undetermined: 0 }));
      const readTheir = async () => ({ ok: true, build: "pdf-1", pageCount: 2, from: 0, pages, cutShort: false });
      const { given } = stateOf(w);
      Object.assign(stateOf(w), { given: { ...given, pdf: { readText: readTheir } } });
      assert.deepEqual((await shown(w, document)).better, ["readers_newer"]);
      await ask(w, document, "whole", [], ended(w, document, ["open"]));
      assert.deepEqual(await textsOf(w, document), [AGENDA, "Two"]);
      assert.deepEqual((await shown(w, document)).better, []);
    },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  "a first reading begun again leaves nothing where its file is refused whole, and what had come furthest where the PDF worker is gone":
    async (it, env) => {
      let given = 0;
      const pages: NonNullable<Fleet["pdf"]> = ({ from = 0, count = 1 }) => {
        if (from >= given) throw new Error("the program was ended");
        const some = Array.from({ length: Math.min(count, given - from) }, (_, i) => ({
          ...{ page: from + i, text: `Page ${from + i}`, unread: null, undetermined: 0 },
        }));
        return { ok: true, build: "pdf-1", pageCount: 300, from, pages: some, cutShort: false };
      };
      const w = world(it, env, { pdf: pages });
      const loses = (document: string) =>
        stateOf(w).transact(null, (tx) =>
          accept(runIn(tx, sql`DELETE FROM ${LADDER_PART} WHERE document = ${document}`)),
        );
      const begunTwice = async (name: string): Promise<Id<string>> => {
        const lines = Array.from({ length: 300 }, () => ({ lines: [name] }));
        w.fleet.pdf = pages;
        // The first comes furthest, so it is held while the second, which came less far, stands.
        given = 200;
        await came(w, pdf(lines, { locked: true }), PDF).catch(() => undefined);
        const [row] = stateOf(w).rows(sql`SELECT document FROM ${DOCUMENT} ORDER BY rowid DESC LIMIT 1`);
        const document = String(row?.document) as Id<string>;
        loses(document);
        given = 100;
        await w.pass(6 * MINUTE).catch(() => undefined);
        assert.equal(heldBodies(w, document).length, 2);
        loses(document);
        return document;
      };
      const refused = await begunTwice("A page");
      w.fleet.pdf = () => ({ ok: false, code: "password-required", build: "pdf-1" }) as never;
      await w.pass(HOUR);
      assert.deepEqual((await shown(w, refused)).state, { text: "not_read", why: { why: "encrypted" } });
      assert.deepEqual(heldBodies(w, refused), []);

      const document = await begunTwice("Another page");
      const whole = stateOf(w).given;
      Object.assign(stateOf(w), { given: { ...whole, pdf: null } });
      await w.pass(HOUR);
      const { state, better } = await shown(w, document);
      assert.deepEqual([state.text === "read" && state.complete, better], ["partial", []]);
      assert.equal(searchedIn(w.told, document).length, 200);
      assert.deepEqual(heldBodies(w, document), [textIn(w, document).body]);
      // The rest was left for want of the worker, so with one it is listed to be read.
      Object.assign(stateOf(w), { given: whole });
      assert.deepEqual((await shown(w, document)).better, ["readers_newer"]);
    },

  "scans are read one after another into their places, and what landed before a stop isn't asked for again": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    const waiting = await shown(w, document);
    assert.equal(waiting.state.text, "reading");
    assert.equal(waiting.state.text === "reading" && waiting.state.stalled?.code, "worker-unreachable");
    // Two of three pages are unread and the next try is minutes away, so nobody can say when it ends.
    assert.deepEqual(waiting.state.text === "reading" && [waiting.state.progress.about], [null]);
    assert.deepEqual(searchedIn(w.told, document), [AGENDA, "3"]);

    w.fleet.ocr = (request) => {
      if (request.page === 2) throw new Error("the program was ended");
      return reads("Scanned")(request);
    };
    await assert.rejects(w.pass(6 * MINUTE));
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "3"]);
    w.fleet.ocr = reads("Scanned");
    await w.pass(HOUR);
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "3\nScanned 2"]);
    assert.deepEqual(pagesAsked(w), [1, 1, 2, 2]);
    const { state, reading } = await shown(w, document);
    assert.deepEqual([state.text === "read" && state.complete, reading?.machineRead], ["whole", true]);
    assert.equal(pageRow(stateOf(w), textIn(w, document), 2)?.ownText, "3");
    assert.equal(pageRow(stateOf(w), textIn(w, document), 1)?.digestChecked, true);
    assert.equal(w.told.changes.length, 1);
    assert.equal(w.told.changes[0]?.before, null);
  },

  "a long text lands in batches, and one stopped between two goes on with the next": async (it, env) => {
    const w = world(it, env);
    const state = stateOf(w);
    const { index } = state;
    let batches = 0;
    state.index = index && {
      ...index,
      take: (...given) => {
        batches += 1;
        if (batches === 2) throw new Error("the program was ended");
        index.take(...given);
      },
    };
    const lines = Array.from({ length: 600 }, (_, i) => `Item ${i}`);
    await assert.rejects(came(w, lines.join("\n\n"), "text/plain"));
    const [row] = state.rows(sql`SELECT document FROM ${DOCUMENT}`);
    const document = String(row?.document);
    assert.equal((await shown(w, document)).state.text, "reading");
    assert.equal(searchedIn(w.told, document).length, 256);
    await w.pass(HOUR);
    assert.deepEqual(searchedIn(w.told, document), lines);
    assert.equal(batches, 4);
    const { state: stands, reading } = await shown(w, document);
    assert.deepEqual([stands.text === "read" && stands.complete, reading?.words.read], ["whole", 1200]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a page none of whose text landed has no account of its own, and is told among what was not read": async (
    it,
    env,
  ) => {
    const w = world(it, env);
    const state = stateOf(w);
    const { index } = state;
    state.index = index && {
      ...index,
      take: (tx, document, reading, units) => {
        if (units.some(({ place }) => place.kind === "pdf-page" && place.page >= 8)) throw new Error("it is ended");
        index.take(tx, document, reading, units);
      },
    };
    // About as many characters as a unit holds, so that the ninth page's are more than its transaction has room for.
    const lines = Array.from({ length: 35 }, (_, i) => `${i} ${AGENDA.slice(0, 48).repeat(70)}`);
    const file = pdf(Array.from({ length: 10 }, () => ({ lines, packed: true })));
    await assert.rejects(came(w, file, PDF));
    const document = String(state.rows(sql`SELECT document FROM ${DOCUMENT}`)[0]?.document) as Id<string>;
    for (let tries = 0; tries < 2; tries += 1) await w.pass(HOUR).catch(() => undefined);
    await w.pass(HOUR);
    assert.deepEqual(
      (await missing(w, document)).map((one) => one.of),
      ["rest"],
    );
    const own = await w.as("ann");
    const reads = [7, 8, 9].map((page) => {
      const at = passageText(w.acquiring, own, document, { kind: "pdf-page", ref: `page ${page + 1}`, page });
      return at.ok && [at.value.parts.length, at.value.read];
    });
    assert.deepEqual(reads, [
      [1, "whole"],
      [0, "not_read"],
      [0, "not_read"],
    ]);
  },

  "pages this program can't decode are the PDF worker's, and owed where a team has none": async (it, env) => {
    const w = world(it, env, {
      pdf: ({ from = 0, count = 1 }) => ({
        ok: true,
        build: "pdf-1",
        pageCount: 1,
        from,
        pages: Array.from({ length: count }, (_, i) => ({
          page: from + i,
          text: AGENDA,
          unread: null,
          undetermined: 0,
        })),
        cutShort: false,
      }),
    });
    const file = pdf([{ lines: [AGENDA], coded: true }]);
    const document = await came(w, file, PDF);
    assert.deepEqual(await textsOf(w, document), [AGENDA]);
    const { state, reading } = await shown(w, document);
    assert.deepEqual(
      [state.text === "read" && state.complete, reading?.tier, reading?.machineRead],
      ["whole", 2, false],
    );
    // As in a team without one.
    Object.assign(stateOf(w), { given: { ...stateOf(w).given, pdf: null } });
    const without = await came(w, pdf([{ lines: [AGENDA, "Again"], coded: true }]), PDF);
    assert.deepEqual(
      (await missing(w, without)).map((one) => one.of === "page" && [one.why, one.owed]),
      [["no-pdf-worker", true]],
    );
    assert.deepEqual((await shown(w, without)).better, []);
    // What it read before stands, and the page is not told as damaged.
    await ask(w, document, "whole");
    assert.deepEqual(await textsOf(w, document), [AGENDA]);
    assert.deepEqual((await past(w, document))[0]?.why, { why: "reader-failed", code: "no-pdf-worker" });
  },

  "a worker that says the bytes are others than those captured, which they are, is asked again and takes nothing away":
    async (it, env) => {
      const reads: NonNullable<Fleet["pdf"]> = ({ from = 0 }) => ({
        ...{ ok: true, build: "pdf-1", pageCount: 1, from, cutShort: false },
        pages: [{ page: from, text: AGENDA, unread: null, undetermined: 0 }],
      });
      const errs: NonNullable<Fleet["pdf"]> = () => ({ ok: false, code: "digest-mismatch", build: "pdf-1" }) as never;
      const w = world(it, env, { pdf: errs });
      const once = await came(w, pdf([{ lines: [AGENDA], coded: true }]), PDF);
      assert.notEqual((await shown(w, once)).state.text, "held");
      w.fleet.pdf = reads;
      await w.pass(HOUR);
      assert.deepEqual(await textsOf(w, once), [AGENDA]);
      assert.equal(w.fleet.pdfAsked.length, 2);
      w.fleet.pdf = errs;
      const always = await came(w, pdf([{ lines: [AGENDA, "Again"], coded: true }]), PDF);
      await w.pass(HOUR);
      const { state } = await shown(w, always);
      assert.deepEqual(state.text === "read" && state.complete, "partial");
      assert.equal(w.fleet.pdfAsked.length, 5);
    },

  "a worker that never answers is waited for once, and its pages stay owed": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    await w.pass(HOUR);
    assert.deepEqual(pagesAsked(w), [1, 1, 1]);
    const { state, better } = await shown(w, document);
    assert.deepEqual(state.text === "read" && [state.complete, state.onlyPictures], ["partial", false]);
    assert.deepEqual(better, ["pages_now_readable"]);
    assert.deepEqual(
      (await missing(w, document)).map((one) => one.of === "page" && [one.page, one.why, one.refusal, one.owed]),
      [
        [1, "worker-failed", "worker-unreachable", true],
        [2, "worker-failed", "worker-unreachable", true],
      ],
    );
  },

  "nothing more lands of a file withdrawn while it is read, nor of a register's": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    threatsOf(w).set(sha256(MIXED), ["a threat"]);
    w.fleet.ocr = reads("Scanned");
    const before = w.fleet.ocrAsked.length;
    w.clock.advance(60 * 24 * HOUR);
    await w.settle();
    assert.equal((await shown(w, document)).state.text, "held");
    assert.deepEqual(searchedIn(w.told, document), []);
    assert.equal(w.fleet.ocrAsked.length, before);
    // It goes on once it is in use again: what it stands at is kept.
    assert.notEqual(ladderRow(stateOf(w), document), null);

    let isRegister = false;
    must(
      registerRegisterFiles(w.acquiring, () => isRegister),
      "the register's files",
    );
    w.fleet.ocr = (request) => {
      isRegister = true;
      return reads("Proved")(request);
    };
    const kept = await came(w, pdf([{ scan: true }]), PDF);
    await w.settle();
    assert.deepEqual(searchedIn(w.told, kept), []);
    assert.deepEqual(
      w.told.taken.filter((one) => one.document === kept),
      [],
    );
    assert.equal(isOwed(stateOf(w), kept, "first"), false);
  },

  "a state that no longer reads begins again, what landed standing meanwhile and an engine's pages kept": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    w.fleet.ocr = (request) => (request.page === 1 ? reads("Scanned")(request) : UNREACHABLE);
    await w.pass(6 * MINUTE);
    const state = stateOf(w);
    const { body } = textIn(w, document);
    state.transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${LADDER_PART} SET value = '{}' WHERE document = ${document} AND name LIKE 'state:%'`);
      return accept(true);
    });
    assert.equal(searchedIn(w.told, document).includes("Scanned 1"), true);
    w.fleet.ocr = reads("Anew");
    await w.pass(HOUR);
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "3\nAnew 2"]);
    assert.deepEqual([...searchedIn(w.told, document)].sort(), ["3\nAnew 2", "Scanned 1", AGENDA].sort());
    assert.notEqual(textIn(w, document).body, body);
    assert.deepEqual(heldBodies(w, document), [textIn(w, document).body]);
    assert.equal((await past(w, document)).length, 1);
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a reading begun again that fails before anything new lands ends with the text that stands": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    const { reading, body } = textIn(w, document);
    const texts = await textsOf(w, document);
    stateOf(w).transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${LADDER_PART} SET value = '{}' WHERE document = ${document} AND name LIKE 'state:%'`);
      return accept(true);
    });
    const { objects } = await env.FILES.list();
    for (const { key } of objects) await env.FILES.delete(key);
    await w.pass(HOUR);
    const { state } = await shown(w, document);
    assert.deepEqual([state.text, state.text === "read" && state.complete], ["read", "partial"]);
    assert.deepEqual([textIn(w, document).reading, textIn(w, document).body], [reading, body]);
    assert.deepEqual(await textsOf(w, document), texts);
    assert.deepEqual(searchedIn(w.told, document), texts);
    // It had come to every page, so each says itself why it is unread, and there is no rest.
    assert.deepEqual(
      (await missing(w, document)).map((one) => (one.of === "page" ? [one.page, one.why, one.owed] : one.of)),
      [
        [1, "not-reached", true],
        [2, "not-reached", true],
      ],
    );
    assert.equal(ladderRow(stateOf(w), document), null);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "pages that a damaged file has lost are not told as pages that differ": async (it, env) => {
    const w = world(it, env);
    const whole = pdf([{ lines: [AGENDA] }, { lines: ["Two"] }, { lines: ["Three"] }]);
    const lost = new TextDecoder().decode(whole).replace(/(Kids \[\d+ 0 R) \d+ 0 R \d+ 0 R/, "$1 90 0 R 91 0 R");
    const arrival = { came: "given", from: "a clerk", where: { address: "https://port.example/minutes" } } as const;
    const [before, after] = [await came(w, whole, PDF, { arrival }), await came(w, lost, PDF, { arrival })];
    const { state } = await shown(w, after);
    assert.equal(state.text === "read" && state.complete, "partial");
    const { verdict, pages } = await w.done("ann", compareCaptures, { before, after });
    assert.deepEqual([verdict, pages], ["changed", null]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  "what is missing of a document is told alike by every answer that rests on it, at the place it is missing": async (
    it,
    env,
  ) => {
    const w = world(it, env);
    const reader = ({ document, extent }: { readonly document: string; readonly extent: Extent }) =>
      checkExtentBounds(extent, factsHeld(stateOf(w), textIn(w, document)));
    value(registerPassageReader(w.recordKernel, reader as never));
    const arrival = { came: "given", from: "a clerk", where: { address: "https://port.example/officers" } } as const;
    const file = pdf([{ lines: OFFICERS }, { lines: ["Two"] }, { lines: ["Three"] }]);
    const changed = (from: RegExp, to: string) => new TextDecoder().decode(file).replace(from, to);
    const pageAt = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page }) as const;
    const first = await came(w, file, PDF, { arrival });
    const told = async (document: Id<string>) => {
      const { state } = await shown(w, document);
      const { ofPart } = await w.done("ann", contentOf, { document, after: null, limit: 1 });
      const [kind] = kindsTold(w.acquiring, await w.as("ann"), [document]);
      const passages: (string | null)[] = [];
      for (const page of [0, 1, 2]) {
        const [text, parts] = [passageText, passageParts].map((ask) => ask(w.acquiring, own, document, pageAt(page)));
        assert.equal(text?.ok && text.value.read, parts?.ok && parts.value.read);
        passages.push(text?.ok === true ? text.value.read : null);
      }
      const parts: (string | undefined)[] = [];
      for (const part of [pageAt(0), { kind: "document", ref: "the document" } as const]) {
        await w.done("ann", openPart, { document, part });
        await w.settle();
        const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
        const interpreted = items.find((one) => one.part.kind === part.kind);
        const names = interpreted?.kinds.find((one) => one.kind === "names")?.state;
        parts.push(names?.stands === "not_done" ? names.why : names?.stands);
      }
      const { lookedFor } = await w.done("ann", besideText, { document, what: "link", after: null, limit: 1 });
      const holds = await textReader(w.acquiring)(own, document as never, "Nowhere");
      const { pages, verdict } = await w.done("ann", compareCaptures, { before: first, after: document });
      return {
        complete: state.text === "read" && state.complete,
        inPart: [ofPart, typeof kind === "object" && kind?.entries],
        passages,
        parts,
        lookedFor,
        holds,
        compared: [verdict, pages],
      };
    };
    const own = await w.as("ann");
    const whole = {
      ...{ complete: "whole", inPart: [false, "read"], passages: ["whole", "whole", "whole"] },
      ...{ parts: ["done", "done"], lookedFor: true, holds: false, compared: ["unchanged", []] },
    };
    // Its index is damaged and was made again, and no text is lost by that.
    const mended = await came(w, changed(/startxref\n\d+/, "startxref\n7"), PDF, { arrival });
    assert.deepEqual(await told(mended), whole);
    // Its kind's reader is given the first page alone, though all of it was read.
    const state = stateOf(w);
    state.transact(null, (tx) => {
      const text = textIn(w, mended);
      const row = must(accept(contentRow(state, text)), "what its reader found");
      if (row?.content == null) return assert.fail("no reader ran");
      putContent(tx, text, { ...row, content: { ...row.content, ofPart: true, through: [0, 0, 1] } });
      partsAfterReading(state, tx, mended, null);
      return accept(true);
    });
    const cut = { inPart: [true, "in_part"], parts: ["done", "text_given_in_part"] };
    assert.deepEqual(await told(mended), { ...whole, ...cut });

    const halved = [100, 50, 25, 12, 6, 3].map((count) => `pages 0 ${count}`);
    const unopened = await cameEnded(w, changedEnd(file), [...halved, "pages 1 2", "pages 1 1"], { arrival });
    const lacking = { ...whole, ...cut, complete: "partial", lookedFor: false, holds: null };
    // The two don't read alike, and that is all that can be said of them.
    const compared = ["changed", null];
    assert.deepEqual(await told(unopened), { ...lacking, passages: ["whole", "not_read", "whole"], compared });

    // Which pages it has lost nothing tells, so any place may be without some of its text.
    const lost = await came(w, changed(/(Kids \[\d+ 0 R) \d+ 0 R \d+ 0 R/, "$1 90 0 R 91 0 R"), PDF, { arrival });
    const anywhere = { passages: ["in_part", null, null], parts: ["text_given_in_part", "text_given_in_part"] };
    assert.deepEqual(await told(lost), { ...lacking, ...anywhere, compared });

    // A slide that shows a picture alone isn't told as one that holds nothing, nor a slide beside it as read in part.
    const slides = [{ text: "First" }, { text: null, shows: true }, { text: null }];
    const deck = await came(w, pptx(slides), PPTX);
    const reads = [1, 2, 3].map((slide) => {
      const at = passageText(w.acquiring, own, deck, { kind: "slide-shape", ref: `slide ${slide}`, slide });
      return at.ok && [at.value.parts.length, at.value.read];
    });
    assert.deepEqual(reads, [
      [1, "whole"],
      [0, "not_read"],
      [0, "whole"],
    ]);
  },

  "read again whole, the new text takes the old one's place at its end with what was read of its pictures": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const document = await came(w, pdf([{ lines: [AGENDA, AGENDA], figure: true }, { scan: true }]), PDF);
    const { items } = await w.done("ann", picturesOf, { document, after: null, limit: 10 });
    assert.equal(items.length, 1);
    const [figure] = picturesUnread(stateOf(w), textIn(w, document));
    await ask(w, document, "pictures", [{ picture: figure?.picture ?? "" }]);
    const before = textIn(w, document);
    assert.deepEqual(await textsOf(w, document), [`${AGENDA}\n${AGENDA}`, "Scanned 0", "Scanned 1"]);
    w.fleet.ocr = reads("Otherwise");
    const asked = w.fleet.ocrAsked.length;
    await ask(w, document, "whole");
    await w.settle();
    const now = textIn(w, document);
    assert.notEqual(now.reading, before.reading);
    assert.equal(w.fleet.ocrAsked.length, asked);
    assert.deepEqual(await textsOf(w, document), [`${AGENDA}\n${AGENDA}`, "Scanned 0", "Scanned 1"]);
    assert.equal(searchedIn(w.told, document).length, 3);
    assert.deepEqual(heldBodies(w, document), [now.body]);
    const { state, again } = await shown(w, document);
    assert.deepEqual([state.text === "read" && state.complete, again], ["whole", null]);
    const [changed] = w.told.changes.slice(-1);
    assert.deepEqual(
      [changed?.before?.reading, changed?.now.reading, changed?.pages, changed?.pictures],
      [before.reading, now.reading, null, []],
    );
    const [newest, first] = await past(w, document);
    assert.deepEqual(
      [newest?.current, newest?.asked?.reason, newest?.compared?.compared],
      [true, "It reads badly.", "agrees"],
    );
    assert.deepEqual([first?.current, first?.complete], [false, "whole"]);
  },

  "a reading again that fails leaves the text that stands, and is told with why": async (it, env) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const document = await came(w, MIXED, PDF);
    const before = { ...textIn(w, document), row: null };
    const texts = await textsOf(w, document);
    const told = w.told.changes.length;
    w.fleet.ocr = () => UNREACHABLE;
    await ask(w, document, "pages", [{ page: 1 }]);
    assert.equal((await shown(w, document)).again?.stalled?.code, "worker-unreachable");
    await w.pass(HOUR);
    const unmoved = async () => {
      assert.deepEqual({ ...textIn(w, document), row: null }, before);
      assert.deepEqual(await textsOf(w, document), texts);
      const { state, again } = await shown(w, document);
      assert.deepEqual([state.text === "read" && state.complete, again], ["whole", null]);
      assert.equal(w.told.changes.length, told);
      assert.equal(ladderRow(stateOf(w), document), null);
    };
    await unmoved();
    const [failed] = await past(w, document);
    assert.deepEqual(
      [failed?.current, failed?.complete, failed?.why, failed?.asked?.by],
      [false, "stated", { why: "reader-failed", code: "worker-unreachable" }, "ann"],
    );
    // A whole reading that ends in a defect, tried as often as a step may be, ends the same.
    const state = stateOf(w);
    const { index } = state;
    state.index = index && {
      ...index,
      take: () => {
        throw new Error("the index is broken");
      },
    };
    await assert.rejects(ask(w, document, "whole"));
    await assert.rejects(w.pass(6 * MINUTE));
    await assert.rejects(w.pass(HOUR));
    await w.settle();
    state.index = index;
    await unmoved();
    assert.deepEqual((await past(w, document))[0]?.why, { why: "reader-ended" });
    assert.deepEqual(heldBodies(w, document), [before.body]);
  },

  "a document refused whole says why, and asked for again may be refused once more": async (it, env) => {
    const w = world(it, env);
    const document = await came(w, new Uint8Array([1, 2, 3, 0, 0, 5, 200, 255]), null);
    const refused = await shown(w, document);
    assert.deepEqual(refused.state, { text: "not_read", why: { why: "format-undetermined", detail: "no-evidence" } });
    assert.equal(refused.reading?.chain, null);
    await w.refused("ann", readText, { document, from: null, limit: 5 });
    await ask(w, document, "whole");
    const again = await shown(w, document);
    assert.deepEqual([again.state.text, again.again], ["not_read", null]);
    assert.deepEqual(
      (await past(w, document)).map(({ complete }) => complete),
      ["stated", "stated"],
    );
    assert.deepEqual(w.told.changes, []);
  },

  "a request to read again is judged as a reading would begin": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, MIXED, PDF);
    const judge = async (what: C.RereadWhat) => {
      const one = standing(stateOf(w), await w.as("ann"), document);
      if (one.is !== "in_use") assert.fail("the document is in use");
      const judged = judgeReread(stateOf(w), one, what);
      return judged.ok ? [judged.value.what, judged.value.pages, judged.value.ocrPages] : judged.code;
    };
    assert.equal(await judge({ again: "whole" }), "reading_under_way");
    await w.pass(HOUR);
    assert.deepEqual(await judge({ again: "whole" }), ["whole", [0, 1, 2], [1, 2]]);
    assert.deepEqual(await judge({ again: "unread" }), ["pages", [1, 2], [1, 2]]);
    assert.deepEqual(await judge({ again: "pages", pages: [2, 1, 2] }), ["pages", [1, 2], [1, 2]]);
    assert.equal(await judge({ again: "pages", pages: [0] }), "page_not_a_picture");
    assert.equal(await judge({ again: "pages", pages: [9] }), "page_absent");
    w.fleet.ocr = reads("Scanned");
    await ask(w, document, "pages", [{ page: 1 }, { page: 2 }]);
    assert.equal(await judge({ again: "unread" }), "nothing_unread");
    // Each page landed under the one new reading, which the listener heard of at each.
    const now = textIn(w, document).reading;
    assert.deepEqual(
      w.told.changes.slice(-2).map((one) => [one.now.reading === now, one.before?.reading === now, one.pages]),
      [
        [true, false, [1]],
        [true, true, [2]],
      ],
    );
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "3\nScanned 2"]);
    assert.deepEqual([...searchedIn(w.told, document)].sort(), ["3\nScanned 2", "Scanned 1", AGENDA].sort());
    const { state } = await shown(w, document);
    assert.equal(state.text === "read" && state.complete, "whole");
  },

  "a transcription lands as a model's, and one cut off is not asked again": async (it, env) => {
    const w = world(it, env);
    let asked = 0;
    let cutOff = false;
    must(
      registerTranscriber(w.acquiring, {
        quote: async () => accept(null),
        transcribe: async (_ctx, { pages }) => {
          asked += 1;
          if (cutOff) throw new Error("the program was ended");
          return accept({ model: "claude", version: "5", pages: pages.map((page) => ({ page, text: "By a model" })) });
        },
      }),
      "the transcriber",
    );
    // Its picture's samples stand as they are: no decoder of pictures takes them in hexadecimal.
    const filter = "/Filter /ASCIIHexDecode";
    const drawn = new TextDecoder().decode(MIXED).replace(filter, " ".repeat(filter.length));
    const document = await came(w, drawn, PDF);
    await ask(w, document, "transcription", [{ page: 1 }]);
    assert.deepEqual(await textsOf(w, document), [AGENDA, "By a model", "3"]);
    const { reading } = textIn(w, document);
    cutOff = true;
    await assert.rejects(ask(w, document, "transcription", [{ page: 2 }]));
    await w.pass(HOUR);
    assert.equal(asked, 2);
    assert.equal(textIn(w, document).reading, reading);
    assert.equal(requestOf(stateOf(w), document), null);
    const [attempt] = await past(w, document);
    assert.deepEqual([attempt?.why, attempt?.asked?.by], [{ why: "reader-ended" }, "ann"]);
    assert.deepEqual(
      (await w.items("ann", ACQUISITION_PACKAGE)).map(({ detail }) => detail.code),
      ["stopped_short"],
    );
    assert.deepEqual(
      (await missing(w, document)).map((one) => one.of === "page" && [one.page, one.why]),
      [[2, "no-ocr-worker"]],
    );
  },
});
