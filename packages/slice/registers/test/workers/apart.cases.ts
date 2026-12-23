// Rows told from one another and kept apart: files of the same bytes, keys that several rows share, lines that can't be
// read, and what the profiles learn, none of which is a change of the register's.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { importReadings, type ListedRegister, readRow, registers, removeRow, rowsMovedAfter } from "../../contract.ts";
import {
  brought,
  cellsOf,
  DAY,
  everyRow,
  FILE_AT,
  filed,
  HOUR,
  HUSH,
  importOf,
  listing,
  notPlanned,
  paged,
  plan,
  refusedCode,
  search,
  serve_,
  THREE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const [ONE, TWO, LAST] = THREE as readonly [(typeof THREE)[0], (typeof THREE)[0], (typeof THREE)[0]];
const file = (name: string, address: string) => ({ name, address, inside: null, bytes: null, rows: null });
let tags = 0;
const again = async (w: World, id: string, text: string) => {
  tags += 1;
  serve_(w, text, `"t${tags}"`);
  await w.again(id);
  await w.pass(HOUR);
  return (await importOf(w, id)).last.rows;
};
const counts = ({ added, changed, gone, notFound, held }: Awaited<ReturnType<typeof again>>) => [
  added,
  changed,
  gone,
  notFound,
  held,
];
const UNLAWFUL = { ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." } as const;

export const Cases = casesObject({
  // canon:nnapet — The store is accretive
  "a row that goes back to what it said, and the same rows in another part or register, are each kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(ONE));
    const made = await brought(w);
    for (const [amount, versions] of [
      ["9", 2],
      ["250.00", 3],
      ["9", 4],
    ] as const) {
      assert.deepEqual(counts(await again(w, made.import, filed({ ...ONE, amount }))), [0, 1, 0, 0, 0]);
      const rows = await search(w);
      assert.deepEqual([cellsOf(rows, "amount"), rows.items[0]?.versions], [[amount], versions]);
    }

    const other = "https://filings.example.gov/other.csv";
    w.here.listed.push(listing({ key: "parted", files: [file("one", FILE_AT), file("two", other)] }));
    serve_(w, filed(ONE), '"p"');
    serve_(w, filed(ONE), '"p"', other);
    const parted = await brought(w, { register: "parted" });
    assert.deepEqual([parted.last.rows.added, parted.last.documents.length], [2, 2]);
    assert.equal((await search(w, {}, { registers: ["parted"] })).items.length, 2);
    const [listed] = (await w.done("ann", registers, { which: "all", ...paged })).items.filter(
      ({ register }) => register === "parted",
    );
    assert.deepEqual(
      listed?.parts.map(({ rows }) => rows.figure),
      [1, 1],
    );
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a row alone in each file that keeps it is removed from them all, and so is the next such row": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed({ ...ONE, memo: "secret word" }));
    const made = await brought(w);
    await again(w, made.import, filed({ ...ONE, memo: "secret again" }));
    await again(w, made.import, filed({ ...ONE, memo: "secret again" }, { ...TWO, memo: "secret third" }));
    const rows = await search(w);
    assert.deepEqual(cellsOf(rows, "first"), ["Jane", "Edgar"]);
    for (const [i, copies] of [2, 1].entries()) {
      const gone = await w.done("ann", removeRow, { row: String(rows.items[i]?.row), ...UNLAWFUL });
      assert.equal(new Set(gone.copies).size, copies);
      await w.settle();
    }
    assert.deepEqual((await search(w)).items, []);
    await w.pass(2 * DAY);
    assert.ok(!everyRow(w).includes("secret") && !(await w.files()).includes("secret"));
    const after = await again(w, made.import, filed(ONE, TWO, LAST));
    assert.deepEqual([after.added, after.passedOver], [1, 2]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a blank cell in a register of one column is a row, and holds up no other register's": async (state, env) => {
    const w = await world(state, env);
    const columns = [{ heading: "name", keeps: true, role: { holds: "name", part: null } }] as const;
    const at = "https://filings.example.gov/names.csv";
    w.here.listed.push(listing({ key: "names", columns, keyed: [], files: [file("all", at)] }), listing());
    serve_(w, 'name\nJane Roe\n""\nEdgar Poe\n', '"1"', at);
    serve_(w, filed(...THREE));
    const [names, other] = [await brought(w, { register: "names" }), await brought(w)];
    assert.deepEqual([names.last.doing, names.last.rows.added, other.last.doing], ["done", 3, "done"]);
    const rows = await search(w, {}, { registers: ["names"] });
    assert.deepEqual(cellsOf(rows, "name"), ["Jane Roe", "", "Edgar Poe"]);
    await w.done("ann", removeRow, { row: String(rows.items[0]?.row), ...UNLAWFUL });
    await w.settle();
    assert.deepEqual(cellsOf(await search(w, {}, { registers: ["names"] }), "name"), ["", "Edgar Poe"]);
  },

  // canon:nnapet — The store is accretive
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a register given a key that several held rows share holds each of them once, and knows each again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing({ keyed: [] }));
    const amended = { ...ONE, amount: "300", memo: "amended" };
    serve_(w, filed(ONE, amended, TWO));
    const made = await brought(w);
    w.here.listed[0] = listing();
    assert.deepEqual(counts(await again(w, made.import, filed(ONE, amended, TWO))), [0, 0, 0, 0, 3]);
    assert.deepEqual(cellsOf(await search(w), "amount"), ["250.00", "300", "1,000"]);
    // Whose later version one is that reads otherwise can't be told of two.
    assert.deepEqual(counts(await again(w, made.import, filed({ ...ONE, amount: "4" }, TWO))), [1, 0, 0, 2, 1]);
    assert.equal((await search(w)).items.length, 4);

    // To remove one of them bars no other of its key.
    serve_(w, filed(ONE, { ...ONE, memo: "twin" }), '"twin"');
    w.here.listed.push(listing({ key: "shared", keyed: [] }));
    const shared = await brought(w, { register: "shared" });
    w.here.listed[1] = listing({ key: "shared" });
    serve_(w, `${filed(ONE, { ...ONE, memo: "twin" })}\r\n`, '"twins"');
    await w.again(shared.import);
    await w.pass(HOUR);
    const [one] = (await search(w, {}, { registers: ["shared"] })).items;
    await w.done("ann", removeRow, { row: String(one?.row), ...UNLAWFUL });
    await w.settle();
    await w.again(shared.import);
    await w.pass(HOUR);
    const { rows } = (await importOf(w, shared.import)).last;
    assert.deepEqual([counts(rows), rows.passedOver], [[0, 0, 0, 0, 1], 1]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amendment that takes its original's place stands, and the original is the one not found": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(ONE, TWO));
    const made = await brought(w);
    const amended = { ...ONE, amount: "300" };
    assert.deepEqual(counts(await again(w, made.import, filed(ONE, amended, TWO))), [1, 0, 0, 0, 2]);
    assert.deepEqual(counts(await again(w, made.import, filed(amended, TWO))), [0, 0, 0, 1, 2]);
    const rows = (await search(w)).items.map(({ latest, standing, versions }) => [
      latest.cells[5]?.written,
      standing.standing,
      versions,
    ]);
    assert.deepEqual(rows, [
      ["250.00", "not_found", 1],
      ["1,000", "stands", 1],
      ["300", "stands", 1],
    ]);
  },

  // canon:wwwc20 — A "no" always says which kind it is
  "a row is gone only where every line could be read, and else not found": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const made = await brought(w);
    const broken = `${filed(ONE, TWO)}\r\n3,,Róe,Janet,Friends, of the Harbor,50,13/13/2025,Elsewhere,,510-555-0100`;
    const rows = await again(w, made.import, broken);
    assert.deepEqual([counts(rows), rows.undetermined], [[0, 0, 0, 1, 2], 1]);
    assert.equal((await search(w)).items[2]?.standing.standing, "not_found");
    assert.deepEqual(counts(await again(w, made.import, filed(ONE, TWO))), [0, 0, 1, 0, 2]);
    assert.equal((await search(w)).items[2]?.standing.standing, "gone");
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:k96jgc — Following watches and captures, and never says what a change means
  "what the profiles learn of where an address stands is no change of the register's": async (state, env) => {
    const w = await world(state, env);
    const columns: ListedRegister["columns"] = [
      { heading: "id", keeps: true, role: { holds: "identifier", is: "other", space: null } },
      { heading: "home", keeps: true, role: { holds: "address" } },
      { heading: "zip", keeps: true, role: { holds: "place", is: "postal_code" } },
    ];
    w.here.listed.push(listing({ columns }));
    const full = w.here.view;
    const [town] = (full as unknown as { localities: readonly object[] }).localities;
    w.here.view = { ...full, localities: [{ ...town, neighborhoods: undefined, districts: undefined }] } as never;
    const text = 'id,home,zip\n1,"12 Quay Street, Port Ellery",94612\n2,"14 Quay Street, Port Ellery",\n';
    serve_(w, text);
    const made = await brought(w);
    // The postal code is of the row's own column, since the address gives none.
    assert.match(String(cellsOf(await search(w), "home")[0]), / Port Ellery; 94612; undetermined/);
    w.here.view = full;
    assert.deepEqual(counts(await again(w, made.import, text)), [0, 0, 0, 0, 2]);
    assert.deepEqual(rowsMovedAfter(w.registers, null, 10).moved, []);
    const moved = text.replace("12 Quay Street, Port Ellery", "12 Quay Street, Elsewhere, QX");
    assert.deepEqual(counts(await again(w, made.import, moved)), [0, 1, 0, 0, 1]);
  },

  // canon:wwwc20 — A "no" always says which kind it is
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "several numbers asked at an address each are each looked for in their own answer alone": async (state, env) => {
    const w = await world(state, env);
    const answer = (of: string) => `https://filings.example.gov/${of}/{value}.csv`;
    const two = listing().columns.map((column) =>
      column.heading === "memo"
        ? { heading: "memo", keeps: true as const, role: { holds: "identifier", is: "filer", space: "fund" } as const }
        : column,
    );
    const rowsFor = [
      { is: "filer", space: "person", address: answer("of") },
      { is: "filer", space: "fund", address: answer("fund") },
    ] as const;
    w.here.listed.push(listing({ columns: two, rowsFor }));
    const poe = { ...TWO, filer: "88" };
    const at = (of: string, value: string) => answer(of).replace("{value}", value);
    serve_(w, filed(ONE), '"1"', at("of", "77"));
    serve_(w, filed(poe), '"1"', at("of", "88"));
    const filer = (value: string, space: string | null = "person") => ({ is: "filer", space, value }) as const;
    const made = await brought(w, { filter: { identifiers: [filer("77"), filer("88")] }, project: TIPS });
    // Each answer waits for what is kept of the one before it.
    await w.pass(HOUR);
    assert.deepEqual(counts((await importOf(w, made.import)).last.rows), [2, 0, 0, 0, 0]);
    await w.pass(WEEK + HOUR);
    const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
    assert.deepEqual([items.length, items[0] && counts(items[0].rows)], [2, [0, 0, 0, 0, 2]]);
    assert.deepEqual(rowsMovedAfter(w.registers, null, 10).moved, []);
    assert.equal((await search(w, {}, { standing: true })).items.length, 2);

    // A number of no space is asked at the address of each, and where one has none the whole file is read.
    serve_(w, filed({ ...LAST, memo: "77" }), '"1"', at("fund", "77"));
    const { import: id } = await brought(w, { filter: { identifiers: [filer("77", null)] } });
    await w.pass(HOUR);
    const any = await importOf(w, id);
    assert.deepEqual([any.last.rows.added, any.last.rows.held, any.last.rows.notFound], [1, 1, 0]);
    w.here.listed.push(listing({ key: "half", columns: two, rowsFor: rowsFor.slice(0, 1) }));
    serve_(w, filed(ONE, poe, { ...LAST, memo: "77" }));
    const half = await brought(w, { register: "half", filter: { identifiers: [filer("77", null)] } });
    assert.deepEqual([half.last.rows.added, half.last.files.map(({ of }) => of)], [2, ["file"]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a plan's figures are what the import would do, and one told from a part says so": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    const many = (from: number, to: number) =>
      Array.from({ length: to - from }, (_, i) => ({ id: from + i, last: "Roe", amount: "5" }));
    serve_(w, filed(...many(1, 2_001)));
    const made = await brought(w);
    serve_(w, filed(...many(1, 3_001)), '"2"');
    const figures = async (given = {}) => {
      const { adds, changes, holds } = await plan(w, given);
      return [adds, changes, holds].map((one) => [one.figure, "how" in one && one.how]);
    };
    const sure = (...of: readonly number[]) => of.map((one) => [one, "counted"]);
    assert.deepEqual(await figures(), sure(1_000, 0, 2_000));
    const some = await figures({ filter: { names: ["roe"] } });
    assert.deepEqual(
      some.map(([, how]) => how),
      Array(3).fill("estimated"),
    );

    const [row] = (await search(w)).items;
    await w.done("ann", removeRow, { row: String(row?.row), ...UNLAWFUL });
    await w.settle();
    serve_(w, filed(...many(1, 4), { id: 3, last: "Roe", amount: "7" }), '"3"');
    assert.deepEqual(await figures(), sure(1, 0, 2));
    const { added, changed, held, passedOver } = await again(
      w,
      made.import,
      filed(...many(1, 4), { id: 3, last: "Roe", amount: "7" }),
    );
    assert.deepEqual([added, changed, held, passedOver], [1, 0, 2, 1]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:wwwc20 — A "no" always says which kind it is
  "a reading that changed nothing is told by no date, and a search lists no import that came to nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    await brought(w, { project: HUSH, filter: { organizations: ["harbor"] } }, "sam");
    const read = async () => {
      const [one] = (await w.done("ann", registers, { which: "all", ...paged })).items;
      return one;
    };
    const before = await read();
    assert.deepEqual([before?.rows.figure, before?.held?.rows], [3, 2]);
    await w.pass(WEEK + HOUR);
    await plan(w, { by: "count" }, "sam");
    await w.settle();
    assert.deepEqual(await read(), before);
    assert.equal((await plan(w)).minutes, null);
    assert.notEqual((await plan(w, {}, "sam")).minutes, null);

    w.pages.set(FILE_AT, { status: 404 });
    const everything = await plan(w).catch(() => null);
    assert.equal(everything, null);
    serve_(w, filed(...THREE), '"2"');
    const { plan: id } = await plan(w, { filter: { places: ["else"] } });
    await w.begin(id);
    w.pages.set(FILE_AT, { status: 404 });
    await w.settle();
    assert.deepEqual((await search(w)).searched[0]?.by, []);
    assert.equal((await search(w, {}, {}, "sam")).searched[0]?.by.length, 1);
  },

  "a register whose key names a column left out is not brought in, since no row would be known again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing({ keyed: ["id", "phone"] }));
    serve_(w, filed(...THREE));
    assert.equal(refusedCode(await notPlanned(w)), "columns_unsaid");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a file held from use waits for one verdict however often its rows are read again": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(ONE));
    w.flagAll(true);
    const made = await brought(w);
    await w.pass(HOUR);
    await again(w, made.import, filed(ONE));
    const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
    const [document] = items[0]?.documents ?? [];
    assert.deepEqual(
      items.map(({ documents }) => documents),
      [[document], []],
    );
    w.flagAll(false);
    await w.release();
    await w.pass(DAY);
    const rows = await search(w);
    assert.equal(rows.items.length, 1);
    const { items: versions } = await w.done("ann", readRow, { row: String(rows.items[0]?.row), ...paged });
    assert.equal(versions.length, 1);
  },
});
