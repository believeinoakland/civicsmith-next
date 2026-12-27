// Untrusted texts of any size and shape are read in bounded work: every type's detect and parse count the characters
// they examine, readings keep at most their stated numbers of references and entries and say where they stopped, and
// the windowed reading gives the answers a whole-text reading gives. Work is asserted as a count, never as a time.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allMatches,
  type ContentType,
  contentRegistry,
  contentTypes,
  type ReadContext,
  type Reading,
  readText,
  registerContentTypes,
  type SourceRef,
  stackRegistry,
} from "../contract.ts";
import { REFERENCES_MAX, rawMergedHits, SIGHTINGS_MAX } from "../src/content/windows.ts";
import { HELD } from "./fixtures.ts";
import { NOW } from "./support.ts";

const type = (key: string): ContentType => contentTypes.find((t) => t.key === key) as ContentType;
const ctxOf = (text: string, extra: Partial<ReadContext> = {}): ReadContext => ({
  text,
  view: HELD,
  pages: [],
  at: null,
  locate: (o) => ({ kind: "pdf-page", ref: `p.${o}`, page: o, rect: null }),
  alsoSatisfies: () => [],
  supplied: null,
  ...extra,
});
const parse = (key: string, text: string, extra: Partial<ReadContext> = {}): Reading =>
  type(key).parse?.(ctxOf(text, extra)) ?? { entities: [] };
const repeated = (unit: string, chars: number): string => unit.repeat(Math.ceil(chars / unit.length)).slice(0, chars);
const addresses = (n: number, sep: string): string =>
  Array.from({ length: n }, (_, i) => `Person ${i} <user${i}@city.gov> (510) 555-${String(1000 + (i % 9000))}`).join(
    sep,
  );
const citations = (n: number): string => {
  const block = `${Array.from({ length: 50 }, (_, i) => `See Ordinance No. ${13000 + i} C.M.S.`).join("\n")}\n`;
  return `The City Council does hereby ordain as follows:\n${block.repeat(Math.ceil(n / 50)).slice(0, -1)}`;
};
const datesPage = (n: number): string =>
  `<html><body><a href="MeetingDetail.aspx?ID=1">Meeting details</a> Date Range Dropdown <main><table><tr><td>${"1/2/2026 ".repeat(n)}</td></tr></table></main></body></html>`;

const FRAGMENTS = [
  "ann@city.gov",
  "bo.lee@city.gov",
  "c_d@city.gov",
  "e-f@CITY.gov.",
  "x@mail.example.org",
  "(510) 555-0100",
  "555-0199",
  "Staff Directory",
  "a@b",
  "@city.gov",
  "a@@b.com",
  "_x@city.gov",
  "-x@city.gov",
  "x.y.z@a.b.co",
  "1/2/2026",
  "Jan 5",
  "contacts",
  "<main>",
  "</main>",
  "<tr>",
  "</tr>",
  "Ordinance No. 13000 C.M.S.",
  "SECTION 1. Title.",
  "DOES HEREBY ORDAIN",
  '"Board" means the body.',
  "Except as provided in Section 2,",
  "notwithstanding the above.",
  "TO: the Council",
  "FROM: the Manager",
  "SUBJECT: a matter",
  "RECOMMENDATION",
  "the",
  "of",
  "word",
  " ",
  "  ",
  "\n",
  "\r\n",
  ".",
  ";",
  ". ",
  "Mr. ",
  "etc. ",
  "\t",
];
function randomTexts(count: number): string[] {
  let seed = 4040;
  const rnd = (n: number): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed % n;
  };
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let t = "";
    for (let j = 0, n = 2 + rnd(70); j < n; j++) t += (FRAGMENTS[rnd(FRAGMENTS.length)] ?? "") + (rnd(3) ? " " : "");
    out.push(t);
  }
  return out;
}

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("every type's detect and parse count the characters they examine, in work that does not depend on the text's shape", () => {
  const n = 60_000;
  const shapes: Record<string, string> = {
    prose: repeated("The office keeps the papers of each matter in the file kept for it.\n", n),
    dashes: repeated("a-", n),
    tags: repeated("<div", n),
    quoted: repeated('"a" ', n),
    addresses: repeated("a@b.co, ", n),
    dates: repeated("1/2/2026 ", n),
    whereas: repeated("WHEREAS ", n),
    newlines: repeated("\n", n),
    cites: repeated("Ordinance No. 13000 C.M.S. ", n),
    outline: repeated("A. ", n),
    capsEndingInNumbers: repeated("A 1 ", n),
    chain: `${repeated('"a" ', n)} x means`,
    header: `Administrative Instruction\nNumber 71\n${repeated("\n", n)}`,
  };
  for (const t of contentTypes) {
    if (t.key === "generic") continue;
    for (const [shape, text] of Object.entries(shapes)) {
      const dw = { chars: 0 };
      t.detect({ text, view: HELD, work: dw });
      assert.ok(dw.chars > 0, `${t.key} detect on ${shape} counted nothing`);
      assert.ok(dw.chars <= text.length, `${t.key} detect on ${shape}: ${dw.chars} for ${text.length}`);
      const pw = { chars: 0 };
      t.parse?.(ctxOf(text, { work: pw }));
      assert.ok(pw.chars <= 12 * text.length, `${t.key} parse on ${shape}: ${pw.chars} for ${text.length}`);
    }
  }
});

test("a directory below the bound is read whole: every address and no cut", () => {
  const text = `${addresses(300, "\n")}\nStaff Directory\n`;
  assert.equal(type("staff_directory").detect({ text, view: HELD }).match, true);
  const p = parse("staff_directory", text);
  assert.deepEqual([p.entities.length, p.entries, p.entriesCut], [300, 300, undefined]);
  const last = p.entities[299];
  assert.equal(last?.key, "user299@city.gov");
  assert.equal(last?.facts.line, "Person 299 <user299@city.gov>");
  assert.equal(last?.facts.line_cut, undefined);
});

test("addresses on one line past the bound are read to the bound, each line cut around its address, and the reading says where it stopped", () => {
  const text = `Staff Directory\n${Array.from({ length: 16_000 }, (_, i) => `user${i}@city.gov`).join(" ")}`;
  assert.equal(type("staff_directory").detect({ text, view: HELD }).match, true);
  const p = parse("staff_directory", text);
  assert.deepEqual(
    [p.entriesCut, p.entriesWhy, p.entities.length, p.entriesLimit],
    [true, "entries_cut", 10_000, 10_000],
  );
  assert.ok((p.readTo as number) > 0 && (p.readTo as number) < text.length);
  assert.ok(p.entities.every((e) => String(e.facts.line).length <= 600 && e.facts.line_cut === true));
  assert.equal(p.entities[0]?.key, "user0@city.gov");
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("a directory's entries keep no telephone number and no street address, whole or in part, and the reading says so", () => {
  const of = (text: string) => parse("staff_directory", `Staff Directory\n${text}`);
  const entry = (n: number, more: string) => `Person ${n}, Clerk user${n}@city.gov ${more}`;
  const people = [
    entry(0, "(510) 555-0100 ext. 12"),
    entry(1, "home 510.555.0101"),
    entry(2, "12 Quay Street, Apt 4, Oakland 94601"),
    entry(3, "Room 214"),
    entry(4, "+1 510 555 0104"),
  ];
  const p = of(people.join("\n"));
  assert.deepEqual(
    p.entities.map((e) => e.facts.line),
    [
      "Person 0, Clerk user0@city.gov",
      "Person 1, Clerk user1@city.gov home",
      "Person 2, Clerk user2@city.gov , Oakland 94601",
      "Person 3, Clerk user3@city.gov Room 214",
      "Person 4, Clerk user4@city.gov",
    ],
  );
  assert.deepEqual(p.leftOut, ["phone", "street_address"]);
  assert.equal(of(people.slice(3, 4).join("\n")).leftOut, undefined);
  for (const written of [
    "(510) 555–0100",
    "510 - 555 - 0101",
    "Tel.510.555.0109",
    "510-555-0107/0108",
    "12 Skyline Circle",
    "123-A Main St",
    "123 1/2 Main St",
    "lives at 9 elm street",
  ]) {
    const [one] = of(people.concat(`Pat Lee user9@city.gov ${written}`).join("\n")).entities.slice(-1);
    assert.ok(
      !/\d{2}|\d\/|elm|main|skyline/i.test(`${one?.facts.line} ${one?.label}`.replaceAll("user9", "")),
      written,
    );
  }
  // A number written just as a figure is, that only the heading of its column names; and one that nothing names.
  const row = (n: number, ...more: string[]) => [`Person ${n}`, `user${n}@city.gov`, ...more].join("\t");
  const table = of(["Name\tE-mail\tHome", row(0, "612 345 678"), row(1, "5550142", "Room 214")].join("\n"));
  assert.deepEqual(
    [table.leftOut, ...table.entities.map((e) => e.facts.line)],
    [["phone"], "Person 0 user0@city.gov", "Person 1 user1@city.gov Room 214"],
  );
  // In a line that commas part, the figures beside a number are no thousands of it.
  const laid = (...more: string[]) => of(`Name,E-mail,Phone,Ext\n${["Ana", "u1@city.gov", ...more].join(",")}`);
  for (const more of [
    ["612 345 678", "214"],
    ["214", "612 345 678"],
    ["5550142", "214"],
  ])
    assert.doesNotMatch(laid(...more).entities[0]?.facts.line as string, /345|5550142/);
  assert.match(laid("$1,200,300").entities[0]?.facts.line as string, /1,200,300/);
  assert.equal(of(`${entry(5, "612 345 678")}`).entities[0]?.facts.line, "Person 5, Clerk user5@city.gov");
  // However it is parted, over cells too; and what only looks like one stays, an address that begins with figures too.
  for (const parted of [
    "612.345.678",
    "612/345/678",
    "612 / 345 678",
    "612·345·678",
    "612—345—678",
    "612\u2011345\u2011678",
  ])
    assert.equal(of(entry(6, parted)).entities[0]?.facts.line, "Person 6, Clerk user6@city.gov", parted);
  const split = of(["Name\tE-mail\tPhone", row(0, "612", "345", "678")].join("\n"));
  assert.deepEqual([split.leftOut, split.entities[0]?.facts.line], [["phone"], "Person 0 user0@city.gov"]);
  for (const kept of [
    "5550142.lee@city.gov",
    "5550142-lee@city.gov",
    "Oakland 94612 10:00-16:00",
    "9:00-17:00 0900-1700",
    "Rooms 101 102 103",
    "https://city.gov/staff?id=1234567",
  ])
    assert.equal(of(entry(7, kept)).entities[0]?.facts.line, `Person 7, Clerk user7@city.gov ${kept}`);
  // The headings of a table say nothing of the one after it, and the name of a department ends none.
  const two = ["Name\tE-mail\tPhone", row(0, "55501"), "Parks", row(1, "55502"), "Officers"];
  assert.deepEqual(
    of([...two, "Officer\tE-mail\tEmployee number", row(2, "104477")].join("\n")).entities.map((e) => e.facts.line),
    ["Person 0 user0@city.gov", "Person 1 user1@city.gov", "Person 2 user2@city.gov 104477"],
  );
  // One long line, cut around each address at every offset of the number that follows it.
  for (let pad = 280; pad < 310; pad++) {
    const long = of(`${"w ".repeat(400)}user1@city.gov ${"v".repeat(pad)} (510) 555-0199 ${"z ".repeat(400)}`);
    assert.ok(!/\d{2}/.test(String(long.entities[0]?.facts.line)), String(pad));
  }
});

test("the staff directory finds the addresses a global pattern of the same shape finds, whatever surrounds them", () => {
  const SPEC = /\b[A-Za-z0-9][A-Za-z0-9._%+-]*@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})\b/g;
  let withAddresses = 0;
  for (const text of randomTexts(600)) {
    const want = new Set<string>();
    for (const m of text.matchAll(SPEC)) want.add(m[0].toLowerCase().replace(/\.+$/, ""));
    assert.deepEqual(
      parse("staff_directory", text).entities.map((e) => e.key),
      [...want],
      JSON.stringify(text),
    );
    if (want.size) withAddresses++;
  }
  assert.ok(withAddresses > 150);
});

test("citations past the bounds are counted and not kept, and the reading says what it did not keep", () => {
  assert.ok(REFERENCES_MAX > 50 && SIGHTINGS_MAX > 0);
  for (const key of ["staff_report", "regulation"]) {
    const p = parse(key, citations(60_000));
    assert.equal(p.entities.length, 50, key);
    assert.deepEqual(
      [p.referencesCut, p.referencesWhy, p.referencesLimit, p.sightingsLimit],
      [true, "references_cut", REFERENCES_MAX, SIGHTINGS_MAX],
    );
    assert.ok((p.referencesSkipped as number) > 0);
  }
});

test("citations below the bounds are all kept: every reference once, every sighting of it in reading order", () => {
  for (const key of ["staff_report", "regulation"]) {
    const p = parse(key, citations(3_000));
    assert.equal(p.entities.length, 50, key);
    assert.equal(p.referencesCut, undefined);
    const occ = (p.entities[0]?.occurrences ?? []) as (SourceRef & { page: number })[];
    assert.equal(occ.length, 60);
    const at = occ.map((o) => o.page);
    assert.deepEqual(
      at,
      [...at].sort((a, b) => a - b),
    );
  }
});

test("the windows of the raw text give the matches a pass over all of it gives, whatever the cuts", () => {
  const tagged = () => [
    { re: /\bOrdinance\s+No\.\s*(\d+)/gi, tag: "o" },
    { re: /No\.\s*(\d+)\s+C\.M\.S\./g, tag: "c" },
    { re: /\bSection\s+\d+(?:\.\d+)*/g, tag: "s" },
  ];
  const words = [
    "Ordinance No. 13000",
    " C.M.S.",
    " ",
    "\n",
    "Section 2.20.030",
    "see ",
    "No. 5 C.M.S.",
    "x",
    "  \n ",
    "Ordinance\nNo. 7",
    "ordinance no. 8",
  ];
  let seed = 5;
  const rnd = (n: number): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed % n;
  };
  for (let round = 0; round < 120; round++) {
    let text = "";
    for (let i = 0, n = 10 + rnd(120); i < n; i++) text += words[rnd(words.length)];
    const want = allMatches(tagged(), text).map((h) => [h.m.index, h.m[0], h.tag]);
    for (const opts of [{ chunk: 7, pad: 48 }, { chunk: 40, pad: 64 }, { chunk: 100, pad: 100 }, {}]) {
      const got: unknown[] = [];
      rawMergedHits(text, tagged(), ({ m, tag }) => void got.push([m.index, m[0], tag]), opts);
      assert.deepEqual(got, want);
    }
  }
});

test("the calendar's window is the first and last of its dates, for any number of them, a date that is not a number included", () => {
  const day = Date.UTC(2026, 0, 2);
  const w = parse("meeting_calendar", datesPage(150_000)).window as { from: number; to: number };
  assert.deepEqual([w.from, w.to], [day, day]);
  assert.equal(type("meeting_calendar").detect({ text: datesPage(150_000), view: HELD }).match, true);
  const types = contentRegistry();
  registerContentTypes(types);
  const r = readText(datesPage(150_000), { view: HELD, at: NOW }, { stacks: stackRegistry(), types });
  assert.ok(r.determined && r.classification.type.key === "meeting_calendar" && r.parseError === null);
  let seed = 3;
  const rnd = (n: number): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed % n;
  };
  const norm = (x: number | null): unknown => (x === null ? null : Number.isNaN(x) ? "nan" : x);
  for (let round = 0; round < 80; round++) {
    const dates: string[] = [];
    for (let i = 0, n = rnd(9); i < n; i++) dates.push(`${1 + rnd(12)}/${1 + rnd(28)}/${2020 + rnd(8)}`);
    if (rnd(5) === 0) dates.push("99/99/2026");
    const page = `<main>${dates.map((d) => `<td>${d}</td>`).join(" ")}</main>`;
    const ms = dates.map((d) => {
      const [m, dd, y] = d.split("/").map(Number);
      return Date.UTC(y ?? 0, (m ?? 1) - 1, dd ?? 1);
    });
    const win = parse("meeting_calendar", page).window as { from: number | null; to: number | null };
    assert.deepEqual(
      [norm(win.from), norm(win.to)],
      ms.length ? [norm(Math.min(...ms)), norm(Math.max(...ms))] : [null, null],
      page,
    );
  }
});

test("rows that never close and a main that never opens are read in work linear in the page", () => {
  for (const text of [repeated("<tr>", 200_000), repeated("<main>", 200_000), repeated("<tr><td>", 200_000)]) {
    const w = { chars: 0 };
    parse("meeting_calendar", text, { work: w });
    assert.ok(w.chars <= 4 * text.length);
  }
});
