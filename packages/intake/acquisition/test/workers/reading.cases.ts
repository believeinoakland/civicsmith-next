import assert from "node:assert/strict";
import { openOriginal, releaseHold, standingHolds, useOf } from "@civicsmith/intake-file-safety";
import { contentOf, interpretCited, interpretedParts } from "@civicsmith/intake-interpretation";
import { type TextHeld, textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { registerWorkOrder } from "../../contract.ts";
import { pdfOf, zipOf } from "./files.ts";
import { DAY, HOUR, MINUTE, TIPS, type World, world } from "./world.ts";

const heldOf = (w: World, document: Id<string>) => textsHeld(w.text, w.whole, [document])[0] ?? null;
function readOf(w: World, document: Id<string>): TextHeld {
  const held = heldOf(w, document);
  return typeof held === "object" && held !== null ? held : assert.fail(`nothing is held: ${held}`);
}
/** Paragraphs enough for several pieces, each of two megabytes at most, and each of its own words. */
const textOf = (paragraphs: number): string =>
  Array.from({ length: paragraphs }, (_, n) => `Paragraph ${n} ${"of the record ".repeat(75)}`).join("\n\n");
const LONG = 2600;
/** That a text of so many paragraphs is read whole, each unit once, and that nothing is left of the work. */
const isWhole = (w: World, document: Id<string>, paragraphs: number): void => {
  assert.deepEqual([readOf(w, document).stands, readOf(w, document).complete], ["read", "whole"]);
  const words = w.found(document);
  assert.deepEqual([words.length, new Set(words).size], [paragraphs, paragraphs]);
  assert.deepEqual([w.rowsOf("work").length, w.rowsOf("saved").length], [0, 0]);
};

export const Cases = casesObject({
  // canon:dr9exe — From capture to reading
  // canon:arfq6z — What each level's looks record
  "a document released for use is read to its end, once, and the log says so": async (state, env) => {
    const w = await world(state, env);
    const text = await w.bring("The council met.\n\nIt adjourned.");
    const pages = await w.bring(pdfOf([{ lines: ["The first page."] }, { lines: ["The second page."] }]));
    assert.deepEqual(w.found(text), ["The council met.", "It adjourned."]);
    assert.equal(w.found(pages).length, 2);
    for (const document of [text, pages]) assert.equal(readOf(w, document).complete, "whole");
    const reading = readOf(w, text).reading;
    assert.equal(reading.build, "program-1");
    await w.pass(2 * DAY);
    assert.equal(readOf(w, text).reading.reading, reading.reading);

    const { entries } = await w.done("ann", readFrontier, { level: "content", part: "looked", after: null, limit: 10 });
    const looks = entries.items.map((one) => {
      const { latest: look, known } = one as unknown as {
        latest: { state: string; detail: object; authority: { kind: string } };
        known: object[];
      };
      return { state: look.state, by: look.authority.kind, detail: look.detail, channels: known.length };
    });
    const detail = { code: "text_indexed", values: { stands: "whole" } };
    const indexed = { state: "present", by: "derivation", detail, channels: 1 };
    assert.deepEqual(looks, [indexed, indexed]);
  },
  // canon:wcnrqy — The frontier is the list of the next repairs
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "while nothing can be landed no document is read; each is known as held to whoever may see it, and read once it can be":
    async (state, env) => {
      const w = await world(state, env, { reads: false });
      const document = await w.bring("The council met.", { limitedTo: [TIPS] });
      assert.equal(heldOf(w, document), "waiting");
      const unread = async (who: "bo" | "cy") =>
        (await w.done(who, readFrontier, { level: "content", part: "not_looked", after: null, limit: 10 })).entries
          .items.length;
      assert.deepEqual([await unread("bo"), await unread("cy")], [1, 0]);
      w.listen();
      await w.once();
      assert.deepEqual(w.found(document), ["The council met."]);
    },
  // canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  "the cells of a part are given once the first of its document's text has landed, and its names wait for the last":
    async (state, env) => {
      const w = await world(state, env, { reads: false });
      const rows = Array.from({ length: 3000 }, (_, n) => `Fund ${n} ${"of the record ".repeat(75)},${n}`);
      const document = await w.bring(`Fund,Amount\n${rows.join("\n")}\n`, {
        name: "funds.csv",
        mediaType: "text/csv",
      });
      const part = { kind: "sheet-range", ref: "A1:B2", sheet: "csv", range: "A1:B2" } as never;
      const cited = { document, part, finding: "FIND-2026-aaaaaaaaaaaaaaaa" as Id<string> };
      assert.equal((await interpretCited(w.interpreting, w.whole, cited)).ok, true);
      await w.settle();
      assert.equal(heldOf(w, document), "waiting");
      let batches = 0;
      w.meanwhile.indexes = () => {
        batches += 1;
        if (batches > 1) throw new Error("the index was cut off");
      };
      w.listen();
      await w.settle();
      assert.equal(readOf(w, document).stands, "landing");
      const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
      const stands = Object.fromEntries((items[0]?.kinds ?? []).map((one) => [one.kind, one.state]));
      assert.deepEqual(stands.cells, { stands: "done", found: 4, resolved: null });
      assert.deepEqual(stands.names, { stands: "waiting" });
    },
  // canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
  "a kind with no reader, an archive and a damaged file are refused whole, each told why": async (state, env) => {
    const w = await world(state, env);
    const rich = await w.bring("{\\rtf1\\ansi The council met.}");
    const archive = await w.bring(zipOf({ "one.txt": "one", "two.txt": "two" }));
    const damaged = await w.bring(`%PDF-1.4\n${"nothing here ".repeat(20)}`);
    const why = [rich, archive, damaged].map((document) => readOf(w, document));
    assert.deepEqual(
      why.map(({ stands, why: one }) => [stands, one?.why]),
      [
        ["refused", "no-reader"],
        ["refused", "archive"],
        ["refused", "refused"],
      ],
    );
    assert.equal(why[0]?.reading.profile.format.unread, "rtf");
    assert.equal(w.rowsOf("work").length, 0);
  },
  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  "one held out of use is not read, and one that goes out of use later leaves the index": async (state, env) => {
    const w = await world(state, env);
    w.meanwhile.isScanned = false;
    const document = await w.bring("The council met.");
    assert.deepEqual([heldOf(w, document), w.index.order.size], ["held", 0]);
    w.meanwhile.isScanned = true;
    await w.pass(DAY);
    const { reading } = readOf(w, document).reading;
    assert.equal(w.index.current.get(document), reading);

    w.threats.set(w.digests.get(document) ?? "", ["Eicar"]);
    await w.pass(40 * DAY);
    assert.equal(useOf(w.safety, w.whole, document, null).ok, true);
    assert.deepEqual([heldOf(w, document), w.index.current.get(document)], ["held", null]);
  },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a document whose bytes were altered gives nothing it was read of, and is read from its start once they are sound":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("The council met.");
      const before = readOf(w, document).reading.reading;
      await w.alter(document);
      await w.settle();
      assert.deepEqual([heldOf(w, document), w.index.units.size], ["held", 0]);
      await w.mend(document);
      await w.settle();
      assert.deepEqual(w.found(document), ["The council met."]);
      assert.notEqual(readOf(w, document).reading.reading, before);
    },
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  "a document that turns out to be a register's file has its text cleared": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("vendor one\n\nvendor two");
    assert.equal(w.index.units.size, 2);
    w.registers.add(document);
    await w.bring("vendor one\n\nvendor two", {}, "bo");
    assert.deepEqual([heldOf(w, document), w.index.units.size], ["register_rows", 0]);
    assert.equal(w.rowsOf("work").length, 0);
  },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file the storage does not give is asked for three times within the hour, each wait longer, and then stated":
    async (state, env) => {
      const w = await world(state, env);
      let [asked, started] = [0, 0];
      const tries: number[] = [];
      w.meanwhile.reads = () => {
        if (w.rowsOf("work").length === 0) return;
        asked += 1;
        started ||= w.clock.now();
        tries.push((w.clock.now() - started) / MINUTE);
        w.lost.add([...w.digests.values()].at(-1) ?? "");
      };
      const document = await w.bring("The council met.");
      assert.equal(heldOf(w, document), "waiting");
      await w.pass(HOUR);
      const [first = 0, second = 0, third = 0] = tries;
      assert.equal(asked, 3);
      assert.ok(second - first > 0 && third - second > second - first && third < 60, `tried at ${tries}`);
      const { stands, why } = readOf(w, document);
      assert.deepEqual([stands, why], ["refused", { why: "reader-failed", code: "files_unavailable" }]);
    },
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "a long text lands in pieces, and one cut short in the midst of a batch goes on with the same words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    let batches = 0;
    w.meanwhile.indexes = () => {
      batches += 1;
      if (batches === 3 || batches === 9) throw new Error("the index was cut off");
    };
    const document = await w.bring(textOf(LONG));
    const part = readOf(w, document);
    assert.deepEqual([part.stands, part.complete], ["landing", null]);
    assert.equal(w.found(document).length, 512);
    await w.pass(HOUR);
    isWhole(w, document, LONG);
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a reading that can land no further ends with what had landed, and what is missing is told": async (state, env) => {
    const w = await world(state, env);
    let batches = 0;
    w.meanwhile.indexes = () => {
      batches += 1;
      if (batches > 9) throw new Error("the index takes no more");
    };
    const document = await w.bring(textOf(LONG));
    await w.pass(HOUR);
    const { complete, stands } = readOf(w, document);
    assert.deepEqual([stands, complete], ["read", "partial"]);
    const landed = w.found(document).length;
    assert.ok(landed > 256 && landed < LONG, `${landed} have landed`);
    assert.equal(w.rowsOf("work").length, 0);
  },
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a reading whose saved state no longer reads is begun again, and what landed is told until it has come as far":
    async (state, env) => {
      const w = await world(state, env);
      let batches = 0;
      w.meanwhile.indexes = () => {
        batches += 1;
        if (batches === 9) throw new Error("the index was cut off");
      };
      const document = await w.bring(textOf(LONG));
      const landed = w.found(document).length;
      assert.ok(landed > 256 && landed < LONG, `${landed} have landed`);
      w.spoil();
      await w.pass(HOUR);
      isWhole(w, document, LONG);
    },
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "a reading whose document goes out of use in the midst stops, and goes on from there once it is back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paragraphs = 4400;
    const file = (document: Id<string>) => ({ document, file: null });
    w.meanwhile.reads = async () => {
      const [work] = w.rowsOf("work");
      if (Number(work?.progress_read ?? 0) === 0) return;
      w.meanwhile.reads = () => undefined;
      w.threats.set([...w.digests.values()][0] ?? "", ["Eicar"]);
      w.clock.advance(8 * DAY);
      await openOriginal(w.safety, await w.as("ann"), file(work?.document as Id<string>), []);
    };
    const document = await w.bring(textOf(paragraphs));
    const landed = w.index.units.size;
    assert.deepEqual([heldOf(w, document), w.index.current.get(document)], ["held", null]);
    assert.ok(landed > 0 && landed < paragraphs, `${landed} have landed`);
    w.threats.clear();
    const { items } = await w.done("ann", standingHolds, { after: null, limit: 10 });
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: items[0]?.hold ?? "", reason: "It is a file of paragraphs." });
    await w.settle();
    isWhole(w, document, paragraphs);
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a run the platform ended is gone on with once its claim is over, and writes nothing should it come back": async (
    state,
    env,
  ) => {
    const cut = await world(state, env);
    const paragraphs = 4400;
    let release: () => void = () => undefined;
    const isCut = new Promise<void>((cutOff) => {
      cut.meanwhile.reads = () => {
        if (Number(cut.rowsOf("work")[0]?.progress_read ?? 0) === 0) return;
        cutOff();
        return new Promise<void>((resolve) => {
          release = resolve;
        });
      };
    });
    // The call never comes back to whoever made it, as one that the platform ended.
    void cut.bring(textOf(paragraphs));
    await isCut;
    const [document] = [...cut.digests.keys()] as [Id<string>];
    assert.equal(readOf(cut, document).stands, "landing");
    const w = await world(state, env, { afterwards: cut });
    await w.once();
    assert.equal(readOf(w, document).stands, "landing", "the claim is another run's");
    await w.pass(HOUR);
    isWhole(w, document, paragraphs);
    const { reading } = readOf(w, document).reading;
    release();
    await new Promise((resolve) => setTimeout(resolve, 0));
    isWhole(w, document, paragraphs);
    assert.equal(readOf(w, document).reading.reading, reading);
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a document whose kind's reader fails at every try is read all the same, and says that it failed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.meanwhile.judges = () => {
      const [row] = w.rowsOf("work");
      if (row !== undefined && row.progress_total !== null && row.progress_read === row.progress_total)
        throw new Error("the profiles do not read");
    };
    const agenda = "CITY COUNCIL\n\nMeeting Agenda\n\nSubject: Street paving\n\nRecommendation: Receive\n\n25-0457";
    const document = await w.bring(agenda);
    assert.equal(readOf(w, document).stands, "landing");
    await w.pass(HOUR);
    assert.equal(readOf(w, document).complete, "whole");
    const { why } = await w.done("ann", contentOf, { document, after: null, limit: 10 });
    assert.equal(why, "reader_failed");
  },
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "what serves an open gap is read before an aspiration, and that before what waited longest; past a day all give way":
    async (state, env) => {
      const w = await world(state, env, { reads: false });
      const long = await w.bring("This has waited for days.");
      await w.pass(2 * DAY);
      const plain = await w.bring("Nothing rests on this.");
      const wished = await w.bring("An aspiration rests on this.");
      const gap = await w.bring("A gap waits for this.");
      const serves = new Map([
        [wished, "aspiration"],
        [gap, "objective_gap"],
      ] as const);
      assert.equal(registerWorkOrder(w.acquiring, (document) => serves.get(document) ?? null).ok, true);
      assert.equal(registerWorkOrder(w.acquiring, () => null).ok, false);
      w.listen();
      await w.settle();
      assert.deepEqual([...w.index.order], [long, gap, wished, plain]);
    },
});
