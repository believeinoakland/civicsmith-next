// What stays true once something went or stopped: a file expunged, a run that never ended, a key or a column that is
// another; and what an extract, a count or a mark says then.
import assert from "node:assert/strict";
import { arrivalsOf, holdersOf } from "@civicsmith/intake-capture";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { askHold, hasFile } from "@civicsmith/kernel-store";
import {
  correctRegister,
  registers as listRegisters,
  nameRegister,
  registerRead,
} from "@civicsmith/slice-register-list";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, SCHEDULER, value, type World } from "@civicsmith/world";
import {
  citeDifference,
  extractOf,
  type FileSettled,
  forgetNamedWords,
  keepRows,
  keptOf,
  noteRead,
  partStands,
  REGISTERS_PACKAGE,
  type RegisterRead,
  type RowVersion,
  removeRow,
  rowsBetween,
  rowsMeeting,
  rowsMovedAfter,
  settleFile,
} from "../../contract.ts";
import { ADA, BEN, CID, countsOf, csv, did, filesOf, NONE, rowNamed, told, written } from "./support.ts";
import {
  COLUMNS,
  captureOf,
  EVERY,
  inOne,
  listed,
  listOf,
  named,
  PART,
  type Reading,
  reads,
  registersOf,
  world,
} from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const REASON = "Not to be held.";
const extract = async (w: World, { document, place }: Pick<RowVersion, "document" | "place">) =>
  value(await extractOf(registersOf(w), await w.as("bo"), document as never, place as never));
const between = async (w: World, read: RegisterRead, words: readonly [string, string], which: "added" | "changed") => {
  const files = await filesOf(w, read);
  const [first, second] = words.map((one) =>
    String(files.find(({ dated }) => dated.dated === "stated" && dated.words === one)?.file),
  ) as [string, string];
  const { items } = await w.done("bo", rowsBetween, { first, second, which, after: null, limit: 9 });
  return { first, second, items };
};
const rowsIn = (w: World, name: string): number =>
  Number(w.state.storage.sql.exec(`SELECT count(*) AS rows FROM corpus__slice_registers__${name}`).one().rows);

export const Cases = casesObject({
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "a file that found a row as an expunged one had it still says that it read otherwise": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    const second = await reads(w, read, csv("Ada Lane,120.00,F-1", BEN), { on: "2024-04-01" });
    await reads(w, read, csv("Ada Lane,120.00,F-1", BEN, ""), { on: "2024-06-01" });
    await w.done("ann", expungeDocument, { document: String(second.kept?.document), ground: UNLAWFUL, reason: REASON });
    await w.settle();
    const { latest } = await rowNamed(w, first, "Ada Lane");
    assert.deepEqual(
      (await extract(w, latest)).says.map(({ says }) => says),
      ["otherwise", "otherwise"],
    );
    const { items } = await between(w, read, ["2024-02-01", "2024-06-01"], "changed");
    assert.deepEqual(
      items.map(({ before, after }) => [written(before), after]),
      [["100.00", null]],
    );
  },

  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "an extract is of the row its file has now, though its period was corrected": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, ""), { on: "2024-06-01" });
    await reads(w, read, csv("Ada Lane,300.00,F-1"), { on: "2025-09-01", year: 2025 });
    const { latest } = await rowNamed(w, first, "Ada Lane");
    const [file] = (await filesOf(w, read)).filter(({ sha256 }) => sha256 === first.file.from.sha256);
    const period = { unit: "year", start: "2025-01-01", end: "2025-12-31" };
    const said = { covers: { covers: "period", period }, date: null, standing: null } as unknown as FileSettled;
    await w.done("ann", settleFile, { file: String(file?.file), said, reason: null });
    await w.settle();
    const { source, says, laterVersion } = await extract(w, latest);
    assert.deepEqual(source.data.covers, said.covers);
    assert.deepEqual(
      says.map((one) => [one.file.data.covers, one.says]),
      [[said.covers, "otherwise"]],
    );
    assert.equal(laterVersion, true);
  },

  // canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
  "of a register without a key the rows that a later file added are shown, and cited": async (state, env) => {
    const w = world(state, env);
    const read = await named(w, { key: [] });
    await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv(BEN, CID), { on: "2024-06-01" });
    await reads(w, read, csv(ADA), { on: "2024-07-01", speaks: "lines_unread" });
    const { first, second, items } = await between(w, read, ["2024-02-01", "2024-06-01"], "added");
    assert.deepEqual(
      items.map(({ row }) => written(row.latest, 0)),
      ["Cid Moor"],
    );
    const row = String(items[0]?.row.row);
    assert.equal((await w.done("ann", citeDifference, { first, second, row })).pieces.length, 1);
    // One of which some line was not read can't tell that it had none.
    assert.deepEqual((await between(w, read, ["2024-07-01", "2024-06-01"], "added")).items, []);
  },

  "a page of the rows a filter covers holds no more than was asked, and misses none": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const lines = Array.from({ length: 60 }, (_, at) => `${at % 3 === 0 ? "Ben" : "Ada"} Lane,${at}.00,F-${at}`);
    const { file } = await reads(w, read, csv(...lines));
    const met: string[] = [];
    for (let after: Parameters<typeof rowsMeeting>[4] = null, turn = 0; turn < 9; turn += 1) {
      const filter = { ...EVERY, names: ["ada"] };
      const page = await rowsMeeting(registersOf(w), read, file.data, filter, after, 25);
      assert.ok(page.rows.length <= 25);
      met.push(...page.rows.map(({ row }) => row));
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual([met.length, new Set(met).size], [40, 40]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a file expunged before its rows are held has those held already looked for no more": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    const text = csv("Ada Lane,120.00,F-1", BEN);
    const begun = await reads(w, read, text, { keeps: false });
    const ctx = await w.as(SCHEDULER);
    await assert.rejects(
      keepRows(registersOf(w), ctx, begun.keep, () => assert.fail("stopped")),
      /stopped/,
    );
    const sha = w.state.storage.sql.exec("SELECT sha256 FROM corpus__slice_registers__meant").one().sha256;
    const [holder] = holdersOf(captureOf(w).capturing, sha as never);
    const document = String(holder?.document);
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: REASON });
    assert.equal((await rowNamed(w, first, "Ada Lane")).standing.standing, "not_read");
    // Asked again nothing of it is kept, which only administrators are told in an export.
    const again = value(await keepRows(registersOf(w), ctx, begun.keep, () => undefined));
    assert.deepEqual([again.document, again.passedOver], [null, 1]);
    assert.deepEqual([rowsIn(w, "kept_file"), rowsIn(w, "kept_none")], [1, 1]);
    assert.deepEqual(
      keptOf(registersOf(w), begun.reading).files.map(({ stands }) => stands),
      ["gone"],
    );
    await reads(w, read, csv("Ada Lane,120.00,F-1", BEN, ""));
    assert.deepEqual(told(w), ["not_read"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "no kept file has the address that a member gave of a register whose files have none": async (state, env) => {
    const w = world(state, env);
    const stated = (address: string) =>
      ({
        kind: "campaign_finance",
        name: "Contributions, at the counter",
        source: "City Clerk",
        address,
        access: "fee",
        useLimit: null,
        read: {
          files: [{ name: PART, address: null, inside: null }],
          form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
          columns: COLUMNS,
          key: ["Filing ID"],
        },
      }) as const;
    const { register } = await w.done("ann", nameRegister, stated("https://records.example.gov/words-of-ann"));
    const read = value(registerRead(listOf(w), register));
    const { kept } = await reads(w, read, csv(ADA), { on: "2024-02-01" });
    await w.done("ann", correctRegister, { register, stated: stated("https://records.example.gov/new") });
    await askHold(w.holds(REGISTERS_PACKAGE).store, { form: "whole" }, (hold) =>
      inOne(w, (tx) =>
        forgetNamedWords(registersOf(w), tx, register, { ground: "confidential" }, "ann" as never, hold),
      ),
    );
    const document = String(kept?.document) as never;
    assert.doesNotMatch(JSON.stringify(arrivalsOf(captureOf(w).capturing, document)), /words-of-ann/);
    const tables = w.state.storage.sql.exec(
      "SELECT name FROM sqlite_master WHERE name LIKE '%provenance%' AND type = 'table'",
    );
    for (const { name } of tables.toArray())
      assert.doesNotMatch(
        JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()),
        /words-of-ann/,
      );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a run that never ended is taken over by its reading, and what it put by goes by itself": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const begun = await reads(w, read, csv(ADA, BEN), { keeps: false });
    const ctx = await w.as(SCHEDULER);
    const registers = registersOf(w);
    /** Begins to keep a file by a run that stands still for good in the middle, with no cleanup code run. */
    const stopped = async ({ keep }: Reading, turn: number): Promise<void> => {
      let asked = 0;
      const rows = async function* () {
        asked += 1;
        yield* begun.compared.keep;
        if (asked === turn) await new Promise(() => undefined);
      };
      void keepRows(registers, ctx, { ...keep, rows }, () => assert.fail("a run that was stopped went on"));
      for (let tick = 0; tick < 20; tick += 1)
        await hasFile(w.files("derived", REGISTERS_PACKAGE.name), "0".repeat(64) as never);
    };
    // As its rows were put by, and as its bytes were.
    await stopped(begun, 1);
    await stopped(begun, 2);
    assert.deepEqual([rowsIn(w, "put_by"), rowsIn(w, "let_go"), rowsIn(w, "keeping")], [2, 1, 1]);
    const said: unknown[] = [];
    const kept = value(await keepRows(registers, ctx, begun.keep, (_, one) => said.push(one)));
    assert.deepEqual([kept.added, said], [2, [kept]]);
    assert.deepEqual([rowsIn(w, "put_by"), rowsIn(w, "let_go"), rowsIn(w, "keeping")], [0, 0, 0]);

    const left = await reads(w, read, csv(ADA, BEN, CID), { keeps: false });
    await stopped(left, 2);
    assert.deepEqual([rowsIn(w, "put_by"), rowsIn(w, "let_go"), rowsIn(w, "keeping")], [2, 1, 1]);
    await w.pass(HOUR);
    await w.settle();
    assert.deepEqual([rowsIn(w, "put_by"), rowsIn(w, "let_go"), rowsIn(w, "keeping")], [0, 0, 0]);
    assert.deepEqual(keptOf(registers, left.reading).files, []);
  },

  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "an answer travels with its fingerprint unless something was left out of it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const whole = await reads(w, read, csv(ADA), { speaks: "answer" });
    const cut = await reads(w, read, csv(BEN), { speaks: "answer", cut: true });
    const one = await extract(w, (await rowNamed(w, whole, "Ada Lane")).latest);
    const { from } = whole.file;
    assert.deepEqual([one.source.sha256, one.source.bytes], [from.sha256, from.bytes]);
    const other = await extract(w, (await rowNamed(w, cut, "Ben Stone")).latest);
    assert.deepEqual([other.source.sha256, other.source.bytes], [null, null]);
  },

  // canon:m3nb22 — A count is a disclosure
  "how big a part proved is told as if no hidden project had read of it, and by a reading that brought rows back":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const text = csv(ADA, BEN);
      const sized = async ({ reading, file }: Reading): Promise<unknown> => {
        const parts = [{ part: PART, bytes: file.from.bytes, rows: 2 }];
        const note = { reading, register: read.register, at: file.listed, parts, unchanged: [] };
        inOne(w, (tx) => noteRead(registersOf(w), tx, note));
        const [one] = (await w.done("bo", listRegisters, { which: "held", after: null, limit: 5 })).items;
        const bytes = one?.parts[0]?.bytes;
        return bytes !== undefined && bytes.figure;
      };
      await reads(w, read, text, { on: "2024-02-01" });
      // A hidden project reads a later file, and finds all as it was.
      await reads(w, read, csv(ADA, BEN, ""), { on: "2024-12-01", open: false });
      const second = await reads(w, read, csv(ADA), { on: "2024-03-01" });
      assert.equal(await sized(second), second.file.from.bytes);
      const third = await reads(w, read, csv(ADA, BEN, "", ""), { on: "2024-04-01" });
      assert.deepEqual(countsOf(third), { ...NONE, held: 2 });
      assert.deepEqual(told(w), ["gone", "came_back"]);
      assert.equal(await sized(third), third.file.from.bytes);
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a removed row comes in by no key or column its register has since, and its removal is told once by each id": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = listed(w, ["Filing ID"]);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01", year: 2024 });
    const second = await reads(w, read, csv("Ada Lane,200.00,F-1"), { on: "2025-02-01", year: 2025 });
    // The first file's row goes to the other year, so that two ids name one row.
    const { row: was } = await rowNamed(w, first, "Ada Lane");
    const file = (await filesOf(w, read)).find(({ sha256 }) => sha256 === first.file.from.sha256);
    const said = { covers: second.file.data.covers, date: null, standing: null };
    await w.done("ann", settleFile, { file: String(file?.file), said, reason: null });
    await w.settle();
    const { row } = await rowNamed(w, first, "Ada Lane");
    await w.done("ann", removeRow, { row, ground: UNLAWFUL, reason: REASON });
    await w.settle();
    const { moved } = rowsMovedAfter(registersOf(w), null, 100);
    assert.deepEqual(
      moved.flatMap((one) => (one.did === "removed" ? [one.row] : [])),
      [row, was],
    );

    // Known by its name and its amount now, with a column more, and without the number it was known by.
    const [name, amount] = COLUMNS as [(typeof COLUMNS)[0], (typeof COLUMNS)[0]];
    const city = { heading: "City", role: { holds: "place", is: null } } as unknown as typeof name;
    const text = (...rows: readonly string[]) => `Contributor,Amount,Filing ID,City\n${rows.join("\n")}\n`;
    for (const columns of [
      [...COLUMNS, city],
      [name, amount, city],
    ]) {
      const other = listed(w, ["Contributor", "Amount"], columns);
      partStands(registersOf(w), other, PART, null);
      await w.settle();
      // One read otherwise, by its old key; one as it was, by its cells.
      const by = await reads(w, other, text("Ada B. Lane,210.00,F-1,Port Ellery"), { year: 2026 });
      assert.deepEqual(countsOf(by), { ...NONE, passedOver: 1 });
      const as = await reads(w, other, text(`${ADA},Port Ellery`), { year: 2027 });
      assert.deepEqual(countsOf(as), { ...NONE, passedOver: 1 });
    }
    // Its first key tells it in a file that has no longer every column it was read by then.
    const number = COLUMNS.find(({ heading }) => heading === "Filing ID") as typeof name;
    const fewer = listed(w, ["Contributor", "Filing ID"], [name, number]);
    partStands(registersOf(w), fewer, PART, null);
    await w.settle();
    const short = await reads(w, fewer, "Contributor,Filing ID\nAda B. Lane,F-1\n", { year: 2028 });
    assert.deepEqual(countsOf(short), { ...NONE, passedOver: 1 });
    assert.equal((await did(w, first, "added")).length, 1);
  },
});
