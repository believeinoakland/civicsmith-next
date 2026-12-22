import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";

const ROOM = readBounds.reading.unit_chars.standard;

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
test("comments, deleted text, notes and what is said of pictures are the envelope's, and every other kind the document's", () => {
  const envelope = Object.entries(C.unitKinds)
    .filter(([, k]) => k.says === "envelope")
    .map(([k]) => k);
  assert.deepEqual(envelope.sort(), ["cell-note", "comment", "picture-text", "speaker-note", "tracked-deletion"]);
});

test("words are runs of what is not white space, in any script's spaces", () => {
  const cases: [string, number][] = [
    ["", 0],
    [" \t\n", 0],
    ["one", 1],
    ["  one,  two\u00a0three\u2003four\n", 4],
    ["\u6771\u4eac\u3000\u5927\u962a", 2],
    ["non-stop 3.5 \u{1f600}", 3],
  ];
  for (const [text, n] of cases) assert.equal(C.countWords(text), n, JSON.stringify(text));
});

test("a text within the limit is one run, whatever it is", () => {
  assert.deepEqual(C.textRuns(""), [{ text: "", lead: "", words: 0 }]);
  const text = "abc ".repeat(ROOM / 4);
  assert.equal(text.length, ROOM);
  assert.deepEqual(C.textRuns(text), [{ text, lead: "", words: ROOM / 4 }]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a long text's runs join to the text, keep to the limit, end at white space, and count each word once", () => {
  const words = Array.from({ length: 90_000 }, (_, i) => `w${i}`);
  for (const gap of [" ", "\n", "\t ", "\u3000"]) {
    const text = words.join(gap);
    const runs = C.textRuns(text);
    assert.ok(runs.length > 3);
    assert.equal(runs.map((r) => r.text).join(""), text);
    assert.ok(runs.every((r) => r.text.length <= ROOM));
    assert.ok(runs.slice(0, -1).every((r) => /\s$/u.test(r.text) && r.text.length > ROOM - ROOM / 8));
    assert.equal(
      runs.reduce((n, r) => n + r.words, 0),
      words.length,
    );
    // The lead is the last words before the seam, for a phrase that crosses it.
    let before = "";
    for (const r of runs) {
      assert.deepEqual(r.lead.split(/\s+/u).filter(Boolean), before.split(/\s+/u).filter(Boolean).slice(-2));
      before += r.text;
    }
  }
});

test("a word longer than the limit is cut at it, inside no character, and is one word", () => {
  const word = `a${"\u{1f600}".repeat(ROOM)}`;
  const runs = C.textRuns(word);
  assert.equal(runs.map((r) => r.text).join(""), word);
  assert.ok(runs.every((r) => r.text.length <= ROOM && !/^[\udc00-\udfff]|[\ud800-\udbff]$/.test(r.text)));
  assert.ok(runs.every((r) => r.lead.length <= 256 && !/^[\udc00-\udfff]/.test(r.lead)));
  assert.deepEqual(
    runs.map((r) => r.words),
    runs.map((_, k) => (k === 0 ? 1 : 0)),
  );
  // White space that stands too far back is no seam: the run would be short.
  const far = `${"x".repeat(1000)} ${"y".repeat(2 * ROOM)}`;
  assert.equal(C.textRuns(far)[0]?.text.length, ROOM);
});

test("a text of white space is cut in one pass, and the last words before it still lead", () => {
  const text = `last words${" ".repeat(24 * 1024 * 1024)}next`;
  // Held to the processor time of one plain pass over the same text, so a busy or a slow machine changes nothing:
  // cutting it takes about three such passes, and looking back over it from each seam took a hundred.
  const spent = (since: NodeJS.CpuUsage): number => {
    const { user, system } = process.cpuUsage(since);
    return user + system;
  };
  const beforePass = process.cpuUsage();
  assert.equal(C.countWords(text), 3);
  const pass = spent(beforePass);
  const beforeRuns = process.cpuUsage();
  const runs = C.textRuns(text);
  assert.ok(spent(beforeRuns) < 20 * pass);
  assert.ok(runs.slice(1).every((r) => r.lead === "last words"));
  assert.equal(
    runs.reduce((n, r) => n + r.words, 0),
    3,
  );
});
