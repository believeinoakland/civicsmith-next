import assert from "node:assert/strict";
import { objectForUse, openOriginal } from "@civicsmith/intake-file-safety";
import { unreadOf } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type RereadWhat, textOf, textStatesOf } from "../../contract.ts";
import { pdfOf, SCAN } from "./files.ts";
import { ENDED, ocrStandIn } from "./workers.ts";
import { DAY, HOUR, MINUTE, TIPS, type World, world } from "./world.ts";

const WHOLE: RereadWhat = { again: "whole" };
const PAGES = (...pages: number[]): RereadWhat => ({ again: "pages", pages });
/** Paragraphs enough for several pieces. */
const LONG = Array.from({ length: 2600 }, (_, n) => `Paragraph ${n} ${"of the record ".repeat(75)}`).join("\n\n");
/** Where a text stands and what holds it up; and what is asked of it, and what holds that up. */
async function stands(w: World, document: Id<string>) {
  const { again, state } = await w.standing(document);
  const why = "stalled" in state ? (state.stalled?.code ?? null) : "why" in state ? state.why : null;
  return [state.text, why, again?.what ?? null, again?.stalled?.code ?? null];
}

export const Cases = casesObject({
  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "every step of a text, from its capture to its reading, and as it is read again": async (state, env) => {
    const w = await world(state, env, { reads: false });
    w.meanwhile.isScanned = false;
    const document = await w.bring(LONG, { limitedTo: [TIPS] });
    const { reading, state: held } = await w.standing(document);
    assert.deepEqual([held.text, reading], ["held", null]);
    w.meanwhile.isScanned = true;
    await w.pass(DAY);
    assert.deepEqual(await stands(w, document), ["waiting", "text_index_absent", null, null]);
    let batches = 0;
    w.meanwhile.indexes = () => {
      batches += 1;
      if (batches === 1 || batches > 9) throw new Error("the index was cut off");
    };
    w.listen();
    await w.once();
    assert.deepEqual(await stands(w, document), ["waiting", "program_failed", null, null]);
    await w.pass(3 * MINUTE);
    const { reading: landed, state: coming } = await w.standing(document);
    if (coming.text !== "reading") return assert.fail(coming.text);
    assert.deepEqual([coming.stalled?.code, coming.progress.about, landed === null], ["program_failed", null, false]);
    assert.ok(coming.progress.read > 0 && coming.progress.read < (coming.progress.total ?? 0));
    w.meanwhile.indexes = () => undefined;
    await w.pass(HOUR);
    assert.deepEqual(await stands(w, document), ["read", null, null, null]);
    const { reading: first } = await w.standing(document);

    // A reading again whose saved state no longer reads is begun from its start, and the one held is told meanwhile.
    w.meanwhile.reads = () => void w.lost.add(w.digests.get(document) ?? "");
    await w.askAgain("bo", [{ document, what: WHOLE }]);
    assert.deepEqual(await stands(w, document), ["read", null, "whole", null]);
    await w.settle();
    assert.deepEqual(await stands(w, document), ["read", null, "whole", "files_unavailable"]);
    w.meanwhile.reads = () => undefined;
    w.lost.clear();
    w.spoil();
    await w.pass(3 * MINUTE);
    const { reading: second } = await w.standing(document);
    assert.deepEqual(await stands(w, document), ["read", null, null, null]);
    assert.notEqual(second?.reading, first?.reading);

    // It is told to whoever may see it, the assistant among them, and is nothing to anybody else.
    assert.equal((await w.standing(document, "assistant")).state.text, "read");
    const unseen = await w.ask("cy", textOf, { document });
    assert.equal(unseen.ok ? null : unseen.code, "document_unknown");
    const [seen, other] = textStatesOf(w.acquiring, await w.as("bo"), [document, "INFO-2026-none" as Id<string>]);
    assert.deepEqual([seen?.state.text, other], ["read", null]);

    w.registers.add(document);
    assert.deepEqual(await stands(w, document), ["register_rows", null, null, null]);
    w.registers.clear();
    w.threats.set(w.digests.get(document) ?? "", ["Eicar"]);
    await w.pass(8 * DAY);
    const out = await w.standing(document);
    assert.deepEqual([out.state.text, out.reading, out.better], ["held", null, []]);
  },
  // canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
  "one refused whole waits as it is asked for again, and is refused once more": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("{\\rtf1\\ansi The council met.}");
    const refused = ["not_read", { why: "no-reader", format: "rtf" }, null, null];
    assert.deepEqual(await stands(w, document), refused);
    await w.askAgain("ann", [{ document, what: WHOLE }]);
    assert.deepEqual(await stands(w, document), ["waiting", null, "whole", null]);
    await w.settle();
    assert.deepEqual(await stands(w, document), refused);
  },
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a reading whose end can't be written stands still, is tried once a day, and ends on the day it can": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.meanwhile.changes = () => {
      throw new Error("the listener takes nothing");
    };
    const document = await w.bring("The council met.");
    await w.pass(2 * HOUR);
    const { state: still } = await w.standing(document);
    if (still.text !== "reading") return assert.fail(still.text);
    assert.equal(still.stalled?.code, "program_failed");
    const wait = Date.parse(still.stalled?.next ?? "") - w.clock.now();
    assert.ok(wait > 20 * HOUR && wait < DAY, `tried again in ${wait}`);
    w.meanwhile.changes = () => undefined;
    await w.pass(DAY);
    assert.deepEqual(await stands(w, document), ["read", null, null, null]);
  },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a request for some pages goes on as one for the whole once the bytes were altered and are sound again": async (
    state,
    env,
  ) => {
    let isOut = true;
    const w = await world(state, env, { ...ocrStandIn(() => (isOut ? ENDED : null)) });
    const document = await w.bring(pdfOf([{ lines: ["Page 0 by itself."] }, SCAN]));
    await w.pass(HOUR);
    await w.askAgain("bo", [{ document, what: PAGES(1) }]);
    await w.settle();
    assert.equal((await stands(w, document))[2], "pages");
    await w.alter(document);
    await w.settle();
    assert.deepEqual((await stands(w, document)).slice(0, 3), ["held", "file_altered", "whole"]);
    isOut = false;
    await w.mend(document);
    await w.settle();
    assert.deepEqual(await stands(w, document), ["read", null, null, null]);
    assert.equal((await w.itemsFor("bo"))[0]?.summary.code, "read_whole");
  },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a document whose stored file was cut short is held as altered once it is asked for again, and its run ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("The council met.\n\nIt adjourned.");
    const stored = await objectForUse(w.safety, w.whole, document, null);
    await env.FILES.put(stored.ok ? stored.value.key : assert.fail(stored.code), "The council");
    await w.askAgain("ann", [{ document, what: WHOLE }]);
    await w.settle();
    assert.deepEqual((await stands(w, document)).slice(0, 2), ["held", "file_altered"]);
  },
  "a request that waits as the bytes are altered under a hold ends as one of altered bytes does, once it is released":
    async (state, env) => {
      let isOut = true;
      const w = await world(state, env, { ...ocrStandIn(() => (isOut ? ENDED : null)) });
      const chart = { lines: ["Spending by year."], pictures: [[72, 420, 540, 700]] } as const;
      const [one, other] = [await w.bring(pdfOf([chart])), await w.bring(pdfOf([{ lines: ["Page 0."] }, SCAN]))];
      await w.pass(HOUR);
      await w.askAgain("ann", [{ document: one, what: { again: "pictures", pictures: "unread" } }]);
      await w.once();
      await w.askAgain("bo", [{ document: other, what: PAGES(1) }]);
      for (const document of [one, other]) w.threats.set(w.digests.get(document) ?? "", ["Eicar"]);
      w.clock.advance(8 * DAY);
      for (const document of [one, other])
        await openOriginal(w.safety, await w.as("ann"), { document, file: null }, []);
      await w.pass(MINUTE);
      for (const document of [one, other]) {
        assert.deepEqual((await stands(w, document)).slice(0, 2), ["held", "scan_hold"]);
        await w.alter(document);
      }
      await w.settle();
      isOut = false;
      for (const document of [one, other]) await w.mend(document);
      assert.deepEqual((await stands(w, one)).slice(0, 2), ["held", "scan_hold"]);
      await w.release();
      await w.settle();
      for (const document of [one, other]) assert.deepEqual(await stands(w, document), ["read", null, null, null]);
      assert.equal((await w.itemsFor("ann")).find(({ subject }) => subject.id === one)?.detail.code, "stopped_short");
      assert.equal((await w.itemsFor("bo"))[0]?.summary.code, "read_whole");
    },
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "once a team's copy is put back, what was being read for the first time is read from its start, and each request is gone":
    async (state, env) => {
      let asked = 0;
      const ocr = ocrStandIn(({ page }) => {
        asked += 1;
        return page < given ? null : ENDED;
      });
      // How many pages the worker gives; the others end it.
      let given = 0;
      const w = await world(state, env, ocr);
      const whole = await w.bring("The council met.");
      ocr.isThere = false;
      const pages = await w.bring(pdfOf([SCAN, SCAN]));
      await w.pass(HOUR);
      ocr.isThere = true;
      given = 1;
      w.meanwhile.reads = () => void w.lost.add(w.digests.get(whole) ?? "");
      await w.askAgain("bo", [
        { document: whole, what: WHOLE },
        { document: pages, what: PAGES(0, 1) },
      ]);
      await w.settle();
      let batches = 0;
      w.meanwhile.indexes = () => {
        batches += 1;
        if (batches === 9) throw new Error("the index was cut off");
      };
      const first = await w.bring(LONG);
      const texts = await Promise.all([whole, pages, first].map((document) => stands(w, document)));
      assert.deepEqual(
        texts.map(([text, , what]) => [text, what]),
        [
          ["read", "whole"],
          ["read", "pages"],
          ["reading", null],
        ],
      );
      const { reading: before } = await w.standing(whole);

      w.meanwhile.reads = () => undefined;
      w.lost.clear();
      asked = 0;
      w.putBack();
      assert.deepEqual(await stands(w, first), ["waiting", null, null, null]);
      await w.pass(HOUR);
      for (const document of [whole, pages, first])
        assert.deepEqual(await stands(w, document), ["read", null, null, null]);
      assert.equal((await w.standing(whole)).reading?.reading, before?.reading);
      assert.equal(w.found(first).length, 2600);
      const unread = async () =>
        (await w.done("ann", unreadOf, { document: pages, after: null, limit: 9 })).items.map((item) =>
          item.of === "page" ? item.page : item.of,
        );
      assert.deepEqual([await unread(), asked, w.rowsOf("work").length], [[1], 0, 0]);
      assert.deepEqual(await w.itemsFor("bo"), []);
      given = 2;
      await w.askAgain("bo", [{ document: pages, what: PAGES(1) }]);
      await w.settle();
      assert.deepEqual(await unread(), []);
    },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged as it is being read leaves nothing of its work, and no reading comes back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("The council met.");
    w.meanwhile.reads = () => void w.lost.add(w.digests.get(document) ?? "");
    await w.askAgain("ann", [{ document, what: WHOLE }]);
    await w.settle();
    assert.equal(w.rowsOf("work").length, 1);
    const ground = { ground: "confidential" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It was given in confidence." });
    await w.pass(DAY);
    for (const table of ["work", "saved", "told", "rests"]) assert.deepEqual(w.rowsOf(table), [], table);
    const gone = await w.ask("ann", textOf, { document });
    assert.equal(gone.ok ? null : gone.code, "document_unknown");
  },
});
