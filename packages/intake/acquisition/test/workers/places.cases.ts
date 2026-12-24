// Where a document says what it says, how far a place is searched, and what a document held out of use, or one the
// record holds no bytes of, tells.
import assert from "node:assert/strict";
import { recordUncaptured } from "@civicsmith/intake-gathering";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ASSISTANT_READS,
  askForReading,
  besideText,
  captureAsked,
  contentOf,
  documentsNaming,
  interpretedParts,
  kindsTold,
  type NameStated,
  openPart,
  readAgain,
  readingsOf,
  readText,
  registerPurposeWords,
  rereadCost,
  statedReadings,
  stateReading,
  withdrawStated,
} from "../../contract.ts";
import { docx, pdf, SCAN } from "./made.ts";
import {
  at,
  bytesOf,
  FACT,
  fakeOcr,
  HOUR,
  MINUTE,
  NOTHING,
  START,
  sha,
  sha256Of,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const page = { after: null, limit: 200 };
const WHOLE = { kind: "document", ref: "it" };
const NAMES = ["Ada Marsh", "Ben Ortiz", "Cora Lindqvist", "Dev Patel", "Eve Romano"];
const DIRECTORY = [
  "City Clerk",
  "Staff Directory",
  ...NAMES.map(
    (name, n) => `${name}, Deputy Clerk, ${name.toLowerCase().replace(" ", ".")}@portellery.example, (555) 010-000${n}`,
  ),
];
const named = (quote: string, place: object = WHOLE): NameStated =>
  ({ kind: "person", key: null, label: quote, place, quote, facts: {} }) as NameStated;

/** Has the scanner find something in a document that was read. */
async function hold(w: World, document: string): Promise<void> {
  w.verdicts.set(String((await w.shown(document)).capture), ["Eicar-Signature"]);
  await w.pass(WEEK + MINUTE);
  await w.settle();
  assert.equal((await w.stands(document)).text, "held");
}
/** How many names were found in a part once somebody opened it. */
async function namesIn(w: World, document: string, part: object): Promise<number | null> {
  await w.done("bo", openPart, { document, part: part as never });
  await w.settle();
  const { items } = await w.done("ann", interpretedParts, { document, ...page });
  const names = items.at(-1)?.kinds.find(({ kind }) => kind === "names")?.state;
  return names?.stands === "done" ? names.found : null;
}

export const Cases = casesObject({
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "the assistant's pages count the pictures shown on them, and no page's text is passed over": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const document = await w.read(
      pdf(Array.from({ length: 9 }, (_, n) => ({ text: [`Page ${n}`], pictures: [[10, 10, 60 + n, 60]] as const }))),
    );
    for (let n = 0; n < 9; n += 1) ocr.say(`rect 10,10,${60 + n},60`, [`Sign ${n}`]);
    const documents = [{ document, what: { again: "pictures", pictures: "unread" } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    await w.done("ann", readAgain, { documents, seen, reason: "the signs matter" });
    await w.settle();
    const first = await w.done("run", readText, { document, from: null, limit: 200 });
    assert.equal(first.items.length, 2 * ASSISTANT_READS.pages);
    const rest = await w.done("run", readText, { document, from: { after: String(first.next) }, limit: 200 });
    assert.deepEqual(
      [...first.items, ...rest.items].map(({ text }) => text),
      Array.from({ length: 9 }, (_, n) => [`Page ${n}`, `Sign ${n}`]).flat(),
    );
    assert.equal(rest.next, null);
  },

  // canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
  "a document is read from a table of it, or from one of its cells": async (state, env) => {
    const w = await world(state, env);
    const rows = [
      ["Permit", "Fee"],
      ["Sign", "40"],
    ];
    const document = await w.read(docx(["A list of fees."], rows));
    const [table] = (await w.done("ann", besideText, { document, what: "table", ...page })).items;
    const place = table?.of === "table" ? table.place : assert.fail("no table");
    const read = async (from: object) =>
      (await w.done("ann", readText, { document, from: { place: from as never }, limit: 9 })).items.map(
        ({ text }) => text,
      );
    assert.deepEqual(await read(place), ["Permit", "Fee", "Sign", "40"]);
    assert.deepEqual(await read({ ...place, cell: "A2" }), ["Sign", "40"]);
  },

  // canon:9h9mg8 — From readings to entities
  // canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
  "a page header takes no name's place from it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(docx(DIRECTORY, [], null, "png", "Port Ellery"));
    const units = (await w.done("ann", readText, { document, from: null, limit: 99 })).items;
    assert.ok(units.some(({ kind }) => kind === "header"));
    const { items } = await w.done("ann", contentOf, { document, ...page });
    assert.deepEqual(
      items.filter(({ label }) => NAMES.some((name) => label?.includes(name))).map(({ places }) => places.length),
      [1, 1, 1, 1, 1],
    );
    assert.equal(await namesIn(w, document, items.find(({ label }) => label?.includes("Marsh"))?.places[0] ?? {}), 1);
  },
  "a name read in a row of a sheet is placed there": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(DIRECTORY.map((line) => `"${line}",x`).join("\n"), {
      name: "staff.csv",
      mediaType: "text/csv",
    });
    const { type, items } = await w.done("ann", contentOf, { document, ...page });
    assert.equal(type, "staff_directory");
    const ada = items.find(({ label }) => label?.includes("Marsh"))?.places[0];
    assert.equal(ada?.kind === "sheet-range" && ada.range, "A3:B3");
    assert.equal(await namesIn(w, document, ada ?? {}), 1);
  },

  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a quotation is looked for to the end of its place, and over the seams within it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(`${"A long line of the record.\n\n".repeat(48_000)}Ada Marsh spoke.\n\nThen Ben.\n`);
    const names = [named("Ada Marsh spoke.\nThen Ben."), named("Ada Marsh")];
    const stated = await w.done("ann", stateReading, { document, names, justification: "it says so" });
    assert.deepEqual(stated.holds.of === "names" && stated.holds.names.map(({ still }) => still), [true, true]);
    const invented = { document, names: [named("Ada Marsh"), named("Cora Marsh")], justification: "x" };
    assert.equal(await w.refused("ann", stateReading, invented), "quote_not_there");
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a name a member states from what an engine read is found as machine-read, and one from the text is not": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say("page 1", ["Ben Ortiz objected"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(pdf([{ text: ["Ada Marsh spoke"] }, SCAN]));
    const names = [named("Ada Marsh"), named("Ben Ortiz")];
    await w.done("ann", stateReading, { document, names, justification: "it says so" });
    const machineRead = async (label: string) =>
      (await w.done("ann", documentsNaming, { names: { label }, ...page })).items.map((one) => one.named.machineRead);
    assert.deepEqual([await machineRead("marsh"), await machineRead("ortiz")], [[false], [true]]);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  "a document held out of use says nothing by an item, by the log's repairs or as a statement is withdrawn": async (
    state,
    env,
  ) => {
    const without = await world(state, env);
    const document = await without.read(pdf([{ text: ["Ada Marsh spoke"] }, SCAN]));
    const w = await world(state, env, { ocr: fakeOcr() });
    const stated = await w.done("ann", stateReading, { document, names: [named("Ada Marsh")], justification: "x" });
    const repairs = async () => {
      const read = await w.done("ann", readFrontier, { level: "content", part: "looked", ...page });
      return read.entries.items.map((one) => "repair" in one && one.repair);
    };
    assert.deepEqual([(await w.items("ann")).length, await repairs()], [1, ["pages_now_readable"]]);
    await hold(w, document);
    assert.deepEqual([await w.items("ann"), await repairs()], [[], [null]]);
    const gone = await w.done("ann", withdrawStated, { stated: stated.stated, reason: "I misheard" });
    assert.deepEqual([gone.holds, gone.withdrawn?.reason], [null, "I misheard"]);
    assert.equal(await w.refused("ann", statedReadings, { document, ...page }), "document_not_in_use");
  },

  // canon:t3e882 — A subject with no recorded look has three possible causes, read in order
  "a capture entered when the record first held it, in use or not, so far as the caller may see": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "Words.\n");
    const capture = sha256Of(bytesOf("Words.\n"));
    const asked = async () => captureAsked(w.acquiring, await w.as("ann"), [capture]);
    const subject = { kind: "capture", capture };
    assert.deepEqual(await asked(), [{ subject, entered: at(START), trace: "none" }]);
    w.clock.advance(HOUR);
    await w.settle();
    assert.equal(sha(await w.shown(document)), capture);
    assert.deepEqual(await asked(), [{ subject, entered: at(START), trace: "held" }]);
    const [none] = captureAsked(w.acquiring, await w.as("ann"), [sha256Of(bytesOf("never held"))]);
    assert.equal(none?.entered, null);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a source cited and not captured says that, and has no text to ask for": async (state, env) => {
    const w = await world(state, env);
    const { document } = await w.done("ann", recordUncaptured, {
      source: { words: "the roll book" },
      why: "it is read at the counter only",
      weighing: FACT,
      purpose: NOTHING,
    });
    assert.deepEqual(await w.stands(document), { text: "no_capture" });
    assert.deepEqual(kindsTold(w.acquiring, await w.as("ann"), [document]), ["no_capture"]);
    assert.equal(await w.refused("ann", readText, { document, from: null, limit: 1 }), "nothing_captured");
    assert.deepEqual((await w.done("ann", readingsOf, { document, ...page })).items, []);
  },

  "work nobody is set to take is refused, and the words of a purpose are read by one package": async (state, env) => {
    const w = await world(state, env, { unrouted: true });
    const document = await w.read("Words.\n");
    const ask = { document, part: null, seeks: "names", for: null } as const;
    assert.equal(await w.refused("ann", askForReading, ask), "route_absent");
    value(registerPurposeWords(w.acquiring, () => null));
    const twice = registerPurposeWords(w.acquiring, () => null);
    assert.equal(!twice.ok && twice.code, "purpose_words_registered");
  },
});
