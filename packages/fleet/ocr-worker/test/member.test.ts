// The Worker's handler through the contract's client: what it asks of the file store, every refusal, how it judges an
// engine's reading, and how it turns a page. The engine is one told what to read, since no page makes the real one
// fail, or rate exactly a fifth of its words.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { picturePixels } from "@civicsmith/found-images";
import type { PictureNamed } from "../contract.ts";
import { member } from "../src/member.ts";
import { office } from "./office.ts";
import {
  bucketOf,
  clientOver,
  engineOf,
  flatJpeg,
  KEY,
  line,
  pdf,
  png,
  readingOf,
  reads,
  readWith,
  refused,
  sha256,
  tenWords,
} from "./support.ts";

const page = { width: 60, height: 40 };
const SCAN = pdf([page]);
const clear = reads(tenWords(10));
const none = { blank: 0, unanchored: 0 };
/** Ruled as print is, so a picture's preparation finds lines of text in it. */
const ruled = (x: number, y: number): number => (y % 20 < 8 && x > 20 && x < 280 && x % 9 < 5 ? 20 : 235);
const PRINTED = png(300, 200, ruled);

test("a malformed request names its first malformed part, and the store is not asked", async () => {
  const good = { key: KEY, digest: sha256(SCAN), page: 0 };
  const bucket = bucketOf(SCAN);
  const client = clientOver(engineOf([]), bucket);
  for (const [change, field] of [
    [{ key: undefined }, "key"],
    [{ key: "", digest: "abc" }, "key"],
    [{ key: 7 }, "key"],
    [{ digest: sha256(SCAN).toUpperCase() }, "digest"],
    [{ digest: "abc", page: -1 }, "digest"],
    [{ digest: undefined }, "digest"],
    [{ page: -1 }, "page"],
    [{ page: 0.5 }, "page"],
    [{ page: "0" }, "page"],
    [{ picture: null }, "picture"],
    [{ picture: {} }, "picture"],
    [{ picture: { rect: [0, 0, 9] } }, "picture"],
    [{ picture: { rect: [0, 0, 9, "9"] } }, "picture"],
    [{ picture: { part: "abc" } }, "picture"],
    [{ picture: { rect: [0, 0, 9, 9], part: sha256(SCAN) } }, "picture"],
    [{ page: 1, picture: { part: sha256(SCAN) } }, "page"],
  ] as const)
    assert.deepEqual(await client.read({ ...good, ...change }), refused("request-malformed", { field }));
  assert.deepEqual(bucket.asked, []);
  const handle = member(engineOf([]));
  for (const body of ["not JSON", "[]", "null"]) {
    const response = await handle(new Request("https://ocr-worker/page", { method: "POST", body }), {
      CAPTURES: bucket,
      VERSION: "build-7",
    });
    assert.deepEqual(await response.json(), refused("request-malformed", { field: "body" }));
  }
});

test("a Worker with no binding to the file store says so", async () => {
  assert.deepEqual(
    await clientOver(engineOf([])).read({ key: KEY, digest: sha256(SCAN), page: 0 }),
    refused("store-not-bound", { build: null }),
  );
});

test("a Worker whose engine is not the measured one reads nothing, and its version says why", async () => {
  const bucket = bucketOf(SCAN);
  const engine = engineOf([], "model-not-measured");
  assert.deepEqual(await readWith(engine, SCAN, 0, bucket), refused("engine-absent", { fault: "model-not-measured" }));
  assert.deepEqual(bucket.asked, []);
  const version = await clientOver(engine, bucket).version();
  assert.ok(version.ok);
  assert.equal(version.fault, "model-not-measured");
});

test("a file is read under the key given, and one the store does not hold is said to be absent", async () => {
  const client = clientOver(engineOf([clear]), bucketOf(SCAN));
  const digest = sha256(SCAN);
  assert.deepEqual(await client.read({ key: "elsewhere", digest, page: 0 }), refused("file-not-found"));
  assert.ok((await client.read({ key: KEY, digest, page: 0 })).ok);
});

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("bytes seen not to have the digest given are not read as the capture", async () => {
  const other = "0".repeat(64);
  const large = pdf([{ width: 400, height: 300 }]);
  const noise = createHash("shake256", { outputLength: 90_000 }).update("noise").digest();
  const photograph = png(300, 300, (x, y) => noise[y * 300 + x] ?? 0);
  assert.ok(photograph.length > 65_536);
  for (const [shows, bytes, kept] of [
    ["held whole by the first read", SCAN, undefined],
    ["read whole after it", photograph, undefined],
    ["read by ranges, by the store's own digest of it", large, sha256(large)],
  ] as const) {
    const client = clientOver(engineOf([]), bucketOf(bytes, kept === undefined ? {} : { kept }));
    assert.deepEqual(await client.read({ key: KEY, digest: other, page: 0 }), refused("digest-mismatch"), shows);
  }
  // The one case the contract says is not checked, as the answer says too, whether or not it holds text.
  const unchecked = clientOver(engineOf([clear]), bucketOf(large));
  const cut = await unchecked.read({ key: KEY, digest: other, page: 0 });
  assert.deepEqual([cut.ok, "digestChecked" in cut && cut.digestChecked], [true, false]);
  const empty = reads([], { lines: [] });
  assert.deepEqual(
    await readWith(engineOf([empty, empty, empty, empty]), large),
    refused("nothing-read", { kind: "page", digestChecked: false, dropped: none, notes: [] }),
  );
  for (const [bytes, bucket] of [
    [SCAN, bucketOf(SCAN)],
    [large, bucketOf(large, { kept: sha256(large) })],
  ] as const)
    assert.equal((await readingOf(engineOf([clear]), bytes, 0, bucket)).digestChecked, true);
});

test("bytes that are neither a PDF nor a picture, and a page a document does not have, are refused by name", async () => {
  const engine = engineOf([]);
  assert.deepEqual(
    await readWith(engine, Buffer.from("a text file, which opens as neither does")),
    refused("neither-pdf-nor-picture"),
  );
  assert.deepEqual(await readWith(engine, pdf([page, page]), 2), refused("no-such-page", { pages: 2 }));
  assert.deepEqual(await readWith(engine, PRINTED, 1), refused("no-such-page", { pages: 1 }));
});

test("a page with no pixels to give carries the image decoder's own refusal", async () => {
  assert.deepEqual(
    await readWith(engineOf([]), pdf([{ ...page, image: false }])),
    refused("page-not-renderable", { why: "no-image-on-page", facts: { vector_marks: false, inline_image: false } }),
  );
});

test("an image over a decoder's own ceiling is refused with the size, the ceiling and its code", async () => {
  assert.deepEqual(
    await readWith(engineOf([]), png(65_536, 1)),
    refused("page-not-renderable", {
      why: "image-too-large",
      detail: "edge",
      facts: { format: "png", width: 65_536, height: 1, comps: 1 },
      size: 65_536,
      bound: 65_535,
      key: "limit.image.edge",
    }),
  );
});

/** The PDF with its page tree's count spoiled, so that no page of it is cut by ranges. */
function uncut(bytes: Uint8Array): Uint8Array {
  const out = Buffer.from(bytes);
  out.write("/Cownt", out.indexOf("/Count"));
  return new Uint8Array(out);
}

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a file that must be read whole is read up to its kind's published limit", async () => {
  await readingOf(engineOf([clear]), uncut(SCAN));
  for (const [bytes, size] of [
    [uncut(SCAN), 100 * 1024 * 1024],
    [PRINTED, 50 * 1024 * 1024],
  ] as const) {
    const bucket = bucketOf(bytes, { size });
    const answer = await readWith(engineOf([clear]), bytes, 0, bucket);
    assert.ok(answer.ok || answer.code !== "capture-too-large", JSON.stringify(answer));
    assert.ok(bucket.asked.some((range) => range?.offset === 0 && range.length === size));
  }
});

test("a page past the end of a file too large to read whole is still no such page", async () => {
  const two = pdf([page, { width: 11_000, height: 9600 }]);
  const bucket = bucketOf(two);
  assert.deepEqual(await readWith(engineOf([]), two, 9, bucket), refused("no-such-page", { pages: 2 }));
  assert.ok(bucket.asked.every((range) => range !== null && range.length < 1024 * 1024));
  // Its first page need not be one that can be cut out for its pages to be counted.
  const damaged = Buffer.from(two);
  damaged.write("/MediaBxx", damaged.indexOf("/MediaBox"));
  assert.deepEqual(await readWith(engineOf([]), new Uint8Array(damaged), 9), refused("no-such-page", { pages: 2 }));
});

test("a page the file's own count leaves out is found when the file is read whole", async () => {
  const bytes = Buffer.from(pdf([page, page]));
  bytes.write("/Count 1", bytes.indexOf("/Count 2"));
  assert.equal((await readingOf(engineOf([clear]), new Uint8Array(bytes), 1)).page, 1);
});

test("a file that must be read whole and is over its published limit is refused with its size, and not read", async () => {
  const headerless = Buffer.from("%PDF-1.7\n");
  for (const [bytes, bound, key] of [
    [headerless, 100 * 1024 * 1024, "limit.pdf.worker_bytes"],
    [PRINTED, 50 * 1024 * 1024, "limit.image.cover_bytes"],
  ] as const) {
    const size = bound + 1;
    const bucket = bucketOf(bytes, { size });
    assert.deepEqual(
      await readWith(engineOf([]), bytes, 0, bucket),
      refused("capture-too-large", { size, bound, key }),
    );
    assert.ok(bucket.asked.every((range) => range !== null && range.length < size));
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a page image at the largest frame measured is read, and one row more is refused before it is decoded", async () => {
  const engine = engineOf([clear]);
  await readingOf(engine, pdf([{ width: 5000, height: 3065, bits: 1 }]));
  assert.equal(engine.frames[0]?.rgba.length, 61_300_000);
  const over = { width: 5000, height: 3066, size: 61_320_000, bound: 61_300_000, key: "limit.ocr.frame_bytes" };
  // Neither holds samples a decoder could read, so a refusal for the size is one made before decoding.
  const unreadable = new Uint8Array(1);
  assert.deepEqual(
    await readWith(engine, pdf([{ width: 5000, height: 3066, bits: 1, samples: unreadable }])),
    refused("frame-too-large", over),
  );
  // A JPEG larger than the PDF says is judged by the size it is drawn at.
  const jpeg = { width: 8, height: 8, jpeg: true, samples: flatJpeg(5000, 3072) } as const;
  assert.deepEqual(
    await readWith(engine, pdf([jpeg])),
    refused("frame-too-large", { ...over, height: 3072, size: 61_440_000 }),
  );
  assert.equal(engine.frames.length, 1);
});

test("a page image longer than the engine takes is refused, and one as long as it takes is read", async () => {
  const longest = engineOf([clear]);
  await readingOf(longest, pdf([{ width: 32_767, height: 4, bits: 1 }]));
  for (const size of [
    { width: 32_768, height: 4 },
    { width: 4, height: 32_768 },
  ])
    assert.deepEqual(
      await readWith(engineOf([]), pdf([{ ...size, bits: 1 }])),
      refused("frame-too-long", { ...size, bound: 32_767 }),
    );
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a picture whose frame would be too large is made smaller, and the edge it was made to is given", async () => {
  const ruled = (pitch: number, ink: number, slope: number) => (width: number, height: number) =>
    png(width, height, (x, y) =>
      (y + Math.round(x * slope)) % pitch < ink && x > 60 && x < width - 60 && y > 60 && y < height - 60 && x % 7 < 4
        ? 20
        : 235,
    );
  for (const [shows, bytes] of [
    ["small print, which preparation enlarges", ruled(14, 6, 0)(1700, 1700)],
    ["tilted, so turned level on a larger canvas", ruled(60, 30, 0.12)(3800, 3600)],
  ] as const) {
    const engine = engineOf([clear]);
    const { image } = await readingOf(engine, bytes);
    assert.ok(image.width * image.height * 4 <= 61_300_000, shows);
    assert.ok(image.maxEdge !== null && image.maxEdge < 4096, shows);
  }
  const { image } = await readingOf(engineOf([clear]), PRINTED);
  assert.equal(image.maxEdge, 4096);
  const again = await picturePixels(PRINTED, 0, { maxEdge: image.maxEdge, grey: true, prepare: true });
  assert.equal(again.ok && again.pixelsSha256, image.pixelsSha256);
  assert.equal((await readingOf(engineOf([clear]), SCAN)).image.maxEdge, null);
});

// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
test("reading a page asks the store for that page's ranges, never the file", async () => {
  const large = { width: 2000, height: 1500 };
  const bytes = pdf([large, page, large]);
  const bucket = bucketOf(bytes);
  const engine = engineOf([clear]);
  const reading = await readingOf(engine, bytes, 1, bucket);
  assert.equal(reading.page, 1);
  assert.deepEqual([reading.image.width, reading.image.height], [60, 40]);
  const asked = bucket.asked.reduce((sum, range) => sum + (range?.length ?? bytes.length), 0);
  assert.ok(asked < bytes.length / 10, `${asked} of ${bytes.length} bytes`);
});

test("a scanned page that also shows a folio is read", async () => {
  await readingOf(engineOf([clear]), pdf([{ ...page, folio: true }]));
});

test("the engine is given the page's own samples, opaque, grey spread over the three colours", async () => {
  const engine = engineOf([clear, clear]);
  const small = { width: 2, height: 1 };
  await readingOf(engine, pdf([{ ...small, samples: Uint8Array.of(7, 200) }]));
  await readingOf(engine, pdf([{ ...small, comps: 3, samples: Uint8Array.of(1, 2, 3, 4, 5, 6) }]));
  assert.deepEqual(
    engine.frames.map((f) => [...f.rgba]),
    [
      [7, 7, 7, 255, 200, 200, 200, 255],
      [1, 2, 3, 255, 4, 5, 6, 255],
    ],
  );
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
test("lines are given as decoded with the engine's confidence or none, and what cannot be shown is dropped and counted", async () => {
  const lines = [
    line(" 12 hyphen-\n", 0.25),
    line("over", 1.5),
    line("under", -0.1),
    line("unrated", Number.NaN),
    line(" \n", 0.9),
    { text: "nowhere", rect: [0, 0, Number.NaN, 5] as const, confidence: 0.9 },
  ];
  const reading = await readingOf(engineOf([reads([0.9], { lines })]), SCAN);
  assert.deepEqual(
    reading.lines.map((l) => [l.text, l.confidence]),
    [
      [" 12 hyphen-\n", { basis: "engine", value: 0.25 }],
      ["over", "none"],
      ["under", "none"],
      ["unrated", "none"],
    ],
  );
  assert.deepEqual(reading.lines[0]?.source, { kind: "pdf-page", page: 0, rect: [10, 10, 200, 20], space: "image-px" });
  assert.deepEqual(reading.dropped, { blank: 1, unanchored: 1 });
});

test("a page on which nothing readable was boxed is found to hold nothing, at every way up", async () => {
  const empty = reads([], { lines: [line(" ")] });
  const engine = engineOf([empty, empty, empty, empty]);
  assert.deepEqual(
    await readWith(engine, SCAN),
    refused("nothing-read", { kind: "page", digestChecked: true, dropped: { blank: 1, unanchored: 0 }, notes: [] }),
  );
});

test("a picture in which no line of text is found is not given to the engine", async () => {
  const engine = engineOf([]);
  assert.deepEqual(
    await readWith(
      engine,
      png(300, 200, () => 200),
    ),
    refused("nothing-read", { kind: "picture", digestChecked: true, dropped: none, notes: [] }),
  );
  assert.equal(engine.frames.length, 0);
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a page under four-fifths legible is marked, and one under a fifth yields no text", async () => {
  const outcome = async (words: readonly number[]) => {
    const same = reads(words);
    const { ok, ...answer } = await readWith(engineOf([same, same, same, same]), SCAN);
    return "lines" in answer ? answer.notes : "code" in answer ? answer.code : ok;
  };
  assert.deepEqual(await outcome(tenWords(8)), []);
  assert.deepEqual(await outcome(tenWords(7)), ["partly-legible"]);
  assert.deepEqual(
    await outcome(Array.from({ length: 200 }, (_, i) => (i < 159 ? 0.9 : 0.1))),
    ["partly-legible"],
    "159 of 200, which rounds to four-fifths and is under it",
  );
  assert.deepEqual(await outcome(tenWords(2)), ["partly-legible"]);
  assert.equal(await outcome(tenWords(1)), "not-legible");
  assert.deepEqual(await outcome([]), [], "an engine that rated no words says nothing of legibility");
  assert.deepEqual(
    await readWith(engineOf([0, 1, 0, 1].map((n) => reads(tenWords(n)))), SCAN),
    refused("not-legible", { kind: "page", digestChecked: true, legibility: { words: 10, read: 1 }, notes: [] }),
  );
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a page not clearly legible as it lies is read at each way up, the engine's first, until one is, and the best is kept", async () => {
  const up = { lines: [line("a line of words", 0.9, true)] };
  const poor = reads(tenWords(3));
  const fails = new Error("no");
  for (const [shows, readings, turnedDeg, read, notes] of [
    ["clear at the turn the engine asks for", [reads(tenWords(5), { turned: 90 }), clear], 270, 10, []],
    ["clear when turned half way", [reads(tenWords(0), { turned: 180 }), clear], 180, 10, []],
    ["legible, but its lines run up the image", [reads(tenWords(9), { turned: 270, ...up }), clear], 90, 10, []],
    ["the engine asks for the wrong turn", [reads([], { lines: [], turned: 270 }), poor, clear], 180, 10, []],
    ["upside down, which the engine does not see", [poor, poor, reads(tenWords(9))], 180, 9, []],
    ["read best as it lies", [reads(tenWords(5), { turned: 90 }), poor, poor, poor], 0, 5, ["partly-legible"]],
    [
      "more legible only on its side",
      [reads(tenWords(5)), reads(tenWords(9), up), poor, reads(tenWords(9), up)],
      0,
      5,
      ["partly-legible"],
    ],
    [
      "the engine fails on it at a turn",
      [reads(tenWords(5)), fails, poor, poor],
      0,
      5,
      ["orientation-undetermined", "partly-legible"],
    ],
  ] as const) {
    const engine = engineOf(readings);
    const reading = await readingOf(engine, SCAN);
    assert.equal(engine.frames.length, readings.length, shows);
    assert.deepEqual(
      [reading.image.turnedDeg, reading.legibility, reading.notes],
      [turnedDeg, { words: 10, read }, notes],
      shows,
    );
    assert.deepEqual([reading.image.width, reading.image.height], turnedDeg % 180 === 0 ? [60, 40] : [40, 60], shows);
  }
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a turn that reads fewer words does not replace a reading of more, however sure it is of them", async () => {
  const words = (count: number, read: number) => Array.from({ length: count }, (_, i) => (i < read ? 0.9 : 0.3));
  const junk = reads([0.9], { lines: [line("~ i")] });
  const unrated = reads([], { lines: [line("~ i")] });
  const onItsSide = { lines: [line("a line of words", 0.9, true)] };
  for (const first of [reads(words(100, 78)), reads(words(100, 78), onItsSide)]) {
    const reading = await readingOf(engineOf([first, junk, unrated, junk]), SCAN);
    assert.deepEqual(
      [reading.image.turnedDeg, reading.legibility, reading.notes],
      [0, { words: 100, read: 78 }, ["partly-legible"]],
    );
  }
  assert.deepEqual(
    await readWith(engineOf([reads(words(10, 1)), unrated, unrated, unrated]), SCAN),
    refused("not-legible", { kind: "page", digestChecked: true, legibility: { words: 10, read: 1 }, notes: [] }),
  );
});

test("a page that gives no text is not said to hold none when a way up failed", async () => {
  const large = pdf([{ width: 400, height: 300 }]);
  const empty = reads([], { lines: [] });
  const boom = new RangeError("out of memory");
  for (const first of [empty, reads(tenWords(1))])
    assert.deepEqual(
      await readWith(engineOf([first, boom, empty, empty]), SCAN),
      refused("reading-failed", { stage: "engine", error: "RangeError", detail: "out of memory" }),
    );
  // The store fails once, on the first read past the first turn.
  const whole = bucketOf(large);
  await readWith(engineOf([clear]), large, 0, whole);
  const failing = (): ReturnType<typeof bucketOf> => bucketOf(large, { failAfter: whole.asked.length, fails: 1 });
  const answer = await readWith(engineOf([empty, empty, empty]), large, 0, failing());
  assert.ok(!answer.ok && answer.code === "reading-failed" && answer.stage === "capture", JSON.stringify(answer));
  const later = await readingOf(engineOf([empty, clear]), large, 0, failing());
  assert.deepEqual([later.image.turnedDeg, later.notes], [180, ["orientation-undetermined"]]);
});

test("a page that reads clearly across the image is read once, whatever the engine says of its turn", async () => {
  for (const [turned, notes] of [
    [0, []],
    [90, []],
    [null, ["orientation-undetermined"]],
    [45, ["orientation-undetermined"]],
  ] as const) {
    const engine = engineOf([reads(tenWords(9), { turned })]);
    const reading = await readingOf(engine, SCAN);
    assert.equal(engine.frames.length, 1);
    assert.deepEqual([reading.image.turnedDeg, reading.notes], [0, notes]);
  }
});

test("a failure names its step and its error, whichever part failed", async (t) => {
  assert.deepEqual(
    await readWith(engineOf([new RangeError("out of memory")]), SCAN),
    refused("reading-failed", { stage: "engine", error: "RangeError", detail: "out of memory" }),
  );
  const large = pdf([{ width: 400, height: 300 }]);
  for (const failAfter of [0, 1]) {
    const answer = await readWith(engineOf([]), large, 0, bucketOf(large, { failAfter }));
    assert.ok(!answer.ok && answer.code === "reading-failed", JSON.stringify(answer));
    assert.deepEqual([answer.stage, answer.error, answer.detail.length], ["capture", "RangeError", 200]);
  }
  // The page is cut by ranges, so the only digest taken is that of its pixels.
  t.mock.method(crypto.subtle, "digest", async () => Promise.reject(new TypeError("no digest")));
  const engine = engineOf([]);
  assert.deepEqual(
    await readWith(engine, large),
    refused("reading-failed", { stage: "image", error: "TypeError", detail: "no digest" }),
  );
  assert.equal(engine.sessions, 0);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("another route is refused by the build that has none", async () => {
  const handle = member(engineOf([]));
  for (const [method, path] of [
    ["GET", "/page"],
    ["POST", "/version"],
    ["GET", "/"],
  ] as const) {
    const response = await handle(new Request(`https://ocr-worker${path}`, { method }), { VERSION: "build-7" });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), refused("route-unknown"));
  }
});

// ---- a picture named beside a document's text ----

const readNamed = (
  engine: ReturnType<typeof engineOf>,
  bytes: Uint8Array,
  picture: PictureNamed,
  bucket = bucketOf(bytes),
): ReturnType<typeof readWith> =>
  clientOver(engine, bucket).readPage({ key: KEY, digest: bucket.digest, page: 0, picture });

const paint = (x: number, y: number): string => `q 150 0 0 100 ${x} ${y} cm /Im Do Q`;
/** A page of text that paints one picture at two places. */
const beside = {
  width: 300,
  height: 200,
  samples: Uint8Array.from({ length: 300 * 200 }, (_, i) => ruled(i % 300, Math.floor(i / 300))),
  folio: true,
};

// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
test("a picture is read alone by its place on a page of text or by its digest in an office file, with no letter", async () => {
  const again = await picturePixels(PRINTED, 0, { maxEdge: 4096, grey: true, prepare: true, turn: 90 });
  assert.ok(again.ok);
  const other = png(300, 200);
  for (const [bytes, picture] of [
    [pdf([{ ...beside, marks: `${paint(0, 0)} ${paint(10.5, 60.1234)}` }]), { rect: [10.5, 60.123, 160.5, 160.123] }],
    [
      office([
        { name: "word/document.xml", bytes: new Uint8Array(500_000) },
        { name: "word/media/image1.png", bytes: other },
        { name: "word/media/image2.png", bytes: PRINTED },
      ]),
      { part: sha256(PRINTED) },
    ],
  ] as const) {
    const bucket = bucketOf(bytes);
    // Not legible as it lies, so it is taken out of the file again to be turned.
    const answer = await readNamed(engineOf([reads(tenWords(0)), clear]), bytes, picture, bucket);
    assert.ok(answer.ok, JSON.stringify(answer));
    assert.deepEqual(
      [answer.kind, answer.page, answer.cap, answer.measuredBy, answer.image.maxEdge, answer.image.turnedDeg],
      ["picture", 0, null, null, 4096, 90],
    );
    assert.equal(answer.image.pixelsSha256, again.pixelsSha256);
    if ("part" in picture) assert.ok(bucket.asked.every((range) => range !== null && range.length < 100_000));
  }
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a picture that can't be taken out of the file is refused with why, and the engine is not asked", async () => {
  const rect = [0, 0, 150, 100] as const;
  const part = sha256(PRINTED);
  const painting = (marks: string): Uint8Array => pdf([{ ...beside, marks }]);
  const locked = Buffer.from(painting(paint(0, 0)));
  const root = locked.lastIndexOf("/Root 1 0 R");
  const encrypted = Buffer.concat([locked.subarray(0, root), Buffer.from("/Encrypt 3 0 R "), locked.subarray(root)]);
  const media = "word/media/image1.png";
  for (const [why, bytes, picture] of [
    ["no-picture-there", painting(paint(0, 0.002)), { rect }],
    ["no-picture-there", painting(paint(0, 0)), { part }],
    ["no-picture-there", office([{ name: media, bytes: SCAN }]), { part }],
    ["no-picture-there", office([{ name: media, bytes: PRINTED }]), { rect }],
    ["several-there", painting(`${paint(0, 0)} ${paint(0, 0)}`), { rect }],
    ["inline-picture", painting("q 150 0 0 100 0 0 cm BI /W 1 /H 1 /CS /G /BPC 8 ID 0 EI Q"), { rect }],
    ["encrypted", new Uint8Array(encrypted), { rect }],
    ["pictures-unlisted", painting(`${paint(0, 0)} /Missing Do`), { rect }],
    ["pictures-unlisted", office([{ name: media, bytes: PRINTED, damaged: true }]), { part }],
    ["holds-no-pictures", PRINTED, { rect }],
    ["holds-no-pictures", PRINTED, { part }],
    ["holds-no-pictures", Buffer.from("a text file"), { rect }],
  ] as const)
    assert.deepEqual(await readNamed(engineOf([]), bytes, picture), refused("picture-not-taken", { why }), why);
});

test("a store that fails, or gives a range short, while a picture is looked for in an office file is told as the store's failure", async () => {
  const bytes = office([
    { name: "word/media/image1.bmp", bytes: new Uint8Array(100_000) },
    { name: "word/media/image2.png", bytes: PRINTED },
  ]);
  const short = bucketOf(bytes);
  const { get } = short;
  short.get = async (key, options) => {
    const got = await get(key, options);
    // The first read is the capture's own, and the second the container's directory.
    if (got === null || short.asked.length !== 2) return got;
    return { ...got, arrayBuffer: async () => (await got.arrayBuffer()).slice(0, -5) };
  };
  for (const bucket of [bucketOf(bytes, { failAfter: 2 }), short]) {
    const answer = await readNamed(engineOf([]), bytes, { part: sha256(PRINTED) }, bucket);
    assert.ok(!answer.ok && answer.code === "reading-failed" && answer.stage === "capture", JSON.stringify(answer));
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a member too large to hold is looked at in pieces, and a picture over its published limit is refused with its size", async () => {
  const bound = 52_428_800;
  const video = new Uint8Array(bound + 1);
  const large = new Uint8Array(34_000_000);
  large.set(PRINTED);
  const bytes = office([
    { name: "ppt/media/media1.mp4", bytes: video },
    { name: "ppt/media/image1.png", bytes: large },
    { name: "ppt/media/image2.png", bytes: PRINTED },
  ]);
  for (const picture of [PRINTED, large]) {
    const bucket = bucketOf(bytes);
    const answer = await readNamed(engineOf([clear]), bytes, { part: sha256(picture) }, bucket);
    assert.ok(answer.ok, JSON.stringify(answer));
    assert.ok(bucket.asked.every((range) => range !== null && range.length <= 1 << 20));
  }
  assert.deepEqual(
    await readNamed(engineOf([]), bytes, { part: sha256(video) }),
    refused("page-not-renderable", { why: "image-too-large", size: bound + 1, bound, key: "limit.image.cover_bytes" }),
  );
});
