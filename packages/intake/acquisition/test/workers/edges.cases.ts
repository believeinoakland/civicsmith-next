// What goes wrong at the edges: a worker that ends the program, characters nothing tells, files that hold nothing,
// what a file holds and does not show, a newer program, and slots filled twice.
import assert from "node:assert/strict";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import { combine } from "@civicsmith/found-jurisdictions";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  besideText,
  cellsIn,
  contentOf,
  interpretedParts,
  interpretPart,
  kindsTold,
  pagesOf,
  passageParts,
  passageText,
  type RereadWhat,
  readAgain,
  readText,
  registerReadingListener,
  registerRegisterFiles,
  registerTextIndex,
  registerWorkOrder,
  rereadCost,
  STEP_TRIES,
  startAcquisition,
  unreadOf,
} from "../../contract.ts";
import { pdf, SCAN, tracked, workbook } from "./made.ts";
import { FOR_TIPS, fakeOcr, HOUR, MINUTE, value, type World, world } from "./support.ts";

const BUDGET = [
  `"department","division","dept","department_alias","service_area","service_area_alias","fund","fund_and_desc","org","org_and_desc","project","project_and_desc","prog","prog_and_desc","account_type","rev_orexp","acct_and_desc","category","acct","fy17_18_actuals_final_year","fy18_19_midcycle_adopted","fy18_19_midcycle_adopted_1","fy18_19_midcycle_adopted_2","fy19_20_biennial_working","fy19_20_biennial_working_1","fy19_20_biennial_working_2","fy20_21_biennial_working","fy20_21_biennial_working_1","fy20_21_biennial_working_2","fy19_20_biennial_working_3"`,
  `"DP010 - Mayor","DV011 - Mayor: Administration","DP01","Mayor","SA0100","Mayor\`s Support","FD_1010","1010 - General Fund: General Purpose","OR_01111","01111 - Mayor: Administration","PJ_1000001","1000001 - DP010 Administrative Project","PG_IP01","IP01 - MAYOR\`S SUPPORT","01 - Civilian Salaries","Expense","51111 - Civilian: Regular","Personnel & OH","51111","1189208","1223918",,"1223918","1381102",,"1381102","1404664",,"1404664",`,
  `"DP010 - Mayor","DV011 - Mayor: Administration","DP01","Mayor","SA0100","Mayor\`s Support","FD_1010","1010 - General Fund: General Purpose","OR_01111","01111 - Mayor: Administration","PJ_1000001","1000001 - DP010 Administrative Project","PG_IP01","IP01 - MAYOR\`S SUPPORT","01 - Civilian Salaries","Expense","51111 - Civilian: Regular","Personnel & OH","51111",,,,,"38539",,"38539","39309",,"39309",`,
  `"DP010 - Mayor","DV011 - Mayor: Administration","DP01","Mayor","SA0100","Mayor\`s Support","FD_1010","1010 - General Fund: General Purpose","OR_01111","01111 - Mayor: Administration","PJ_1000001","1000001 - DP010 Administrative Project","PG_IP01","IP01 - MAYOR\`S SUPPORT","01 - Civilian Salaries","Expense","51111 - Civilian: Regular","Personnel & OH","51111",,"62894",,"62894",,,,,,,`,
].join("\n");
const page = { after: null, limit: 200 };

const looksOf = async (w: World, document: string) =>
  value(looksUnder(w.looks, await w.as("ann"), { kind: "extraction", document } as never, null, 50))
    .items.filter(({ level }) => level === "content")
    .map((one) => [one.state, one.condition, one.bound?.bound, one.detail?.code, one.detail?.values?.stands]);

export const Cases = casesObject({
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a page that ends the program each time it is read is given up after three tries, and the rest is read": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say("page 2", ["Item three"]);
    const { readPage } = ocr.client;
    let ends = 0;
    ocr.client.readPage = async (request) => {
      if (request.page !== 1) return readPage(request);
      ends += 1;
      // The program ends here: whatever it was doing is never answered.
      return new Promise(() => undefined);
    };
    const bytes = pdf([{ text: ["Minutes"] }, SCAN, SCAN]);
    let w = await world(state, env, { ocr });
    const document = await w.bring("ann", bytes);
    let time = w.clock.now();
    for (let n = 0; n < STEP_TRIES; n += 1) {
      const before = ends;
      void w.settle().catch(() => undefined);
      while (ends === before) await new Promise((done) => setTimeout(done, 5));
      time += HOUR;
      w = await world(state, env, { ocr });
      w.clock.advance(time - w.clock.now());
    }
    await w.pass(HOUR);
    assert.equal(ends, STEP_TRIES);
    assert.equal((await w.stands(document)).text, "read");
    const unread = (await w.done("ann", unreadOf, { document, ...page })).items;
    assert.deepEqual(
      unread.map((one) => one.of === "page" && [one.page, one.why, one.owed]),
      [[1, "reader-ended", false]],
    );
    assert.deepEqual(
      (await w.items("ann")).map(({ detail }) => detail.code),
      ["took_long"],
    );
  },

  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  "characters nothing in a file tells are asked of the PDF worker, where a copy has one": async (state, env) => {
    const bytes = pdf([{ untold: 30 }]);
    const without = await world(state, env);
    const document = await without.read(bytes);
    assert.equal((await without.stands(document)).text, "read");
    const [first] = (await without.done("ann", unreadOf, { document, ...page })).items;
    assert.deepEqual(first, { of: "page", page: 0, why: "no-pdf-worker", refusal: null, owed: true });
    const worker = {
      readText: async ({ from }: { readonly from: number }) => ({
        ok: true,
        build: { name: "pdf", version: "2" },
        pageCount: 1,
        from,
        pages: [{ page: 0, text: "Minutes\nof the council meeting held today", unread: null, undetermined: 0 }],
        cutShort: false,
      }),
      version: async () => ({ ok: false, code: "worker-unreachable", status: null }),
    } as unknown as PdfWorker;
    const w = await world(state, env, { pdf: worker });
    assert.deepEqual((await w.shown(document)).better, ["pages_now_readable"]);
    const documents = [{ document, what: { again: "unread" } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    await w.done("ann", readAgain, { documents, seen, reason: "a worker came" });
    await w.settle();
    assert.deepEqual((await w.done("ann", unreadOf, { document, ...page })).items, []);
    const [shown] = (await w.done("ann", pagesOf, { document, ...page })).items;
    assert.deepEqual(
      shown?.producers.map(({ program }) => program),
      ["pdf-worker"],
    );
    assert.deepEqual(
      [(await w.shown(document)).reading?.tier, (await w.shown(document)).reading?.machineRead],
      [2, false],
    );
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file the store did not give a worker leaves its pages owed, the text of their own standing, and read once it does":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.say("page 3", { code: "reading-failed", stage: "capture", error: "Error", detail: "" });
      let given = false;
      const pdfWorker = {
        readText: async ({ from }: { readonly from: number }) =>
          given
            ? {
                ok: true,
                build: { name: "pdf", version: "2" },
                pageCount: 4,
                from,
                pages: [0, 1, 2].map((at) => ({
                  page: at,
                  text: "Minutes\nof the council meeting held today",
                  unread: null,
                  undetermined: 0,
                })),
                cutShort: false,
              }
            : { ok: false, build: { name: "pdf", version: "2" }, code: "file-unreadable" },
        version: async () => ({ ok: false, code: "worker-unreachable", status: null }),
      } as unknown as PdfWorker;
      const w = await world(state, env, { ocr, pdf: pdfWorker });
      const document = await w.read(
        pdf([{ text: ["A"], untold: 30, pictures: [[60, 100, 160, 200]] }, { untold: 30 }, { untold: 30 }, SCAN]),
      );
      for (let n = 0; n < 3; n += 1) await w.pass(HOUR);
      const unread = async () =>
        (await w.done("ann", unreadOf, { document, ...page })).items.map((one) =>
          one.of === "page"
            ? [one.page, one.why, one.refusal, one.owed]
            : one.of === "page_in_part" && [one.page, one.unreadPictures],
        );
      assert.deepEqual(await unread(), [
        [0, "file-unavailable", "file-unreadable", true],
        // The picture beside the text that stands is told, too.
        [0, 1],
        [1, "file-unavailable", "file-unreadable", true],
        [2, "file-unavailable", "file-unreadable", true],
        [3, "file-unavailable", "reading-failed", true],
      ]);
      // Such pages can be read with no OCR worker, too.
      const without = await world(state, env, { pdf: pdfWorker });
      assert.deepEqual((await without.shown(document)).better, ["pages_now_readable"]);
      const stands = await w.stands(document);
      assert.deepEqual(stands.text === "read" && [stands.complete, stands.picturesUnread, stands.onlyPictures], [
        "partial",
        true,
        false,
      ]);
      const ask = (what: RereadWhat) => ({ documents: [{ document, what }] });
      const cost = await w.done("ann", rereadCost, ask({ again: "pages", pages: [0] }));
      assert.equal(cost.each[0]?.outcome.ok === false && cost.each[0].outcome.code, "page_not_a_picture");
      // Its scan alone could be asked for by its picture; what is left of the text needs the document read whole.
      given = true;
      ocr.say("page 3", ["Item two"]);
      const { seen, all } = await w.done("ann", rereadCost, ask({ again: "unread" }));
      assert.deepEqual([all.pages, all.ocrPages], [4, 1]);
      await w.done("ann", readAgain, { ...ask({ again: "unread" }), seen, reason: "the store answers again" });
      await w.settle();
      assert.deepEqual(
        (await w.done("ann", pagesOf, { document, ...page })).items.map(({ unread: why }) => why),
        [null, null, null, null],
      );
      // Read whole once more while the store withholds the file, it loses nothing it held.
      const text = async () =>
        (await w.done("ann", pagesOf, { document, ...page })).items.map(({ textSha256 }) => textSha256);
      const held = await text();
      given = false;
      const again = await w.done("ann", rereadCost, ask({ again: "whole" }));
      await w.done("ann", readAgain, { ...ask({ again: "whole" }), seen: again.seen, reason: "once more" });
      for (let n = 0; n < 4; n += 1) await w.pass(HOUR);
      assert.equal((await w.shown(document)).again, null);
      assert.deepEqual(await text(), held);
    },

  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page that ends the PDF worker costs no other its text, and an outage settles no page and costs no text held":
    async (state, env) => {
      let isDown = false;
      const worker = {
        readText: async ({ from, count }: { readonly from: number; readonly count: number }) =>
          isDown || (from <= 1 && from + count > 1)
            ? { ok: false, code: "worker-unreachable", status: 503 }
            : {
                ok: true,
                build: "2",
                pageCount: 3,
                from,
                pages: Array.from({ length: count }, (_, at) => ({
                  page: from + at,
                  text: "Minutes\nof the council meeting held today",
                  unread: null,
                  undetermined: 0,
                })),
                cutShort: false,
              },
        version: async () =>
          isDown
            ? { ok: false, code: "worker-unreachable", status: 503 }
            : { ok: true, worker: "pdf-worker", build: "2" },
      } as unknown as PdfWorker;
      const w = await world(state, env, { pdf: worker });
      const unread = async (document: string) =>
        (await w.done("ann", unreadOf, { document, ...page })).items.map(
          (one) => one.of === "page" && [one.page, one.why, one.owed],
        );
      const document = await w.read(pdf([{ untold: 30 }, { untold: 30 }, { untold: 30 }]));
      for (let n = 0; n < 15; n += 1) await w.pass(HOUR);
      assert.deepEqual(await unread(document), [[1, "reader-ended", false]]);
      const text = async () =>
        (await w.done("ann", pagesOf, { document, ...page })).items.map(({ textSha256 }) => textSha256);
      const held = await text();
      isDown = true;
      const documents = [{ document, what: { again: "whole" } as const }];
      const { seen } = await w.done("ann", rereadCost, { documents });
      await w.done("ann", readAgain, { documents, seen, reason: "once more" });
      const other = await w.read(pdf([{ untold: 40 }]));
      for (let n = 0; n < 4; n += 1) await w.pass(HOUR);
      assert.equal((await w.shown(document)).again, null);
      assert.deepEqual(await text(), held);
      assert.deepEqual(await unread(other), [[0, "pdf-worker-failed", true]]);
    },

  // canon:arfq6z — What each level's looks record
  "a file that holds no text was read, and says it holds none; the log tells the four apart": async (state, env) => {
    const w = await world(state, env);
    const empty = await w.read(pdf([{}]));
    const stands = await w.stands(empty);
    assert.equal(stands.text === "read" && stands.complete, "none");
    assert.deepEqual(
      [(await w.shown(empty)).reading?.chain, (await w.shown(empty)).reading?.noChain],
      [null, "no_text"],
    );
    assert.deepEqual(await looksOf(w, empty), [["looked_absent", null, undefined, "text_tried", "holds_no_text"]]);
    assert.deepEqual((await w.done("ann", readText, { document: empty, from: null, limit: 9 })).items, []);
    const whole = await w.read("Words.\n");
    assert.deepEqual(await looksOf(w, whole), [["present", null, undefined, "text_tried", "whole"]]);
    const part = await w.read(pdf([{ text: ["Words"] }, SCAN]));
    assert.deepEqual(await looksOf(w, part), [["partial", null, undefined, "text_tried", "part"]]);
    const drawing = await w.read("{\\rtf1 x}", { mediaType: "application/rtf" });
    assert.deepEqual(await looksOf(w, drawing), [
      ["looked_indeterminate", "text_undetermined", undefined, "text_tried", "no_text_possible"],
    ]);
    assert.equal(
      await w.refused("ann", interpretPart, {
        document: drawing,
        part: { kind: "document", ref: "it" },
        for: FOR_TIPS,
      }),
      "text_not_read",
    );
  },

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  "a document of more pages than are read is refused whole, and the log says by which limit": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(pdf(Array.from({ length: 5001 }, () => ({}))));
    const stands = await w.stands(document);
    assert.equal(stands.text === "not_read" && stands.why.why, "refused");
    assert.deepEqual(await looksOf(w, document), [
      ["looked_indeterminate", "text_undetermined", "document_over_limit", "text_tried", "no_text_possible"],
    ]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "what a file holds and does not show is read, and says so": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(workbook());
    const units = (await w.done("ann", readText, { document, from: null, limit: 9 })).items;
    assert.ok(units.some(({ text }) => text.includes("Raise it later")));
    const hidden = await w.done("ann", besideText, { document, what: "envelope", ...page });
    assert.equal(hidden.lookedFor, true);
    assert.ok(
      hidden.items.some((one) => one.of === "envelope" && one.item === "hidden-sheet"),
      JSON.stringify(hidden.items),
    );
    const part = { kind: "sheet-range", ref: "Fees!A1:B2", sheet: "Fees", range: "A1:B2" };
    await w.done("ann", interpretPart, { document, part, for: FOR_TIPS });
    await w.settle();
    const { cells } = await w.done("ann", cellsIn, { document, part, fromRow: null });
    assert.deepEqual(
      cells.map(({ row, column, text, formula }) => [row, column, text, formula]),
      [
        [1, 1, "Sign", null],
        [1, 2, "40", null],
        [2, 2, "80", "B1*2"],
      ],
    );
    const changed = await w.read(tracked());
    const beside = await w.done("ann", besideText, { document: changed, what: "envelope", ...page });
    assert.ok(
      beside.items.some((one) => one.of === "envelope" && one.item === "tracked-change" && one.change !== null),
      JSON.stringify(beside.items),
    );
  },

  // canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
  "a newer program tells what it may read better, and reads nothing again by itself": async (state, env) => {
    const before = await world(state, env);
    const document = await before.read("Words.\n");
    assert.deepEqual((await before.shown(document)).better, []);
    const w = await world(state, env, { build: "build-2" });
    assert.deepEqual((await w.shown(document)).better, ["readers_newer"]);
    await w.pass(HOUR);
    assert.equal((await w.shown(document)).reading?.build, "build-1");
  },

  // canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
  "a reading that took long tells whoever brought it, though it stopped at nothing": async (state, env) => {
    const ocr = fakeOcr();
    ocr.state.down = true;
    const w = await world(state, env, { ocr });
    const document = await w.read(pdf([{ text: ["Minutes"] }, SCAN]));
    await w.pass(3 * MINUTE);
    ocr.state.down = false;
    ocr.say("page 1", ["Item two"]);
    await w.pass(HOUR);
    const stands = await w.stands(document);
    assert.equal(stands.text === "read" && stands.complete, "whole");
    assert.deepEqual(
      (await w.items("ann")).map(({ summary, detail }) => [summary.code, detail.code]),
      [["read_whole", "took_long"]],
    );
  },

  "a passage longer than one answer holds is refused, and is read a part at a time": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(Array.from({ length: 300 }, () => "word ".repeat(2000)).join("\n\n"));
    const answer = passageText(w.acquiring, await w.as("ann"), document, { kind: "document", ref: "it" });
    assert.equal(!answer.ok && answer.code, "passage_over");
    const first = await w.done("ann", readText, { document, from: null, limit: 200 });
    assert.notEqual(first.next, null);
  },

  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  "a part interpreted keeps its place across a reading made again": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("One.\n\nTwo.\n");
    await w.done("ann", interpretPart, { document, part: { kind: "doc-para", ref: "¶2", para: 1 }, for: FOR_TIPS });
    await w.settle();
    const documents = [{ document, what: { again: "whole" } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    await w.done("ann", readAgain, { documents, seen, reason: "to be sure" });
    await w.settle();
    const [part] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    assert.ok(part?.kinds.every(({ state: stands }) => stands.stands === "done"));
    assert.equal(part?.for.length, 1);
  },

  // canon:r41vrc — A budget and a financial report are two types of content, each with its reader
  "a budget's sheet is known by its columns, and each line read at its own cells": async (state, env) => {
    const made = combine(["oakland-alameda" as never]);
    if (!made.ok) assert.fail("the profile does not combine");
    const w = await world(state, env, { view: made.view });
    const document = await w.read(BUDGET, { name: "budget.csv", mediaType: "text/csv" });
    const content = await w.done("ann", contentOf, { document, ...page });
    // Each amount a line prints is one: seven, four and two of them.
    assert.deepEqual([content.type, content.why, content.items.length], ["budget_table", null, 13]);
    assert.ok(content.items.every(({ kind, facts }) => kind === "budget_line" && facts.amount !== null));
    // A line stands at the cell that names its fund, in its own row.
    assert.deepEqual(
      content.items.map(({ places }) => places.map((place) => place.kind === "sheet-cell" && place.cell)),
      ["G2", "G2", "G2", "G2", "G2", "G2", "G2", "G3", "G3", "G3", "G3", "G4", "G4"].map((cell) => [cell]),
    );
    const [unit] = (await w.done("ann", readText, { document, from: null, limit: 1 })).items;
    await w.done("ann", interpretPart, { document, part: unit?.place as never, for: FOR_TIPS });
    await w.settle();
    const [part] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    const names = part?.kinds.find(({ kind }) => kind === "names")?.state;
    assert.equal(names?.stands === "done" && names.found, 13);
  },

  "a text of three million characters lands in batches, each of its units once": async (state, env) => {
    const w = await world(state, env);
    const line = (n: number) => `Line ${n} ${"of the long record of the harbor ".repeat(15)}`.trim();
    const document = await w.read(Array.from({ length: 6000 }, (_, n) => line(n)).join("\n\n"));
    const stands = await w.stands(document);
    assert.equal(stands.text === "read" && stands.complete, "whole");
    const held = w.index.texts(document);
    assert.deepEqual([held.length, held[0], held[5999]], [6000, line(0), line(5999)]);
  },

  "each slot is filled once, and the package is started once": async (state, env) => {
    const w = await world(state, env);
    value(registerWorkOrder(w.acquiring, () => null));
    const codes = [
      registerTextIndex(w.acquiring, w.index.index),
      registerReadingListener(w.acquiring, () => undefined),
      registerWorkOrder(w.acquiring, () => null),
    ].map((one) => !one.ok && one.code);
    assert.deepEqual(codes, ["text_index_registered", "reading_listener_registered", "work_order_registered"]);
    const twice = startAcquisition(w.start);
    assert.equal(!twice.ok && twice.code, "registration_refused");
  },
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  "a kept file of a public register is never read into the text of the record, and says so": async (state, env) => {
    const w = await world(state, env);
    const kept = new Set<string>();
    value(registerRegisterFiles(w.acquiring, (document) => kept.has(document)));
    const again = registerRegisterFiles(w.acquiring, () => false);
    assert.equal(!again.ok && again.code, "register_files_registered");
    const document = await w.bring("ann", "name,amount\nRoe,5\n");
    kept.add(document);
    await w.settle();
    assert.deepEqual(await w.stands(document), { text: "register_rows" });
    assert.deepEqual(kindsTold(w.acquiring, await w.as("ann"), [document]), ["register_rows"]);
    const other = await w.read("name,amount\nRoe,6\n");
    assert.equal((await w.stands(other)).text, "read");
  },
  "with an index and no listener, what waits says which is missing": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    value(registerTextIndex(w.acquiring, w.index.index));
    const stands = await w.stands(await w.read("Words.\n"));
    assert.equal(stands.text === "waiting" && stands.stalled?.code, "reading_listener_absent");
  },
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "the pieces of a passage are given however long it is, each with whether the file hides it": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const whole = { kind: "document", ref: "document" } as const;
    const book = await w.read(workbook());
    const pieces = [...value(passageParts(w.acquiring, ann, book as never, whole))];
    assert.deepEqual(
      pieces.filter(({ kind }) => kind === "sheet-rows").map(({ hidden }) => hidden),
      [false, true],
    );
    const long = await w.read(Array.from({ length: 1_200 }, (_, n) => `${n} ${"word ".repeat(200)}`).join("\n\n"));
    const over = passageText(w.acquiring, ann, long as never, whole);
    assert.equal(!over.ok && over.code, "passage_over");
    assert.equal([...value(passageParts(w.acquiring, ann, long as never, whole))].length, 1_200);
    const past = passageParts(w.acquiring, ann, long as never, { kind: "doc-para", ref: "x", para: 5_000 });
    assert.equal(!past.ok && past.code, "place_outside");
  },
});
