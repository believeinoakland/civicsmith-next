// Where a document's text stands: from capture to reading, held and released again, refused, and what is told of one
// the caller may not see.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { textStates } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  besideText,
  captureAsked,
  cellsIn,
  contentOf,
  interpretedParts,
  interpretPart,
  kindsTold,
  linesOf,
  openPart,
  pagesOf,
  passageText,
  picturesOf,
  pictureTriesOf,
  proposedParts,
  proposeReading,
  readAgain,
  readingsAfter,
  readingsOf,
  readText,
  rereadCost,
  statedReadings,
  stateReading,
  textOf,
  textStatesOf,
  transcriptionCost,
  unitsHeld,
  unitsNamed,
  unreadOf,
} from "../../contract.ts";
import { container, docx, pdf } from "./made.ts";
import { DUES, FOR_TIPS, from, id, MINUTE, sha, value, WEEK, world } from "./support.ts";

const page = { after: null, limit: 200 };
const PLACE = { kind: "doc-para", ref: "¶1", para: 0 };

export const Cases = casesObject({
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:3mddxr — Only a clear verdict releases a captured document to acquisition
  "a text is read once its file is clear, is searched, and says who read it and how": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "The first line.\n\nThe second line.\n");
    assert.deepEqual((await w.stands(document)).text, "held");
    assert.deepEqual(kindsTold(w.acquiring, await w.as("ann"), [document]), ["held"]);
    await w.settle();
    assert.deepEqual(await w.stands(document), {
      text: "read",
      complete: "whole",
      picturesUnread: false,
      onlyPictures: false,
      overLimit: false,
    });
    const shown = await w.shown(document);
    assert.equal(shown.reading?.build, "build-1");
    assert.equal(shown.reading?.profile.format.format, "text");
    assert.deepEqual(
      shown.reading?.chain?.map(({ step }) => step),
      ["layer"],
    );
    assert.deepEqual(shown.reading?.cap, { letter: null, undetermined: "unmeasured_step", step: "layer" });
    assert.deepEqual([shown.reading?.machineRead, shown.reading?.tier, shown.reading?.asked], [false, null, null]);
    assert.deepEqual([shown.better, shown.again, shown.releases], [[], null, []]);
    const read = await w.done("ann", readText, { document, from: null, limit: 200 });
    assert.deepEqual(
      read.items.map(({ text, says, kind }) => [text, says, kind]),
      [
        ["The first line.", "document", "body"],
        ["The second line.", "document", "body"],
      ],
    );
    assert.deepEqual([read.next, read.stillReading], [null, false]);
    assert.deepEqual(w.index.texts(document), ["The first line.", "The second line."]);
    assert.deepEqual((await w.done("ann", unreadOf, { document, ...page })).items, []);
    const ann = await w.as("ann");
    assert.deepEqual(textStates(w.looks, ann, captureAsked(w.acquiring, ann, [sha(shown)])), [
      { state: "indexed_whole" },
    ]);
    const feed = readingsAfter(w.acquiring, null, 10);
    assert.deepEqual(
      feed.readings.map((one) => [one.document, one.reading, one.before]),
      [[document, shown.reading?.reading, null]],
    );
    assert.deepEqual(
      w.heard.map(({ before, now }) => [before, now.reading]),
      [[null, shown.reading?.reading]],
    );
    // Nobody is told of a reading that ended soon and stopped at nothing.
    assert.deepEqual(await w.items("ann"), []);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a reader's own word tells whether text may be missing, and what costs none is told as such": async (state, env) => {
    const w = await world(state, env);
    const told = async (document: string) => {
      const stands = await w.stands(document);
      const { items } = await w.done("ann", unreadOf, { document, ...page });
      return [
        stands.text === "read" && stands.complete,
        items.map((one) => one.of === "part" && [one.code, one.count, one.textLost]),
      ];
    };
    const hiding = 'Shown </w:t></w:r><w:r><w:rPr><w:vanish/></w:rPr><w:t xml:space="preserve">and hidden';
    assert.deepEqual(await told(await w.read(docx([hiding]))), ["whole", [["hidden-words-kept", null, false]]]);
    // The file says that it has three pages, and holds one.
    const short = new TextDecoder("latin1").decode(pdf([{ text: ["The only page"] }])).replace("/Count 1", "/Count 3");
    const bytes = Uint8Array.from(short, (one) => one.charCodeAt(0));
    assert.deepEqual(await told(await w.read(bytes)), ["partial", [["part-unreadable", 2, true]]]);
  },

  "a web page's links are capture's to list, and are said to be not looked for here": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(
      '<!doctype html><html><head><title>A page</title></head><body><p>See the <a href="/report.pdf">report</a>.</p></body></html>',
      { mediaType: "text/html", ...from("https://records.port-ellery.example/page") },
    );
    const { items, lookedFor } = await w.done("ann", besideText, { document, what: "link", ...page });
    assert.deepEqual([items, lookedFor], [[], false]);
  },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "nothing is read until an index and a listener follow, and what waits says so": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    const document = await w.read("Words.\n");
    const stands = await w.stands(document);
    assert.deepEqual(stands.text === "waiting" && stands.stalled, { code: "text_index_absent", next: null });
    assert.equal(await w.refused("ann", readText, { document, from: null, limit: 1 }), "text_waiting");
    w.follow();
    await w.pass(MINUTE);
    await w.bring("ann", "Other words.\n");
    await w.settle();
    assert.equal((await w.stands(document)).text, "read");
  },

  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "a document held after it was read gives nothing, and comes back without being read again": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("A line about water.\n");
    const { reading, capture } = await w.shown(document);
    assert.deepEqual(w.index.texts(document), ["A line about water."]);
    w.verdicts.set(String(capture), ["Eicar-Signature"]);
    await w.pass(WEEK + MINUTE);
    await w.settle();
    const held = await w.shown(document);
    assert.equal(held.state.text, "held");
    assert.deepEqual([held.reading, held.better, held.again], [null, [], null]);
    assert.deepEqual(w.index.texts(document), []);
    for (const op of [readText, contentOf, unreadOf, pagesOf, picturesOf, readingsOf, interpretedParts, statedReadings])
      assert.equal(
        await w.refused(
          "ann",
          op as never,
          (op === readText ? { document, from: null, limit: 9 } : { document, ...page }) as never,
        ),
        "document_not_in_use",
        String((op as { description: { name: string } }).description.name),
      );
    const ann = await w.as("ann");
    assert.deepEqual(passageText(w.acquiring, ann, document, { kind: "document", ref: "the document" }), {
      ok: false,
      code: "document_not_in_use",
    });
    assert.deepEqual(unitsHeld(w.acquiring, document, null, 9), { ok: false, code: "document_not_in_use" });
    assert.deepEqual(unitsNamed(w.acquiring, ann, [{ document, unit: 1 as never }]), [null]);
    const [hold] = (await w.done("ann", standingHolds, page)).items;
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: String(hold?.hold), reason: "a test file of the scanner's maker" });
    await w.settle();
    const back = await w.shown(document);
    assert.deepEqual([back.state.text, back.reading?.reading], ["read", reading?.reading]);
    assert.equal(back.releases.length, 1);
    assert.deepEqual(w.index.texts(document), ["A line about water."]);
    assert.equal((await w.done("ann", readText, { document, from: null, limit: 9 })).releases.length, 1);
  },

  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a document the caller may not see answers as one that is not held, everywhere": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("A line told in confidence.\n", { limitedTo: [DUES] }, "cy");
    assert.equal((await w.stands(document, "cy")).text, "read");
    const unheld = id("INFO-zzzzzzzzzzzzzzzzzzzzzzzzzz");
    const asks = (of: string): readonly (readonly [never, object])[] =>
      (
        [
          [textOf, { document: of }],
          [readText, { document: of, from: null, limit: 9 }],
          [unreadOf, { document: of, ...page }],
          [picturesOf, { document: of, ...page }],
          [pictureTriesOf, { document: of, picture: PLACE, ...page }],
          [pagesOf, { document: of, ...page }],
          [readingsOf, { document: of, ...page }],
          [linesOf, { document: of, of: { page: 0 }, ...page }],
          [besideText, { document: of, what: "link", ...page }],
          [contentOf, { document: of, ...page }],
          [interpretedParts, { document: of, ...page }],
          [openPart, { document: of, part: PLACE }],
          [interpretPart, { document: of, part: PLACE, for: FOR_TIPS }],
          [proposedParts, { document: of, for: FOR_TIPS, ...page }],
          [cellsIn, { document: of, part: PLACE, fromRow: null }],
          [transcriptionCost, { document: of, pages: [0], project: null, account: "team" }],
          [stateReading, { document: of, names: [], justification: "x" }],
          [statedReadings, { document: of, ...page }],
          [
            proposeReading,
            { request: null, proposal: { document: of, machine: null, proposes: { of: "names", names: [] } } },
          ],
        ] as const
      ).map(([op, args]) => [op as never, args]);
    const answers = async (of: string) => {
      const all: string[] = [];
      for (const [op, args] of asks(of))
        all.push(JSON.stringify(await w.ask("bo", op, args as never)).replaceAll(of, "it"));
      return all;
    };
    assert.deepEqual(await answers(document), await answers(unheld));
    for (const answer of await answers(document)) assert.match(answer, /"code":"document_unknown"/);
    const bo = await w.as("bo");
    assert.deepEqual(textStatesOf(w.acquiring, bo, [document, unheld]), [null, null]);
    assert.deepEqual(kindsTold(w.acquiring, bo, [document, unheld]), [null, null]);
    const cost = await w.done("bo", rereadCost, { documents: [{ document, what: { again: "whole" } }] });
    assert.deepEqual(
      cost.each.map(({ outcome }) => !outcome.ok && outcome.code),
      ["document_unknown"],
    );
  },

  // canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
  // canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
  "a kind with no reader and an archive are refused whole, each told why, and the first alone to who brought it":
    async (state, env) => {
      const w = await world(state, env);
      const drawing = await w.read("{\\rtf1 A letter.}", { name: "letter.rtf", mediaType: "application/rtf" });
      assert.deepEqual(await w.stands(drawing), { text: "not_read", why: { why: "no-reader", format: "rtf" } });
      const shown = await w.shown(drawing);
      assert.deepEqual([shown.reading?.chain, shown.reading?.noChain, shown.reading?.cap], [null, "never_read", null]);
      const [told] = kindsTold(w.acquiring, await w.as("ann"), [drawing]);
      assert.deepEqual(told !== null && typeof told === "object" && told.format, { format: null, unread: "rtf" });
      assert.equal(await w.refused("ann", readText, { document: drawing, from: null, limit: 9 }), "text_not_read");
      const items = await w.items("ann");
      assert.deepEqual(
        items.map(({ summary, detail }) => [summary.code, detail.code]),
        [["not_read", "stopped_short"]],
      );
      assert.deepEqual(await w.items("bo"), []);
      const zip = await w.read(container({ "a.txt": "one" }), { name: "a.zip", mediaType: "application/zip" });
      assert.deepEqual(await w.stands(zip), { text: "not_read", why: { why: "archive" } });
      assert.equal((await w.items("ann")).length, 1);
      const [first] = readingsAfter(w.acquiring, null, 10).readings;
      assert.equal(first?.reading, null);
    },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a document refused whole is asked for again, waits, and is refused once more": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("{\\rtf1 A letter.}", { mediaType: "application/rtf" });
    const documents = [{ document, what: { again: "whole" } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    const [asked] = await w.done("ann", readAgain, { documents, seen, reason: "a reader may have come" });
    assert.deepEqual(asked?.outcome.ok && asked.outcome.value.state.text, "waiting");
    assert.deepEqual(asked?.outcome.ok && asked.outcome.value.again?.reason, "a reader may have come");
    await w.settle();
    const after = await w.shown(document);
    assert.deepEqual([after.state.text, after.again], ["not_read", null]);
    assert.equal((await w.done("ann", readingsOf, { document, ...page })).items.length, 2);
  },
  "a call that names no member's session reads and keeps nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("Words.\n");
    const away = await w.as("away");
    assert.equal(textStatesOf(w.acquiring, away, [document])[0]?.state.text, "read");
    assert.equal(
      value(passageText(w.acquiring, away, document, { kind: "document", ref: "the document" })).parts.length,
      1,
    );
    assert.equal(await w.atDoor("scheduler", "text_of", { document }), "class_refused");
  },
});
