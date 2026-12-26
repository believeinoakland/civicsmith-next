// What moves a row but a file read in its turn: a word on a file put right, a file given again, a hidden project's
// reading, a new key, a removal; and what of it nobody else is told.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { hasFile } from "@civicsmith/kernel-store";
import { registers as listRegisters } from "@civicsmith/slice-register-list";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, SCHEDULER, value, type World } from "@civicsmith/world";
import {
  type FileSettled,
  keptOf,
  markRows,
  noteRead,
  partStands,
  REGISTERS_PACKAGE,
  type ReadingId,
  type RegisterRead,
  type RowKnown,
  readRow,
  removeRow,
  rowsMeeting,
  searchRegisters,
  setAgainstHeld,
  settleFile,
} from "../../contract.ts";
import { ADA, BEN, countsOf, csv, did, filesOf, NONE, rowNamed, told, written } from "./support.ts";
import {
  arrive,
  brought,
  COLUMNS,
  EVERY,
  importsOf,
  inOne,
  listed,
  named,
  PART,
  type Reading,
  reads,
  registersOf,
  scannerOf,
  world,
} from "./world.ts";

const inYear = (year: number): FileSettled["covers"] => ({
  covers: "period",
  period: { unit: "year", start: `${year}-01-01`, end: `${year}-12-31` },
});
const statedAs = async (w: World, read: RegisterRead, words: string) =>
  (await filesOf(w, read)).find(({ dated }) => dated.dated === "stated" && dated.words === words) ??
  assert.fail(`no file of ${words}`);
/** Has a member say that the file of a date covers another year, and answers nothing until its rows were moved. */
async function corrected(w: World, read: RegisterRead, words: string, year: number): Promise<void> {
  const { file } = await statedAs(w, read, words);
  const said = { covers: inYear(year), date: null, standing: null };
  await w.done("ann", settleFile, { file, said, reason: null });
  await w.settle();
}
/** What is told of a row: its id, the year it is of, how it stands, by which file, and each of its versions. */
async function rowAt(w: World, row: string) {
  const { row: whole, items } = await w.done("bo", readRow, { row, after: null, limit: 50 });
  const on = ({ dated }: (typeof whole)["asOf"]) => (dated.dated === "stated" ? dated.words : dated.dated);
  return {
    row: whole.row,
    year: whole.of.covers.covers === "period" ? whole.of.covers.period.start.slice(0, 4) : null,
    standing: whole.standing.standing,
    asOf: on(whole.asOf),
    versions: items.map((one) => [written(one), one.order, on(one.from)]),
  };
}
const idOf = async (w: World, first: Reading, name: string): Promise<string> => (await rowNamed(w, first, name)).row;
/** Every row a search finds, standing or not, by its first two cells, how it stands and the year it is of. */
const found = async (w: World, read: RegisterRead): Promise<readonly string[]> => {
  const asked = { registers: [read.register], filter: EVERY, standing: false, order: "as_filed", after: null } as const;
  const { items } = await w.done("bo", searchRegisters, { ...asked, limit: 50 });
  return items
    .map(({ latest, standing, of }) =>
      [
        written(latest, 0),
        written(latest),
        standing.standing,
        of.covers.covers === "period" ? of.covers.period.start.slice(0, 4) : "",
      ].join(" "),
    )
    .toSorted();
};
/** Has an import that a member sees, or nobody, have made some readings. */
const seenBy = (w: World, who: string, ...readings: readonly Reading[]): void => {
  const last = readings.at(-1);
  importsOf(w).seen = (ctx) =>
    ctx.caller === who && last !== undefined
      ? [
          {
            parts: null,
            filter: EVERY,
            last: { reading: last.reading, at: last.file.listed },
            has: (one) => readings.some(({ reading }) => reading === one),
          },
        ]
      : [];
};

/** Two files of one row leave its year one after another, and are corrected back, before and after its key came in anew. */
async function leftInTurn(w: World, order: readonly string[]): Promise<void> {
  const read = await named(w);
  const first = await reads(w, read, csv(ADA), { on: "2024-02-01" });
  await reads(w, read, csv(ADA, ""), { on: "2024-06-01" });
  const ada = await idOf(w, first, "Ada Lane");
  for (const on of order) await corrected(w, read, on, 2023);
  assert.deepEqual(await found(w, read), ["Ada Lane 100.00 stands 2023"]);
  const other = (await rowAt(w, ada)).row;
  const before = told(w).length;
  await corrected(w, read, "2024-06-01", 2024);
  const now = await rowAt(w, ada);
  assert.deepEqual([now.row, now.year, now.versions], [ada, "2024", [["100.00", "last", "2024-06-01"]]]);
  assert.deepEqual([(await rowAt(w, other)).row, (await rowAt(w, other)).asOf], [other, "2024-02-01"]);
  assert.deepEqual(told(w).slice(before), ["period_corrected"]);
  // The key comes in by another file while the row is away: that row has it, and there are never two.
  await corrected(w, read, "2024-06-01", 2023);
  const third = await reads(w, read, csv("Ada Lane,120.00,F-1"), { on: "2024-04-01" });
  for (const on of order) await corrected(w, read, on, 2024);
  assert.deepEqual(await found(w, read), ["Ada Lane 100.00 stands 2024"]);
  assert.equal((await rowAt(w, ada)).row, await idOf(w, third, "Ada Lane"));
}

export const Cases = casesObject({
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a file whose period is corrected leaves what later files found as it stood": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, BEN, ""), { on: "2024-06-01" });
    const ada = await idOf(w, first, "Ada Lane");
    await corrected(w, read, "2024-02-01", 2023);
    assert.deepEqual(await found(w, read), [
      "Ada Lane 100.00 stands 2023",
      "Ada Lane 100.00 stands 2024",
      "Ben Stone 50.00 stands 2023",
      "Ben Stone 50.00 stands 2024",
    ]);
    const now = await rowAt(w, ada);
    assert.deepEqual([now.row, now.year, now.versions], [ada, "2024", [["100.00", "last", "2024-06-01"]]]);
    // Nothing of either row reads otherwise: a version of each is another row's now, and that alone is told.
    assert.deepEqual(told(w), ["period_corrected", "period_corrected"]);
  },

  // canon:nnapet — The store is accretive
  "a row whose files leave one after another goes with the last, and is found still": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv(BEN), { on: "2024-03-01" });
    await reads(w, read, csv(ADA, BEN, ""), { on: "2024-04-01" });
    const ada = await idOf(w, first, "Ada Lane");
    await corrected(w, read, "2024-02-01", 2023);
    assert.equal((await rowAt(w, ada)).year, "2024");
    await corrected(w, read, "2024-04-01", 2023);
    const now = await rowAt(w, ada);
    assert.deepEqual([now.year, now.standing, now.asOf], ["2023", "stands", "2024-04-01"]);
    assert.deepEqual(await found(w, read), [
      "Ada Lane 100.00 stands 2023",
      "Ben Stone 50.00 stands 2023",
      "Ben Stone 50.00 stands 2024",
    ]);
  },

  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  // canon:nnapet — The store is accretive
  "a row that its files left, the first of them first, is held again by the later one": async (state, env) =>
    await leftInTurn(world(state, env), ["2024-02-01", "2024-06-01"]),
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a row that its files left, the later of them first, is held again by it": async (state, env) =>
    await leftInTurn(world(state, env), ["2024-06-01", "2024-02-01"]),

  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a row corrected back is held beside those of its key that came in meanwhile, where they are more than one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, ""), { on: "2024-06-01" });
    const ada = await idOf(w, first, "Ada Lane");
    for (const on of ["2024-02-01", "2024-06-01"]) await corrected(w, read, on, 2023);
    await reads(w, read, csv("Ada Lane,120.00,F-1", "Ada Lane,130.00,F-1"), { on: "2024-04-01" });
    const before = told(w).length;
    await corrected(w, read, "2024-06-01", 2024);
    assert.deepEqual(await found(w, read), [
      "Ada Lane 100.00 stands 2023",
      "Ada Lane 100.00 stands 2024",
      "Ada Lane 120.00 stands 2024",
      "Ada Lane 130.00 stands 2024",
    ]);
    const now = await rowAt(w, ada);
    assert.deepEqual([now.row, now.versions], [ada, [["100.00", "last", "2024-06-01"]]]);
    assert.deepEqual(told(w).slice(before), ["period_corrected"]);
  },

  // canon:nnapet — The store is accretive
  "a row looked for no longer stays so, and the only one of its key, as its files leave and are corrected back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { on: "2024-02-01" });
    const second = await reads(w, read, csv("Ada Lane,120.00,F-1"), { on: "2024-03-01" });
    await reads(w, read, csv(ADA, ""), { on: "2024-06-01" });
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: String(second.kept?.document), ground, reason: "An error." });
    await w.settle();
    const before = await found(w, read);
    assert.deepEqual(before, ["Ada Lane 100.00 not_read 2024"]);
    for (const year of [2023, 2024]) for (const on of ["2024-06-01", "2024-02-01"]) await corrected(w, read, on, year);
    assert.deepEqual(await found(w, read), before);
  },

  // canon:nnapet — The store is accretive
  "an id names the row that another names, however many were put right between": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA), { on: "2024-02-01", year: 2024 });
    const second = await reads(w, read, csv("Ada Lane,200.00,F-1"), { on: "2024-03-01", year: 2025 });
    const [one, other] = [await idOf(w, first, "Ada Lane"), await idOf(w, second, "Ada Lane")];
    await corrected(w, read, "2024-02-01", 2025);
    await corrected(w, read, "2024-03-01", 2026);
    await corrected(w, read, "2024-02-01", 2026);
    const now = await rowAt(w, one);
    assert.deepEqual([now.year, now.versions.length], ["2026", 2]);
    assert.equal((await rowAt(w, other)).row, now.row);
    assert.equal(await idOf(w, first, "Ada Lane"), now.row);
    await corrected(w, read, "2024-02-01", 2024);
    assert.deepEqual([(await rowAt(w, one)).row, (await rowAt(w, one)).year], [one, "2024"]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a file that has a row otherwise says nothing of it until that is kept": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv("Ada Lane,120.00,F-1", BEN), { on: "2024-06-01", keeps: false });
    const [ada, ben] = [await idOf(w, first, "Ada Lane"), await idOf(w, first, "Ben Stone")];
    assert.deepEqual([(await rowAt(w, ada)).asOf, (await rowAt(w, ben)).asOf], ["2024-02-01", "2024-06-01"]);
    await reads(w, read, csv("Ada Lane,90.00,F-1", BEN), { on: "2024-04-01" });
    assert.deepEqual((await rowAt(w, ada)).versions, [
      ["90.00", "last", "2024-04-01"],
      ["100.00", "earlier", "2024-02-01"],
    ]);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a hidden project's reading that finds a row still gone is told to nobody else": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await reads(w, read, csv(BEN), { on: "2024-03-01" });
    const ada = await idOf(w, first, "Ada Lane");
    const known = async () => [
      await filesOf(w, read),
      await rowAt(w, ada),
      (await w.done("bo", listRegisters, { which: "held", after: null, limit: 5 })).items.map(({ held }) => held),
    ];
    const before = await known();
    const asked = { open: false, speaks: "answer", filter: { ...EVERY, names: ["ada lane"] } } as const;
    await reads(w, read, csv(BEN, ""), { on: "2024-04-01", ...asked });
    await reads(w, read, csv(BEN, "", ""), { on: null, ...asked });
    assert.deepEqual(await known(), before);
    // The export tells it to administrators alone.
    const rows = (name: string) =>
      w.state.storage.sql.exec(`SELECT count(*) AS rows FROM corpus__slice_registers__${name}`).one().rows;
    assert.deepEqual([rows("file"), rows("file_alone")], [2, 2]);
    const classOf = (name: string) =>
      REGISTERS_PACKAGE.tables.find((table) => String(table.name) === name)?.exportClass;
    assert.deepEqual([classOf("file"), classOf("file_alone")], ["exported", "administrators_only"]);
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "of two files of one date the one that was shown keeps its place from one a hidden project read before it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { on: "2024-02-01" });
    await reads(w, read, csv(ADA, ""), { on: "2024-05-01", open: false });
    const shown = await reads(w, read, csv("Ada Lane,120.00,F-1"), { on: "2024-05-01" });
    const ada = (await did(w, shown, "changed"))[0]?.row.row ?? assert.fail("no row changed");
    await reads(w, read, csv(ADA, ""), { on: "2024-05-01" });
    assert.deepEqual((await rowAt(w, ada)).versions[0], ["120.00", "last", "2024-05-01"]);
    assert.deepEqual(told(w), ["changed"]);
  },

  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "an earlier file wants its reason though a hidden project read it first, and is told to who sees any reading of it":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      await reads(w, read, csv(ADA), { on: "2024-01-01" });
      await reads(w, read, csv(ADA, "", ""), { on: "2024-06-01" });
      const hidden = await reads(w, read, csv(ADA, ""), { on: "2024-05-01", open: false });
      const later = await reads(w, read, csv(ADA, "", "", ""), { on: "2024-07-01", open: false });
      seenBy(w, "ann", hidden, later);
      const whys = async (who: string) =>
        (await filesOf(w, read, who)).map(({ dated, why }) => [dated.dated === "stated" && dated.words, why]);
      assert.deepEqual((await whys("ann")).slice(2).toSorted(), [
        ["2024-05-01", "none_given"],
        ["2024-07-01", "none_needed"],
      ]);
      assert.equal((await whys("bo")).length, 2);
      await reads(w, read, csv(ADA, ""), { on: "2024-05-01" });
      assert.deepEqual((await whys("bo"))[1], ["2024-05-01", "none_given"]);
    },

  // canon:wwwc20 — A "no" always says which kind it is
  "a row isn't gone by a file that has its key on another row, whichever file came first": async (state, env) => {
    const w = world(state, env);
    const files = [
      [csv(ADA, "Ada Lane,110.00,F-1", BEN), { on: "2024-02-01" }],
      [csv("Ada Lane,300.00,F-1", BEN), { on: "2024-06-01" }],
    ] as const;
    for (const order of [files, files.toReversed()]) {
      const read = await named(w, {}, `campaign-${order === files}`);
      for (const [text, given] of order) await reads(w, read, text, given);
      assert.deepEqual(await found(w, read), [
        "Ada Lane 100.00 not_found 2024",
        "Ada Lane 110.00 not_found 2024",
        "Ada Lane 300.00 stands 2024",
        "Ben Stone 50.00 stands 2024",
      ]);
    }
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a dated file that has the rows as an undated one had them changes none, and keeps none a second time": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const undated = await reads(w, read, csv(ADA, BEN), { on: null });
    const dated = await reads(w, read, csv(ADA, BEN, ""), { on: "2024-06-01" });
    assert.deepEqual(countsOf(dated), { ...NONE, held: 2 });
    assert.deepEqual((await rowAt(w, await idOf(w, undated, "Ada Lane"))).versions, [["100.00", "last", "2024-06-01"]]);
  },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a source that gives again what it gave before is followed, whatever a file between says": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN));
    const [given] = await filesOf(w, read);
    w.clock.advance(72 * HOUR);
    const between = new Date(w.clock.now() - 24 * HOUR).toISOString().slice(0, 10);
    await reads(w, read, csv("Ada Lane,120.00,F-1", "Cid Moor,75.00,F-3"), { on: between });
    const again = async (open: boolean) => {
      w.clock.advance(24 * HOUR);
      const reading = `again-${open}` as ReadingId;
      importsOf(w).asked.set(reading, { filter: EVERY, open });
      const at = new Date(w.clock.now()).toISOString() as never;
      const unchanged = [given?.file ?? assert.fail("no file")];
      inOne(w, (tx) => noteRead(registersOf(w), tx, { reading, register: read.register, at, parts: [], unchanged }));
      await w.settle();
    };
    // What a hidden project's reading finds otherwise than it stood moves it for everybody.
    await again(false);
    assert.deepEqual(await found(w, read), [
      "Ada Lane 100.00 stands 2024",
      "Ben Stone 50.00 stands 2024",
      "Cid Moor 75.00 gone 2024",
    ]);
    const files = await filesOf(w, read);
    assert.equal((await rowNamed(w, first, "Ada Lane")).asOf.file, files[0]?.file);
    assert.deepEqual(told(w).toSorted(), ["came_back", "changed", "changed", "gone", "gone"]);
    // Given once more it is as it stood, and moves nothing.
    await again(true);
    assert.equal(told(w).length, 5);
    assert.equal((await filesOf(w, read)).length, files.length + 1);
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "a file given again beside a better one asks for its reason, as it did when it was first given": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { standing: "preliminary" });
    const [given] = await filesOf(w, read);
    w.clock.advance(72 * HOUR);
    const on = new Date(w.clock.now() - 24 * HOUR).toISOString().slice(0, 10);
    await reads(w, read, csv(BEN), { on, standing: "final" });
    // First with the better file just before it, then with itself.
    for (const nth of [1, 2]) {
      w.clock.advance(24 * HOUR);
      const reading = `again-${nth}` as ReadingId;
      importsOf(w).asked.set(reading, { filter: EVERY, open: true });
      const at = new Date(w.clock.now()).toISOString() as never;
      const unchanged = [given?.file ?? assert.fail("no file")];
      inOne(w, (tx) => noteRead(registersOf(w), tx, { reading, register: read.register, at, parts: [], unchanged }));
      await w.settle();
      const [last] = await filesOf(w, read);
      assert.deepEqual([last?.order, last?.standing.standing, last?.why], ["last", "preliminary", "none_given"]);
    }
  },

  "a file that another call expunges as a row is taken out of it goes whole": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const ground = { ground: "unlawful_to_hold" } as const;
    for (const wait of [6, 9, 12]) {
      const rows = [`Ada Lane,${wait}.00,A-${wait}`, `Ben Stone,${wait}.00,B-${wait}`];
      const first = await reads(w, read, csv(...rows), { year: 2000 + wait });
      const [ada, ben] = [await idOf(w, first, "Ada Lane"), await idOf(w, first, "Ben Stone")];
      const document = String(first.kept?.document);
      const removal = w.ask("ann", removeRow, { row: ada, ground, reason: "Not to be held." });
      for (let turn = 0; turn < wait; turn += 1)
        await hasFile(w.files("derived", REGISTERS_PACKAGE.name), "0".repeat(64) as never);
      const expunged = await w.ask("ann", expungeDocument, { document, ground, reason: "Not to be held." });
      const removed = await removal;
      await w.settle();
      const [file] = keptOf(registersOf(w), first.reading).files;
      if (!expunged.ok) {
        // The copy was filed first, so there was no such document any more.
        assert.ok(removed.ok, String(wait));
        continue;
      }
      assert.equal(file?.stands, "gone", String(wait));
      for (const row of [ada, ben])
        assert.equal(await w.refused("bo", readRow, { row, after: null, limit: 5 }), "row_removed", String(wait));
    }
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a new key waits for a file that is still judged, and what a cut reading found is told as before": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const names = ["Ada", "Ben", "Cid", "Dee", "Eve", "Fay", "Gus", "Hal"];
    const lines = names.map((name, at) => `${name},${at}.00,F-${at}`);
    const read = listed(w, ["Contributor"]);
    const first = await reads(w, read, csv(...lines), { on: "2024-02-01" });

    // A later file is compared with half of the rows, and its reading ends there.
    const text = csv(...lines, "");
    const document = await brought(w, text);
    const whole = await reads(w, read, csv(...lines, "", ""), { on: "2024-01-01" });
    const file = {
      ...whole.file,
      dated: { ...first.file.dated, on: { value: "2024-06-01", precision: "day", zone: "UTC" }, words: "2024-06-01" },
      from: { ...whole.file.from, document, sha256: "e".repeat(64) },
    } as typeof whole.file;
    const registers = registersOf(w);
    const covered = (await rowsMeeting(registers, read, file.data, EVERY, null, 2000)).rows;
    const came = await arrive(w, read, EVERY, new TextEncoder().encode(text));
    const upTo = came[3]?.known as RowKnown;
    const half = <T extends { readonly known: string }>(rows: readonly T[]) =>
      rows.filter(({ known }) => known <= upTo);
    const reading = "cut" as ReadingId;
    importsOf(w).asked.set(reading, { filter: EVERY, open: true });
    const ctx = await w.as(SCHEDULER);
    const listedAt = new Date(w.clock.now() + 1000).toISOString() as never;
    const stretch = {
      read,
      file: { ...file, listed: listedAt },
      after: null,
      upTo,
      came: half(came),
      dropped: [],
      covered: half(covered),
    };
    const compared = await setAgainstHeld(registers, ctx, stretch);
    inOne(w, (tx) => value(markRows(registers, tx, ctx, reading, compared)));
    const asOf = async () =>
      (await did(w, first, "added"))
        .map(({ row }) => [written(row.latest, 0), row.asOf.dated.dated === "stated" && row.asOf.dated.words])
        .toSorted();
    const before = await asOf();
    assert.equal(before.filter(([, words]) => words === "2024-06-01").length, 4);

    scannerOf(w).isAway = true;
    const late = await reads(w, read, csv("Ivy,9.00,F-9"), { year: 2023 });
    const other = listed(w, ["Filing ID"]);
    assert.equal(partStands(registers, other, PART, null), null);
    await w.settle();
    assert.deepEqual(told(w), []);
    scannerOf(w).isAway = false;
    await w.pass(HOUR);
    await w.settle();
    assert.ok(partStands(registers, other, PART, null));
    assert.deepEqual(told(w), []);
    assert.deepEqual(await asOf(), before);
    assert.equal((await rowNamed(w, late, "Ivy")).standing.standing, "stands");
    // Each is known by its new key: only what is told by it has another name.
    const renamed = await reads(w, other, csv(...lines.map((line) => line.replace(",", " B,"))), { on: "2024-07-01" });
    assert.deepEqual([countsOf(renamed).changed, countsOf(renamed).added], [names.length, 0]);
  },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "the rows that amend a row are told in the order of their files' dates": async (state, env) => {
    const w = world(state, env);
    const amends = { heading: "Amends", role: { holds: "amendment", says: "of" } } as const;
    const read = await named(w, { columns: [...COLUMNS, amends] });
    const text = (...rows: readonly string[]) => `Contributor,Amount,Filing ID,Amends\n${ADA},\n${rows.join("")}`;
    const first = await reads(w, read, text(), { on: "2024-01-01" });
    await reads(w, read, text("Ada Lane,3.00,F-9,F-1\n"), { on: "2024-06-01" });
    await reads(w, read, text("Ada Lane,2.00,F-8,F-1\n"), { on: "2024-03-01" });
    const { by } = (await rowNamed(w, first, "Ada Lane")).amendment;
    const amounts = [];
    for (const row of by) amounts.push((await rowAt(w, row)).versions[0]?.[0]);
    assert.deepEqual(amounts, ["2.00", "3.00"]);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a standing isn't quoted from a page that has no verdict yet": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { on: "2024-02-01" });
    scannerOf(w).isAway = true;
    const document = await brought(w, "Final results are certified.\n");
    const { file, data } = await statedAs(w, read, "2024-02-01");
    const place = { kind: "sheet-range", ref: "csv!A1", sheet: "csv", range: "A1" };
    const standing = { standing: "final", words: "Final results", passage: { in: "document", document, place } };
    const said = { covers: data.covers, date: null, standing } as unknown as FileSettled;
    assert.equal(await w.refused("bo", settleFile, { file, said, reason: null }), "document_not_in_use");
    assert.equal((await statedAs(w, read, "2024-02-01")).standing.standing, "undetermined");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a row of another year under the key of a removed one is passed over, and isn't missed": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01", year: 2024 });
    const other = await reads(w, read, csv("Ada Lane,300.00,F-1"), { on: "2025-02-01", year: 2025 });
    const row = await idOf(w, first, "Ada Lane");
    await w.done("ann", removeRow, { row, ground: { ground: "unlawful_to_hold" }, reason: "Not to be held." });
    await w.settle();
    const before = told(w);
    const same = await reads(w, read, csv("Ada Lane,300.00,F-1", ""), { on: "2025-03-01", year: 2025 });
    assert.deepEqual(countsOf(same), { ...NONE, held: 1, passedOver: 1 });
    const otherwise = await reads(w, read, csv("Ada Lane,310.00,F-1"), { on: "2025-04-01", year: 2025 });
    assert.deepEqual(countsOf(otherwise), { ...NONE, held: 1, passedOver: 1 });
    const now = await rowAt(w, await idOf(w, other, "Ada Lane"));
    assert.deepEqual([now.standing, now.asOf, now.versions.length], ["stands", "2025-03-01", 1]);
    assert.deepEqual(told(w), before);
  },
});
