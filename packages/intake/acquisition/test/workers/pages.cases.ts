// Documents with pages: scans read by an engine or by none, pages read again, workers that fail, and a reading cut
// short.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  besideText,
  citedFacts,
  linesOf,
  pagesOf,
  passageText,
  type RereadWhat,
  readAgain,
  readingsAfter,
  readingsOf,
  readText,
  registerTranscriber,
  rereadCost,
  type Transcriber,
  transcribePages,
  transcriptionCost,
  unitsHeld,
  unreadOf,
} from "../../contract.ts";
import { pdf, SCAN } from "./made.ts";
import { fakeOcr, HOUR, MINUTE, TIPS, value, type World, world } from "./support.ts";

const page = { after: null, limit: 200 };
const MIXED = pdf([{ text: ["Minutes of the council", "Item one"] }, SCAN, SCAN]);

/** Has a document read again as a member asks, with the cost shown first. */
async function again(w: World, document: string, what: RereadWhat, reason = "it is needed for a claim") {
  const documents = [{ document, what }];
  const { seen } = await w.done("ann", rereadCost, { documents });
  const [asked] = await w.done("ann", readAgain, { documents, seen, reason });
  if (asked === undefined || !asked.outcome.ok) assert.fail(JSON.stringify(asked));
  return asked.outcome.value;
}
const texts = async (w: World, document: string) =>
  (await w.done("ann", readText, { document, from: null, limit: 200 })).items.map(({ text }) => text);

export const Cases = casesObject({
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
  "a scan's pages are read by the engine, labeled as its work, each with its lines": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two", "The park is closed"]);
    ocr.say("page 2", ["Item three"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(MIXED);
    const shown = await w.shown(document);
    assert.deepEqual(shown.state, {
      text: "read",
      complete: "whole",
      picturesUnread: false,
      onlyPictures: false,
      overLimit: false,
    });
    assert.deepEqual([shown.reading?.pages, shown.reading?.tier, shown.reading?.machineRead], [3, 3, true]);
    assert.deepEqual(ocr.asked, ["page 1", "page 2"]);
    const units = (await w.done("ann", readText, { document, from: null, limit: 200 })).items;
    assert.deepEqual(
      units.map(({ machineRead }) => machineRead),
      [false, true, true],
    );
    assert.equal(units[1]?.text, "Item two\nThe park is closed");
    const lines = await w.done("ann", linesOf, { document, of: { page: 1 }, ...page });
    assert.deepEqual(
      lines.items.map(({ text }) => text),
      ["Item two", "The park is closed"],
    );
    assert.deepEqual((await w.done("ann", linesOf, { document, of: { page: 0 }, ...page })).items, []);
    assert.equal(await w.refused("ann", linesOf, { document, of: { page: 9 }, ...page }), "place_outside");
    const pages = (await w.done("ann", pagesOf, { document, ...page })).items;
    assert.deepEqual(
      pages.map((one) => [one.producers.map(({ program }) => program), one.digestChecked]),
      [
        [["main"], null],
        [["ocr-worker"], true],
        [["ocr-worker"], true],
      ],
    );
    const ann = await w.as("ann");
    const passage = value(
      passageText(w.acquiring, ann, document as never, { kind: "pdf-page", ref: "page 2", page: 1 }),
    );
    assert.deepEqual([passage.cap, passage.machineRead], [{ letter: "C" }, true]);
    const links = await w.done("ann", besideText, { document, what: "image", ...page });
    assert.deepEqual([links.lookedFor, links.items.length], [true, 2]);
  },

  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  "without an engine a scan's pages are owed, whoever brought it is told, and they are read once a member asks": async (
    state,
    env,
  ) => {
    const without = await world(state, env);
    const document = await without.read(MIXED);
    const first = await without.shown(document);
    assert.deepEqual(first.state.text === "read" && first.state.complete, "partial");
    assert.deepEqual((await without.done("ann", unreadOf, { document, ...page })).items, [
      { of: "page", page: 1, why: "no-ocr-worker", refusal: null, owed: true },
      { of: "page", page: 2, why: "no-ocr-worker", refusal: null, owed: true },
    ]);
    assert.deepEqual(
      (await without.items("ann")).map(({ summary, detail }) => [summary.code, detail.code]),
      [["read_in_part", "stopped_short"]],
    );
    const ask = { documents: [{ document, what: { again: "unread" } as const }] };
    const cost = await without.done("ann", rereadCost, ask);
    assert.deepEqual(
      cost.each.map(({ outcome }) => !outcome.ok && outcome.code),
      ["no_ocr_worker"],
    );

    // The copy gains one, and the same storage is started over.
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two"]);
    const w = await world(state, env, { ocr });
    assert.deepEqual((await w.shown(document)).better, ["pages_now_readable"]);
    const shown = await w.done("ann", rereadCost, ask);
    assert.deepEqual(shown.all, { pages: 2, ocrPages: 2, pictures: 0, about: null, stales: true });
    const asked = await again(w, document, { again: "unread" });
    assert.deepEqual(
      [asked.state.text, asked.again?.what, asked.again?.reason],
      ["read", "pages", "it is needed for a claim"],
    );
    assert.equal(
      (await w.done("ann", rereadCost, ask)).each.map(({ outcome }) => !outcome.ok && outcome.code)[0],
      "reading_under_way",
    );
    await w.settle();
    const now = await w.shown(document);
    assert.equal(now.again, null);
    assert.notEqual(now.reading?.reading, first.reading?.reading);
    assert.deepEqual([now.reading?.asked?.by, now.reading?.asked?.reason], ["ann", "it is needed for a claim"]);
    assert.deepEqual(await texts(w, document), ["Minutes of the council\nItem one", "Item two"]);
    assert.deepEqual(w.index.texts(document), ["Minutes of the council\nItem one", "Item two"]);
    assert.deepEqual(
      (await w.done("ann", unreadOf, { document, ...page })).items.map(
        (one) => one.of === "page" && [one.page, one.why, one.owed],
      ),
      [[2, "nothing-read", false]],
    );
    const told = w.heard.at(-1);
    assert.deepEqual(
      [told?.before?.reading, told?.now.reading, told?.pages],
      [first.reading?.reading, now.reading?.reading, [1]],
    );
    assert.notDeepEqual(told?.before?.chain, told?.now.chain);
    const past = (await w.done("ann", readingsOf, { document, ...page })).items;
    assert.deepEqual(
      past.map(({ current, complete }) => [current, complete]),
      [
        [true, "partial"],
        [false, "partial"],
      ],
    );
    assert.deepEqual(past[0]?.compared, {
      compared: "differs",
      changed: past[0]?.compared?.compared === "differs" ? past[0].compared.changed : [],
    });
    assert.deepEqual(readingsAfter(w.acquiring, null, 9).readings.at(-1)?.before, first.reading?.reading);
    assert.deepEqual(
      (await w.items("ann")).map(({ detail }) => detail.code),
      ["asked"],
    );
    // Nothing is left that asking would read.
    assert.deepEqual((await w.shown(document)).better, []);
    assert.deepEqual(
      (await w.done("ann", rereadCost, ask)).each.map(({ outcome }) => !outcome.ok && outcome.code),
      ["nothing_unread"],
    );
  },

  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  "reading again is refused by why, and nothing begins where the cost shown is not what it would be now": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(MIXED);
    const other = await w.read("Plain words.\n");
    const codes = async (what: RereadWhat) => {
      const { each } = await w.done("ann", rereadCost, { documents: [{ document, what }] });
      return each.map(({ outcome }) => (outcome.ok ? "accepted" : outcome.code));
    };
    assert.deepEqual(await codes({ again: "pages", pages: [0] }), ["page_not_a_picture"]);
    assert.deepEqual(await codes({ again: "pages", pages: [7] }), ["page_absent"]);
    assert.deepEqual(await codes({ again: "pages", pages: [1] }), ["accepted"]);
    assert.deepEqual(await codes({ again: "pictures", pictures: "unread" }), ["nothing_unread"]);
    assert.deepEqual(await codes({ again: "pictures", pictures: [] }), ["pictures_malformed"]);
    assert.deepEqual(await codes({ again: "pictures", pictures: [{ kind: "nothing" }] }), ["place_malformed"]);
    assert.deepEqual(
      await codes({ again: "pictures", pictures: [{ kind: "image", ref: "x", page: 1, rect: [0, 0, 600, 800] }] }),
      ["picture_is_page"],
    );
    assert.deepEqual(
      await codes({ again: "pictures", pictures: [{ kind: "image", ref: "x", page: 0, rect: [0, 0, 6, 8] }] }),
      ["picture_absent"],
    );
    for (const documents of [
      [],
      [
        { document, what: { again: "whole" } as const },
        { document, what: { again: "unread" } as const },
      ],
    ])
      assert.equal(await w.refused("ann", rereadCost, { documents }), "documents_malformed");
    const both = [
      { document, what: { again: "pages", pages: [1] } as const },
      { document: other, what: { again: "whole" } as const },
    ];
    const { seen, all } = await w.done("ann", rereadCost, { documents: both });
    assert.deepEqual([all.pages, all.ocrPages, all.stales], [1, 1, true]);
    assert.equal(
      await w.refused("ann", readAgain, { documents: both, seen: "something else", reason: "why" }),
      "cost_changed",
    );
    assert.equal(
      await w.refused("ann", readAgain, { documents: [both[1] as never], seen, reason: "why" }),
      "cost_changed",
    );
    assert.equal(await w.refused("ann", readAgain, { documents: both, seen, reason: "  " }), "words_malformed");
    await again(w, other, { again: "whole" });
    assert.equal(await w.refused("ann", readAgain, { documents: both, seen, reason: "why" }), "cost_changed");
    w.here.idle.add("ann");
    assert.equal(await w.refused("ann", readAgain, { documents: both, seen, reason: "why" }), "capability_missing");
    assert.equal(await w.refused("run", readAgain, { documents: both, seen, reason: "why" }), "assistant_fenced");
    assert.equal((await w.shown(document)).again, null);
  },

  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  "a whole reading made again keeps what the engine read, and is not shown until it is complete": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two"]);
    ocr.say("page 2", ["Item three"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(MIXED);
    const before = await w.shown(document);
    ocr.asked.length = 0;
    await again(w, document, { again: "whole" });
    assert.equal((await w.shown(document)).reading?.reading, before.reading?.reading);
    await w.settle();
    const after = await w.shown(document);
    assert.notEqual(after.reading?.reading, before.reading?.reading);
    assert.deepEqual(after.reading?.compared, { compared: "agrees" });
    assert.deepEqual(ocr.asked, [], "what the engine read is kept");
    assert.deepEqual(w.index.texts(document), ["Minutes of the council\nItem one", "Item two", "Item three"]);
    assert.equal(w.index.all(document).length, 3, "the units before it are dropped");
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page asked for again that gives nothing leaves what was read of it": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say("page 1", ["Item two"]);
    ocr.say("page 2", ["Item three"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(MIXED);
    const before = await w.shown(document);
    ocr.say("page 1", {
      code: "not-legible",
      kind: "page",
      digestChecked: true,
      legibility: { words: 10, read: 1 },
      notes: [],
    });
    await again(w, document, { again: "pages", pages: [1] });
    await w.settle();
    const after = await w.shown(document);
    assert.deepEqual([after.reading?.reading, after.state, after.again], [before.reading?.reading, before.state, null]);
    assert.deepEqual(await texts(w, document), ["Minutes of the council\nItem one", "Item two", "Item three"]);
    const [last] = (await w.done("ann", readingsOf, { document, ...page })).items;
    assert.deepEqual([last?.complete, last?.current, last?.asked?.by], ["stated", false, "ann"]);
    assert.deepEqual(
      (await w.items("ann")).map(({ summary }) => summary.code),
      ["not_read"],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a worker that does not answer is waited for three times within an hour, once for all its pages, and then stated":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.state.down = true;
      const w = await world(state, env, { ocr });
      const document = await w.read(MIXED);
      const waits = await w.stands(document);
      if (waits.text !== "reading") assert.fail(JSON.stringify(waits));
      assert.equal(waits.stalled?.code, "worker-unreachable");
      assert.deepEqual([waits.progress.of, waits.progress.read, waits.progress.total], ["pages", 1, 3]);
      // What has landed is searched and read, and cannot be cited yet.
      assert.deepEqual(w.index.texts(document), ["Minutes of the council\nItem one"]);
      assert.deepEqual(citedFacts(w.acquiring, document), { ok: false, code: "reading_under_way" });
      assert.equal((await w.done("ann", readText, { document, from: null, limit: 9 })).stillReading, true);
      await w.pass(HOUR);
      assert.equal((await w.stands(document)).text, "read");
      assert.deepEqual(ocr.asked, ["page 1", "page 1", "page 1"]);
      assert.deepEqual(
        (await w.done("ann", unreadOf, { document, ...page })).items.map(
          (one) => one.of === "page" && [one.why, one.refusal, one.owed],
        ),
        [
          ["worker-failed", "worker-unreachable", true],
          ["worker-failed", "worker-unreachable", true],
        ],
      );
    },

  // canon:amzw46 — A claim carries its time and expires by itself
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a reading cut short goes on where it stood, in another start of the program": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say("page 2", ["Item three"]);
    ocr.say("page 1", { code: "file-unreadable" });
    const w = await world(state, env, { ocr });
    const document = await w.read(MIXED);
    assert.equal((await w.stands(document)).text, "reading");
    const { reading } = await w.shown(document);
    ocr.say("page 1", ["Item two"]);
    const later = await world(state, env, { ocr });
    later.clock.advance(5 * MINUTE);
    await later.pass(HOUR);
    const after = await later.shown(document);
    assert.deepEqual([after.state.text, after.reading?.reading], ["read", reading?.reading]);
    assert.deepEqual(await texts(later, document), ["Minutes of the council\nItem one", "Item two", "Item three"]);
  },

  // canon:bjba2f — The index holds the text of the capture's current chain only
  "an index makes itself again from the units held, each once, and is told where a reading gave way": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(Array.from({ length: 5 }, (_, n) => `Line ${n}.`).join("\n\n"));
    const first = value(unitsHeld(w.acquiring, document, null, 2));
    assert.deepEqual([first.held, first.landing, first.units.length], [5, false, 2]);
    const second = value(unitsHeld(w.acquiring, document, first.next, 2));
    const third = value(unitsHeld(w.acquiring, document, second.next, 2));
    assert.deepEqual(
      [...first.units, ...second.units, ...third.units].map(({ text }) => text),
      [0, 1, 2, 3, 4].map((n) => `Line ${n}.`),
    );
    assert.equal(third.next, null);
    await again(w, document, { again: "whole" });
    await w.settle();
    assert.deepEqual(unitsHeld(w.acquiring, document, first.next, 2), { ok: false, code: "reading_replaced" });
  },

  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "pages nothing has read are transcribed by a model at a member's request, with its cap undetermined": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(MIXED);
    const asked = { document, pages: [1, 2], project: TIPS, account: "team" };
    assert.equal(await w.refused("ann", transcriptionCost, asked), "no_transcriber");
    const given: unknown[] = [];
    const transcriber: Transcriber = {
      quote: async (_ctx, ask) =>
        ask.account === "team" ? { ok: true, value: { cents: 12 } } : { ok: false, code: "no_account" as never },
      transcribe: async (_ctx, ask, pictures) => {
        given.push([ask.member, ask.pages, pictures.map(({ page: one, mediaType }) => [one, mediaType])]);
        return {
          ok: true,
          value: { model: "reader", version: "9", pages: [{ page: 1, text: "Item two, as a model reads it" }] },
        };
      },
    };
    value(registerTranscriber(w.acquiring, transcriber));
    assert.deepEqual(registerTranscriber(w.acquiring, transcriber), { ok: false, code: "transcriber_registered" });
    assert.equal(await w.refused("ann", transcriptionCost, { ...asked, account: "mine" }), "no_account");
    assert.equal(await w.refused("ann", transcriptionCost, { ...asked, pages: [0] }), "page_not_a_picture");
    assert.equal(await w.refused("ann", transcriptionCost, { ...asked, pages: [8] }), "page_absent");
    assert.equal(await w.refused("cy", transcriptionCost, asked), "project_not_joined");
    const cost = await w.done("ann", transcriptionCost, asked);
    assert.deepEqual([cost.pages, cost.quote], [2, { cents: 12 }]);
    assert.equal(await w.refused("ann", transcribePages, { ...asked, seen: "x", reason: "why" }), "cost_changed");
    assert.equal(await w.refused("ann", transcribePages, { ...asked, seen: cost.seen, reason: "" }), "words_malformed");
    const shown = await w.done("ann", transcribePages, { ...asked, seen: cost.seen, reason: "nobody can read it" });
    assert.equal(shown.again?.what, "transcription");
    await w.settle();
    assert.deepEqual(given, [
      [
        "ann",
        [1, 2],
        [
          [1, "image/png"],
          [2, "image/png"],
        ],
      ],
    ]);
    const after = await w.shown(document);
    assert.deepEqual(
      [after.reading?.tier, after.reading?.machineRead, after.reading?.asked?.reason],
      [4, true, "nobody can read it"],
    );
    const ann = await w.as("ann");
    const passage = value(
      passageText(w.acquiring, ann, document as never, { kind: "pdf-page", ref: "page 2", page: 1 }),
    );
    assert.deepEqual(
      [passage.parts.map(({ text }) => text), passage.cap?.letter],
      [["Item two, as a model reads it"], null],
    );
    // A page the model gave nothing for stays unread, and the page it read is offered to it no more.
    assert.deepEqual(
      (await w.done("ann", unreadOf, { document, ...page })).items.map((one) => one.of === "page" && one.page),
      [2],
    );
    assert.equal(await w.refused("ann", transcriptionCost, asked), "page_has_text");
  },
});
