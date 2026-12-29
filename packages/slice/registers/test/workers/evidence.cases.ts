import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { beginUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { approveRedaction, cutPaidAddress, expungeDocument, redactDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { askHold, hasFile } from "@civicsmith/kernel-store";
import { contentOfDocument, readContent } from "@civicsmith/slice-content";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, HOUR, keptOf as keptTextsOf, value, type World } from "@civicsmith/world";
import {
  citeDifference,
  citeRow,
  extractOf,
  type FileSettled,
  keptFileOf,
  keptOf,
  matchRow,
  REGISTERS_PACKAGE,
  type RegisterRow,
  type RowFilter,
  readRow,
  registersRebuild,
  registersResting,
  removeRow,
  rowPlaces,
  rowsBetween,
  rowsMovedAfter,
  rowsNamed,
  rowsRemovedUnderHold,
  searchRegisters,
  settleFile,
} from "../../contract.ts";
import { ADA, BEN, CID, countsOf, csv, did, filesOf, NONE, rowNamed, told, written } from "./support.ts";
import {
  brought,
  COLUMNS,
  captureOf,
  EVERY,
  importsOf,
  inOne,
  named,
  PART,
  type Reading,
  readerStore,
  reads,
  registersOf,
  scannerOf,
  world,
} from "./world.ts";

type Order = "latest" | "largest" | "as_filed";
const search = (
  w: World,
  filter: Partial<RowFilter>,
  over: {
    registers?: readonly string[];
    order?: Order;
    after?: string | null;
    limit?: number;
    standing?: boolean;
  } = {},
) =>
  w.done("bo", searchRegisters, {
    registers: null,
    filter: { ...EVERY, ...filter },
    standing: false,
    order: "as_filed",
    after: null,
    limit: 50,
    ...over,
  });
const names = (rows: readonly RegisterRow[]) => rows.map(({ latest }) => written(latest, 0));
/** Has a document's address cut back as a paid result's. */
async function cutBack(w: World, document: Awaited<ReturnType<typeof brought>>): Promise<void> {
  const { capturing, withholding } = captureOf(w);
  const ctx = await w.as("ann");
  const [arrived] = arrivalsOf(capturing, document);
  value(
    await askHold(readerStore(w), { form: "whole" }, (hold) => ({
      ok: true as const,
      value: inOne(w, (tx) =>
        value(cutPaidAddress(withholding, tx, hold, ctx, document, arrived?.at ?? ("" as never), null)),
      ),
    })),
  );
}
const documentOf = ({ kept }: Reading): string => String(kept?.document);
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const remove = (row: string, ground: { readonly ground: "unlawful_to_hold" | "confidential" } = UNLAWFUL) => ({
  row,
  ground,
  reason: "It names a person under an order.",
});

const lineAt = (line: number) =>
  ({ kind: "sheet-range", ref: `csv!A${line}:C${line}`, sheet: "csv", range: `A${line}:C${line}` }) as never;

/** A member's own redacted copy of a kept file, whose bytes the team held before it was approved, or didn't. */
const ownCopy =
  (isHeld: boolean) =>
  async (...[state, env]: Parameters<typeof world>): Promise<void> => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { document: await brought(w, csv(ADA, BEN)) });
    const places = rowPlaces(registersOf(w));
    const all = value(await places.cells(await w.as("bo"), documentOf(first) as never, 1, 9));
    const text = `${all.map((cells) => (cells[0] === "Ada Lane" ? ",," : cells.join(","))).join("\n")}\n\n`;
    const bytes = bytesOf(text);
    const { upload } = await w.done("ann", beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "contributions.csv",
      mediaType: null,
      arrival: { came: "given", from: "me", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    });
    await w.done("ann", putUploadPart, { upload, index: 0, bytes });
    const place = { at: "extent", extent: { kind: "document", ref: "all" } } as const;
    const { redaction } = await w.done("ann", redactDocument, {
      document: documentOf(first),
      removals: [{ place, class: "other", reason: "A person under an order." }],
      copy: { made: "by_member", upload },
    });
    await w.settle();
    const before = isHeld ? await brought(w, text) : null;
    const approved = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "Looked at." });
    if (before !== null) assert.equal(approved.approved?.document, before);
    await w.done("ann", expungeDocument, { document: documentOf(first), ground: UNLAWFUL, reason: "An order." });
    await w.settle();
    await w.pass(HOUR);
    const ben = await rowNamed(w, first, "Ben Stone");
    assert.deepEqual([ben.latest.document, written(ben.latest)], [approved.approved?.document, "50.00"]);
    assert.deepEqual(names((await search(w, {})).items), ["Ben Stone"]);
    assert.deepEqual(told(w), ["removed"]);
    const extracts = [2, 3, 4].map(async (line) =>
      extractOf(registersOf(w), await w.as("bo"), String(approved.approved?.document) as never, lineAt(line)),
    );
    const coded = (await Promise.all(extracts)).map((one) => (one.ok ? one.value.cells[0]?.written : one.code));
    assert.deepEqual(coded, ["row_removed", "Ben Stone", "not_a_row"]);
    // An entry on a line of the copy keeps that line alone, though the file it goes back to is held.
    const isRemoved = (place: { readonly kind: string }) => "range" in place && String(place.range).endsWith("2");
    keptTextsOf(w).texts = () => (one) => (one === approved.approved?.document ? isRemoved : null);
    const ask = {
      registers: [read.register],
      filter: EVERY,
      standing: false,
      order: "as_filed",
      after: null,
      limit: 9,
    };
    assert.deepEqual(names((await w.done({ unsigned: "bo" }, searchRegisters, ask as never)).items), ["Ben Stone"]);
    keptTextsOf(w).texts = () => () => null;
    assert.equal(countsOf(await reads(w, read, csv(ADA, BEN))).passedOver, 1);
  };

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:wwwc20 — A "no" always says which kind it is
  "rows are found by their latest version, in the order asked, and a search says what it couldn't tell": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const day = { heading: "Date", role: { holds: "day", order: "year_month_day" } } as const;
    const read = await named(w, { columns: [...COLUMNS, day] });
    const file = (...rows: readonly string[]) =>
      `Contributor,Amount,Filing ID,Date\n${rows.map((row) => `${row}\n`).join("")}`;
    await reads(
      w,
      read,
      file(`${ADA},2024-03-01`, `${BEN},2024-05-01`, `${CID},2024-04-01`, "Dee Ash,n/a,F-4,2024-01-02"),
    );
    await reads(w, read, file("Ada Lane,20.00,F-1,2024-03-01", `${BEN},2024-05-01`, "Dee Ash,n/a,F-4,2024-01-02"));
    assert.deepEqual(names((await search(w, {}, { order: "latest" })).items), [
      "Ben Stone",
      "Cid Moor",
      "Ada Lane",
      "Dee Ash",
    ]);
    const largest = await search(w, {}, { order: "largest", limit: 2 });
    assert.deepEqual(names(largest.items), ["Cid Moor", "Ben Stone"]);
    const rest = await search(w, {}, { order: "largest", limit: 2, after: largest.next });
    assert.deepEqual([names(rest.items), rest.next], [["Ada Lane", "Dee Ash"], null]);
    // Ada's row had 100.00 once, and Dee's can't be read as an amount.
    const over = await search(w, { amount: { from: "40", to: null } });
    assert.deepEqual([names(over.items), over.undetermined], [["Ben Stone", "Cid Moor"], true]);
    assert.deepEqual(names((await search(w, { amount: { from: "40", to: null } }, { standing: true })).items), [
      "Ben Stone",
    ]);
    assert.deepEqual(names((await search(w, { names: ["lane ADA"] })).items), ["Ada Lane"]);
    assert.equal(over.searched[0]?.unsearched, false);
    const places = await search(w, { places: ["Port"] });
    assert.deepEqual([places.items, places.searched, places.cannot], [[], [], [read.register]]);
    const args = { registers: null, standing: false, order: "latest", limit: 5 } as const;
    const malformed = await w.ask("bo", searchRegisters, { ...args, filter: { ...EVERY, names: [] }, after: null });
    assert.deepEqual(malformed, { ok: false, code: "filter_malformed", facts: [{ name: "field", code: "names" }] });
    assert.equal(
      await w.refused("bo", searchRegisters, { ...args, filter: EVERY, after: largest.next }),
      "position_malformed",
    );
    assert.equal(
      await w.refused("bo", searchRegisters, { ...args, registers: ["none"], filter: EVERY, after: null }),
      "register_unknown",
    );
    // canon:x2ecqv — A member's own search, view or read is not an observation
    assert.deepEqual(w.keeps(REGISTERS_PACKAGE, "lane ADA"), []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a file put out of use, or put back in a team's copy, gives no cell until it is ready, and a search says so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    const ada = await rowNamed(w, first, "Ada Lane");
    const { rebuild } = registersRebuild(registersOf(w));
    for (let at = rebuild(null); at !== null; at = rebuild(at));
    const waiting = await search(w, { names: ["Ada"] });
    assert.deepEqual([waiting.items, waiting.searched[0]?.unsearched], [[], true]);
    assert.equal(await w.refused("ann", citeRow, { row: ada.row, document: null }), "row_held");
    assert.deepEqual(await rowsNamed(registersOf(w), await w.as("bo"), [ada.row]), [null]);
    await w.settle();
    const found = await search(w, { names: ["Ada"] });
    assert.deepEqual([names(found.items), found.searched[0]?.unsearched], [["Ada Lane"], false]);
    scannerOf(w).isAway = true;
    await reads(w, read, csv("Ada Lane,120.00,F-1", BEN));
    const held = await search(w, {});
    assert.deepEqual([names(held.items), held.searched[0]?.unsearched], [["Ben Stone"], true]);
    const { items } = await w.done("bo", readRow, { row: ada.row, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ order, cells, heldFrom }) => [order, cells.length, heldFrom !== null]),
      [
        ["last", 0, true],
        ["earlier", 3, false],
      ],
    );
  },

  // canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "two files side by side show what each row did, and a difference is cited by what each has of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    const second = await reads(w, read, csv("Ada Lane,120.00,F-1", CID), { on: "2024-06-01" });
    const [later, earlier] = (await filesOf(w, read)).map(({ file }) => String(file)) as [string, string];
    const between = async (which: "added" | "changed" | "gone" | "not_found", a = earlier, b = later) => {
      const page = await w.done("bo", rowsBetween, { first: a, second: b, which, after: null, limit: 5 });
      return page.items.map(({ row, before, after, citable }) => [
        written(row.latest, 0),
        written(before),
        written(after),
        citable,
      ]);
    };
    assert.deepEqual(await between("changed"), [["Ada Lane", "100.00", "120.00", true]]);
    assert.deepEqual(await between("gone"), [["Ben Stone", "50.00", undefined, true]]);
    assert.deepEqual(await between("added"), [["Cid Moor", undefined, "75.00", true]]);
    assert.deepEqual(await between("added", later, earlier), [["Ben Stone", undefined, "50.00", true]]);
    const args = { first: earlier, second: later, which: "added", after: null, limit: 5 } as const;
    assert.equal((await w.done("bo", rowsBetween, args)).stands, "earlier");
    assert.equal(await w.refused("bo", rowsBetween, { ...args, second: earlier }), "not_same_data");
    const other = await reads(w, read, csv(ADA), { on: "2023-02-01", year: 2023 });
    const old = (await filesOf(w, read)).find(
      ({ data }) => data.covers.covers === "period" && data.covers.period.start === "2023-01-01",
    );
    assert.equal(await w.refused("bo", rowsBetween, { ...args, second: String(old?.file) }), "not_same_data");
    assert.equal(countsOf(other).added, 1);

    const [changed] = await did(w, second, "changed");
    const ada = String(changed?.row.row);
    const cited = await w.done("ann", citeDifference, { first: earlier, second: later, row: ada });
    assert.deepEqual(
      cited.pieces.map(({ document }) => document),
      [documentOf(first), documentOf(second)],
    );
    const [piece] = cited.pieces;
    const shown = await w.done("bo", readContent, { document: String(piece.document), address: piece.address });
    assert.match(JSON.stringify(shown), /100\.00/);
    // The piece that `citeRow` finds is the same one.
    const again = await w.done("ann", citeRow, { row: ada, document: documentOf(first) });
    assert.equal(again.address, piece.address);
    assert.equal(await w.refused("ann", citeRow, { row: ada, document: "INFO-none" }), "document_unknown");
    const ben = (await rowNamed(w, first, "Ben Stone")).row;
    assert.equal((await w.done("ann", citeDifference, { first: earlier, second: later, row: ben })).pieces.length, 1);

    const { items } = await w.done("bo", contentOfDocument, {
      document: documentOf(first),
      after: null,
      limit: 5,
    } as never);
    const place = (items as readonly { readonly place: unknown }[])[0]?.place;
    const ctx = await w.as("bo");
    const extract = value(await extractOf(registersOf(w), ctx, documentOf(first) as never, place as never));
    assert.deepEqual(
      extract.cells.map((cell) => cell.written),
      ["Ada Lane", "100.00", "F-1"],
    );
    assert.deepEqual(
      [extract.laterVersion, extract.names, extract.source.sha256],
      [true, ["Ada Lane"], first.file.from.sha256],
    );
    assert.deepEqual(
      extract.says.map(({ says, stands }) => [says, stands]),
      [["otherwise", "later"]],
    );
    // By its two ids whoever keeps them finds in the feed what moved of the row it is of.
    const moved = rowsMovedAfter(registersOf(w), null, 5).moved.filter(({ did }) => did === "changed");
    assert.deepEqual(
      moved.map(({ row, register }) => [row, register]),
      [[extract.row, extract.registerId]],
    );
    const range = (at: string) => ({ kind: "sheet-range", ref: `csv!${at}`, sheet: "csv", range: at }) as never;
    const whose = extractOf(registersOf(w), ctx, documentOf(first) as never, range("A1:C1"));
    assert.deepEqual(await whose, { ok: false, code: "not_a_row" });
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a cited place that shows another row, since its file's period was corrected, is told of by the id it had": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, ""), { on: "2024-06-01" });
    const shown = async () =>
      value(await extractOf(registersOf(w), await w.as("bo"), documentOf(first) as never, lineAt(2))).row;
    const settled = async (covers: FileSettled["covers"]) => {
      const file = (await filesOf(w, read)).find(({ sha256: digest }) => digest === first.file.from.sha256);
      const said = { covers, date: null, standing: null };
      await w.done("ann", settleFile, { file: String(file?.file), said, reason: null });
      await w.settle();
    };
    const feed = () => rowsMovedAfter(registersOf(w), null, 9).moved.map(({ row, did }) => [row, did]);
    const was = await shown();
    await settled({ covers: "period", period: { unit: "year", start: "2023-01-01", end: "2023-12-31" } });
    const now = await shown();
    assert.notEqual(now, was);
    assert.deepEqual(feed(), [[was, "period_corrected"]]);
    await reads(w, read, csv("Ada Lane,120.00,F-1"), { on: "2024-09-01", year: 2023 });
    assert.deepEqual(feed().slice(1), [[now, "changed"]]);
    await settled(first.file.data.covers);
    assert.equal(await shown(), was);
    assert.deepEqual(feed().slice(2), [[now, "period_corrected"]]);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a difference that only a hidden project's reading shows is told to who sees it, and cited by nobody": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv("Ada Lane,120.00,F-1", BEN), { on: "2024-04-01" });
    // It changed Ben's row, so it is told to everybody; that it found Ada's as it stood is not.
    const hidden = await reads(w, read, csv("Ada Lane,120.00,F-1", "Ben Stone,55.00,F-2"), {
      on: "2024-06-01",
      open: false,
    });
    const [last, , earliest] = (await filesOf(w, read)).map(({ file }) => String(file)) as [string, string, string];
    const args = { first: earliest, second: last, which: "changed", after: null, limit: 5 } as const;
    const changed = async (who: string) => (await w.done(who, rowsBetween, args)).items;
    assert.deepEqual(names((await changed("bo")).map(({ row }) => row)), ["Ben Stone"]);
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
    assert.deepEqual((await changed("ann")).map(({ row, citable }) => [written(row.latest, 0), citable]).toSorted(), [
      ["Ada Lane", false],
      ["Ben Stone", true],
    ]);
    const ada = (await rowNamed(w, first, "Ada Lane")).row;
    const cite = { first: earliest, second: last, row: ada };
    assert.equal(await w.refused("ann", citeDifference, cite), "difference_untold");
    assert.equal(await w.refused("bo", citeDifference, cite), "no_difference");
    // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
    const better = await reads(w, read, csv("Ada Lane,120.00,F-1", "Ben Stone,55.00,F-2"), {
      on: "2024-09-01",
      open: false,
    });
    await reads(w, read, csv("Ada Lane,130.00,F-1", "Ben Stone,55.00,F-2"), { on: "2024-08-01" });
    const why = async (who: string) =>
      (await filesOf(w, read, who)).find(({ dated }) => JSON.stringify(dated).includes("2024-08-01"))?.why;
    assert.equal(await why("ann"), "none_needed");
    importsOf(w).seen = (ctx) =>
      ctx.caller === "ann"
        ? [
            {
              parts: null,
              filter: EVERY,
              last: { reading: better.reading, at: better.file.listed },
              has: (one) => one === better.reading,
            },
          ]
        : [];
    assert.deepEqual([await why("ann"), await why("bo")], ["none_given", "none_needed"]);
  },

  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  "a number in a row is said to be somebody's, and every row with it matches them": async (state, env) => {
    const w = world(state, env);
    const vendor = { heading: "Supplier", role: { holds: "identifier", is: "other", space: "vendor" } } as const;
    const read = await named(w, { columns: [...COLUMNS, vendor] });
    const first = await reads(
      w,
      read,
      "Contributor,Amount,Filing ID,Supplier\nAda Lane,1.00,F-1,S-00042\nAda L.,2.00,F-2,S-00042\n",
    );
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Lane Supplies", aliases: [] });
    const ada = (await rowNamed(w, first, "Ada Lane")).row;
    assert.equal(await w.refused("ann", matchRow, { row: ada, heading: "Filing ID", entity }), "name_alone");
    assert.equal(await w.refused("ann", matchRow, { row: ada, heading: "Amount", entity }), "not_an_identifier");
    const matched = await w.done("ann", matchRow, { row: ada, heading: "supplier", entity });
    assert.deepEqual(matched.matches, [{ heading: "Supplier", entity }]);
    assert.deepEqual((await rowNamed(w, first, "Ada L.")).matches, matched.matches);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a row removed goes from every file that kept it, file by file, and no reading brings it in again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    const second = await reads(w, read, csv("Ada Lane,120.00,F-1", BEN, CID));
    const ada = (await rowNamed(w, first, "Ada Lane")).row;
    assert.equal(
      await w.refused("ann", removeRow, { ...remove(ada), reason: "https://pay.example/ada" }),
      "reason_malformed",
    );
    const demand = { ground: "lawful_demand", demandKind: "none", demand: "7" } as const;
    assert.equal(await w.refused("ann", removeRow, { ...remove(ada), ground: demand }), "demand_kind_unlisted");
    // A hold stands over the second file alone, so the act is stopped between the two.
    w.here.hold = documentOf(second);
    const confidential = remove(ada, { ground: "confidential" });
    assert.equal(await w.refused("ann", removeRow, confidential), "hold_in_place");
    assert.equal(await w.refused("bo", readRow, { row: ada, after: null, limit: 5 }), "row_removed");
    await w.settle();
    assert.deepEqual(names((await search(w, {})).items).toSorted(), ["Ben Stone", "Cid Moor"]);
    assert.deepEqual(told(w), ["changed"]);
    assert.deepEqual(rowsRemovedUnderHold(registersOf(w), null, 5), { removed: [], next: null });
    // Asked again on another ground it goes on, and is told once.
    const removed = await w.done("ann", removeRow, remove(ada));
    assert.deepEqual([removed.underHold, removed.copies.length, removed.stillHeld], [true, 2, []]);
    assert.deepEqual(told(w), ["changed", "removed"]);
    const feed = rowsRemovedUnderHold(registersOf(w), null, 5);
    assert.deepEqual(
      feed.removed.map(({ row, over, ground, hold }) => [row, over, ground, hold]),
      [[ada, documentOf(second), "unlawful_to_hold", "in_place"]],
    );
    const gone = await w.ask("ann", removeRow, remove(ada));
    assert.ok(!gone.ok && gone.code === "row_removed");
    assert.deepEqual((gone as { facts?: readonly unknown[] }).facts?.[0], { name: "ground", code: "unlawful_to_hold" });

    // Whoever cited it reads on what ground its cells went, and that no row ever stood after the last.
    const [copy] = removed.copies;
    const extract = async (line: number) =>
      extractOf(registersOf(w), await w.as("bo"), String(copy) as never, lineAt(line));
    const [lost, blank] = [await extract(2), await extract(9)];
    assert.ok(!lost.ok && lost.code === "row_removed");
    assert.deepEqual((lost as { facts?: readonly unknown[] }).facts?.[0], { name: "ground", code: "unlawful_to_hold" });
    assert.deepEqual(blank, { ok: false, code: "not_a_row" });

    // The rows left keep their places in the copies, and are searched there once those are released.
    await w.settle();
    const ben = await rowNamed(w, first, "Ben Stone");
    assert.deepEqual([written(ben.latest), removed.copies.includes(ben.latest.document)], ["50.00", true]);
    await w.done("ann", citeRow, { row: ben.row, document: null });
    assert.deepEqual(names((await search(w, {})).items).toSorted(), ["Ben Stone", "Cid Moor"]);
    const passed = await reads(w, read, csv("Ada Lane,140.00,F-1", BEN, CID));
    assert.deepEqual(countsOf(passed), { ...NONE, held: 2, passedOver: 1 });
    const elsewhere = await reads(w, read, csv("Ada Lane,100.00,F-1"), { year: 2025 });
    assert.deepEqual(countsOf(elsewhere), { ...NONE, passedOver: 1 });
    assert.deepEqual(w.keeps(REGISTERS_PACKAGE, "Ada Lane"), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an expunged kept file takes the rows no other file kept, and one kept in another is looked for no more": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    const second = await reads(w, read, csv("Ada Lane,120.00,F-1", BEN));
    const ada = (await rowNamed(w, first, "Ada Lane")).row;
    const ben = (await rowNamed(w, first, "Ben Stone")).row;
    const digestsOf = () =>
      state.storage.sql.exec("SELECT sha256, searched FROM corpus__slice_registers__kept_file WHERE n = 1").one();
    const digests = Object.values(digestsOf()).map(String);
    await w.done("ann", expungeDocument, { document: documentOf(first), ground: UNLAWFUL, reason: "An order." });
    // From the same commit on no cell of it is read, though its rows' marks come after.
    assert.equal(await w.refused("bo", readRow, { row: ben, after: null, limit: 5 }), "row_removed");
    await w.settle();
    assert.deepEqual(
      keptOf(registersOf(w), first.reading).files.map(({ stands }) => stands),
      ["gone"],
    );
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    assert.deepEqual(digestsOf(), { sha256: null, searched: null });
    await w.pass(HOUR);
    for (const one of digests)
      assert.equal(await hasFile(w.files("derived", REGISTERS_PACKAGE.name), one as never), false);
    const kept = await w.done("bo", readRow, { row: ada, after: null, limit: 5 });
    assert.deepEqual([kept.items.map((one) => written(one)), kept.row.standing.standing], [["120.00"], "not_read"]);
    assert.equal(await w.refused("bo", readRow, { row: ben, after: null, limit: 5 }), "row_removed");
    assert.deepEqual(told(w).toSorted(), ["changed", "not_read", "removed"]);
    assert.deepEqual(countsOf(await reads(w, read, csv("Ada Lane,150.00,F-1", BEN, CID))), {
      ...NONE,
      added: 1,
      passedOver: 2,
    });
    // The file it was of keeps its place, and what it said is still told of.
    const files = await filesOf(w, read);
    assert.equal(files.length, 3);
    assert.equal(keptFileOf(registersOf(w), documentOf(second) as never)?.kept?.part, PART);
    assert.equal(keptFileOf(registersOf(w), documentOf(first) as never), null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "a document rows were read from rests under them, and the last expunged leaves its file with no words and no fingerprint":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01", standing: "preliminary" });
      const source = first.file.from.document as NonNullable<typeof first.file.from.document>;
      const other = await brought(w, "an archive that has the file");
      await reads(w, read, csv(ADA, BEN), { document: other, on: "2024-02-01" });
      const resting = registersResting(registersOf(w));
      assert.deepEqual(resting([source] as never, [], []), [documentOf(first)]);
      assert.deepEqual(resting([documentOf(first)] as never, [], []), []);
      await w.done("ann", expungeDocument, { document: source, ground: UNLAWFUL, reason: "An order." });
      await w.settle();
      const [file] = await filesOf(w, read);
      assert.deepEqual(
        [file?.document, file?.standing.standing, file?.standing.words, file?.order],
        [null, "preliminary", null, "last"],
      );
      // Another document that has the file is held.
      const digest = String(first.file.from.sha256);
      assert.equal(file?.sha256, digest);
      const stands = () =>
        Array.from(state.storage.sql.exec("SELECT same, sha256 FROM corpus__slice_registers__file").toArray(), (one) =>
          Object.values(one).map(String),
        ).flat();
      const [same = ""] = stands();
      await w.done("ann", expungeDocument, { document: other, ground: UNLAWFUL, reason: "An order." });
      await w.settle();
      assert.ok(told(w).filter((one) => one === "origin_changed").length === 2, "whoever states the file is told");
      assert.deepEqual(
        (await filesOf(w, read)).map(({ file: id, sha256: sha }) => [id, sha]),
        [[file?.file, null]],
      );
      assert.ok(stands().every((one) => !one.includes(digest) && !one.includes(same)));
      // Its rows are kept in the kept file still, and come in by no later one.
      const ada = await rowNamed(w, first, "Ada Lane");
      const { latest } = ada;
      const at = [latest.document as never, latest.place as never] as const;
      const { source: from } = value(await extractOf(registersOf(w), await w.as("bo"), ...at));
      assert.deepEqual([from.sha256, from.bytes], [null, null]);
      assert.deepEqual([written(ada.latest), ada.standing.standing], ["100.00", "not_read"]);
      // The same file read again is known for the one it was, and has its fingerprint again.
      await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
      assert.deepEqual(
        (await filesOf(w, read)).map(({ file: id, sha256: sha }) => [id, sha]),
        [[file?.file, digest]],
      );
      assert.equal(countsOf(await reads(w, read, csv("Ada Lane,120.00,F-1"))).passedOver, 1);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an address cut back, or gone with its document, is told of the file no more, and the feed says so once": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const address = "https://records.example.com/list?name=J+Doe";
    const document = await brought(w, csv(ADA), null, { address });
    const first = await reads(w, read, csv(ADA), { document, on: "2024-02-01" });
    const ada = await rowNamed(w, first, "Ada Lane");
    const stated = async () => {
      const { latest } = await rowNamed(w, first, "Ada Lane");
      const extract = value(
        await extractOf(registersOf(w), await w.as("bo"), latest.document as never, latest.place as never),
      );
      return [(await filesOf(w, read))[0]?.origin, extract.source.origin].map((origin) =>
        origin?.came === "served" ? origin.address : origin?.published,
      );
    };
    assert.deepEqual(await stated(), [address, address]);
    assert.deepEqual(told(w), []);
    await cutBack(w, document);
    assert.deepEqual(await stated(), [null, null]);
    await w.settle();
    await w.pass(HOUR);
    assert.deepEqual(told(w), ["origin_changed"]);
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "An order." });
    await w.settle();
    assert.deepEqual(await stated(), [null, null]);
    assert.deepEqual(told(w), ["origin_changed", "origin_changed", "not_read"]);
    assert.equal((await rowNamed(w, first, "Ada Lane")).row, ada.row);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an address cut back is told of a register though another reads the same document first": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const document = await brought(w, csv(ADA), null, { address: "https://records.example.com/list?name=J+Doe" });
    await reads(w, read, csv(ADA), { document, on: "2024-02-01" });
    await cutBack(w, document);
    const other = await named(w, {}, "campaign-too");
    await reads(w, other, csv(ADA), { document, on: "2024-02-01" });
    await w.settle();
    await w.pass(HOUR);
    const moved = rowsMovedAfter(registersOf(w), null, 20).moved.filter(({ did }) => did === "origin_changed");
    assert.ok(moved.some(({ register }) => register === read.register));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a member's own redacted copy takes the place of a kept file, with the rows whose cells it still has": ownCopy(false),
  "it takes that place too where the team held the same bytes already": ownCopy(true),
});
