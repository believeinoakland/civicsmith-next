import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { digestsOf, holdersOf } from "@civicsmith/intake-capture";
import { whyBroughtIn } from "@civicsmith/intake-review";
import { keptFrom, TEXT_PACKAGE } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { askHold } from "@civicsmith/kernel-store";
import {
  correctRegister,
  type ListedRegister,
  registers as listRegisters,
  registerRead,
} from "@civicsmith/slice-register-list";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, keptOf as keptTextsOf, MINE, SCHEDULER, value } from "@civicsmith/world";
import {
  type FileSettled,
  filterFor,
  forgetNamedWords,
  keepRows,
  keptOf,
  markRows,
  noteRead,
  partStands,
  REGISTERS_PACKAGE,
  type ReadingId,
  type RegisterRead,
  readRow,
  rowsBetween,
  rowsMeeting,
  rowsOfReading,
  searchRegisters,
  setAgainstHeld,
  settleFile,
  sourceFileOf,
} from "../../contract.ts";
import { ADA, BEN, CID, countsOf, csv, did, filesOf, NONE, rowNamed, told, written } from "./support.ts";
import {
  arrive,
  brought,
  COLUMNS,
  captureOf,
  dayOf,
  EVERY,
  importsOf,
  inOne,
  keepOf,
  listOf,
  named,
  PART,
  profilesOf,
  type Reading,
  reads,
  registersOf,
  scannerOf,
  textOf,
  world,
  zipOf,
} from "./world.ts";

export const Cases = casesObject({
  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a later file changes, adds and ends rows, and each is told once": async (state, env) => {
    const w = world(state, env);
    const keptTexts = keptTextsOf(w);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    assert.deepEqual(countsOf(first), { ...NONE, added: 2 });
    assert.deepEqual(
      keptOf(registersOf(w), first.reading).files.map(({ stands }) => stands),
      ["ready"],
    );
    const ada = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual(ada.latest.cells[1]?.read, { amount: "100", currency: "CAD" });
    assert.deepEqual(ada.standing, { standing: "stands" });

    const second = await reads(w, read, csv("Ada Lane,120.00,F-1", CID));
    assert.deepEqual(countsOf(second), { ...NONE, added: 1, changed: 1, gone: 1 });
    const [changed] = await did(w, second, "changed");
    assert.equal(changed?.row.row, ada.row);
    assert.deepEqual([written(changed?.row.latest ?? null), written(changed?.before ?? null)], ["120.00", "100.00"]);
    assert.equal(changed?.row.versions, 2);
    const [gone] = await did(w, second, "gone");
    assert.equal(gone?.row.standing.standing, "gone");
    assert.deepEqual(told(w).toSorted(), ["changed", "gone"]);

    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const [document] = keptOf(registersOf(w), second.reading).files.map((one) => String(one.document));
    // The file kept last has the headings, Cid's row, which is new, and then Ada's.
    const isAda = (place: Extent) => place.kind === "sheet-range" && place.range.endsWith("3");
    keptTexts.texts = () => (one) => (one === document ? isAda : null);
    const ofAda = { registers: [read.register], filter: { ...EVERY, names: ["Ada Lane"] } };
    const search = { ...ofAda, standing: false, order: "as_filed", after: null, limit: 9 } as const;
    // Whoever is no member: the assistant waits for the assisted part.
    const nobody = { unsigned: "bo" };
    assert.equal(await w.refused(nobody, searchRegisters, search), "not_a_session");
    const every = await w.done(nobody, searchRegisters, { ...search, filter: EVERY });
    assert.deepEqual(
      [every.items.map(({ latest }) => written(latest, 0)).toSorted(), every.membersOnly],
      [["Ben Stone", "Cid Moor"], true],
    );
    const versions = await w.done(nobody, readRow, { row: ada.row, after: null, limit: 9 });
    assert.deepEqual(
      versions.items.map((one) => [written(one), one.membersOnly]),
      [
        [undefined, true],
        ["100.00", undefined],
      ],
    );
    // The version kept is alone on the first page, and the one given is reached past it.
    const paged = await w.done(nobody, readRow, { row: ada.row, after: null, limit: 1 });
    const beyond = await w.done(nobody, readRow, { row: ada.row, after: paged.next, limit: 1 });
    assert.deepEqual([paged.items[0]?.membersOnly, written(beyond.items[0] ?? null)], [true, "100.00"]);
    const [last, before] = (await filesOf(w, read)).map(({ file }) => file);
    const pair = { first: String(before), second: String(last), after: null, limit: 9 };
    assert.equal(await w.refused(nobody, rowsBetween, { ...pair, which: "changed" }), "not_a_session");
    assert.equal((await w.done(nobody, rowsBetween, { ...pair, which: "added" })).items.length, 1);
    const run = await w.as({ ai: "bo", over: { kind: "project", item: "PROJ-1" as never } });
    const [asked] = value(await rowsOfReading(registersOf(w), run, second.reading, "changed", null, 9)).items;
    assert.deepEqual([asked?.row.latest.membersOnly, written(asked?.before ?? null)], [true, "100.00"]);
    assert.equal((await w.done("bo", searchRegisters, search)).items[0]?.latest.cells[1]?.written, "120.00");
    keptTexts.texts = () => () => null;

    // Read again as it is, it moves nothing; and Ben's row comes back as it was.
    assert.deepEqual(countsOf(await reads(w, read, csv("Ada Lane,120.00,F-1", CID))), { ...NONE, held: 3 });
    assert.deepEqual(countsOf(await reads(w, read, csv("Ada Lane,120.00,F-1", CID, BEN))), { ...NONE, held: 3 });
    assert.deepEqual(told(w).slice(2), ["came_back"]);
    assert.equal((await rowNamed(w, first, "Ben Stone")).standing.standing, "stands");
    assert.deepEqual(
      (await filesOf(w, read)).map(({ order }) => order),
      ["last", "earlier", "earlier", "earlier"],
    );
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  "a text declared from one row keeps that row alone, and one from the file it came in keeps them all": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const keptTexts = keptTextsOf(w);
    const read = await named(w);
    const source = await brought(w, csv(ADA, BEN));
    const { reading } = await reads(w, read, csv(ADA, BEN), { document: source });
    const [kept] = keptOf(registersOf(w), reading).files.map((one) => String(one.document));
    const search = { registers: [read.register], filter: EVERY, standing: false, order: "as_filed" } as const;
    const ask = { ...search, after: null, limit: 9 };
    const isLast = (place: Extent) => place.kind === "sheet-range" && place.range.endsWith("3");
    keptTexts.texts = () => (one) => (one === kept ? isLast : null);
    const given = await w.done({ unsigned: "bo" }, searchRegisters, ask);
    assert.deepEqual([given.items.length, given.membersOnly], [1, true]);
    keptTexts.texts = () => (one) => (one === source ? isLast : null);
    assert.equal(await w.refused({ unsigned: "bo" }, searchRegisters, ask), "not_a_session");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a row is kept by its own place, and by every document that has its file, held or gone, and by nothing beside them":
    async (state, env) => {
      const w = world(state, env);
      const keptTexts = keptTextsOf(w);
      const read = await named(w);
      const file = csv(ADA, BEN);
      const ofNames = (names: readonly string[]) => ({ ...EVERY, names }) as typeof EVERY;
      const at = { on: "2024-01-01" };
      /** Nothing says that this one has the file but that it was read from it. */
      const first = await brought(w, "an archive that nobody opened");
      // One that a project alone sees, and an open one.
      const second = await brought(w, file, [MINE]);
      const byItself = await brought(w, file);
      const sold = await brought(w, "a standard that is sold");
      const adas = await reads(w, read, file, { ...at, document: first, filter: ofNames(["Ada Lane"]) });
      const bens = await reads(w, read, file, { ...at, document: byItself, filter: ofNames(["Ben Stone"]) });
      const [ada, ben] = [adas, bens].map(({ kept }) => String(kept?.document));
      const ask = { registers: [read.register], filter: EVERY, standing: false, order: "as_filed" } as const;
      /** Whose rows are given to whoever is no member, where a text is declared from a document. */
      const given = async (from: string | undefined, isIn: (place: Extent) => boolean = () => true) => {
        keptTexts.texts = () => (one) => (one === from ? isIn : null);
        const found = await w.ask({ unsigned: "bo" }, searchRegisters, { ...ask, after: null, limit: 9 });
        keptTexts.texts = () => () => null;
        if (!found.ok) return found.code;
        const { items, membersOnly } = found.value;
        return [...items.map(({ latest }) => written(latest, 0)), ...(membersOnly ? ["and more"] : [])];
      };
      const isRow = (place: Extent) => place.kind === "sheet-range" && place.range.endsWith("2");
      const same = async () => {
        assert.deepEqual(await given(ada, isRow), ["Ben Stone", "and more"]);
        assert.deepEqual(await given(ben), ["Ada Lane", "and more"]);
        assert.deepEqual(await given(sold), ["Ada Lane", "Ben Stone"]);
      };
      // By being held, the second copy keeps nothing; nor does an archive, one that a project alone sees or an open one.
      await same();
      const files = { "gifts.csv": file, "standard.txt": "a standard that is sold" };
      const hidden = await brought(w, zipOf(files), [MINE]);
      const open = await brought(w, zipOf({ ...files, "a.txt": "another" }));
      await w.pass(HOUR);
      await same();
      const having = [first, byItself, second, hidden, open];
      for (const one of having) assert.equal(await given(one), "not_a_session");

      const expunged = async (document: string) => {
        await w.done("ann", expungeDocument, {
          document,
          ground: { ground: "confidential" },
          reason: "It was given so.",
        });
        await w.settle();
      };
      const table = (name: string) => JSON.stringify(state.storage.sql.exec(`SELECT * FROM corpus__${name}`).toArray());
      for (const one of having) await expunged(one);
      await w.pass(HOUR);
      // In a team's copy put back, too, where what never leaves has no row.
      for (const isBack of [false, true]) {
        if (isBack)
          for (const [owner, { tables }] of [
            ["slice_registers", REGISTERS_PACKAGE],
            ["intake_text", TEXT_PACKAGE],
          ] as const)
            for (const { name, exportClass } of tables)
              if (exportClass === "never") state.storage.sql.exec(`DELETE FROM corpus__${owner}__${name}`);
        await same();
        for (const one of having) assert.equal(await given(one), "not_a_session");
      }
      const kept = ["slice_registers__carrier", "slice_registers__kept_file", "intake_text__gone_line"].map(table);
      for (const one of having) assert.ok(!kept.join("").includes(one));

      // They go with the last document of the line, but where a text is declared still, and within a day once none is.
      const left = () => JSON.parse(table("intake_text__gone_line")).length;
      await expunged(String(ada));
      assert.ok(left() >= having.length);
      keptTexts.texts = () => (one) => (one === first ? () => true : null);
      for (const one of [String(ben), sold, await brought(w, "another")]) await expunged(one);
      await w.pass(25 * HOUR);
      assert.ok(left() >= having.length);
      keptTexts.texts = () => () => null;
      await w.pass(25 * HOUR);
      assert.equal(left(), 0);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a kept file and each document that is its file are kept by one another, wherever its rows were read from": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const keptTexts = keptTextsOf(w);
    const read = await named(w);
    const expunged = async (document: string) => {
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It was given so." });
      await w.settle();
    };
    const isRow = (place: Extent) => place.kind === "sheet-range" && place.range.endsWith("2");
    /** How much of each document is kept from whoever is no member, and whose rows they are given. */
    const told = async (from: string, isIn: (place: Extent) => boolean, ...asked: readonly string[]) => {
      keptTexts.texts = () => (one) => (one === from ? isIn : null);
      const keptIn = keptFrom(textOf(w), await w.as({ unsigned: "bo" }));
      const line = (n: number) => ({ kind: "sheet-range", ref: "", sheet: "csv", range: `A${n}:C${n}` }) as const;
      const parts = asked.map((one) => {
        const test = keptIn(one);
        return test === null ? "open" : test(line(3)) ? "whole" : test(line(2)) ? "a line" : "open";
      });
      const ask = { registers: [read.register], filter: EVERY, standing: false, order: "as_filed" } as const;
      const found = await w.ask({ unsigned: "bo" }, searchRegisters, { ...ask, after: null, limit: 9 });
      keptTexts.texts = () => () => null;
      return [parts, found.ok ? found.value.items.map(({ latest }) => written(latest, 0)).toSorted() : found.code];
    };
    const [DEE, EVE] = ["Dee Park,30.00,F-4", "Eve Rowe,20.00,F-5"];
    const documentOf = ({ kept }: Reading): string => String(kept?.document);
    const [ofAda, ofCid, ofDee] = [csv(ADA, BEN), csv(CID), csv(DEE, EVE)];

    // Read at its source, whole: the kept file has not the file's very bytes, or one line of it would be all.
    const ada = documentOf(await reads(w, read, ofAda, { on: "2024-01-01" }));
    assert.notEqual(digestsOf(captureOf(w).capturing, [ada]).get(ada), sha256(ofAda));
    const byItself = await brought(w, ofAda);
    // Read out of an archive after the file cut from it was expunged, and another beside it.
    const files = { "a.csv": ofCid, "b.txt": "a standard beside it" };
    const archive = await brought(w, zipOf(files));
    await w.pass(HOUR);
    const [cut, beside] = [await brought(w, files["a.csv"]), await brought(w, files["b.txt"])];
    for (const one of [cut, beside]) await expunged(one);
    const cid = documentOf(await reads(w, read, ofCid, { year: 2023, on: "2023-12-01", document: archive }));
    // Read out of an archive that is open.
    const others = { "c.csv": ofDee, "d.txt": "another beside it" };
    const second = await brought(w, zipOf(others));
    await w.pass(HOUR);
    const [filed, next] = [await brought(w, others["c.csv"]), await brought(w, others["d.txt"])];
    const dee = documentOf(await reads(w, read, ofDee, { year: 2022, on: "2022-12-01", document: second }));

    const [allButAda, allButCid, allButDee] = [
      ["Cid Moor", "Dee Park", "Eve Rowe"],
      ["Ada Lane", "Ben Stone", "Dee Park", "Eve Rowe"],
      ["Ada Lane", "Ben Stone", "Cid Moor"],
    ];
    const all = [...allButAda, "Ada Lane", "Ben Stone"].toSorted();
    const whole = () => true;
    const asBefore = async () => {
      assert.deepEqual(await told(byItself, isRow, ada, cid, dee), [["whole", "open", "open"], allButAda]);
      assert.deepEqual(await told(cut, whole, ada, cid, dee), [["open", "whole", "open"], allButCid]);
      assert.deepEqual(await told(beside, whole, ada, cid, dee), [["open", "open", "open"], all]);
      assert.deepEqual(await told(filed, whole, ada, cid, dee), [["open", "open", "whole"], allButDee]);
      assert.deepEqual(await told(next, whole, ada, cid, dee), [["open", "open", "open"], all]);
    };
    await asBefore();
    const [parts, given] = await told(ada, isRow, ada, byItself);
    assert.deepEqual([parts, given?.length], [["a line", "whole"], 4]);
    assert.deepEqual((await told(cid, whole, archive, ada))[0], ["whole", "open"]);
    assert.deepEqual((await told(dee, whole, filed, second, next))[0], ["whole", "whole", "open"]);
    for (const one of [byItself, filed, next]) await expunged(one);
    await asBefore();
    // The same file brought in again is known, and so is one line of what was kept of it.
    const again = await brought(w, ofAda);
    assert.deepEqual((await told(byItself, whole, again, ada))[0], ["whole", "whole"]);
    assert.deepEqual((await told(again, isRow, again, ada))[0], ["a line", "whole"]);
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "an earlier file takes its place in the middle, and moves nothing that is shown": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, BEN), { on: "2024-06-01" });
    const between = await reads(w, read, csv("Ada Lane,80.00,F-1", CID), { on: "2024-04-01" });
    assert.deepEqual(countsOf(between), { ...NONE, added: 1, held: 1, behind: 1 });
    const ada = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(ada.latest), ada.versions, ada.standing.standing], ["100.00", 3, "stands"]);
    const [behind] = await did(w, between, "behind");
    assert.deepEqual([written(behind?.behind ?? null), behind?.behind?.order], ["80.00", "earlier"]);
    // The file after it had Ben's row, and was read whole without Cid's.
    assert.equal((await rowNamed(w, first, "Ben Stone")).standing.standing, "stands");
    assert.equal((await rowNamed(w, between, "Cid Moor")).standing.standing, "gone");
    assert.deepEqual(told(w), []);
    assert.deepEqual(
      (await filesOf(w, read)).map(({ order }) => order),
      ["last", "earlier", "earlier"],
    );
  },

  // canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
  "a file of no known date stands out of order until a member dates it, and again once that is taken back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    const undated = await reads(w, read, csv("Ada Lane,120.00,F-1"), { on: null });
    assert.deepEqual(countsOf(undated), { ...NONE, held: 1, behind: 1 });
    const beside = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(beside.latest), beside.versions, beside.beside], ["100.00", 2, 1]);
    assert.deepEqual(told(w), []);

    const [, one] = await filesOf(w, read);
    assert.equal(one?.order, "out_of_order");
    const settle = (over: Partial<FileSettled>, reason: string | null = null) => ({
      file: String(one?.file),
      said: { covers: undated.file.data.covers, date: null, standing: null, ...over },
      reason,
    });
    const date = { on: dayOf("2024-06-01"), reason: "The clerk's list says so." };
    assert.equal(await w.refused("dee", settleFile, { ...settle({}), file: "file_none" }), "source_file_unknown");
    assert.equal(await w.refused("bo", settleFile, settle({}, "https://pay.example/find?q=ada")), "reason_malformed");
    const malformed = await w.ask("bo", settleFile, settle({ date: { ...date, on: dayOf("2024-06-31") } }));
    assert.deepEqual(malformed, { ok: false, code: "file_misstated", facts: [{ name: "field", code: "date" }] });

    const dated = await w.done("bo", settleFile, settle({ date }));
    assert.deepEqual([dated.order, dated.dated.dated, dated.confirmed?.by], ["last", "member", "bo"]);
    const later = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(later.latest), later.versions, later.beside], ["120.00", 2, 0]);
    assert.equal((await rowNamed(w, first, "Ben Stone")).standing.standing, "gone");
    assert.deepEqual(told(w).toSorted(), ["changed", "gone"]);

    await w.done("bo", settleFile, settle({ date: "withdrawn" }));
    const again = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(again.latest), again.beside], ["100.00", 1]);
    assert.equal((await rowNamed(w, first, "Ben Stone")).standing.standing, "stands");
    assert.deepEqual(told(w).slice(2).toSorted(), ["came_back", "changed"]);
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a file dated by its month alone keeps none out that is dated by its day": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const coarse = await reads(w, read, csv(ADA, BEN), { on: "2024-05" });
    const fine = await reads(w, read, csv("Ada Lane,120.00,F-1", CID), { on: "2024-05-14" });
    assert.deepEqual(
      (await filesOf(w, read)).map(({ order, dated }) => [order, dated.dated === "stated" && dated.words]),
      [
        ["last", "2024-05-14"],
        ["out_of_order", "2024-05"],
      ],
    );
    const ada = await rowNamed(w, coarse, "Ada Lane");
    assert.deepEqual([written(ada.latest), ada.versions, ada.beside], ["120.00", 2, 1]);
    assert.equal((await rowNamed(w, coarse, "Ben Stone")).standing.standing, "gone");
    assert.equal((await rowNamed(w, fine, "Cid Moor")).standing.standing, "stands");
    // The rows of the one that lost its place were moved with it, and the part can be read again.
    assert.ok(partStands(registersOf(w), read, PART, null));
  },

  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "files of two periods stand side by side, and a period corrected takes its rows along and back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-06-01" });
    const wrong = await reads(w, read, csv("Ada Lane,900.00,F-1", CID), { on: "2025-06-01", year: 2025 });
    assert.deepEqual(countsOf(wrong), { ...NONE, added: 2 });
    assert.equal((await rowNamed(w, first, "Ben Stone")).standing.standing, "stands");
    assert.deepEqual(told(w), []);

    const [file] = await filesOf(w, read);
    const corrected = (covers: FileSettled["covers"]) => ({
      file: String(file?.file),
      said: { covers, date: null, standing: null },
      reason: null,
    });
    const other = (await did(w, wrong, "added")).map(({ row }) => row.row);
    const settled = await w.done("ann", settleFile, corrected(first.file.data.covers));
    assert.deepEqual([settled.data.covers, settled.order], [first.file.data.covers, "last"]);
    const ada = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(ada.latest), ada.versions], ["900.00", 2]);
    // Each id answers still: one names the row that has its key there already, the other went whole.
    const now = (await did(w, wrong, "added")).map(({ row }) => row);
    assert.deepEqual(
      now.map(({ row }) => (row === ada.row ? null : row)).toSorted(),
      [null, other.find((id) => now.some(({ row }) => row === id))].toSorted(),
    );
    assert.deepEqual(
      now.map(({ of }) => of.covers),
      [first.file.data.covers, first.file.data.covers],
    );
    assert.deepEqual(told(w).toSorted(), ["changed", "period_corrected", "period_corrected"]);
    assert.equal(
      (await rowNamed(w, first, "Ben Stone")).standing.standing,
      "stands",
      "it says nothing of rows it didn't bring",
    );

    await w.done("ann", settleFile, corrected(wrong.file.data.covers));
    const back = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual([written(back.latest), back.versions], ["100.00", 1]);
    assert.deepEqual(
      (await did(w, wrong, "added")).map(({ row }) => row.row),
      other,
    );
    assert.deepEqual(
      (await did(w, wrong, "added")).map(({ row }) => row.of.covers),
      [wrong.file.data.covers, wrong.file.data.covers],
    );
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "what a hidden project's reading found as it was is told to nobody, and nothing goes by it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    const before = JSON.stringify(await filesOf(w, read));
    const listing = async () =>
      JSON.stringify((await w.done("bo", listRegisters, { which: "held", after: null, limit: 5 })).items);
    const listed = await listing();
    const hidden = await reads(w, read, csv(ADA, BEN), { on: "2024-08-01", open: false });
    inOne(w, (tx) =>
      noteRead(registersOf(w), tx, {
        reading: hidden.reading,
        register: read.register,
        at: hidden.file.listed,
        parts: [{ part: PART, bytes: 70, rows: 2 }],
        unchanged: [],
      }),
    );
    assert.equal(JSON.stringify(await filesOf(w, read)), before);
    assert.equal(await listing(), listed);
    // An older file than it is the last all the same.
    const later = await reads(w, read, csv("Ada Lane,120.00,F-1", BEN), { on: "2024-05-01" });
    assert.equal(countsOf(later).changed, 1);
    assert.deepEqual(
      (await filesOf(w, read)).map(({ order }) => order),
      ["last", "earlier"],
    );
    // Whoever sees the import is told the file, and that nothing goes by it.
    importsOf(w).seen = (ctx) =>
      ctx.caller === "ann"
        ? [
            {
              parts: null,
              filter: EVERY,
              last: { reading: hidden.reading, at: hidden.file.listed },
              has: (one) => one === hidden.reading,
            },
          ]
        : [];
    assert.deepEqual(
      (await filesOf(w, read, "ann")).map(({ order }) => order),
      ["last", "earlier", null],
    );
    assert.equal((await filesOf(w, read)).length, 2);
    // What it finds otherwise is evidence, and stands.
    const otherwise = await reads(w, read, csv("Ada Lane,130.00,F-1", BEN), { on: "2024-09-01", open: false });
    assert.equal(countsOf(otherwise).changed, 1);
    assert.equal((await filesOf(w, read)).length, 3);
  },

  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "a file that comes in beside a better one says why, or that nobody did": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { on: "2024-06-01", standing: "final" });
    await reads(w, read, csv("Ada Lane,90.00,F-1"), { on: "2024-07-01", standing: "preliminary" });
    const reason = "To show how it changed.";
    const ofAda = { ...EVERY, names: ["LANE, ada"] };
    const early = await reads(w, read, csv("Ada Lane,80.00,F-1", CID), { on: "2024-05-01", reason, filter: ofAda });
    await reads(w, read, csv("Ada Lane,101.00,F-1"), { on: "2024-08-01", standing: "amended" });
    const files = await filesOf(w, read);
    const why = files.map((file) => (typeof file.why === "string" ? file.why : file.why.reason));
    assert.deepEqual(why, ["none_needed", "none_given", "none_needed", reason]);
    const lesser = String(files[1]?.file);
    const said = { covers: files[1]?.data.covers as FileSettled["covers"], date: null, standing: null };
    const settled = await w.done("bo", settleFile, { file: lesser, said, reason: "It shows the first count." });
    assert.equal(typeof settled.why === "object" && settled.why.by, "bo");

    // The document of its rows says so too, and one filed later for Ann says the reason that Bo gave, as his.
    const words = "The first count of all.";
    await w.done("bo", settleFile, { file: String(files[3]?.file), said, reason: words });
    const { document } = early.file.from;
    const rest = await reads(w, read, csv("Ada Lane,80.00,F-1", CID), {
      on: "2024-05-01",
      ...(document === null ? {} : { document }),
    });
    const documents = [early, rest].map(({ kept }) => String(kept?.document));
    const broughtIn = await w.done("ann", whyBroughtIn, { documents });
    assert.deepEqual(
      broughtIn.map((one) => one?.reasons.map((given) => [given.reason, given.by])),
      [[[reason, "ann"]], [[words, "bo"]]],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a file asked by a filter speaks for the rows it asked for alone, and can't tell that one is gone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN, CID));
    const byName = { ...EVERY, names: ["LANE, ada"] };
    const answer = await reads(w, read, csv(BEN), { filter: byName, speaks: "answer" });
    assert.deepEqual(countsOf(answer), { ...NONE, notFound: 1 });
    assert.equal((await rowNamed(w, first, "Ada Lane")).standing.standing, "not_found");
    assert.equal((await rowNamed(w, first, "Cid Moor")).standing.standing, "stands");
    // One amended until the filter no longer asks for it is looked for still.
    const amended = await reads(w, read, csv("Ada Stone,100.00,F-1"), { filter: byName });
    assert.equal(countsOf(amended).changed, 1);
    // A whole file with a line that could not be read tells no more.
    const unread = await reads(w, read, csv("Ada Stone,100.00,F-1", CID), { speaks: "lines_unread" });
    assert.deepEqual(countsOf(unread), { ...NONE, notFound: 1, held: 2 });
    const registers = registersOf(w);
    const asked = (filter: Partial<typeof EVERY>) => filterFor(registers, read, { ...EVERY, ...filter });
    assert.deepEqual(asked({ days: { from: "2024-01-01", to: null } }), {
      ok: false,
      code: "filter_unanswerable",
      facts: [{ name: "field", code: "days" }],
    });
    assert.deepEqual(asked({ amount: { from: "9", to: "8.5" } }), {
      ok: false,
      code: "filter_malformed",
      facts: [{ name: "field", code: "amount" }],
    });
    const amounts = value(asked({ amount: { from: "060.0", to: "100" } }));
    const { rows } = await rowsMeeting(registers, read, first.file.data, amounts, null, 10);
    assert.equal(rows.length, 2);
  },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "rows of one key are told apart by their cells, and an amendment names what it amends": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const twice = await reads(w, read, csv(ADA, "Ada Lane,110.00,F-1", ADA));
    assert.deepEqual(countsOf(twice), { ...NONE, added: 3 });
    const again = await reads(w, read, csv(ADA, "Ada Lane,111.00,F-1"));
    // No row is taken for another's change: two are not to be found, and one is new.
    assert.deepEqual(countsOf(again), { ...NONE, added: 1, notFound: 2, held: 1 });

    const amendments: Parameters<typeof named>[1] = {
      columns: [...COLUMNS, { heading: "Amendment", role: { holds: "amendment", says: "number" } }],
      key: ["Filing ID", "Amendment"],
      files: [{ name: PART, address: "https://records.example.gov/amended.csv", inside: null }],
    };
    const numbered = await named(w, amendments, "amendments");
    const head = "Contributor,Amount,Filing ID,Amendment\n";
    const amended = await reads(w, numbered, `${head}${ADA},\nAda Lane,90.00,F-1,1\nAda Lane,95.00,F-1,2\n`);
    const rows = (await did(w, amended, "added")).map(({ row }) => row).sort((a, b) => a.latest.line - b.latest.line);
    const [original, one, two] = rows;
    assert.deepEqual(original?.amendment, { of: null, by: [one?.row] });
    assert.deepEqual(one?.amendment, { of: original?.row, by: [two?.row] });
    assert.deepEqual(two?.amendment, { of: one?.row, by: [] });
  },

  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "what a later view of the profiles tells of an address is filled in, and is no change of the register's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w, {
      columns: [...COLUMNS, { heading: "Address", role: { holds: "address" } }],
    });
    const text = `Contributor,Amount,Filing ID,Address\n${ADA},"12 Quay Street, Port Ellery"\n`;
    profilesOf(w).isPlaceless = true;
    const first = await reads(w, read, text);
    const before = (await rowNamed(w, first, "Ada Lane")).latest.cells[3];
    assert.ok(!JSON.stringify(before).includes("Quay"), "no street is kept");
    profilesOf(w).isPlaceless = false;
    const later = await reads(w, read, text);
    assert.deepEqual(countsOf(later), { ...NONE, held: 1 });
    const ada = await rowNamed(w, first, "Ada Lane");
    const { written: words, read: now } = ada.latest.cells[3] ?? assert.fail("no address");
    assert.equal(words, before?.written);
    const kept = now !== null && "address" in now ? now : assert.fail("nothing is told of the address");
    assert.ok("name" in kept.address.neighborhood && kept.address.neighborhood.map.title !== "");
    assert.ok(kept.since !== null && kept.since >= later.file.listed);
    assert.deepEqual([ada.versions, told(w)], [1, []]);
  },

  // canon:nnapet — The store is accretive
  "a register described anew changes no row, and one its new key doesn't tell is looked for no more": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const columns: ListedRegister["columns"] = COLUMNS.map((column) => ({ ...column, keeps: true }) as const);
    const listed = (over: Partial<ListedRegister>): RegisterRead => {
      profilesOf(w).registers = [
        {
          key: "ellery_contributions",
          kind: "campaign_finance",
          name: "Contributions",
          source: "City Clerk",
          address: "https://records.example.gov/campaign",
          access: "open",
          basis: "Campaign bylaw, section 2",
          read: "2026-01-05T00:00:00Z" as never,
          files: [
            {
              name: PART,
              address: "https://records.example.gov/contributions.csv",
              inside: null,
              bytes: null,
              rows: null,
            },
          ],
          form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
          columns: columns.slice(0, 2),
          keyed: ["Contributor"],
          limit: null,
          answers: [],
          rowsFor: [],
          ...over,
        },
      ];
      return value(registerRead(listOf(w), "ellery_contributions"));
    };
    const read = listed({});
    const first = await reads(w, read, csv(ADA, BEN));
    // A column kept from now on is no change of the register's.
    const wider = listed({ columns });
    assert.deepEqual(countsOf(await reads(w, wider, csv(ADA, "Ben Stone,55.00,F-2"))), {
      ...NONE,
      changed: 1,
      held: 1,
    });
    // Ada's row was never kept with its filing's number, by which rows are known now; Ben's was.
    const keyed = listed({ columns, keyed: ["Filing ID"] });
    assert.equal(partStands(registersOf(w), keyed, PART, null), null);
    await w.settle();
    assert.equal((await rowNamed(w, first, "Ada Lane")).standing.standing, "not_read");
    assert.deepEqual(countsOf(await reads(w, keyed, csv("Ada Lane,100.00,F-1", "Ben Stone,60.00,F-2"))), {
      ...NONE,
      added: 1,
      changed: 1,
    });
    // The limit the profiles find is told once.
    const limit = { limit: "soliciting", law: "Campaign bylaw, section 9", words: "Not for soliciting." };
    profilesOf(w).limits = [{ ...limit, hosts: [], headings: [] }];
    listed({ columns, keyed: ["Filing ID"], limit: "soliciting" });
    await w.settle();
    await w.settle();
    assert.deepEqual(told(w), ["changed", "not_read", "changed", "use_limit_changed"]);
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a row that comes in while another file waits is judged by it, and a file given again unchanged speaks as before":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const first = await reads(w, read, csv(ADA));
      let earlier: Reading | null = null;
      importsOf(w).listing = async () => {
        earlier = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
      };
      await reads(w, read, csv("Ada Lane,120.00,F-1"));
      const ben = await rowNamed(w, earlier ?? assert.fail("no earlier file"), "Ben Stone");
      assert.equal(ben.standing.standing, "gone");

      const [last] = await filesOf(w, read);
      w.clock.advance(HOUR);
      const at = w.clock.now();
      importsOf(w).asked.set("again", { filter: EVERY, open: true });
      inOne(w, (tx) =>
        noteRead(registersOf(w), tx, {
          reading: "again" as ReadingId,
          register: read.register,
          at: new Date(at).toISOString() as never,
          parts: [],
          unchanged: [last?.file ?? assert.fail("no file")],
        }),
      );
      const files = await filesOf(w, read);
      assert.deepEqual(
        files.map(({ order }) => order),
        ["last", "earlier", "earlier", "earlier"],
      );
      // Ada's row is told by the file given last, though nothing is written of it; a file before it moves nothing.
      assert.equal((await rowNamed(w, first, "Ada Lane")).asOf.file, files[0]?.file);
      const document = await brought(w, csv("Ada Lane,130.00,F-1"));
      const date = { on: dayOf("2020-01-01"), reason: "The clerk says so." };
      const late = await reads(w, read, csv("Ada Lane,130.00,F-1"), { document, on: "2030-01-01" });
      assert.equal(written((await rowNamed(w, first, "Ada Lane")).latest), "130.00");
      const { file } = sourceFileOf(registersOf(w), await w.as("bo"), read.register, late.file);
      await w.done("ann", settleFile, {
        file,
        said: { covers: late.file.data.covers, date, standing: null },
        reason: null,
      });
      assert.equal(written((await rowNamed(w, first, "Ada Lane")).latest), "120.00");
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a kept file waits for its verdict, holds up no reading, and gives no cell once it is held": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    scannerOf(w).isAway = true;
    const first = await reads(w, read, csv(ADA, BEN));
    assert.deepEqual(
      keptOf(registersOf(w), first.reading).files.map(({ stands }) => stands),
      ["waits"],
    );
    const waiting = await did(w, first, "added");
    assert.deepEqual(
      waiting.map(({ row }) => [row.latest.cells.length, row.latest.heldFrom !== null]),
      [
        [0, true],
        [0, true],
      ],
    );
    assert.deepEqual(countsOf(await reads(w, read, csv("Ada Lane,120.00,F-1", BEN))), { ...NONE, changed: 1, held: 1 });
    scannerOf(w).isAway = false;
    await w.pass(24 * HOUR);
    assert.deepEqual(
      keptOf(registersOf(w), first.reading).files.map(({ stands, heldFrom }) => [stands, heldFrom]),
      [["ready", null]],
    );
    assert.equal(written((await rowNamed(w, first, "Ben Stone")).latest), "50.00");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file stopped after it was filed is found again, and filed once": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const begun = await reads(w, read, csv(ADA, BEN), { keeps: false });
    const ctx = await w.as(SCHEDULER);
    const registers = registersOf(w);
    const documents = () =>
      w.state.storage.sql.exec("SELECT document FROM corpus__slice_registers__kept_file").toArray();
    // The run ends as its last commit is written: the file stays as it was filed.
    await assert.rejects(
      keepRows(registers, ctx, begun.keep, () => assert.fail("stopped")),
      /stopped/,
    );
    assert.deepEqual(
      keptOf(registers, begun.reading).files.map(({ stands }) => stands),
      ["meant"],
    );
    assert.equal(partStands(registers, read, PART, null), null);
    assert.equal(documents().length, 0);
    const said: unknown[] = [];
    const kept = value(await keepRows(registers, ctx, begun.keep, (_, one) => said.push(one)));
    assert.deepEqual([kept.added, said], [2, [kept]]);
    const body = `Contributor,Amount,Filing ID\n${begun.compared.keep.map((one) => JSON.parse(JSON.parse(one).kept).cells.join(",")).join("\n")}\n`;
    assert.deepEqual(
      holdersOf(captureOf(w).capturing, sha256(`${body}\n`)).map(({ document }) => document),
      [kept.document],
    );
    // Asked again it does no more than call its caller back.
    assert.deepEqual(value(await keepRows(registers, ctx, begun.keep, (_, one) => said.push(one))), kept);
    assert.equal(said.length, 2);

    // One that its reading never asks for again is ended all the same.
    const left = await reads(w, read, csv(ADA, BEN, CID), { keeps: false });
    await assert.rejects(
      keepRows(registers, ctx, left.keep, () => assert.fail("stopped")),
      /stopped/,
    );
    await w.pass(HOUR);
    assert.deepEqual(
      keptOf(registers, left.reading).files.map(({ stands }) => stands),
      ["ready"],
    );
    // Bytes the record holds already are not this file's.
    assert.equal(documents().length, 2);
  },

  "bytes that somebody brought in themselves are told apart, and what was compared before a change isn't marked":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const document = await brought(w, csv(ADA));
      const first = await reads(w, read, csv(ADA), { document, on: "2024-05-01" });
      assert.notEqual(first.kept?.document, document);
      const [file] = await filesOf(w, read);
      assert.equal(file?.document, document);
      assert.equal(sourceFileOf(registersOf(w), await w.as("bo"), read.register, first.file).file, file?.file);

      const registers = registersOf(w);
      const ctx = await w.as(SCHEDULER);
      const arrived = await arrive(w, read, EVERY, new TextEncoder().encode(csv(BEN)));
      const stretch = {
        read,
        file: { ...first.file, from: { ...first.file.from, sha256: sha256("another") } },
        after: null,
        upTo: null,
        came: arrived,
        dropped: [],
        covered: [],
      };
      const compared = await setAgainstHeld(registers, ctx, stretch);
      const said = {
        covers: first.file.data.covers,
        date: { on: dayOf("2024-05-03"), reason: "The clerk says so." },
        standing: null,
      };
      await w.done("ann", settleFile, { file: String(file?.file), said, reason: null });
      const marked = inOne(w, (tx) => markRows(registers, tx, ctx, first.reading, compared));
      assert.deepEqual(marked, { ok: false, code: "compared_stale" });
      const limited = await brought(w, csv(CID), [...w.here.projects.keys()].slice(0, 1));
      const keep = keepOf(
        read,
        "another" as ReadingId,
        { ...first.file, from: { ...first.file.from, document: limited } },
        compared.keep,
      );
      assert.deepEqual(await keepRows(registers, ctx, keep, () => assert.fail("kept")), {
        ok: false,
        code: "document_limited",
      });
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a register in use can't be corrected but in its name, whose older words go from its rows too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA));
    const { items } = await w.done("bo", listRegisters, { which: "held", after: null, limit: 5 });
    const [one] = items;
    assert.deepEqual([one?.held?.rows, one?.held?.lastRead !== null], [1, true]);
    const stated = {
      kind: "campaign_finance",
      name: "Contributions, as the clerk lists them",
      source: "City Clerk",
      address: String(one?.address),
      access: "open",
      ...(one?.stated as NonNullable<NonNullable<typeof one>["stated"]>),
    } as const;
    const rekeyed = { ...stated, read: { ...(stated.read as NonNullable<typeof stated.read>), key: ["Contributor"] } };
    assert.equal(
      await w.refused("ann", correctRegister, { register: read.register, stated: rekeyed }),
      "register_in_use",
    );
    await w.done("ann", correctRegister, { register: read.register, stated });
    assert.deepEqual(told(w), ["register_changed"]);
    assert.equal((await rowNamed(w, first, "Ada Lane")).latest.then.name, "Port Ellery campaign contributions");
    const ground = { ground: "confidential" } as const;
    const gone = await askHold(w.holds(REGISTERS_PACKAGE).store, { form: "whole" }, (hold) =>
      inOne(w, (tx) => forgetNamedWords(registersOf(w), tx, read.register, ground, "ann" as never, hold)),
    );
    assert.deepEqual(gone, { ok: true, value: true });
    assert.equal((await rowNamed(w, first, "Ada Lane")).latest.then.name, stated.name);
    assert.deepEqual(w.keeps(REGISTERS_PACKAGE, "Port Ellery campaign contributions"), []);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a number that a column not kept names a telephone's stays out, and no change is told once that column is gone":
    async (state, env) => {
      const w = world(state, env);
      const ofValue = { heading: "Value", role: { holds: "words" } } as const;
      const read = await named(w, { columns: [...COLUMNS.filter(({ heading }) => heading !== "Amount"), ofValue] });
      // The register's own columns stand in another order than its file's.
      const file = (...lines: readonly string[]): string => lines.map((line) => `${line}\n`).join("");
      const first = await reads(
        w,
        read,
        file("Contributor,Filing ID,Kind,Value", "Ada Lane,F-1,Home phone,5550142", "Ben Stone,F-2,Case,5550143"),
      );
      const valueOf = async (name: string) => written((await rowNamed(w, first, name)).latest, 2);
      assert.deepEqual([await valueOf("Ada Lane"), await valueOf("Ben Stone")], [null, "5550143"]);
      const later = file("Contributor,Filing ID,Value", "Ada Lane,F-1,5550142", "Ben Stone,F-2,5550144");
      assert.deepEqual(countsOf(await reads(w, read, later)), { ...NONE, held: 1, changed: 1 });
      assert.deepEqual([await valueOf("Ada Lane"), await valueOf("Ben Stone")], [null, "5550144"]);
    },
});
