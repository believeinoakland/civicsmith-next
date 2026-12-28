import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, inflateSync } from "node:zlib";
import { type Item, type JsonValue, type Message, nextTurn, readRuns } from "../contract.ts";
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

test("a reply cut short for its length is read as it stands, and one within an unclosed fence costs no time", () => {
  const item = itemOf("check_conflict");
  assert.equal(nextTurn(item, [reply({ text: '{"raised":[', stopped: "length" })])?.length, 1);
  assert.equal(nextTurn(item, [reply({ text: '{"raised":[]}', stopped: "length" })]), null);
  const began = process.cpuUsage().user;
  assert.equal(nextTurn(item, [reply({ text: `\`\`\`${" ".repeat(200_000)}x` })])?.length, 1);
  assert.ok(process.cpuUsage().user - began < 5_000_000);
});

test("a passage read once is not shown again, nor how it begins once found, and calls without end stop the asking", () => {
  const item = itemOf("ask_fact");
  const [passage] = item.held;
  const read: [string, { passage: string }] = ["read", { passage: passage?.id ?? "" }];
  const words = passage?.text ?? "";
  const next = nextTurn(item, [called(read, read, ["search", { words }], ["search", { words }])]);
  const [once, again, , found] = (next ?? []).map((m) => (m.kind === "result" ? m.text : ""));
  assert.ok(once?.includes(words) && !again?.includes(words));
  assert.ok((JSON.parse(found ?? "") as object[]).every((hit) => Object.keys(hit).length === 1));
  assert.equal(nextTurn(item, [called(...Array(40).fill(read))])?.length, 40);
  assert.equal(nextTurn(item, [called(...Array(41).fill(read))]), null);
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("arguments nested without end are malformed askings and an unfit call, never an exception", () => {
  const item = itemOf("ask_fact");
  let deep: JsonValue = "x";
  for (let n = 0; n < 50_000; n++) deep = [deep];
  const run = { item: item.id, time: 0, replies: [called(["search", deep])], cut: null };
  assert.deepEqual(readRuns([run]), { ok: false, code: "runs_malformed", at: "[0].replies[0].calls" });
  assert.equal(nextTurn(item, run.replies)?.length, 1);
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
    return Buffer.from(picture.bytes);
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
  const page = item.page ?? assert.fail();
  const stain = page.stains[0] ?? assert.fail();
  const lines = page.lines.map((line, at) =>
    at === stain.line ? line.slice(0, stain.from) + "X".repeat(stain.to - stain.from) : line,
  );

  // Wherever a letter could be under it, every dot is the same with other words there. And it is no bar such as blacks out
  // words on purpose: its edge is ragged, its shade uneven, and the paper round it is stained.
  const rows = (picture: Buffer) => {
    const raw = inflateSync(picture.subarray(41, -16));
    return (y: number): Buffer => raw.subarray(y * (width + 1) + 1, (y + 1) * (width + 1));
  };
  const [one, two] = [rows(bytes), rows(png({ ...item, page: { ...page, lines } }))];
  const [left, right] = [24 + stain.from * 18, 24 + stain.to * 18];
  const [first, last] = [24 + stain.line * 42 + 6, 24 + stain.line * 42 + 6 + 24];
  for (let y = first; y < last; y++)
    assert.deepEqual(one(y).subarray(left, right), two(y).subarray(left, right), `row ${y}`);
  const edges = new Set<number>();
  for (let x = left; x < right; x++) {
    let y = first;
    while ((one(y - 1)[x] as number) < 140) y--;
    edges.add(y);
  }
  assert.ok(edges.size >= 6, `its upper edge stands at ${edges.size} heights`);
  const shades = [...one(first + 12).subarray(left, right)];
  assert.ok(Math.max(...shades) - Math.min(...shades) > 15);
  const blank = [...one(last + 14).subarray(left, right)].filter((shade) => shade > 150 && shade < 225).length;
  assert.ok(blank > (right - left) / 4, `${blank} dots of the paper under it are stained`);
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
