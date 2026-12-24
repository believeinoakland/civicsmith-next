// What goes across sections: real files, brought in as members bring them, read by the ladder and asked for again
// through the ops.
import assert from "node:assert/strict";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import { expungeDocument, recordUncaptured } from "@civicsmith/intake-capture";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { registerPassageReader } from "@civicsmith/kernel-record";
import { readFrontier } from "@civicsmith/slice-looks";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, HOUR, MINUTE, TIPS, value, type Who } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  acquisitionRebuild,
  askForReading,
  besideText,
  cellsIn,
  citedFacts,
  compareCaptures,
  contentOf,
  contentRead,
  declineReading,
  documentsNaming,
  interpretCited,
  interpretedParts,
  interpretPart,
  kindsTold,
  linesOf,
  openPart,
  openReadingProposals,
  pagesOf,
  passageParts,
  passageText,
  picturesOf,
  pictureTriesOf,
  proposedParts,
  proposeReading,
  readAgain,
  readingsAfter,
  readingsOf,
  readText,
  recordCalibration,
  registerPurposeWords,
  registerRegisterFiles,
  registerTranscriber,
  rereadCost,
  restingOnWorse,
  statedReadings,
  stateReading,
  textOf,
  textStatesOf,
  transcribePages,
  transcriptionCost,
  unitsNamed,
  unreadOf,
} from "../../contract.ts";
import { factsHeld } from "../../src/places.ts";
import { isOwed } from "../../src/queue.ts";
import { textHeld } from "../../src/standing.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { DOCX, docx, pdf } from "./reading-ladder.files.ts";
import { world as begin, came, type Fleet, type Own, searchedIn, UNREACHABLE } from "./world.ts";

/** The world with a judge of passages, which `slice/content` is above this package. */
function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): Own {
  const w = begin(state, env, given);
  const reader = ({ document, extent }: { readonly document: string; readonly extent: Extent }) => {
    const text = textHeld(State.of(w.acquiring), document);
    if (!text.ok) return { citable: false, why: "not_citable_yet" } as const;
    return checkExtentBounds(extent, factsHeld(State.of(w.acquiring), text.value));
  };
  value(registerPassageReader(w.recordKernel, reader as never));
  return w;
}

const PDF = "application/pdf";
type Ocr = NonNullable<Fleet["ocr"]>;
/** An engine that reads these words, with the page's number, on whatever it is given. */
const reads =
  (words: string): Ocr =>
  ({ page, picture }) =>
    ({
      ok: true,
      build: "ocr-1",
      engine: { name: "tesseract", version: "5", model: "eng", coreSha256: "", modelSha256: "" },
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
/** An engine that reads so many lines on whatever it is given, of which two are as much as a unit holds. */
const long =
  (many: number): Ocr =>
  (request) => {
    const answer = reads("")(request) as unknown as { readonly lines: readonly object[] };
    const lines = Array.from({ length: many }, (_, i) => ({
      ...answer.lines[0],
      text: `${i}`.padEnd(60_000, " abcde"),
    }));
    return { ...answer, lines } as never;
  };
const SECOND = { kind: "pdf-page", ref: "page 2", page: 1 } as const;
/** Has the landing of the second page's text fail after its first transaction, until what it answers is called. */
function stopsLanding(w: Own): () => void {
  const state = State.of(w.acquiring);
  const { index } = state;
  let landed = 0;
  state.index = index && {
    ...index,
    take: (tx, document, reading, units) => {
      if (units.some(({ place }) => place.kind === "pdf-page" && place.page === 1)) landed += 1;
      if (landed > 1) throw new Error("it is ended");
      index.take(tx, document, reading, units);
    },
  };
  return () => {
    state.index = index;
  };
}
const AGENDA = "The Board met on Monday and approved the whole budget for the coming year.";
const SCANS = pdf([{ lines: [AGENDA] }, { scan: true }, { scan: true }]);
const OFFICERS = [
  ...["List of Officers", "Ann Ash, Town Reeve", "Bo Birch, Harbour Master", "Cy Cole, Deputy Clerk"],
  ...["Dee Dale, Harbour Master", "Eve Elm, Deputy Clerk", "Fay Fir, Deputy Clerk", "Gus Gum, Harbour Master"],
];
const NOTHING = { question: null, project: null } as const;
const WHOLE = { kind: "document", ref: "the document" } as const;
const first = { after: null, limit: 50 } as const;

const shown = (w: Own, document: string, who: Who = "ann") => w.done(who, textOf, { document });
const completeOf = async (w: Own, document: string) => {
  const { state } = await shown(w, document);
  return state.text === "read" ? state.complete : state.text;
};
const textsOf = async (w: Own, document: string): Promise<readonly string[]> =>
  (await w.done("ann", readText, { document, from: null, limit: 50 })).items.map(({ text }) => text);
const toldTo = async (w: Own, who: string) =>
  (await w.items(who, ACQUISITION_PACKAGE)).map(({ summary, detail }) => [summary.code, detail.code]);

/** Asks what a reading again would take, as a member does, and answers what they were shown. */
const cost = (w: Own, document: string, what: C.RereadWhat) =>
  w.done("bo", rereadCost, { documents: [{ document, what }] });
/** Has it done for the cost shown, and answers the item's code or "accepted". */
async function again(w: Own, document: string, what: C.RereadWhat, seen: string, reason = "It reads badly.") {
  const answer = await w.ask("bo", readAgain, { documents: [{ document, what }], seen, reason });
  if (!answer.ok) return answer.code;
  await w.settle();
  const [one] = answer.value;
  return one?.outcome.ok === true ? "accepted" : one?.outcome.code;
}

/** Leaves of a copy what an export of it holds. */
function forgets(it: DurableObjectState): void {
  const never = [
    ...["request", "request_item", "work", "try", "kept", "found_by", "found_word", "ladder", "ladder_part"],
    ...["rests_on", "speed"],
  ];
  for (const table of never) it.storage.sql.exec(`DELETE FROM "${tableOf(it, table)}"`);
}
function rebuilt(w: Own): void {
  const rebuild = acquisitionRebuild(w.acquiring);
  for (let after = rebuild.rebuild(null); after !== null; ) after = rebuild.rebuild(after);
}

export const Cases = casesObject({
  "pages unread, pages named and the whole are read again from the cost shown to the end, each cost good once": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, SCANS, PDF);
    const during = await cost(w, document, { again: "unread" });
    assert.equal(during.each[0]?.outcome.ok === false && during.each[0].outcome.code, "reading_under_way");
    await w.pass(HOUR);
    assert.equal(await completeOf(w, document), "partial");
    assert.deepEqual(await toldTo(w, "ann"), [["read_in_part", "stopped_short"]], "who brought it is told");
    const repairs = await w.done("ann", readFrontier, { level: "content", part: "looked", ...first });
    assert.match(JSON.stringify(repairs), /pages_now_readable/);

    const unread = { again: "unread" } as const;
    const { all, seen } = await cost(w, document, unread);
    assert.deepEqual([all.pages, all.ocrPages, all.pictures, all.stales], [2, 2, 0, true]);
    w.fleet.ocr = reads("Scanned");
    assert.equal(await again(w, document, unread, seen), "accepted");
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "Scanned 2"]);
    assert.deepEqual(await toldTo(w, "bo"), [["read_whole", "asked"]]);
    assert.deepEqual((await shown(w, document)).better, []);
    const asked = w.fleet.ocrAsked.length;
    assert.equal(await again(w, document, unread, seen), "cost_changed");

    const named = { again: "pages", pages: [2] } as const;
    const shownBefore = await cost(w, document, named);
    assert.equal(await again(w, document, { again: "pages", pages: [1] }, shownBefore.seen), "cost_changed");
    assert.equal(w.fleet.ocrAsked.length, asked, "nothing is begun for a cost that was not shown");
    w.fleet.ocr = reads("Anew");
    assert.equal(await again(w, document, named, shownBefore.seen), "accepted");
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "Anew 2"]);

    w.fleet.ocr = reads("Never");
    const whole = await cost(w, document, { again: "whole" });
    assert.deepEqual([whole.all.pages, whole.all.ocrPages], [3, 0], "what an engine read is kept");
    assert.equal(await again(w, document, { again: "whole" }, whole.seen), "accepted");
    assert.deepEqual(await textsOf(w, document), [AGENDA, "Scanned 1", "Anew 2"]);
    const past = await w.done("ann", readingsOf, { document, ...first });
    assert.deepEqual(
      past.items.map(({ current, complete, asked: by }) => [current, complete, by?.by ?? null]),
      [
        [true, "whole", "bo"],
        [false, "whole", "bo"],
        [false, "whole", "bo"],
        [false, "partial", null],
      ],
    );
    assert.deepEqual([...searchedIn(w.told, document)].sort(), ["Anew 2", "Scanned 1", AGENDA].sort());
  },

  "a document out of use, one unseen, a register's and one never captured answer in every op as each is": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const kept = new Set<string>();
    value(registerRegisterFiles(w.acquiring, (document) => kept.has(document)));
    value(registerPurposeWords(w.acquiring, () => ["budget"]));
    const transcriber = { quote: async () => accept(null), transcribe: async () => assert.fail("nothing is sent") };
    value(registerTranscriber(w.acquiring, transcriber));
    const held = await came(w, "The Board met.", "text/plain");
    const unseen = await came(w, "The Board met in private.", "text/plain");
    const register = await came(w, "name,office\nAnn,Reeve\n", "text/csv");
    const read = await came(w, "Another matter.", "text/plain");
    await limit(w, unseen, [TIPS]);
    kept.add(register);
    const { document: never } = await w.done("ann", recordUncaptured, {
      source: { words: "The minutes of 1911, lost in a fire." },
      why: "They burned.",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: NOTHING,
    });
    threatsOf(w).set(sha256("The Board met."), ["a threat"]);
    await w.pass(60 * 24 * HOUR);
    const documents = [held, unseen, register, never];

    const TEXT = ["document_not_in_use", "document_unknown", "text_not_read", "nothing_captured"];
    const LISTED = ["document_not_in_use", "document_unknown", "accepted", "accepted"];
    const TOLD = ["accepted", "document_unknown", "accepted", "accepted"];
    const page = { ...first };
    const name = { kind: "board", key: null, label: "Board", place: WHOLE, quote: "Board", facts: {} };
    const ops: Readonly<Record<string, readonly [readonly string[], (document: string) => Promise<string>]>> = {
      textOf: [TOLD, (document) => w.refused("dee", textOf, { document })],
      unreadOf: [TEXT, (document) => w.refused("dee", unreadOf, { document, ...page })],
      picturesOf: [TEXT, (document) => w.refused("dee", picturesOf, { document, ...page })],
      pictureTriesOf: [TEXT, (document) => w.refused("dee", pictureTriesOf, { document, picture: WHOLE, ...page })],
      pagesOf: [TEXT, (document) => w.refused("dee", pagesOf, { document, ...page })],
      readText: [TEXT, (document) => w.refused("dee", readText, { document, from: null, limit: 5 })],
      linesOf: [TEXT, (document) => w.refused("dee", linesOf, { document, of: { page: 0 }, ...page })],
      besideText: [TEXT, (document) => w.refused("dee", besideText, { document, what: "link", ...page })],
      contentOf: [TEXT, (document) => w.refused("dee", contentOf, { document, ...page })],
      cellsIn: [TEXT, (document) => w.refused("dee", cellsIn, { document, part: WHOLE, fromRow: null })],
      proposedParts: [TEXT, (document) => w.refused("bo", proposedParts, { document, for: FOR_TIPS, ...page })],
      openPart: [TEXT, (document) => w.refused("dee", openPart, { document, part: WHOLE })],
      interpretPart: [TEXT, (document) => w.refused("dee", interpretPart, { document, part: WHOLE, for: NOTHING })],
      transcriptionCost: [
        TEXT,
        (document) => w.refused("dee", transcriptionCost, { document, pages: [0], project: null, account: "ours" }),
      ],
      askForReading: [
        TEXT,
        (document) => w.refused("dee", askForReading, { document, part: null, seeks: "names", for: null }),
      ],
      proposeReading: [
        TEXT,
        (document) => {
          const proposes = { of: "names", names: [name] } as const;
          return w.refused("dee", proposeReading, { request: null, proposal: { document, machine: null, proposes } });
        },
      ],
      stateReading: [
        TEXT,
        (document) => w.refused("dee", stateReading, { document, names: [name], justification: "I was there." }),
      ],
      readingsOf: [LISTED, (document) => w.refused("dee", readingsOf, { document, ...page })],
      interpretedParts: [LISTED, (document) => w.refused("dee", interpretedParts, { document, ...page })],
      statedReadings: [LISTED, (document) => w.refused("dee", statedReadings, { document, ...page })],
      openReadingProposals: [
        TOLD,
        (document) => w.refused("dee", openReadingProposals, { request: null, document, ...page }),
      ],
      rereadCost: [
        ["document_not_in_use", "document_unknown", "nothing_unread", "nothing_captured"],
        async (document) => {
          const asked = { documents: [{ document, what: { again: "whole" } as const }] };
          const [one] = (await w.done("dee", rereadCost, asked)).each;
          return one?.outcome.ok === false ? one.outcome.code : "accepted";
        },
      ],
      compareCaptures: [
        // A register's file and one brought by hand are of no one address, which alone is said of it.
        ["document_not_in_use", "document_unknown", "addresses_differ", "nothing_captured"],
        (document) => w.refused("dee", compareCaptures, { before: document, after: read }),
      ],
      contentRead: [
        TEXT,
        async (document) => {
          const answer = contentRead(w.acquiring, await w.as("dee"), { document: document as Id<string>, ...page });
          return answer.ok ? "accepted" : answer.code;
        },
      ],
      passageText: [
        TEXT,
        async (document) => {
          const answer = passageText(w.acquiring, await w.as("dee"), document as Id<string>, WHOLE);
          return answer.ok ? "accepted" : answer.code;
        },
      ],
      passageParts: [
        TEXT,
        async (document) => {
          const answer = passageParts(w.acquiring, await w.as("dee"), document as Id<string>, WHOLE);
          return answer.ok ? "accepted" : answer.code;
        },
      ],
    };
    const FOR_TIPS = { question: null, project: TIPS } as const;
    const answered: Record<string, readonly string[]> = {};
    for (const [op, [, ask]] of Object.entries(ops)) {
      // Bo sees what is limited to `TIPS`, so of what only they may ask an unseen document is one that isn't held.
      const asked = op === "proposedParts" ? [held, "INFO-nothing", register, never] : documents;
      const codes: string[] = [];
      for (const document of asked) codes.push(await ask(document));
      answered[op] = codes;
    }
    assert.deepEqual(answered, Object.fromEntries(Object.entries(ops).map(([op, [codes]]) => [op, codes])));

    const dee = await w.as("dee");
    assert.deepEqual(kindsTold(w.acquiring, dee, documents), ["held", null, "register_rows", "no_capture"]);
    assert.deepEqual(
      textStatesOf(w.acquiring, dee, documents).map((one) => one?.state.text ?? null),
      ["held", null, "register_rows", "no_capture"],
    );
    for (const [document, code] of [
      [register, "text_not_read"],
      [never, "nothing_captured"],
    ] as const) {
      const facts = citedFacts(w.acquiring, document);
      assert.equal(facts.ok ? null : facts.code, code);
    }
  },

  "an expunging leaves no word of a document that was read, looked into, proposed of and stated of": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Thistledown") });
    const document = await came(w, pdf([{ lines: OFFICERS, figure: true }]), PDF, { name: "Roster of officers" });
    const pictures = { again: "pictures", pictures: "unread" } as const;
    const { seen, all } = await cost(w, document, pictures);
    assert.equal(all.pictures, 1);
    assert.equal(await again(w, document, pictures, seen, "Marjoram asked."), "accepted");
    assert.equal(searchedIn(w.told, document).includes("Thistledown 0"), true);
    const at = { kind: "pdf-page", ref: "p. 1", page: 0 } as const;
    const officer = { kind: "person", key: null, label: "Bo Birch", place: at, quote: "Bo Birch", facts: {} };
    const machine = { function: "reader", version: "1" };
    const propose = (proposes: C.ReadingProposal["proposes"]) =>
      w.done(aiIn(TIPS), proposeReading, { request: null, proposal: { document, machine, proposes } });
    await propose({ of: "names", names: [officer] });
    await propose({ of: "cleaned", place: at, text: "Saxifrage" });
    const parts = [{ part: at, quote: "Town Reeve" }];
    const { proposal } = await propose({ of: "parts", for: { question: null, project: TIPS }, parts });
    await w.done("bo", declineReading, { proposal: proposal ?? assert.fail("it is held"), reason: "Valerian." });
    await w.done("bo", stateReading, { document, names: [officer], justification: "Tansy told me." });
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.done("ann", interpretPart, { document, part: at, for: { question: null, project: TIPS } });
    await w.settle();
    const words = [
      ...["Birch", "birch", "Reeve", "Thistledown", "Marjoram", "Saxifrage", "Valerian", "Tansy", document],
    ];
    for (const word of words) assert.notDeepEqual(w.keeps(ACQUISITION_PACKAGE, word), [], `${word} was held`);

    // One more reading goes on as it is expunged.
    const whole = { again: "whole" } as const;
    const asked = { documents: [{ document, what: whole }], seen: (await cost(w, document, whole)).seen };
    await w.done("bo", readAgain, { ...asked, reason: "Marjoram asked again." });
    const reason = "It was filed by mistake.";
    await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" } as never, reason });
    await w.settle();
    for (const word of words.slice(0, -1)) assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, word), [], word);
    assert.equal(w.told.current.get(document) ?? null, null);
    const dropped = new Set(w.told.dropped.filter((one) => one.document === document).map(({ unit }) => unit));
    const left = w.told.taken.filter((one) => one.document === document && !dropped.has(one.unit.unit));
    assert.deepEqual(left, []);
    assert.deepEqual(await toldTo(w, "bo"), []);
  },

  "a file withdrawn and released by two members is searched again as it was, and not read again": async (it, env) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const document = await came(w, SCANS, PDF);
    const before = searchedIn(w.told, document);
    const { reading } = await shown(w, document);
    threatsOf(w).set(sha256(SCANS), ["a threat"]);
    await w.pass(60 * 24 * HOUR);
    assert.deepEqual(searchedIn(w.told, document), []);
    assert.deepEqual((await w.done("ann", documentsNaming, { names: { label: "Board" }, ...first })).items, []);
    const [hold] = (await w.done("ann", standingHolds, first)).items;
    const { hold: id } = hold ?? assert.fail("a hold stands");
    const reason = "The finding is known to be false.";
    const asked = w.fleet.ocrAsked.length;
    await w.done("ann", releaseHold, { hold: id, reason });
    assert.equal((await shown(w, document)).state.text, "held");
    await w.done("bo", releaseHold, { hold: id, reason });
    await w.settle();
    const now = await shown(w, document);
    assert.deepEqual([now.state.text, now.reading?.reading, now.releases.length], ["read", reading?.reading, 1]);
    assert.deepEqual(searchedIn(w.told, document), before);
    assert.equal(w.fleet.ocrAsked.length, asked);
  },

  "a first reading that took long tells who brought the document in, and them alone": async (it, env) => {
    const w = world(it, env, { ocr: () => UNREACHABLE });
    const document = await came(w, SCANS, PDF, {}, "bo");
    await w.pass(6 * MINUTE);
    w.fleet.ocr = reads("Scanned");
    assert.deepEqual(await toldTo(w, "bo"), []);
    await w.pass(HOUR);
    assert.equal(await completeOf(w, document), "whole");
    assert.deepEqual(await toldTo(w, "bo"), [["read_whole", "took_long"]]);
    assert.deepEqual(await toldTo(w, "ann"), []);
  },

  "a copy put back in the midst of a first reading reads it from its start, and still knows what rests on what": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: reads("Scanned") });
    const measured = {
      ...{ engine: "tesseract", version: "5", probe: "ten pages", inputs: ["p1"], scores: { right: 0.9 } },
      ...{ figures: "accuracy" as const, decision: "To cite the scanned minutes." },
    };
    const measure = async (letter: string) =>
      w.done("ann", recordCalibration, { ...measured, letter, at: new Date(w.clock.now()).toISOString() });
    await measure("B");
    const rests = await came(w, SCANS, PDF);
    await w.pass(MINUTE);
    await measure("C");
    const resting = async () =>
      (await w.done("ann", restingOnWorse, { engine: null, ...first })).items.map((one) => one.document);
    assert.deepEqual(await resting(), [rests]);
    assert.deepEqual((await shown(w, rests)).better, ["calibration_worse"]);

    w.fleet.ocr = ({ page, ...more }) => (page === 1 ? reads("Read")({ page, ...more }) : UNREACHABLE);
    const half = await came(w, pdf([{ lines: ["Half read."] }, { scan: true }, { scan: true }]), PDF);
    assert.equal((await shown(w, half)).state.text, "reading");
    // Pages read again, the first of which landed under the new reading.
    w.fleet.ocr = reads("Scanned");
    const part = await came(w, pdf([{ lines: ["Part read."] }, { scan: true }, { scan: true }]), PDF);
    w.fleet.ocr = ({ page, ...more }) => (page === 1 ? reads("Better")({ page, ...more }) : UNREACHABLE);
    const both = { again: "pages", pages: [1, 2] } as const;
    assert.equal(await again(w, part, both, (await cost(w, part, both)).seen), "accepted");
    assert.equal((await shown(w, part)).again?.progress.read, 1);
    forgets(it);
    assert.deepEqual(await resting(), []);
    rebuilt(w);
    assert.deepEqual(await resting(), [rests]);
    const { items: readings } = await w.done("ann", readingsOf, { document: part, ...first });
    assert.deepEqual(
      readings.map((one) => [one.current, one.asked?.by ?? null, one.producers.map(({ program }) => program).sort()]),
      [
        [true, "bo", ["main", "ocr-worker"]],
        [false, null, ["main", "ocr-worker"]],
      ],
    );
    assert.deepEqual([(await shown(w, part)).reading?.tier, (await shown(w, part)).again], [3, null]);
    assert.equal(readingsAfter(w.acquiring, null, 50).readings.at(-1)?.reading, readings[0]?.reading);
    const state = State.of(w.acquiring);
    assert.deepEqual([isOwed(state, half, "first"), isOwed(state, rests, "first")], [true, false]);
    const busy = await cost(w, half, { again: "whole" });
    assert.equal(busy.each[0]?.outcome.ok === false && busy.each[0].outcome.code, "reading_under_way");
    w.fleet.ocr = reads("Anew");
    await w.settle();
    await w.pass(HOUR);
    assert.equal(await completeOf(w, half), "whole");
    assert.deepEqual(await textsOf(w, half), ["Half read.", "Read 1", "Anew 2"]);
    assert.deepEqual([...searchedIn(w.told, half)].sort(), ["Anew 2", "Half read.", "Read 1"]);

    // Read by the engine as it is now measured, it rests on the worse one no more.
    const pages = { again: "pages", pages: [1, 2] } as const;
    assert.equal(await again(w, rests, pages, (await cost(w, rests, pages)).seen), "accepted");
    assert.deepEqual(await resting(), []);
  },

  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a page read again is told as not given to its kind's reader until that has run anew, in a copy put back too": async (
    it,
    env,
  ) => {
    const lists =
      (lines: readonly string[], read: number): Ocr =>
      (request) => {
        const answer = reads("")(request) as unknown as { readonly lines: readonly object[] };
        const [line] = answer.lines;
        const legibility = { words: 10, read };
        return { ...answer, legibility, lines: lines.map((text) => ({ ...line, text })) } as never;
      };
    const w = world(it, env, { ocr: lists(OFFICERS, 10) });
    const arrival = { came: "given", from: "a clerk", where: { address: "https://port.example/officers" } } as const;
    const file = (made: string) => pdf([{ scan: true }, { scan: true }], { made });
    const before = await came(w, file("one"), PDF, { arrival });
    const after = await came(w, file("two"), PDF, { arrival });
    await w.pass(MINUTE);
    const own = await w.as("ann");
    const told = async () => {
      const { ofPart } = await w.done("ann", contentOf, { document: after, ...first });
      const [kind] = kindsTold(w.acquiring, own, [after]);
      const { changes } = await w.done("ann", compareCaptures, { before, after });
      return [ofPart, typeof kind === "object" && kind?.entries, changes.map(({ type }) => type)];
    };
    assert.deepEqual(await told(), [false, "read", []]);
    // The first of two pages lands without two of its lines, and the other is still waited for.
    w.fleet.ocr = (request) => (request.page === 0 ? lists(OFFICERS.slice(0, 6), 6)(request) : UNREACHABLE);
    const pages = { again: "pages", pages: [0, 1] } as const;
    assert.equal(await again(w, after, pages, (await cost(w, after, pages)).seen), "accepted");
    assert.equal((await shown(w, after)).again?.progress.read, 1);
    const during = [true, "in_part", ["substance_changed"]];
    assert.deepEqual(await told(), during);
    forgets(it);
    rebuilt(w);
    assert.deepEqual(await told(), during);
    const part = { kind: "pdf-page", ref: "page 1", page: 0 } as const;
    await w.done("ann", openPart, { document: after, part });
    await w.settle();
    const { items } = await w.done("ann", interpretedParts, { document: after, ...first });
    const names = items[0]?.kinds.find((one) => one.kind === "names")?.state;
    assert.deepEqual(names, { stands: "not_done", why: "text_given_in_part" });
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a page whose words landed in part is told as unread and owed, in a copy put back too, until it is read whole":
    async (it, env) => {
      const w = world(it, env, { ocr: long(1) });
      const figured = { lines: [AGENDA], figure: true } as const;
      const document = await came(w, pdf([figured, { scan: true }, { scan: true }]), PDF);
      await w.pass(MINUTE);
      const told = async () => {
        const { state } = await shown(w, document);
        const { items } = await w.done("ann", unreadOf, { document, ...first });
        const at = passageText(w.acquiring, await w.as("ann"), document, SECOND);
        // A page read in part was opened all the same.
        const links = await w.done("ann", besideText, { document, what: "link", ...first });
        assert.equal(links.lookedFor, true);
        return [
          state.text === "read" && [state.complete, state.picturesUnread, state.onlyPictures],
          items.map((one) => (one.of === "page" ? [one.page, one.why, one.owed] : one.of)),
          at.ok && [at.value.read, at.value.parts.length],
        ];
      };
      const whole = (lines: number) => [["partial", true, true], ["page_in_part"], ["whole", lines]];
      assert.deepEqual(await told(), whole(1));
      const asked = async (what: C.RereadWhat) => again(w, document, what, (await cost(w, document, what)).seen);
      for (const mends of [{ again: "unread" }, { again: "whole" }] as const) {
        // Its words take two transactions, of which the second fails; and nothing that would go on is in the copy.
        w.fleet.ocr = long(10);
        const mended = stopsLanding(w);
        await asked({ again: "pages", pages: [1] }).catch(() => undefined);
        mended();
        const half = [
          ["partial", true, false],
          ["page_in_part", [1, "reader-ended", true]],
        ];
        const [state, unread, passage] = await told();
        assert.deepEqual([state, unread], half);
        assert.ok(Array.isArray(passage) && passage[0] === "in_part" && Number(passage[1]) > 0);
        forgets(it);
        rebuilt(w);
        await w.settle();
        assert.deepEqual(await told(), [...half, passage]);
        // An engine that gives nothing takes nothing away.
        w.fleet.ocr = () => UNREACHABLE;
        assert.equal(await asked(mends), "accepted");
        await w.pass(HOUR);
        assert.deepEqual(await told(), [...half, passage]);
        w.fleet.ocr = long(10);
        assert.equal(await asked(mends), "accepted");
        await w.pass(HOUR);
        assert.deepEqual(await told(), whole(Number(passage[1]) + 2));
      }
    },
  "a page whose words had landed in part when a first reading's saved state was lost is read anew": async (it, env) => {
    const w = world(it, env, { ocr: long(10) });
    const mended = stopsLanding(w);
    await assert.rejects(came(w, SCANS, PDF));
    mended();
    const document = String(
      it.storage.sql.exec(`SELECT document FROM "${tableOf(it, "document")}"`).one().document,
    ) as Id<string>;
    it.storage.sql.exec(`DELETE FROM "${tableOf(it, "ladder_part")}"`);
    await w.pass(HOUR);
    const at = passageText(w.acquiring, await w.as("ann"), document, SECOND);
    assert.deepEqual(at.ok && [at.value.read, at.value.parts.length], ["whole", 5]);
    assert.equal(await completeOf(w, document), "whole");
  },

  "a page asked for again goes on being asked for until all its words landed, though the saved state is lost": async (
    it,
    env,
  ) => {
    const w = world(it, env, { ocr: long(1) });
    const document = await came(w, SCANS, PDF);
    await w.pass(MINUTE);
    w.fleet.ocr = long(10);
    const mended = stopsLanding(w);
    const what = { again: "pages", pages: [1] } as const;
    await again(w, document, what, (await cost(w, document, what)).seen).catch(() => undefined);
    mended();
    assert.equal((await shown(w, document)).again?.progress.read, 0);
    it.storage.sql.exec(`DELETE FROM "${tableOf(it, "ladder_part")}"`);
    await w.pass(HOUR);
    const at = passageText(w.acquiring, await w.as("ann"), document, SECOND);
    assert.deepEqual(at.ok && [at.value.read, at.value.parts.length], ["whole", 5]);
    assert.deepEqual(await toldTo(w, "bo"), [["read_whole", "asked"]]);
  },
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  "a model whose answer landed in part is not asked again by itself, and is where a member asks for that page": async (
    it,
    env,
  ) => {
    const w = world(it, env);
    let asked = 0;
    const transcribe: C.Transcriber["transcribe"] = async (_ctx, { pages }) => {
      asked += 1;
      const text = Array.from({ length: 30 }, (_, i) => `${i}`.padEnd(60_000, " abcde")).join("\n");
      return accept({ model: "claude", version: "5", pages: pages.map((page) => ({ page, text })) });
    };
    value(registerTranscriber(w.acquiring, { quote: async () => accept(null), transcribe }));
    // Its picture's samples stand as they are: no decoder of pictures takes them in hexadecimal.
    const filter = "/Filter /ASCIIHexDecode";
    const drawn = new TextDecoder()
      .decode(pdf([{ lines: [AGENDA] }, { scan: true }]))
      .replace(filter, " ".repeat(filter.length));
    const document = await came(w, drawn, PDF);
    await w.pass(MINUTE);
    const act = async () => {
      const ask = { document, pages: [1], project: null, account: "ours" };
      const { seen } = await w.done("bo", transcriptionCost, ask);
      await w.done("bo", transcribePages, { ...ask, seen, reason: "Nobody can read it." });
      await w.settle();
    };
    const mended = stopsLanding(w);
    await act().catch(() => undefined);
    mended();
    it.storage.sql.exec(`DELETE FROM "${tableOf(it, "ladder_part")}"`);
    await w.pass(HOUR);
    const at = passageText(w.acquiring, await w.as("ann"), document, SECOND);
    assert.deepEqual([asked, at.ok && at.value.read, (await shown(w, document)).again], [1, "in_part", null]);
    assert.deepEqual(await toldTo(w, "bo"), [["read_in_part", "stopped_short"]]);
    await act();
    await w.pass(HOUR);
    assert.deepEqual([asked, await completeOf(w, document)], [2, "whole"]);
  },

  "a document is found by what its reader named in it, once however often it is read, by who may see it": async (
    it,
    env,
  ) => {
    const w = world(it, env);
    const document = await came(w, docx(OFFICERS), DOCX);
    const named = async (who: Who = "ann") =>
      (await w.done(who, documentsNaming, { names: { label: "birch BO" }, ...first })).items;
    const [found, ...more] = await named();
    assert.deepEqual(more, []);
    assert.match(found?.named.label ?? "", /^Bo Birch/);
    assert.deepEqual(
      [found?.document, found?.complete, found?.place?.kind, found?.resolved, found?.stated],
      [document, "whole", "doc-para", false, null],
    );
    const whole = { again: "whole" } as const;
    assert.equal(await again(w, document, whole, (await cost(w, document, whole)).seen), "accepted");
    assert.equal((await named()).length, 1);
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.settle();
    // Nobody the team knows is meant, so it stays unresolved.
    assert.equal((await named())[0]?.resolved, false);
    await limit(w, document, [TIPS]);
    assert.deepEqual(await named("dee"), []);
    assert.equal((await named("bo")).length, 1);
  },

  "for a member who is away it reads as that member would, and keeps nothing": async (it, env) => {
    const w = world(it, env);
    const document = await came(w, OFFICERS.join("\n"), "text/plain");
    await limit(w, document, [TIPS]);
    const [bo, dee] = [await w.as({ away: "bo" }), await w.as({ away: "dee" })];
    const [unit] = (await w.done("bo", readText, { document, from: null, limit: 1 })).items;
    const units = [{ document, unit: unit?.unit ?? assert.fail("it has text") }];
    const asked = { document, after: null, limit: 5 };
    assert.equal(textStatesOf(w.acquiring, bo, [document])[0]?.state.text, "read");
    assert.equal(value(contentRead(w.acquiring, bo, asked)).type, "staff_roster");
    assert.equal(value(passageText(w.acquiring, bo, document, WHOLE)).parts.length > 0, true);
    assert.equal(unitsNamed(w.acquiring, bo, units)[0]?.unit, unit?.unit);
    assert.deepEqual(
      [
        ...[textStatesOf(w.acquiring, dee, [document])[0], kindsTold(w.acquiring, dee, [document])[0]],
        unitsNamed(w.acquiring, dee, units)[0],
      ],
      [null, null, null],
    );
    const refused = contentRead(w.acquiring, dee, asked);
    assert.equal(refused.ok ? null : refused.code, "document_unknown");
    const cited = { document, part: WHOLE, finding: "FIND-1" as Id<string> };
    await assert.rejects(async () => interpretCited(w.acquiring, bo, cited));
    assert.equal(await w.refused({ away: "bo" }, openPart, { document, part: WHOLE }), "session_required");
    assert.deepEqual((await w.done("bo", interpretedParts, asked)).items, []);
  },
});
/** A table's own name in the store. */
const tableOf = (it: DurableObjectState, table: string): string =>
  it.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map(({ name }) => String(name))
    .find((name) => name.endsWith(`intake_acquisition__${table}`)) ?? assert.fail(`no table ${table}`);
