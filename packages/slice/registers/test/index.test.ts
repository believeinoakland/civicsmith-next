// The index of a kept file, and how rows that came are told from rows held: by code that needs no storage.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get } from "@civicsmith/found-jurisdictions";
import type { ColumnRole, RowFilter } from "../contract.ts";
import { columnsOf, Taker } from "../src/arriving.ts";
import { filterFault, NO_FILTER, RowReader, unanswerable, Wanted } from "../src/filter.ts";
import { Cleaner } from "../src/keeping.ts";
import {
  type Came,
  cameRead,
  cameWritten,
  digestsOf,
  type Held,
  heldRead,
  knownWritten,
  looseOf,
  match,
  PARTS,
  partOf,
} from "../src/matching.ts";
import { IndexMaker, IndexReader, joined } from "../src/segment.ts";
import { candidatesIn, lineAt, linesWritten, mayBeWithin } from "../src/segments.ts";
import { base64 } from "../src/text.ts";

const ROLES: readonly ColumnRole[] = [
  { holds: "identifier", is: "other", space: null },
  { holds: "name", part: null },
  { holds: "amount", currency: "USD" },
  { holds: "day", order: null },
  { holds: "place", is: "town" },
];
const NAMES = ["Jane Roe", "Edgar Poe", "Ann Loe", "Bo Doe", "Jane Poe"];
const row = (n: number): readonly string[] => [
  `N${n}`,
  NAMES[n % 5] ?? "",
  n % 97 === 0 ? "unread" : `${(n * 37) % 1000}.${n % 10}`,
  `2024-0${(n % 9) + 1}-1${n % 9}`,
  n % 2 === 0 ? "Port Ellery" : `Portside ${n % 40}`,
];
const COUNT = 6_000;

function indexed(count = COUNT, removed: ReadonlySet<number> = new Set()) {
  const maker = new IndexMaker();
  const reader = new RowReader(ROLES);
  for (let n = 0; n < count; n++) {
    const digests = digestsOf(row(n), [0]);
    const known = knownWritten(digests.key as Uint8Array, digests.cells);
    maker.add(n * 50, 50, removed.has(n) ? null : { read: reader.read(row(n)), known });
  }
  const { pieces, parts } = maker.make();
  const bytes = joined(pieces);
  let read = 0;
  const index = new IndexReader(parts, async (offset, length) => {
    read += length;
    return bytes.slice(offset, offset + length);
  });
  return { index, bytes, taken: () => read };
}

test("rows are led to by any filter just as reading every one finds them, and little of the index is read", async () => {
  const { index, bytes, taken } = indexed();
  const reader = new RowReader(ROLES);
  const filters: readonly Partial<RowFilter>[] = [
    { names: ["roe jane"] },
    { names: ["poe"], amount: { from: "100", to: "150.5" } },
    { identifiers: [{ is: "other", space: null, value: "N4999" }] },
    { places: ["portside 1"] },
    { days: { from: "2024-03-01", to: "2024-04-30" } },
    { names: ["nobody"] },
  ];
  for (const asked of filters) {
    const filter = { ...NO_FILTER, ...asked };
    const wanted = new Wanted(filter);
    const meets = (n: number) => wanted.meets(reader.read(row(n))) === "yes";
    const whole = Array.from({ length: COUNT }, (_, n) => n).filter(meets);
    const candidates = await candidatesIn(index, filter);
    const all = candidates === null ? Array.from({ length: COUNT }, (_, n) => n) : [...candidates];
    const rows = (await index.rows(all)).filter((one) => mayBeWithin(filter, one));
    const found = rows.map(({ n }) => n).filter(meets);
    assert.deepEqual(
      found.sort((a, b) => a - b),
      whole,
      JSON.stringify(asked),
    );
  }
  const before = taken();
  await candidatesIn(index, { ...NO_FILTER, identifiers: [{ is: "other", space: null, value: "N7" }] });
  assert.ok(taken() - before < bytes.length / 50);
});

test("rows stand in the order of their days and of their amounts, those with none last, and none that was removed", async () => {
  const { index } = indexed(500, new Set([3, 4]));
  for (const [order, of] of [
    ["latest", "days"],
    ["largest", "amounts"],
  ] as const) {
    const rows = await index.ordered(order, 0, 1_000);
    assert.equal(rows.length, 498);
    const figures = rows.map((one) => one[of]?.[1] ?? Number.NEGATIVE_INFINITY);
    assert.deepEqual(
      figures,
      [...figures].sort((a, b) => b - a),
    );
  }
  assert.deepEqual((await index.ordered("latest", 490, 100)).length, 8);
  assert.equal((await index.known(0, 255)).length / 28, 498);
});

test("the line of each row is told, however they are parted", () => {
  const lines = [2, 3, 4, 9, 10, 500, 70_000, 70_001, 5_000_000_000];
  const segment = { lines: base64(linesWritten(lines)) };
  assert.deepEqual(
    lines.map((_, n) => lineAt(segment, n)),
    lines,
  );
  assert.ok(linesWritten(Array.from({ length: 100_000 }, (_, n) => n + 2)).length < 8);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:nnapet — The store is accretive
test("rows set against those held a part at a time come to what all at once do", () => {
  const came: (Came & { piece: number })[] = [];
  const held: Held[] = [];
  const cells = (n: number, text = "x") => [`N${n}`, text];
  const comes = (n: number, text: string, line: number) =>
    void came.push({ ...digestsOf(cells(n, text), [0]), offset: line * 10, length: 10, line, wanted: true, piece: 0 });
  const holds = (n: number, text: string, loose = false) => {
    const digests = digestsOf(cells(n, text), [0]);
    held.push({
      known: loose ? looseOf(digests, 0) : (digests.key as Uint8Array),
      cells: digests.cells,
      seg: loose ? 2 : 1,
      n,
    });
  };
  for (let n = 0; n < 400; n++) {
    if (n % 5 !== 0) comes(n, n % 7 === 0 ? "otherwise" : "x", n);
    if (n % 11 === 0) comes(n, "twin", 1_000 + n);
    if (n % 3 !== 0) holds(n, "x");
    else if (n % 33 === 0) holds(n, "twin", true);
  }
  const barred = new Set([String.fromCharCode(...(digestsOf(cells(1), [0]).key as Uint8Array))]);
  const run = (from: number, to: number) => {
    const isIn = (digest: Uint8Array) => (digest[0] ?? 0) >= from && (digest[0] ?? 0) <= to;
    return match({
      came: came.filter(({ key }) => isIn(key as Uint8Array)),
      held: held.filter(({ known }) => isIn(known)),
      covers: () => true,
      isLoose: ({ seg }) => seg === 2,
      hasKey: true,
      barred,
      isWhole: true,
    });
  };
  const counts = (of: ReturnType<typeof run>) => [
    of.added,
    of.changed.length,
    of.stand.length,
    of.gone.length,
    of.lost.length,
    of.passedOver,
    of.kept.length,
  ];
  const whole = counts(run(0, 255));
  const parts = [0, 64, 128, 192].map((from) => counts(run(from, from + 63)));
  assert.deepEqual(
    whole,
    whole.map((_, i) => parts.reduce((sum, part) => sum + (part[i] ?? 0), 0)),
  );
  assert.ok(
    whole.every((count) => count > 0),
    String(whole),
  );

  const { bytes, fence } = cameWritten(came);
  assert.equal(cameRead(bytes, true).length, came.length);
  assert.deepEqual([fence.length, fence[256]], [257, came.length]);
  assert.equal([...heldRead(knownList(held), 1)].length, held.length);
});
const knownList = (held: readonly Held[]): Uint8Array =>
  joined(
    held.map(({ known, cells, n }) => joined([knownWritten(known, cells), new Uint8Array([0, 0, n >> 8, n & 255])])),
  );

// canon:wwwc20 — A "no" always says which kind it is
test("a filter is refused by the field that can't be asked", () => {
  const fault = (over: Partial<RowFilter>, alone = true) =>
    filterFault({ ...NO_FILTER, ...over }, alone)?.field ?? null;
  const number = (value: string) => [{ is: "other", space: null, value }] as const;
  assert.deepEqual(
    [
      fault({}),
      fault({ names: ["-"] }),
      fault({ places: Array(201).fill("x") }),
      fault({ entryKinds: ["x".repeat(201)] }),
      fault({ identifiers: number("Roe") }),
      fault({ identifiers: number("7") }),
      fault({ identifiers: number("7") }, false),
      fault({ amount: { from: "1,000", to: null } }),
      fault({ amount: { from: null, to: null } }),
      fault({ days: { from: "2024-1-1", to: null } }),
    ],
    [null, "names", "places", "entryKinds", "identifiers", null, "identifiers", "amount", "amount", "days"],
  );
  assert.equal(unanswerable({ ...NO_FILTER, organizations: ["x"] }, ROLES), "organizations");
  assert.equal(
    unanswerable({ ...NO_FILTER, identifiers: [{ is: "filer", space: null, value: "7" }] }, ROLES),
    "identifiers",
  );
  assert.equal(unanswerable({ ...NO_FILTER, names: ["x"] }, ROLES), null);
});

test("a list parted anywhere by the first two bytes of its digests has each row in one part", () => {
  const rows = Array.from({ length: 3_000 }, (_, n) => digestsOf([`N${n}`, "x"], [0]));
  const came = rows.map((row, line) => ({ ...row, offset: line, length: 1, line, wanted: true }));
  const { bytes } = cameWritten(came);
  const size = bytes.length / came.length;
  for (const some of [PARTS, 300, 7_919]) {
    const lines: number[] = [];
    for (let from = 0; from < PARTS; from += some) {
      const part = cameRead(partOf(bytes, size, from, Math.min(PARTS, from + some) - 1), true);
      lines.push(...part.map(({ line }) => line));
    }
    assert.deepEqual(
      [...lines].sort((a, b) => a - b),
      came.map(({ line }) => line),
      String(some),
    );
  }
  for (const row of rows.slice(0, 50))
    assert.deepEqual(looseOf(row, 3).subarray(0, 2), (row.key as Uint8Array).subarray(0, 2));
});

/** The cells kept of one row, and which of them held a contact, by the profile the tests have. */
function cleaned(...given: readonly (readonly [cell: string, role: ColumnRole])[]) {
  const profile = get("test-port-ellery" as never);
  const made = combine(profile === null ? [] : [profile]);
  if (!made.ok) assert.fail("the profile does not combine");
  return new Cleaner(
    made.view,
    given.map(([, role]) => role),
  ).clean(given.map(([cell]) => cell));
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
test("a contact is left out of a column of postal codes too, and no code tells a house wherever it stands", () => {
  const code: ColumnRole = { holds: "place", is: "postal_code" };
  const words: ColumnRole = { holds: "words" };
  const kept = (cell: string, role: ColumnRole) => {
    const { cells, emptied } = cleaned([cell, role]);
    return [cells[0], emptied.length];
  };
  assert.deepEqual(kept("510-555-0177", code), ["[telephone number left out]", 1]);
  assert.match(String(kept("12 Quay Street", code)[0]), /^\[street address left out\] /);
  for (const cell of ["94612", "94612-1234", "94612 1234", "946121234", " 94612-1234 "])
    assert.equal(kept(cell, code)[0], "94612", cell);
  assert.deepEqual(kept("K1A 0B1", code), ["K1A 0B1", 0]);
  assert.deepEqual(kept("moved to ZIP 94612-1234 in May", words), ["moved to ZIP 94612 in May", 0]);
  assert.deepEqual(kept("Port Ellery, QX 94612-1234", words), ["Port Ellery, QX 94612", 0]);
  assert.deepEqual(kept("Case 12345-2024, no 12345-2024", words), ["Case 12345-2024, no 12345-2024", 0]);
});

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
test("an address takes the postal code and the state of its row where it gives none, unless it is of another town", () => {
  const read = (home: string, town: string, region: string, code: string) =>
    cleaned(
      [home, { holds: "address" }],
      [town, { holds: "place", is: "town" }],
      [region, { holds: "place", is: "region" }],
      [code, { holds: "place", is: "postal_code" }],
    ).cells[0]?.replace("[street address left out] ", "");
  assert.equal(read("12 Quay Street, Port Ellery", "", "QX", "94612"), "Port Ellery; 94612; Ropewalk; District 2");
  assert.equal(
    read("12 Quay Street, Port Ellery", "Pt Ellery", "", "94612"),
    "Port Ellery; 94612; Ropewalk; District 2",
  );
  assert.equal(read("12 Quay Street, Port Ellery 94607", "", "", "94612"), "Port Ellery; 94607; Ropewalk; District 2");
  assert.match(String(read("12 Quay Street, Port Ellery", "", "TX", "")), /^Port Ellery; undetermined; undetermined/);
  assert.match(
    String(read("12 Quay Street, Port Ellery", "Elsewhere", "TX", "99999")),
    /^Port Ellery; undetermined; R/,
  );
});

test("a row is too long by the bytes of its kept cells, and not by what is left out", async () => {
  const columns = [
    { heading: "id", keeps: true, role: { holds: "words" } },
    { heading: "note", keeps: true, role: { holds: "words" } },
    { heading: "more", keeps: false, why: "not_said" },
  ] as const;
  const described = { columns, keyed: ["id"] } as never;
  const at = columnsOf(described, ["id", "note", "more"]) ?? assert.fail("the headings are the register's");
  const profile = combine([]);
  if (!profile.ok) assert.fail("no profile does not combine");
  const taker = new Taker({
    described,
    columns: at,
    filter: NO_FILTER,
    cleaner: new Cleaner(profile.view, [{ holds: "words" }, { holds: "words" }]),
    isHeld: () => false,
    hold: async () => "" as never,
    keepsText: false,
  });
  const take = (...cells: readonly string[]) => taker.take([{ cells, line: 1, over: false }]);
  await take("1", "short", "x".repeat(1_100_000));
  assert.deepEqual([taker.tally.wanted, taker.tally.undetermined], [1, 0]);
  await take("2", "\u20ac".repeat(400_000), "");
  assert.deepEqual([taker.tally.wanted, taker.tally.undetermined], [1, 1]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:nnapet — The store is accretive
test("a row held is told by its cells before its key, so that none is taken for another's change", () => {
  const of = (cells: readonly string[]) => digestsOf(cells, [0]);
  const [first, amended, third] = [of(["1", "a"]), of(["1", "b"]), of(["1", "c"])];
  const byKey = (row: typeof first, n: number): Held => ({ known: row.key as Uint8Array, cells: row.cells, seg: 1, n });
  const byCells = (row: typeof first, n: number): Held => ({ known: looseOf(row, 0), cells: row.cells, seg: 2, n });
  const run = (held: readonly Held[], ...rows: readonly (typeof first)[]) => {
    const { stand, changed, kept, lost, added } = match({
      came: rows.map((row, line) => ({ ...row, offset: line, length: 1, line, wanted: true, piece: 0 })),
      held,
      covers: () => true,
      isLoose: ({ seg }) => seg === 2,
      hasKey: true,
      barred: new Set(),
      isWhole: true,
    });
    return [stand, changed, lost]
      .map((some) => some.map(({ seg, n }) => `${seg}:${n}`))
      .concat([[added, kept.length].map(String)]);
  };
  const both = [byKey(first, 0), byCells(amended, 0)];
  assert.deepEqual(run(both, amended), [["2:0"], [], ["1:0"], ["0", "0"]]);
  assert.deepEqual(run(both, third), [[], ["1:0"], ["2:0"], ["0", "1"]]);
  const shared = [byKey(first, 0), byKey(amended, 1)];
  assert.deepEqual(run(shared, first, amended), [["1:0", "1:1"], [], [], ["0", "0"]]);
  assert.deepEqual(run(shared, third), [[], [], ["1:0", "1:1"], ["1", "1"]]);
});
