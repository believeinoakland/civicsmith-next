import assert from "node:assert/strict";
import { contentOf, documentsNaming, interpretedParts, openPart } from "@civicsmith/intake-interpretation";
import { pagesOf, picturesOf, readingsOf, textsHeld, unreadOf } from "@civicsmith/intake-text";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type RereadCost,
  type RereadWhat,
  readAgain,
  registerTranscriber,
  rereadCost,
  type Transcriber,
  transcribePages,
  transcriptionCost,
} from "../../contract.ts";
import { type PdfPage, pdfOf, SCAN } from "./files.ts";
import { ENDED, ocrRead, ocrStandIn, refusal } from "./workers.ts";
import { DUES, HOUR, MINUTE, TIPS, type World, world } from "./world.ts";

const words = (n: number): PdfPage => ({ lines: [`Page ${n} by itself.`] });
const CHART: PdfPage = { lines: ["Spending by year."], pictures: [[72, 420, 540, 700]] };
const heldOf = (w: World, document: Id<string>) => textsHeld(w.text, w.whole, [document])[0] ?? null;
const readingOf = (w: World, document: Id<string>) => {
  const held = heldOf(w, document);
  return typeof held === "object" && held !== null ? held.reading.reading : assert.fail(`nothing is read: ${held}`);
};
const unread = async (w: World, document: Id<string>) =>
  (await w.done("ann", unreadOf, { document, after: null, limit: 50 })).items.flatMap((item) =>
    item.of === "page" ? [[item.page, item.why]] : [],
  );
/** What a member is shown that each would take, or why it is refused, and that with what else the refusal tells. */
async function costs(w: World, documents: readonly (readonly [Id<string>, RereadWhat])[]) {
  const asked = documents.map(([document, what]) => ({ document, what }));
  const { all, each } = await w.done("ann", rereadCost, { documents: asked });
  return { all, each: each.map(({ outcome }) => (outcome.ok ? outcome.value : outcome)) };
}
const costOf = async (w: World, document: Id<string>, what: RereadWhat) => (await costs(w, [[document, what]])).each[0];
const PAGES = (...pages: number[]): RereadWhat => ({ again: "pages", pages });
const UNREAD: RereadWhat = { again: "unread" };
const WHOLE: RereadWhat = { again: "whole" };
const LOOKED = { level: "content", part: "looked", after: null, limit: 10 } as const;
/** What a member is told of each ended reading: how it stands, why it is told, and of which document. */
const toldOf = async (w: World, who: "ann" | "bo") =>
  (await w.itemsFor(who)).map(({ detail, subject, summary }) => [subject.id, summary.code, detail.code]);

export const Cases = casesObject({
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  // canon:r1hpby — Pages the OCR worker did not reach are read on a later request, which asks only for those
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "pages unread are read once a member asks, page by page in turn with another's, and nobody else is told": async (
    state,
    env,
  ) => {
    let isRead = false;
    const ocr = ocrStandIn((asked, n) => {
      w.clock.advance(4000);
      return isRead ? ocrRead(asked, `Page ${asked.page}, call ${n}.`) : refusal("page-not-renderable");
    });
    const w = await world(state, env, ocr);
    const one = await w.bring(pdfOf([words(0), SCAN, SCAN]));
    const other = await w.bring(pdfOf([SCAN, SCAN]), {}, "bo");
    assert.deepEqual(await unread(w, one), [
      [1, "refused"],
      [2, "refused"],
    ]);
    const cost: RereadCost = { pages: 2, ocrPages: 2, pictures: 0, about: 8, stales: false };
    assert.deepEqual(
      await costs(w, [
        [one, UNREAD],
        [other, UNREAD],
        ["INFO-2026-none" as Id<string>, WHOLE],
      ]),
      {
        each: [cost, cost, { ok: false, code: "document_unknown" }],
        all: { ...cost, pages: 4, ocrPages: 4, about: 16 },
      },
    );
    isRead = true;
    ocr.asked.length = 0;
    const [answer] = await w.askAgain("ann", [{ document: one, what: UNREAD }], "The page is needed.");
    assert.equal(answer?.ok === true && answer.value.state.text, "read");
    const { again } = answer?.ok === true ? answer.value : assert.fail(JSON.stringify(answer));
    assert.deepEqual([again?.by, again?.reason, again?.what], ["ann", "The page is needed.", "pages"]);
    assert.deepEqual(again?.progress, { of: "pages", read: 0, total: 2, about: null });
    await w.askAgain("bo", [{ document: other, what: UNREAD }]);
    await w.settle();
    const digest = w.digests.get(one);
    assert.deepEqual(
      ocr.asked.map((ask) => [ask.digest === digest ? "one" : "other", ask.page]),
      [
        ["one", 1],
        ["other", 0],
        ["one", 2],
        ["other", 1],
      ],
    );
    assert.deepEqual([await unread(w, one), await unread(w, other)], [[], []]);
    assert.equal(w.rowsOf("work").length, 0);
    const { items: readings } = await w.done("ann", readingsOf, { document: one, after: null, limit: 5 });
    assert.equal(readings[0]?.asked?.reason, "The page is needed.");
    assert.deepEqual(await toldOf(w, "bo"), [
      [other, "read_whole", "asked"],
      [other, "read_in_part", "stopped_short"],
    ]);
    // Both were told, too, that the first reading left pages unread, and are still told how that one ended.
    assert.deepEqual(await toldOf(w, "ann"), [
      [one, "read_whole", "asked"],
      [one, "read_in_part", "stopped_short"],
    ]);
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page read again is replaced where words were read, and stands where none were, which whoever asked is told":
    async (state, env) => {
      const ocr = ocrStandIn((asked, n) =>
        n > 3 && asked.page === 1 ? refusal("nothing-read", { digestChecked: true }) : ocrRead(asked, `Call ${n}.`),
      );
      const w = await world(state, env, ocr);
      const document = await w.bring(pdfOf([SCAN, SCAN, SCAN]));
      assert.deepEqual(w.found(document), ["Call 1.", "Call 2.", "Call 3."]);
      assert.deepEqual(await costOf(w, document, PAGES(1, 0, 1)), {
        pages: 2,
        ocrPages: 2,
        pictures: 0,
        about: 0,
        stales: true,
      });
      await w.askAgain("ann", [{ document, what: PAGES(0, 1) }]);
      await w.settle();
      assert.deepEqual([...w.found(document)].sort(), ["Call 2.", "Call 3.", "Call 4."]);
      assert.deepEqual(await toldOf(w, "ann"), [[document, "read_whole", "stopped_short"]]);
      // Asked for alone and read, it left nothing undone.
      await w.askAgain("ann", [{ document, what: PAGES(2) }]);
      await w.settle();
      assert.deepEqual((await toldOf(w, "ann"))[0], [document, "read_whole", "asked"]);
    },
  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  "what a document names is not told while pages of it are read again, some of whose words have landed": async (
    state,
    env,
  ) => {
    const agenda = (subject: string, number: string) =>
      ["CITY COUNCIL", "Meeting Agenda", `Subject: ${subject}`, "Recommendation: Receive", number].join("\n");
    const texts = [agenda("Street paving", "25-0457"), agenda("Tree planting", "25-0458")];
    let isAway = false;
    const ocr = ocrStandIn((asked) => {
      if (isAway && asked.page === 1) return ENDED;
      const read = ocrRead(asked, "");
      const [line] = read.lines;
      if (line === undefined) return read;
      return { ...read, lines: (texts[asked.page] ?? "").split("\n").map((text) => ({ ...line, text })) };
    });
    const w = await world(state, env, ocr);
    const document = await w.bring(pdfOf([SCAN, SCAN]));
    const page = (n: number) => ({ kind: "pdf-page", ref: `p. ${n + 1}`, page: n });
    for (const n of [0, 1]) await w.done("ann", openPart, { document, part: page(n) });
    await w.settle();
    const list = { after: null, limit: 9 };
    const keys = async () => {
      const told = await w.ask("ann", contentOf, { document, ...list });
      return told.ok ? told.value.items.map(({ key }) => key) : told.code;
    };
    const naming = async (key: string) =>
      (await w.done("ann", documentsNaming, { names: { key }, ...list })).items.length;
    /** How each page's part stands, by the one kind that asks no package this world is without. */
    const stands = async () =>
      (await w.done("ann", interpretedParts, { document, ...list })).items.map(
        ({ kinds }) => kinds.find(({ kind }) => kind === "agenda_files")?.state.stands,
      );
    assert.deepEqual([await keys(), await naming("25-0457")], [["25-0457", "25-0458"], 1]);
    assert.deepEqual(await stands(), ["done", "done"]);
    texts[0] = agenda("Street lights", "25-0999");
    isAway = true;
    await w.askAgain("ann", [{ document, what: PAGES(0, 1) }]);
    await w.settle();
    assert.ok(w.found(document).some((words) => words.includes("25-0999")));
    assert.deepEqual([await keys(), await naming("25-0457"), await naming("25-0458")], ["text_waiting", 0, 0]);
    assert.deepEqual(await stands(), ["waiting", "done"]);
    isAway = false;
    await w.pass(HOUR);
    assert.deepEqual([await keys(), await naming("25-0457")], [["25-0999", "25-0458"], 0]);
    assert.deepEqual(await stands(), ["done", "done"]);
  },
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  "a request begins all that the member was shown, or none, and only a member who may contribute makes one": async (
    state,
    env,
  ) => {
    const w = await world(state, env, ocrStandIn());
    const [one, other] = [await w.bring("The council met."), await w.bring("It adjourned.")];
    const documents = [
      { document: one, what: WHOLE },
      { document: other, what: WHOLE },
    ];
    const { seen } = await w.done("ann", rereadCost, { documents });
    const refused = async (who: "ann" | "bo" | "dee", more: object) => {
      const answer = await w.ask(who, readAgain, { documents, seen, reason: "It is needed.", ...more });
      if (answer.ok) return assert.fail("it was begun");
      return "facts" in answer ? [answer.code, answer.facts] : answer.code;
    };
    const twice = [documents[0], documents[0]];
    assert.equal(await refused("dee", {}), "capability_missing");
    assert.equal(await refused("bo", {}), "cost_changed");
    assert.equal(await refused("ann", { reason: "  " }), "words_malformed");
    assert.deepEqual(await refused("ann", { documents: twice }), [
      "documents_malformed",
      [{ name: "document", value: one }],
    ]);
    assert.equal(await refused("ann", { documents: [] }), "documents_malformed");
    await w.askAgain("bo", [{ document: other, what: WHOLE }]);
    assert.equal(await refused("ann", {}), "cost_changed");
    assert.deepEqual(
      w.rowsOf("work").map(({ document }) => document),
      [other],
    );
    assert.deepEqual(
      (
        await costs(w, [
          [other, WHOLE],
          [one, UNREAD],
        ])
      ).each,
      [
        { ok: false, code: "reading_under_way" },
        { ok: false, code: "nothing_unread" },
      ],
    );
    const before = readingOf(w, other);
    await w.settle();
    assert.notEqual(readingOf(w, other), before);
    assert.deepEqual(w.found(other), ["It adjourned."]);
  },
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  "what can't be read again is refused by what it is, and a refusal names which": async (state, env) => {
    const w = await world(state, env, ocrStandIn());
    const document = await w.bring(pdfOf([words(0), SCAN, CHART]));
    const { items } = await w.done("ann", picturesOf, { document, after: null, limit: 5 });
    const chart = items[0]?.picture as unknown as { readonly [name: string]: JsonValue };
    const why = async (what: RereadWhat) => {
      const { ok: _, ...rest } = (await costOf(w, document, what)) as { ok?: false };
      return rest;
    };
    const facts = (...pairs: (readonly [string, string | number])[]) => ({
      facts: pairs.map(([name, value]) => ({ name, value })),
    });
    const pictures = (...given: JsonValue[]): RereadWhat => ({ again: "pictures", pictures: given });
    assert.deepEqual(await why(PAGES(1, 7)), { code: "page_absent", ...facts(["page", 7]) });
    assert.deepEqual(await why(PAGES(0)), { code: "page_not_a_picture", ...facts(["page", 0]) });
    assert.deepEqual(await why(pictures(chart, chart)), { code: "pictures_malformed", ...facts(["page", 2]) });
    assert.deepEqual(await why(pictures({ ...chart, page: 1 })), { code: "picture_is_page", ...facts(["page", 1]) });
    assert.deepEqual(await why(pictures({ ...chart, page: 0 })), { code: "picture_absent", ...facts(["page", 0]) });
    const reason = { name: "reason", code: "not_whole", owner: "@civicsmith/found-passages" };
    assert.deepEqual(await why(pictures({ kind: "image", page: -1, ref: "x" })), {
      code: "place_malformed",
      facts: [{ name: "field", value: "page" }, reason],
    });
    assert.equal(((await why(pictures())) as { code: string }).code, "pictures_malformed");
    assert.deepEqual(await costOf(w, document, { again: "pictures", pictures: "unread" }), {
      pages: 0,
      ocrPages: 0,
      pictures: 1,
      about: null,
      stales: false,
    });
    w.registers.add(document);
    assert.deepEqual(await why(WHOLE), { code: "nothing_unread" });
  },
  // canon:9ckwj8 — Read a document's extracted text and ask for a re-read
  "a document refused whole is read from its start once it is asked for again, by whoever asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.meanwhile.reads = (digest) => void (w.rowsOf("work").length > 0 && w.lost.add(digest));
    const document = await w.bring("The council met.");
    await w.pass(HOUR);
    const held = heldOf(w, document);
    assert.equal(typeof held === "object" && held?.stands, "refused");
    assert.deepEqual(await toldOf(w, "ann"), [[document, "not_read", "stopped_short"]]);
    w.meanwhile.reads = () => undefined;
    w.lost.clear();
    // Nobody knows how many pages it has.
    const cost = { pages: null, ocrPages: 0, pictures: 0, about: null, stales: false };
    assert.deepEqual(await costOf(w, document, UNREAD), cost);
    const [answer] = await w.askAgain("bo", [{ document, what: UNREAD }]);
    const { again, state: stands } = answer?.ok === true ? answer.value : assert.fail(JSON.stringify(answer));
    assert.deepEqual([stands.text, again?.what, again?.by], ["waiting", "whole", "bo"]);
    await w.settle();
    assert.deepEqual(w.found(document), ["The council met."]);
    assert.deepEqual(await toldOf(w, "bo"), [[document, "read_whole", "asked"]]);
  },
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "a page is transcribed by a model once a member asks, given its picture alone, and its text says who read it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring(pdfOf([words(0), SCAN], { isPlain: true }));
    const args = { document, pages: [1], project: TIPS, account: "the team's" };
    const cost = async (more: object = {}) => {
      const answer = await w.ask("bo", transcriptionCost, { ...args, ...more });
      return answer.ok ? answer.value : answer.code;
    };
    assert.equal(await cost(), "no_transcriber");
    const model = modelStandIn();
    assert.equal(registerTranscriber(w.acquiring, model.transcriber).ok, true);
    assert.equal(await cost({ project: DUES }), "project_not_joined");
    assert.equal(await cost({ pages: [0] }), "page_not_a_picture");
    model.refuses = "limit_reached";
    assert.equal(await cost(), "limit_reached");
    model.refuses = null;
    const shown = await cost();
    if (typeof shown === "string") return assert.fail(shown);
    assert.deepEqual([shown.pages, shown.quote.ai], [1, "a-model"]);
    const asked = await w.done("bo", transcribePages, { ...args, seen: shown.seen, reason: "No worker is here." });
    assert.deepEqual([asked.state.text, asked.again?.what, asked.reading?.pages], ["read", "transcription", 2]);
    assert.equal(JSON.stringify(asked).includes(TIPS), false);
    await w.settle();
    assert.deepEqual(model.asked, [{ document, pages: [1], project: TIPS, account: "the team's", member: "bo" }]);
    assert.deepEqual(model.pictures, [[1, "image/png"]]);
    assert.deepEqual([...w.found(document)].sort(), ["Page 0 by itself.", "Page 1 by the model."]);
    const { items } = await w.done("ann", pagesOf, { document, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ producers }) => producers.map(({ engine, program, version }) => [program, engine, version])),
      [[["main", null, null]], [["transcriber", "a-model", "1"]]],
    );
    assert.equal(await cost(), "page_has_text");
    assert.deepEqual(await toldOf(w, "bo"), [[document, "read_whole", "asked"]]);
  },
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a model that was asked as the program ended is never asked again by itself, and whoever asked is told": async (
    state,
    env,
  ) => {
    let w = await world(state, env);
    const document = await w.bring(pdfOf([SCAN, words(1)], { isPlain: true }));
    const before = readingOf(w, document);
    const model = modelStandIn();
    registerTranscriber(w.acquiring, model.transcriber);
    const isAsked = new Promise<void>((asked) => {
      model.meanwhile = () => {
        asked();
        return new Promise(() => undefined);
      };
    });
    await transcribe(w, "bo", document, [0]);
    void w.settle();
    await isAsked;
    w = await world(state, env, { afterwards: w });
    registerTranscriber(w.acquiring, model.transcriber);
    await w.pass(HOUR);
    assert.equal(model.asked.length, 1);
    assert.deepEqual([await unread(w, document), readingOf(w, document)], [[[0, "no-ocr-worker"]], before]);
    assert.equal(w.rowsOf("work").length, 0);
    assert.deepEqual(await toldOf(w, "bo"), [[document, "read_in_part", "stopped_short"]]);
    const { items } = await w.done("ann", readingsOf, { document, after: null, limit: 5 });
    assert.deepEqual([items[0]?.asked?.by, items[0]?.why], ["bo", { why: "reader-ended" }]);
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  "pages whose pictures take several calls: a call that fails for now is made again, and what came before one that was cut off stands":
    async (state, env) => {
      const jpeg = 9_000_000;
      let w = await world(state, env);
      const document = await w.bring(jpegsOf([SCAN, SCAN, SCAN], jpeg));
      const model = modelStandIn();
      registerTranscriber(w.acquiring, model.transcriber);
      model.answers = (n) => (n === 2 ? { ok: false, code: "busy", again: true } : null);
      await transcribe(w, "ann", document, [0, 1, 2]);
      await w.settle();
      assert.equal(w.rowsOf("work")[0]?.stalled, "busy");
      await w.pass(5 * MINUTE);
      const pages = () => model.asked.map((ask) => (ask as { readonly pages: readonly number[] }).pages);
      assert.deepEqual([pages(), await unread(w, document)], [[[0, 1], [2], [2]], []]);

      const other = await w.bring(jpegsOf([SCAN, SCAN, SCAN, words(3)], jpeg));
      const isAsked = new Promise<void>((asked) => {
        model.meanwhile = () => {
          if (model.asked.length < 5) return Promise.resolve();
          asked();
          return new Promise(() => undefined);
        };
      });
      await transcribe(w, "ann", other, [0, 1, 2]);
      void w.settle();
      await isAsked;
      w = await world(state, env, { afterwards: w });
      registerTranscriber(w.acquiring, model.transcriber);
      await w.pass(HOUR);
      assert.equal(model.asked.length, 5);
      assert.deepEqual([await unread(w, other), w.rowsOf("work").length], [[[2, "no-ocr-worker"]], 0]);
      assert.deepEqual((await toldOf(w, "ann"))[0], [other, "read_in_part", "stopped_short"]);
    },
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  "a cost that a transcription was asked by is of no use for another": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring(pdfOf([SCAN], { isPlain: true }));
    const model = modelStandIn();
    registerTranscriber(w.acquiring, model.transcriber);
    model.answers = () => ({ ok: false, code: "ceiling_reached", again: false });
    const args = { document, pages: [0], project: null, account: "the team's" };
    const { seen } = await w.done("ann", transcriptionCost, args);
    const asking = { ...args, seen, reason: "No worker is here." };
    await w.done("ann", transcribePages, asking);
    await w.settle();
    const again = await w.ask("ann", transcribePages, asking);
    assert.deepEqual([again.ok ? null : again.code, model.asked.length], ["cost_changed", 1]);
  },
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "a long request that is a day old holds up no newer one": async (state, env) => {
    const ocr = ocrStandIn(() => {
      w.clock.advance(10_000);
      return null;
    });
    const w = await world(state, env, ocr);
    const [long, short] = [await w.bring(pdfOf(Array(8).fill(SCAN))), await w.bring(pdfOf([SCAN, SCAN]))];
    await w.askAgain("ann", [{ document: long, what: PAGES(0, 1, 2, 3, 4, 5, 6, 7) }]);
    await w.once();
    w.clock.advance(25 * HOUR);
    ocr.asked.length = 0;
    await w.askAgain("bo", [{ document: short, what: PAGES(0, 1) }]);
    await w.settle();
    const digest = w.digests.get(long);
    const order = ocr.asked.map((ask) => (ask.digest === digest ? "long" : "short"));
    assert.deepEqual(order.slice(0, 4), ["long", "short", "long", "short"]);
  },
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  "a request that can't be begun any more is kept as an attempt, with who asked for it": async (state, env) => {
    let w = await world(state, env, ocrStandIn());
    const document = await w.bring(pdfOf([SCAN]));
    await w.askAgain("ann", [{ document, what: PAGES(0) }]);
    w = await world(state, env, { afterwards: w });
    await w.settle();
    const { items } = await w.done("ann", readingsOf, { document, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ asked, current, why }) => [asked?.by ?? null, current, why]),
      [
        ["ann", false, { why: "reader-failed", code: "no-ocr-worker" }],
        [null, true, null],
      ],
    );
    assert.equal((await w.done("ann", readFrontier, LOOKED)).entries.items.length, 1);
    assert.deepEqual(await toldOf(w, "ann"), [[document, "read_whole", "stopped_short"]]);
  },
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a document without pages whose rest the storage did not give is read by a request for what is unread": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.meanwhile.reads = (digest) => void (Number(w.rowsOf("work")[0]?.progress_read ?? 0) > 0 && w.lost.add(digest));
    const line = "of the council's minutes ".repeat(80);
    const text = Array.from({ length: 5000 }, (_, n) => `Line ${n} ${line}`).join("\n\n");
    const document = await w.bring(text, { mediaType: "text/plain" });
    await w.pass(HOUR);
    const { items } = await w.done("ann", unreadOf, { document, after: null, limit: 5 });
    assert.deepEqual(items, [{ of: "rest", code: "files_unavailable" }]);
    w.meanwhile.reads = () => undefined;
    w.lost.clear();
    await w.askAgain("ann", [{ document, what: UNREAD }]);
    await w.settle();
    const { state: stands } = await w.standing(document);
    assert.equal(stands.text === "read" && stands.complete, "whole");
    assert.deepEqual(await costOf(w, document, UNREAD), { ok: false, code: "nothing_unread" });
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "reading a scan again of which no word was read makes nothing stale": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring(pdfOf([SCAN, SCAN]));
    const cost = await costOf(w, document, WHOLE);
    assert.equal(cost !== undefined && "stales" in cost && cost.stales, false);
  },
  "a model that refuses for now is asked again, and one that refuses for good is not": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring(pdfOf([SCAN, SCAN], { isPlain: true }));
    const model = modelStandIn();
    registerTranscriber(w.acquiring, model.transcriber);
    model.answers = (n) => ({ ok: false, code: n === 1 ? "busy" : "ceiling_reached", again: n === 1 });
    const { again } = await transcribe(w, "ann", document, [0, 1]);
    assert.equal(again?.stalled, null);
    await w.settle();
    assert.equal(w.rowsOf("work")[0]?.stalled, "busy");
    await w.pass(5 * MINUTE);
    assert.deepEqual([model.asked.length, w.rowsOf("work").length], [2, 0]);
    assert.deepEqual((await toldOf(w, "ann"))[0]?.[2], "stopped_short");
  },
  // canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
  "a request shows how far it has come, about when it ends, and what holds it up": async (state, env) => {
    let isOut = false;
    const ocr = ocrStandIn(() => {
      w.clock.advance(10_000);
      return isOut ? ENDED : null;
    });
    const w = await world(state, env, ocr);
    const document = await w.bring(pdfOf(Array.from({ length: 30 }, () => SCAN)));
    await w.askAgain("ann", [{ document, what: PAGES(...Array.from({ length: 30 }, (_, n) => n)) }]);
    while (Number(w.rowsOf("work")[0]?.progress_read) < 24) await w.once();
    // Twenty four were landed, each in ten seconds, and two more were read since.
    const [, about] = await againOf(w, document);
    assert.equal(Math.round((Date.parse(String(about)) - w.clock.now()) / 1000), 40);
    isOut = true;
    ocr.isThere = false;
    await w.settle();
    const [progress, none, stalled] = await againOf(w, document);
    assert.deepEqual([progress, none, stalled], [[26, 30], null, "worker-unreachable"]);
  },
  // canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
  "an engine found worse is to be done for whoever sees a document resting on what it was measured at before": async (
    state,
    env,
  ) => {
    const w = await world(state, env, ocrStandIn());
    await w.calibrate("B");
    const open = await w.bring(pdfOf([SCAN]));
    const limited = await w.bring(pdfOf([SCAN, SCAN]), { limitedTo: [DUES] });
    assert.deepEqual(await w.itemsFor("ann"), []);
    await w.calibrate("C");
    await w.calibrate("A", "another probe");
    const worse = async (who: "ann" | "bo") =>
      (await w.itemsFor(who)).map(({ instances, summary }) => [
        summary.code,
        summary.values,
        instances.map(({ id }) => id).sort(),
      ]);
    const values = { engine: "tesseract", version: "5.5", was: "B", now: "C" };
    assert.deepEqual(await worse("bo"), [["engine_measures_worse", { ...values, documents: 1 }, [open]]]);
    assert.deepEqual(await worse("ann"), [
      ["engine_measures_worse", { ...values, documents: 2 }, [open, limited].sort()],
    ]);
    await w.calibrate("B");
    assert.deepEqual(await worse("ann"), []);
  },
});

/** How far what was asked of a document has come, about when it ends, and what holds it up. */
async function againOf(w: World, document: Id<string>) {
  const { again } = await w.standing(document);
  const { progress, stalled } = again ?? assert.fail("nothing is asked of it");
  return [[progress.read, progress.total], progress.about, stalled?.code ?? null] as const;
}
/** Has a member ask for a transcription, shown first what it takes. */
async function transcribe(w: World, who: "ann" | "bo", document: Id<string>, pages: readonly number[]) {
  const args = { document, pages, project: null, account: "the team's" };
  const { seen } = await w.done(who, transcriptionCost, args);
  return w.done(who, transcribePages, { ...args, seen, reason: "No worker is here." });
}
/** A PDF whose one picture, which each scan shows, is a JPEG of so many bytes. */
function jpegsOf(pages: readonly PdfPage[], size: number): Uint8Array {
  const file = pdfOf(pages, { pictureBytes: size });
  const [x] = new TextEncoder().encode("x");
  const at = file.findIndex((byte, n) => byte === x && file[n + 1] === x && file[n + 2] === x && file[n + 3] === x);
  const head = [0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 0, 10, 0, 10, 1, 1, 0x11, 0, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0];
  file.set(head, at);
  file.set([0xff, 0xd9], at + size - 2);
  return file;
}
type Said = Awaited<ReturnType<Transcriber["transcribe"]>>;
/** Stands in for the assistant's transcriber: it keeps what it was asked and given, and reads every page. */
function modelStandIn() {
  const asked: object[] = [];
  const pictures: (readonly [number, string])[] = [];
  const stand = {
    asked,
    pictures,
    refuses: null as string | null,
    meanwhile: (): Promise<void> => Promise.resolve(),
    answers: (_: number): object | null => null,
  };
  const quote = { ai: "a-model", recipient: { provider: "a-provider", host: "a-host" }, takes: { known: false } };
  const transcriber: Transcriber = {
    quote: async () =>
      (stand.refuses === null ? { ok: true, value: quote } : { ok: false, code: stand.refuses }) as Awaited<
        ReturnType<Transcriber["quote"]>
      >,
    transcribe: async (_, ask, given) => {
      asked.push(ask);
      pictures.push(...given.map(({ mediaType, page }) => [page, mediaType] as const));
      await stand.meanwhile();
      const pages = ask.pages.map((page) => ({ page, text: `Page ${page} by the model.` }));
      const read = { ok: true, value: { model: "a-model", version: "1", pages } };
      return (stand.answers(asked.length) ?? read) as Said;
    },
  };
  return Object.assign(stand, { transcriber });
}
