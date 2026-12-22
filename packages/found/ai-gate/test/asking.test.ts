import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, inflateSync } from "node:zlib";
import { type Item, type Message, nextTurn, readRuns } from "../contract.ts";
import { ask, called, drawn, reply } from "./support.ts";

const { set, answers } = drawn(1);
const itemOf = (form: string): Item => set.items.find((item) => item.form === form) ?? assert.fail(form);
const wordsOf = (messages: readonly Message[] | null): string =>
  (messages ?? []).map((m) => (m.kind === "picture" ? "" : m.text)).join("\n");

test("the opening shows the passages given and the question, and what only tools reach is not in it", () => {
  const open = itemOf("check_conflict");
  const words = wordsOf(nextTurn(open, []));
  for (const { text } of open.given) assert.ok(words.includes(text));
  assert.ok(words.includes(open.asked));
  const held = itemOf("ask_fact");
  assert.equal(wordsOf(nextTurn(held, [])), held.asked);
});

test("a search finds by words, the best first and eight at most; a read shows the whole; each result answers its call", () => {
  const item = itemOf("investigate_long");
  const terms = item.held.find(({ title }) => title.endsWith("terms")) ?? assert.fail();
  const next = nextTurn(item, [
    called(["search", { words: terms.text }], ["read", { passage: terms.id }], ["read", { passage: "P999" }]),
  ]);
  assert.deepEqual(
    next?.map((m) => (m.kind === "result" ? m.call : null)),
    ["c0", "c1", "c2"],
  );
  const [found, read, none] = (next ?? []).map((m) => (m.kind === "result" ? m.text : ""));
  const hits = JSON.parse(found ?? "") as { passage: string }[];
  assert.equal(hits[0]?.passage, terms.id);
  assert.equal(hits.length, 8);
  assert.ok(read?.includes(terms.text));
  assert.ok(!none?.includes("["));
  assert.equal(wordsOf(nextTurn(item, [called(["search", { words: "zzz" }])])), "[]");
});

test("a malformed answer is handed back once and no more, and a refusal ends the asking", () => {
  const item = itemOf("check_conflict");
  assert.equal(nextTurn(item, [reply({ text: "Nothing." })])?.length, 1);
  assert.equal(nextTurn(item, [reply({ text: "Nothing." }), reply({ text: "Still nothing." })]), null);
  assert.equal(nextTurn(item, [reply({ stopped: "refused" })]), null);
  assert.equal(nextTurn(item, [reply({ text: '{"raised":[]}' })]), null);
});

// canon:8yk35n — Control flow is code; judgment is inside a step
test("an AI that never stops calling its tools is stopped after so many replies", () => {
  const item = itemOf("ask_fact");
  const replies = [];
  while (nextTurn(item, replies) !== null) replies.push(called(["search", { words: "agreement" }]));
  assert.equal(replies.length, item.turns);
});

test("the interview's member answers what is asked, and says so when asked again", () => {
  const item = itemOf("interview_story");
  const asking = (topic: string) =>
    reply({
      text: JSON.stringify({
        ask: topic,
        text: "And then?",
        kept: { happened: null, body: null, since: null, promised: null, have: null, want: null },
      }),
    });
  const first = wordsOf(nextTurn(item, [asking("want")]));
  assert.equal(first, item.member?.["want"]);
  const again = wordsOf(nextTurn(item, [asking("want"), asking("want")]));
  assert.ok(again.endsWith(first) && again !== first);
});

test("a page is a sound PNG, the same each time, and a stain hides what is under it", () => {
  const item = itemOf("page_stained");
  const png = (of: Item): Buffer => {
    const picture = nextTurn(of, [])?.find((m) => m.kind === "picture");
    assert.ok(picture?.kind === "picture");
    return Buffer.from(picture.png);
  };
  const bytes = png(item);
  assert.deepEqual(bytes, png(item));
  const chunks = new Map<string, Buffer>();
  for (let at = 8; at < bytes.length; ) {
    const length = bytes.readUInt32BE(at);
    const body = bytes.subarray(at + 4, at + 8 + length);
    assert.equal(bytes.readUInt32BE(at + 8 + length), crc32(body));
    chunks.set(body.subarray(0, 4).toString("latin1"), body.subarray(4));
    at += 12 + length;
  }
  const head = chunks.get("IHDR") ?? assert.fail();
  const [width, height] = [head.readUInt32BE(0), head.readUInt32BE(4)];
  assert.equal(inflateSync(chunks.get("IDAT") ?? assert.fail()).length, (width + 1) * height);
  // With the hidden words changed for others of the same length, the picture is the same to the byte.
  const page = item.page ?? assert.fail();
  const stain = page.stains[0] ?? assert.fail();
  const other = page.lines.map((line, at) =>
    at === stain.line ? line.slice(0, stain.from) + [...line.slice(stain.from)].reverse().join("") : line,
  );
  const row = 24 + stain.line * 42 + 10;
  const under = (picture: Buffer): Buffer => {
    const raw = inflateSync(picture.subarray(41, -16));
    return raw.subarray(row * (width + 1) + 1 + 24 + stain.from * 18, row * (width + 1) + 1 + 24 + stain.to * 18);
  };
  for (const picture of [bytes, png({ ...item, page: { ...page, lines: other } })])
    assert.ok(under(picture).every((shade) => shade < 80));
});

test("askings written out and read back are whole, and one of another shape is refused where it first differs", () => {
  const item = itemOf("ask_fact");
  const run = ask(item, answers.expects[item.id] ?? []);
  const back = readRuns(JSON.parse(JSON.stringify([run])));
  assert.deepEqual(back, { ok: true, runs: [run] });
  for (const [value, at] of [
    [{}, ""],
    [[{ ...run, time: -1 }], "[0].time"],
    [[run, { ...run, cut: "late" }], "[1].cut"],
    [[{ ...run, replies: [{ ...run.replies[0], input: "9" }] }], "[0].replies[0].input"],
    [[{ item: run.item, time: 0, cut: null }], "[0].replies"],
  ] as const)
    assert.deepEqual(readRuns(value), { ok: false, code: "runs_malformed", at });
});
