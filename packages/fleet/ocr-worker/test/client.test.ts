// The contract's client: that importing it brings no engine and no decoder, and what it makes of an answer that did
// not come from the Worker, or came from a build that answers otherwise.

import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import type { Sha256Hex } from "@civicsmith/found-images";
import type { OcrBinding, PageReading, PageRefusal } from "../contract.ts";

const loaded: string[] = [];
const hooks = registerHooks({
  load(url, context, next) {
    loaded.push(url);
    return next(url, context);
  },
});
const { ocrClient } = await import("../contract.ts");
hooks.deregister();

const DIGEST = "a".repeat(64) as Sha256Hex;
const who = {
  build: "build-9",
  engine: { name: "another", version: "2", model: "eng", coreSha256: DIGEST, modelSha256: DIGEST },
};
const reading: PageReading = {
  ok: true,
  ...who,
  page: 3,
  kind: "page",
  digestChecked: true,
  lines: [
    {
      text: "one",
      confidence: { basis: "engine", value: 0.5 },
      source: { kind: "pdf-page", page: 3, rect: [0, 0, 9, 9], space: "image-px" },
    },
  ],
  dropped: { blank: 0, unanchored: 0 },
  image: {
    width: 10,
    height: 10,
    route: "decoded-dct",
    rotateDeg: 0,
    turnedDeg: 0,
    dpi: null,
    maxEdge: null,
    pixelsSha256: DIGEST,
  },
  legibility: { words: 1, read: 0 },
  notes: [],
  cap: "C",
  measuredBy: "a measurement",
};

const answering = (body: unknown, status = 200): OcrBinding => ({
  fetch: async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }),
});
const ask = (binding: OcrBinding) =>
  ocrClient(binding).readPage({ key: "oakland/captured/a", digest: DIGEST, page: 3 });
const askPicture = (binding: OcrBinding) =>
  ocrClient(binding).readPage({ key: "oakland/captured/a", digest: DIGEST, page: 3, picture: { rect: [0, 0, 9, 9] } });

test("importing the contract loads neither the engine nor a decoder", () => {
  assert.ok(loaded.some((url) => url.endsWith("/src/client.ts")));
  assert.deepEqual(
    loaded.filter((url) => /tesseract|\/assets\/|\/src\/engine|\/found\/(images|formats-pdf)\//.test(url)),
    [],
  );
});

test("a call that throws, and one the platform answers in the Worker's place, are unreachable", async () => {
  const thrown = ask({ fetch: async () => Promise.reject(new Error("exceeded its memory")) });
  assert.deepEqual(await thrown, { ok: false, code: "worker-unreachable", status: null });
  const broken = ask({ fetch: async () => ({ status: 200, json: () => Promise.reject(new Error("cut off")) }) });
  assert.deepEqual(await broken, { ok: false, code: "worker-unreachable", status: null });
  assert.deepEqual(await ask(answering("<html>1102</html>", 503)), {
    ok: false,
    code: "worker-unreachable",
    status: 503,
  });
  assert.deepEqual(await ocrClient(answering("", 404)).version(), {
    ok: false,
    code: "worker-unreachable",
    status: 404,
  });
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("an answer of another build and engine is taken as it is", async () => {
  assert.deepEqual(await ask(answering(reading)), reading);
  const refusals: { readonly [R in PageRefusal as R["code"]]: Omit<R, "ok" | "code" | keyof typeof who> } = {
    "route-unknown": {},
    "request-malformed": { field: "page" },
    "store-not-bound": {},
    "engine-absent": { fault: "core-not-compiled" },
    "file-not-found": {},
    "digest-mismatch": {},
    "capture-too-large": { size: 2, bound: 1, key: "limit.pdf.worker_bytes" },
    "neither-pdf-nor-picture": {},
    "no-such-page": { pages: 0 },
    "picture-not-taken": { why: "several-there" },
    "page-not-renderable": {
      why: "unsupported-filter",
      feature: "palette",
      detail: "d",
      facts: { n: 1, s: null },
      size: 2,
      bound: 1,
      key: "limit.image.edge",
    },
    "frame-too-large": { width: 9, height: 9, size: 2, bound: 1, key: "limit.ocr.frame_bytes" },
    "frame-too-long": { width: 9, height: 1, bound: 8 },
    "nothing-read": {
      kind: "picture",
      digestChecked: true,
      dropped: { blank: 1, unanchored: 2 },
      notes: ["orientation-undetermined"],
    },
    "not-legible": { kind: "page", digestChecked: false, legibility: { words: 9, read: 1 }, notes: [] },
    "reading-failed": { stage: "image", error: "Error", detail: "" },
  };
  for (const [code, more] of Object.entries(refusals)) {
    const refusal = { ok: false, code, ...more, ...who };
    const asked = code === "picture-not-taken" ? askPicture : ask;
    assert.deepEqual(await asked(answering(refusal)), refusal);
  }
  const noRoute = { ok: false, code: "route-unknown", ...who };
  assert.deepEqual(await ocrClient(answering(noRoute, 404)).version(), noRoute);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("an answer a Worker of another build made, but this contract does not know, is unreadable whatever its status", async () => {
  for (const [body, status] of [
    [{ ok: false, code: "request-malformed", field: "turn", ...who }, 400],
    [{ ok: false, code: "gone", ...who }, 404],
    [{ ok: false, code: "engine-absent", fault: "tired", ...who }, 503],
  ] as const)
    assert.deepEqual(await ask(answering(body, status)), { ok: false, code: "answer-unreadable" });
  assert.deepEqual(await ask(answering({ error: "overloaded" }, 503)), {
    ok: false,
    code: "worker-unreachable",
    status: 503,
  });
});

// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
test("a page's reading is never taken for the picture named on it, nor a picture's for the page", async () => {
  // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
  const picture = { ...reading, kind: "picture", cap: null, measuredBy: null };
  assert.deepEqual(await askPicture(answering(picture)), picture);
  const nothing = { ok: false, code: "nothing-read", digestChecked: true, dropped: reading.dropped, notes: [], ...who };
  const unreadable = { ok: false, code: "answer-unreadable" };
  for (const [asked, body] of [
    [askPicture, reading],
    [askPicture, { ...picture, kind: "page" }],
    [askPicture, { ...picture, cap: "C", measuredBy: "a measurement" }],
    [askPicture, { ...nothing, kind: "page" }],
    [askPicture, { ok: false, code: "neither-pdf-nor-picture", ...who }],
    [askPicture, { ok: false, code: "page-not-renderable", why: "multiple-images-on-page", ...who }],
    [askPicture, { ok: false, code: "page-not-renderable", why: "not-image-only", ...who }],
    [
      askPicture,
      {
        ...{ ok: false, code: "frame-too-large", width: 9, height: 9, size: 2, bound: 1, key: "limit.ocr.frame_bytes" },
        ...who,
      },
    ],
    [ask, picture],
    [ask, { ok: false, code: "picture-not-taken", why: "no-picture-there", ...who }],
  ] as const)
    assert.deepEqual(await asked(answering(body)), unreadable, JSON.stringify(body));
});

test("an answer that is not one of the contract's, or is about another page, is unreadable", async () => {
  const [line] = reading.lines;
  for (const [shows, body] of [
    ["not JSON", "ok"],
    ["nothing", null],
    ["another page", { ...reading, page: 4 }],
    ["a line of another page", { ...reading, lines: [{ ...line, source: { ...line!.source, page: 4 } }] }],
    // canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
    ["a line with no rectangle", { ...reading, lines: [{ ...line, source: undefined }] }],
    [
      "a rectangle not in the image's pixels",
      { ...reading, lines: [{ ...line, source: { ...line!.source, space: "user" } }] },
    ],
    // canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
    [
      "a confidence of the engine's opinion",
      { ...reading, lines: [{ ...line, confidence: { basis: "model", value: 1 } }] },
    ],
    ["no lines", { ...reading, lines: [] }],
    ["more words read than there are", { ...reading, legibility: { words: 1, read: 2 } }],
    // canon:e9kdw0 — A chain, never a token
    ["an engine with no version", { ...reading, engine: { ...who.engine, version: "" } }],
    ["no measurement for its letter", { ...reading, measuredBy: "" }],
    ["no word on whether the digest was checked", { ...reading, digestChecked: undefined }],
    ["a note not in the contract", { ...reading, notes: ["fine"] }],
    ["a refusal not in the contract", { ok: false, code: "constructor", ...who }],
    [
      "a ceiling that is none",
      { ok: false, code: "capture-too-large", size: 2, bound: 1, key: "limit.pdf.none", ...who },
    ],
  ] as const)
    assert.deepEqual(await ask(answering(body)), { ok: false, code: "answer-unreadable" }, shows);
  const version = { ok: true, worker: "ocr-worker", ...who, fault: null };
  assert.deepEqual(await ocrClient(answering(version)).version(), version);
  for (const wrong of [{ fault: "tired" }, { worker: "pdf-worker" }, { worker: undefined }])
    assert.deepEqual(await ocrClient(answering({ ...version, ...wrong })).version(), {
      ok: false,
      code: "answer-unreadable",
    });
});
