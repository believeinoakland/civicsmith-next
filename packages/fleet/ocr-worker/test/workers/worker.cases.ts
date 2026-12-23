// The Worker's own entry, called through the contract's client, over real captures in an R2 bucket.

import assert from "node:assert/strict";
import type { Sha256Hex } from "@civicsmith/found-images";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { type OcrBinding, ocrClient, type PageReading } from "../../contract.ts";
import worker from "../../src/worker.ts";
import clean from "../fixtures/page-110dpi.jpg";
import blankPicture from "../fixtures/page-blank.jpg";
import hard from "../fixtures/page-hard.jpg";
import blurred from "../fixtures/page-hard-blur.jpg";
import shaded from "../fixtures/page-noise-shade.jpg";
import truth from "../fixtures/page-words.json" with { type: "json" };
import scan from "../fixtures/scan-ccitt-g4-page.pdf";
import sparse from "../fixtures/three-line-scans.pdf";

const boundTo = (env: CasesEnv): OcrBinding => ({
  fetch: (url, init) => worker.fetch(new Request(url, init), { CAPTURES: env.FILES, VERSION: "build-7" }),
});

/** Reads a page of `bytes`, held in the bucket as a capture. */
async function read(env: CasesEnv, bytes: ArrayBuffer | Uint8Array, page = 0) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const digest = Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("") as Sha256Hex;
  const key = `oakland/captured/${digest}`;
  await env.FILES.put(key, bytes, { sha256: digest });
  return ocrClient(boundTo(env)).readPage({ key, digest, page });
}

function isRead(answer: Awaited<ReturnType<typeof read>>): asserts answer is PageReading {
  assert.ok(answer.ok, JSON.stringify(answer));
}

const textOf = (reading: PageReading): string => reading.lines.map((l) => l.text).join(" ");

/** The PDF with every page's `/Rotate` stated as `degrees`, no byte moved. */
function rotated(pdf: ArrayBuffer, from: string, degrees: number): Uint8Array {
  const latin1 = new TextDecoder("latin1").decode(pdf);
  const bytes = new Uint8Array(pdf.slice(0));
  const to = new TextEncoder().encode(`/Rotate ${degrees}`.padEnd(from.length));
  for (let at = latin1.indexOf(from); at >= 0; at = latin1.indexOf(from, at + 1)) bytes.set(to, at);
  return bytes;
}

/** The JPEG, which is upright as stored, with an EXIF orientation that says otherwise: 6 to be turned a quarter
 *  clockwise, 3 a half turn. */
function stating(jpeg: ArrayBuffer, orientation: number): Uint8Array {
  const tiff = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0];
  const exif = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const bytes = new Uint8Array(jpeg);
  return Uint8Array.of(...bytes.subarray(0, 2), 0xff, 0xe1, 0, exif.length + 2, ...exif, ...bytes.subarray(2));
}

const wordsOf = (text: string): string[] => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** The share of the words of `drawn` that are in `got`, each as often as it was drawn. */
function shareRead(drawn: string, got: string): number {
  const left = wordsOf(got);
  const wanted = wordsOf(drawn);
  const found = wanted.filter((w) => {
    const at = left.indexOf(w);
    if (at >= 0) left.splice(at, 1);
    return at >= 0;
  });
  return found.length / wanted.length;
}

const DROPPED_NOTHING = { blank: 0, unanchored: 0 };

export const Cases = casesObject({
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "the Worker says which build it is and that its engine and language data are the measured ones": async (_, env) => {
    assert.deepEqual(await ocrClient(boundTo(env)).version(), {
      ok: true,
      worker: "ocr-worker",
      build: "build-7",
      engine: {
        name: "tesseract-wasm",
        version: "0.11.0",
        model: "tessdata_fast/eng",
        coreSha256: "3822dc6ee83d507f2bd2f83b97a3dd5dabf3ea71a9836d951602c9054615137e",
        modelSha256: "7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2",
      },
      fault: null,
    });
  },

  // canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
  // canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
  // canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
  "a scanned page is read as lines, each with the engine's confidence and its rectangle on the page image": async (
    _,
    env,
  ) => {
    const reading = await read(env, scan);
    isRead(reading);
    assert.equal(reading.build, "build-7");
    assert.equal(reading.kind, "page");
    // canon:qdr5q5 — OCR never raises a capture grade
    assert.equal(reading.cap, "C");
    assert.deepEqual(reading.notes, []);
    const { dpi, ...image } = reading.image;
    assert.deepEqual(image, {
      width: 2550,
      height: 3300,
      route: "decoded-ccitt-g4",
      rotateDeg: 270,
      turnedDeg: 0,
      maxEdge: null,
      pixelsSha256: "ac4eb57f0f966f5d5b07eca8c97b065ab56746f32cfe33f3ba8b31cd1579efbc",
    });
    assert.ok(dpi !== null && Math.round(dpi.x) === 300 && Math.round(dpi.y) === 300);
    assert.ok(reading.lines.length >= 30);
    for (const { source, confidence } of reading.lines) {
      const [left, top, right, bottom] = source.rect;
      assert.ok(left >= 0 && top >= 0 && left < right && top < bottom && right <= 2550 && bottom <= 3300);
      assert.ok(confidence !== "none" && confidence.basis === "engine");
    }
    // What the page says, where a model that writes what is likely was measured to write "$10,000" and "least
    // responsible".
    const text = textOf(reading);
    assert.ok(text.length >= 2000);
    assert.match(text, /\$50,000/);
    assert.doesNotMatch(text, /\$10,000/);
    assert.match(text, /lowest responsible/);
    assert.doesNotMatch(text, /least responsible/);
  },

  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "a scanned page stored a quarter turn or a half turn from upright is turned and read": async (_, env) => {
    // The page is upright at a rotation of 270.
    for (const [rotate, turned] of [
      [180, 90],
      [90, 180],
    ] as const) {
      const reading = await read(env, rotated(scan, "/Rotate 270", rotate));
      isRead(reading);
      assert.deepEqual([reading.image.rotateDeg, reading.image.turnedDeg], [rotate, turned]);
      assert.equal(
        reading.image.pixelsSha256,
        "ac4eb57f0f966f5d5b07eca8c97b065ab56746f32cfe33f3ba8b31cd1579efbc",
        "the pixels read are the upright page's",
      );
      assert.match(textOf(reading), /lowest responsible/);
    }
  },

  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "a page of three short lines is read upright whichever way it was stored": async (_, env) => {
    for (const [rotate, page, words] of [
      [0, 0, ["ordinance", "audit", "ledger"]],
      [90, 1, ["budget", "agenda", "levy"]],
      [90, 0, ["ordinance", "audit", "ledger"]],
    ] as const) {
      const reading = await read(env, rotated(sparse, "/Rotate 90", rotate), page);
      isRead(reading);
      assert.equal(reading.page, page);
      assert.equal(reading.image.turnedDeg, (360 - rotate) % 360);
      const text = textOf(reading).toLowerCase();
      assert.ok(words.filter((w) => text.includes(w)).length >= 2, text);
    }
  },

  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "a photographed page is made ready and read, and the legibility stated is the share truly read, within a tenth":
    async (_, env) => {
      for (const [bytes, drawn, least, notes] of [
        [clean, truth["page-110dpi"], 0.9, []],
        [shaded, truth["page-noise-shade"], 0.9, []],
        [hard, truth["page-hard"], 0.52, ["partly-legible"]],
      ] as const) {
        const reading = await read(env, bytes);
        isRead(reading);
        assert.equal(reading.kind, "picture");
        assert.equal(reading.image.route, "decoded-picture");
        assert.equal(reading.image.turnedDeg, 0);
        const share = shareRead(drawn, textOf(reading));
        assert.ok(share >= least, `${share} read`);
        assert.ok(reading.legibility !== null);
        const stated = reading.legibility.read / reading.legibility.words;
        assert.ok(Math.abs(stated - share) <= 0.1, `${stated} stated, ${share} read`);
        assert.deepEqual(reading.notes, notes);
      }
    },

  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "a photographed page on its side or upside down is turned upright and read": async (_, env) => {
    for (const [stated, turned] of [
      [6, 270],
      [3, 180],
    ] as const) {
      const reading = await read(env, stating(clean, stated));
      isRead(reading);
      assert.equal(reading.image.turnedDeg, turned);
      assert.ok(shareRead(truth["page-110dpi"], textOf(reading)) >= 0.9);
    }
  },

  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "a photograph too blurred to read yields no text, and says how little was legible": async (_, env) => {
    const answer = await read(env, blurred);
    assert.ok(!answer.ok && answer.code === "not-legible", JSON.stringify(answer));
    assert.equal(answer.kind, "picture");
    assert.ok(answer.legibility.read * 5 < answer.legibility.words);
    assert.ok(!("lines" in answer));
  },

  "a photograph of a blank page is found to hold nothing": async (_, env) => {
    const answer = await read(env, blankPicture);
    assert.ok(!answer.ok && answer.code === "nothing-read", JSON.stringify(answer));
    assert.deepEqual([answer.kind, answer.dropped], ["picture", DROPPED_NOTHING]);
  },

  "two pages asked for at once are each read as they are alone": async (_, env) => {
    const [photograph, page] = await Promise.all([read(env, clean), read(env, sparse, 1)]);
    isRead(photograph);
    isRead(page);
    assert.ok(shareRead(truth["page-110dpi"], textOf(photograph)) >= 0.9);
    assert.match(textOf(page), /agenda/i);
    assert.doesNotMatch(textOf(photograph), /levy/i);
  },

  "a file the store does not hold, one that holds no bytes, and one of another digest are told apart": async (
    _,
    env,
  ) => {
    const absent = await ocrClient(boundTo(env)).readPage({
      key: "elsewhere",
      digest: "0".repeat(64) as Sha256Hex,
      page: 0,
    });
    assert.ok(!absent.ok && absent.code === "file-not-found");
    const empty = await read(env, new Uint8Array(0));
    assert.ok(!empty.ok && empty.code === "neither-pdf-nor-picture", JSON.stringify(empty));
    // Large enough to be read by ranges, so what tells it is the digest the store keeps.
    assert.ok(scan.byteLength > 65_536);
    const kept = await crypto.subtle.digest("SHA-256", scan);
    await env.FILES.put("another", scan, { sha256: kept });
    const other = await ocrClient(boundTo(env)).readPage({
      key: "another",
      digest: "0".repeat(64) as Sha256Hex,
      page: 0,
    });
    assert.ok(!other.ok && other.code === "digest-mismatch", JSON.stringify(other));
  },
});
