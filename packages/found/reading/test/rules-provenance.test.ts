import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import type { Classifiable, LadderPage, PageProducer, ReadingProvenance } from "../contract.ts";
import { compareProvenance, pageRecord, provenanceOf } from "../src/rules/provenance.ts";
import { by, mark, pg } from "./rules-support.ts";

const hex = (text: string): string => createHash("sha256").update(text).digest("hex");
const main = by(1, "main");
const engine = by(3, "ocr-worker", "tess", "5");
const model: PageProducer = by(4, "transcriber", "vision", "3");

const record = (page: LadderPage, producers: readonly PageProducer[], more: object = {}) =>
  pageRecord({ page, producers, triedBy: producers, unread: null, pictures: null, ...more });

/** The provenance of a document of pages, the recognizer given those of its scope. */
async function read(
  pages: readonly (readonly [text: string, ...producers: PageProducer[]])[],
  scope: Classifiable["scope"] = null,
): Promise<ReadingProvenance> {
  const records = await Promise.all(pages.map(([text, ...producers], page) => record(pg(page, text), producers)));
  const given = pages.slice(scope?.from ?? 0, scope?.to ?? pages.length);
  return provenanceOf({ text: { document: given.map(([text]) => text).join("\n") }, scope }, { pages: records });
}

// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
// canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
test("a page's record digests its text and names its producers; a page of white space has neither", async () => {
  const full = await record(pg(0, "Item 3.1"), [main]);
  assert.deepEqual([full.chars, full.glyphs, full.textSha256, full.producers], [8, 7, hex("Item 3.1"), [main]]);
  const blank = await record(pg(1, "  \n", mark(1, "no-text-layer")), [main], {
    unread: "refused",
    refusal: "too-large",
  });
  assert.deepEqual([blank.chars, blank.glyphs, blank.textSha256, blank.producers], [3, 0, null, []]);
  assert.deepEqual([blank.unread, blank.refusal, blank.marks], ["refused", "too-large", [mark(1, "no-text-layer")]]);
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a page under four-fifths legible is partly legible, and one no engine rated is not said to be", async () => {
  const rated = async (legibility: { words: number; read: number } | null) => {
    const { legible, partlyLegible } = await record(pg(0, "text"), [engine], { legibility });
    return [legible, partlyLegible];
  };
  assert.deepEqual(await rated({ words: 10, read: 8 }), [0.8, false]);
  assert.deepEqual(await rated({ words: 100, read: 79 }), [0.79, true]);
  assert.deepEqual(await rated({ words: 0, read: 0 }), [null, false]);
  assert.deepEqual(await rated(null), [null, false]);
});

test("a picture beside a page's text is counted unread, once each; a page that is itself a picture counts none", async () => {
  const beside = [mark(0, "image-content-undetermined"), mark(0, "image-unread"), mark(0, "image-unread")];
  const count = async (page: LadderPage) => (await record(page, [main])).unreadPictures;
  assert.equal(await count(pg(0, "A table of payments", ...beside)), 2);
  assert.equal(await count(pg(0, "A table of payments", mark(0, "image-content-undetermined"))), 1);
  assert.equal(await count(pg(0, "12", mark(0, "image-content-unread"), mark(0, "image-unread"))), 0);
  assert.equal(await count(pg(0, "Text tier 2 decoded", mark(0, "image-content-unread"))), 1);
  assert.equal(await count(pg(0, "Plain text")), 0);
});

// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
test("a reading's provenance digests the text a recognizer was given and credits each producer with its pages", async () => {
  const p = await read([["zero", main], ["12\none", main, engine], [""], ["three", model]]);
  assert.equal(p.scheme, "reading-provenance/1");
  assert.deepEqual([p.textSha256, p.noDigest, p.chars, p.scope], [hex("zero\n12\none\n\nthree"), null, 18, null]);
  assert.deepEqual(p.producers, [
    { producer: main, pages: [0, 1] },
    { producer: engine, pages: [1] },
    { producer: model, pages: [3] },
  ]);
  assert.deepEqual(p.pages?.[1], { page: 1, producers: [main, engine], chars: 6, textSha256: hex("12\none") });
  assert.deepEqual(p.pages?.[2], { page: 2, producers: [], chars: 0, textSha256: null });
});

// canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
test("text read at intake names the main program on no tier, and a reading of no text says why it has no digest", async () => {
  const intake = by(null, "main");
  const web = await provenanceOf(
    { text: { paragraphs: [{ text: "a" }, { text: "b" }] }, scope: null },
    { producer: intake },
  );
  assert.deepEqual(
    [web.textSha256, web.producers, web.pages],
    [hex("a\nb"), [{ producer: intake, pages: null }], null],
  );
  const empty = await provenanceOf({ text: { document: "" }, scope: null }, { producer: intake });
  assert.deepEqual([empty.textSha256, empty.noDigest, empty.producers], [null, "text-empty", []]);
  const absent = await provenanceOf(null, { pages: [] });
  assert.deepEqual([absent.textSha256, absent.noDigest, absent.chars], [null, "no-text-read", 0]);
});

// canon:7kjcr1 — Reading provenance
test("a second reading agrees, or differs on pages grouped by who produced them before and now", async () => {
  const a = await read([
    ["a", main],
    ["b", engine],
    ["c", engine],
    ["d", main],
  ]);
  assert.deepEqual(compareProvenance(a, a), { compared: "agrees" });
  const b = await read([
    ["a", main],
    ["B", engine],
    ["C", engine],
    ["D", model],
    ["e", engine],
  ]);
  assert.deepEqual(compareProvenance(a, b), {
    compared: "differs",
    changed: [
      { pages: [1, 2], before: [engine], now: [engine] },
      { pages: [3], before: [main], now: [model] },
      { pages: [4], before: null, now: [engine] },
    ],
  });
  const flat = (text: string) => provenanceOf({ text: { document: text }, scope: null }, { producer: main });
  assert.deepEqual(compareProvenance(await flat("x"), await flat("y")), { compared: "differs", changed: [] });
  // The same pages, joined another way.
  const joined = { ...a, textSha256: b.textSha256 };
  assert.deepEqual(compareProvenance(a, joined), { compared: "differs", changed: [] });
});

// canon:7kjcr1 — Reading provenance
test("what was never recorded is undetermined; two readings of nothing have no text", async () => {
  const pages = [
    ["a", main],
    ["b", main],
  ] as const;
  const p = await read(pages);
  assert.deepEqual(compareProvenance(null, p), { compared: "undetermined", why: "earlier-unrecorded" });
  assert.deepEqual(compareProvenance(p, null), { compared: "undetermined", why: "this-unrecorded" });
  const nothing = await read([["", main]]);
  assert.deepEqual(compareProvenance(nothing, nothing), { compared: "no-text" });
  assert.deepEqual(compareProvenance(nothing, await read([["a", main]])), {
    compared: "differs",
    changed: [{ pages: [0], before: [], now: [main] }],
  });
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("readings a recognizer was given different stretches of are compared by every page's own digest", async () => {
  const pages = [
    ["", main],
    ["b", main],
  ] as const;
  const [whole, first] = [await read(pages), await read(pages, { of: "pages", from: 0, to: 1 })];
  assert.equal(first.textSha256, null);
  assert.deepEqual(compareProvenance(first, whole), { compared: "agrees" });
  const changed = await read([
    ["", main],
    ["B", engine],
  ]);
  const differs = { compared: "differs", changed: [{ pages: [1], before: [main], now: [engine] }] };
  assert.deepEqual(compareProvenance(first, changed), differs);
  const second = await read(pages, { of: "pages", from: 1, to: 2 });
  assert.notEqual(second.textSha256, null);
  assert.deepEqual(compareProvenance(second, changed), differs, "both stretches digested");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("of a document without pages, a first stretch that agrees says nothing of the rest, and one that differs does", async () => {
  const given = (document: string, to: number | null) =>
    provenanceOf(
      { text: { document }, scope: to === null ? null : { of: "units", from: 0, to } },
      { producer: by(null, "main") },
    );
  const unknown = { compared: "undetermined", why: "rest-not-compared" };
  assert.deepEqual(compareProvenance(await given("x", 10), await given("x", 10)), unknown);
  assert.deepEqual(compareProvenance(await given("", 10), await given("", 10)), unknown);
  assert.deepEqual(compareProvenance(await given("x", 10), await given("y", 10)), { compared: "differs", changed: [] });
  assert.deepEqual(compareProvenance(await given("", null), await given("x", 10)), {
    compared: "differs",
    changed: [],
  });
  for (const other of [await given("", null), await given("x", null)])
    assert.deepEqual(compareProvenance(other, await given("", 10)), { compared: "undetermined", why: "scopes-differ" });
});

test("a change past the pages a recognizer was given is a difference, though the digests are the same", async () => {
  const scope = { of: "pages", from: 0, to: 1 } as const;
  const [a, b] = [
    await read(
      [
        ["a", main],
        ["b", engine],
      ],
      scope,
    ),
    await read(
      [
        ["a", main],
        ["B", engine],
      ],
      scope,
    ),
  ];
  assert.equal(a.textSha256, b.textSha256);
  assert.deepEqual(compareProvenance(a, b), {
    compared: "differs",
    changed: [{ pages: [1], before: [engine], now: [engine] }],
  });
  // The pages given hold no text, and the rest do.
  const late = await read(
    [
      ["", main],
      ["b", engine],
    ],
    scope,
  );
  assert.deepEqual(compareProvenance(late, late), { compared: "agrees" });
});
