import assert from "node:assert/strict";
import { test } from "node:test";
import { type CitationReading, recognizeCourtCitations } from "../contract.ts";
import { spellings } from "./support.ts";

const asWritten = spellings();
const reportersOf = (s: string): string[] => [...new Set(asWritten.get(s)?.map((x) => x.reporter))].sort();
const read = (text: string, r: CitationReading) =>
  r.citations.map((c) => [c.volume, c.reporter, c.spelling, c.page, c.pin ?? null, text.slice(c.start, c.end)]);

test("every spelling the package gives is read as the one reporter it names, or listed as ambiguous with each", () => {
  let recognized = 0;
  let ambiguous = 0;
  for (const [s] of asWritten) {
    const text = `In 12 ${s} 345, 350 (1999).`;
    const r = recognizeCourtCitations(text);
    const named = reportersOf(s);
    if (named.length === 1) {
      assert.deepEqual(read(text, r), [[12, named[0], s, 345, 350, `12 ${s} 345, 350`]], s);
      assert.equal(r.undetermined, undefined, s);
      recognized++;
    } else {
      assert.deepEqual(r.citations, [], `${s}: never one reporter chosen of ${named.join(", ")}`);
      assert.deepEqual(r.undetermined?.why, ["ambiguous"], s);
      assert.deepEqual(
        r.undetermined?.ambiguous.map((a) => [a.spelling, a.reporters, text.slice(a.start, a.end)]),
        [[s, named, `12 ${s} 345, 350`]],
        s,
      );
      ambiguous++;
    }
  }
  assert.equal(recognized + ambiguous, asWritten.size);
  assert.ok(ambiguous > 0);
});

test("citations are read in reading order, with their offsets, the pin page only after a comma", () => {
  const text = "Brown, 347 U.S. 483, 495 (1954); Roe, 410 U. S. 113; 5 F.3d 100; 12 U.S.C. 1983.";
  const r = recognizeCourtCitations(text);
  assert.deepEqual(read(text, r), [
    [347, "U.S.", "U.S.", 483, 495, "347 U.S. 483, 495"],
    [410, "U.S.", "U. S.", 113, null, "410 U. S. 113"],
    [5, "F.", "F.3d", 100, null, "5 F.3d 100"],
  ]);
  assert.deepEqual(r.undetermined?.why, ["unrecognized"]);
  assert.deepEqual(
    r.undetermined?.unrecognized.map((u) => text.slice(u.start, u.end)),
    ["12 U.S.C. 1983"],
    "a statute's shape is listed, not read as a reporter",
  );
});

test("a page after a comma is never the pin when it is the volume of the next citation", () => {
  const text = "1 U.S. 2, 3 F.3d 4";
  assert.deepEqual(read(text, recognizeCourtCitations(text)), [
    [1, "U.S.", "U.S.", 2, null, "1 U.S. 2"],
    [3, "F.", "F.3d", 4, null, "3 F.3d 4"],
  ]);
});

test("the reporter is the most words between the volume and the page that the data holds", () => {
  const text = "8 F. Supp. 3d 9";
  assert.deepEqual(read(text, recognizeCourtCitations(text)), [[8, "F. Supp.", "F. Supp. 3d", 9, null, text]]);
});

test("a spelling written with its white space varied is read as the spelling held", () => {
  const text = "347 U.  S. 483 and 5 F.  Supp. 3d 6";
  assert.deepEqual(read(text, recognizeCourtCitations(text)), [
    [347, "U.S.", "U.  S.", 483, null, "347 U.  S. 483"],
    [5, "F. Supp.", "F.  Supp. 3d", 6, null, "5 F.  Supp. 3d 6"],
  ]);
});

test("a run with a citation's shape and no reporter held is listed with its offsets, never dropped or guessed", () => {
  const text = "Compare 347 U.S. 483, 12 Zz. Ct. 5 and 9 ABC 10.";
  const r = recognizeCourtCitations(text);
  assert.deepEqual(
    r.citations.map((c) => c.reporter),
    ["U.S."],
  );
  assert.deepEqual(r.undetermined, {
    why: ["unrecognized"],
    unrecognized: [
      { start: text.indexOf("12 Zz"), end: text.indexOf("12 Zz") + 12 },
      { start: text.indexOf("9 ABC"), end: text.indexOf("9 ABC") + 8 },
    ],
    ambiguous: [],
  });
});

test("a text with both an unrecognized run and an ambiguous spelling says both, in that order", () => {
  const text = "See 4 Marsh. 5 and 6 Zz. 7.";
  const r = recognizeCourtCitations(text);
  assert.deepEqual(r.citations, []);
  assert.deepEqual(r.undetermined?.why, ["unrecognized", "ambiguous"]);
  assert.deepEqual(
    r.undetermined?.unrecognized.map((u) => text.slice(u.start, u.end)),
    ["6 Zz. 7"],
  );
  assert.deepEqual(r.undetermined?.ambiguous, [
    { start: 4, end: 14, spelling: "Marsh.", reporters: ["A.K. Marsh.", "J.J. Marsh."] },
  ]);
});

test("plain prose with numbers is not a citation's shape, and finding none is then a plain empty reading", () => {
  assert.deepEqual(recognizeCourtCitations("In 2019 the Council met 3 times and Congress acted 4 times."), {
    citations: [],
  });
  assert.deepEqual(recognizeCourtCitations(""), { citations: [] });
});

test("a citation read is a spelling recognized: it carries nothing that says the case is resolved or verified", () => {
  const r = recognizeCourtCitations("347 U.S. 483, 495");
  for (const c of r.citations) {
    assert.deepEqual(Object.keys(c).sort(), ["end", "page", "pin", "reporter", "spelling", "start", "volume"]);
  }
});

test("a long text is read whole, and no text makes it throw", () => {
  const huge = `${"1 U.S. 2 ".repeat(5000)}${"x".repeat(100000)}`;
  assert.equal(recognizeCourtCitations(huge).citations.length, 5000);
  const junk = ["\u0000\uffff\ud800", "9".repeat(10000), `${"1 ".repeat(5000)}U.S.`, `(?<x>${"1 U.S. 2".repeat(3)}`];
  for (const t of junk) assert.ok(Array.isArray(recognizeCourtCitations(t).citations));
  for (const x of [null, undefined, 5, {}, Symbol("s")]) {
    assert.deepEqual(recognizeCourtCitations(x as unknown as string), { citations: [] });
  }
});

test("the same text gives the same reading, and no clock, network or randomness is used", () => {
  const text = "12 U.S. 34, 36; 5 Zz. 6; 4 Marsh. 5";
  const before = JSON.stringify(recognizeCourtCitations(text));
  const saved = { fetch: globalThis.fetch, now: Date.now, random: Math.random };
  const boom = (): never => {
    throw new Error("used");
  };
  try {
    globalThis.fetch = boom;
    Date.now = boom;
    Math.random = boom;
    assert.equal(JSON.stringify(recognizeCourtCitations(text)), before);
    assert.equal(JSON.stringify(recognizeCourtCitations(text)), before);
  } finally {
    globalThis.fetch = saved.fetch;
    Date.now = saved.now;
    Math.random = saved.random;
  }
});
