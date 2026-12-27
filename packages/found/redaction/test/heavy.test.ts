// PDFs of a few kilobytes that hold more than a Worker's memory once they are read, each looked through and redacted
// with no more of it than a Worker has.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { deflateSync } from "node:zlib";
import { type Body, bytesOf, holds, line, pages, textOf } from "./support.ts";

const HEAVY = `[${"()".repeat(75_000)}]`;
const COUNT = 8;

/** A file of one page whose catalog's page labels name `values`, each in an object stream of its own. Its index is left
 *  out, since it would place none of them. */
function file(
  values: readonly string[],
  more: Record<number, Body> = {},
  page: { resources?: string } = {},
  before = "",
) {
  const objects: Record<number, Body> = { ...more };
  values.forEach((value, i) => {
    const header = `${200 + i} 0 `;
    objects[300 + i] = {
      dict: `/Type /ObjStm /N 1 /First ${header.length} /Filter /FlateDecode`,
      data: deflateSync(bytesOf(header + value)),
    };
  });
  const named = values.map((_, i) => `${200 + i} 0 R`).join(" ");
  const whole = pages(
    [{ content: before + line(100, 700, "12 Quay Street"), ...page }],
    objects,
    `/PageLabels [${named}]`,
  );
  const text = Buffer.from(whole).toString("latin1");
  return bytesOf(text.replace(/\nxref\n[\s\S]*?trailer/, "\ntrailer").replace(/startxref\n\d+/, "startxref\n0"));
}

const CONTRACT = new URL("../contract.ts", import.meta.url).href;
/** The places of "Quay" in a file and its copy without them, found and made with a heap of 110 MB. */
function within(bytes: Uint8Array): Promise<{ found: any; copy: any }> {
  const run = `
    const { parentPort, workerData: b } = require("node:worker_threads");
    import(${JSON.stringify(CONTRACT)}).then(async (C) => {
      const look = (s) => [...s.matchAll(/Quay/g)].map((m) => ({ from: m.index, to: m.index + 4 }));
      const found = await C.findPlaces(b, look);
      const copy = found.ok ? await C.redactFile(b, found.found.flatMap((f) => f.places)) : null;
      parentPort.postMessage({ found, copy });
    });`;
  return new Promise((resolve, reject) => {
    const worker = new Worker(run, { eval: true, workerData: bytes, resourceLimits: { maxOldGenerationSizeMb: 110 } });
    worker.once("message", resolve);
    worker.once("error", reject);
  });
}

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a small PDF of heavy objects is copied whole without what was removed, what no page shows looked through too", async () => {
  // One that is changed for the copy stands before the many that are read after it.
  const said = "<</S /D /P (12 Quay Street) /L [(kept)]>>";
  const { found, copy } = await within(file([said, ...Array.from({ length: COUNT }, () => HEAVY)]));
  assert.deepEqual([found.found.length, found.unread], [1, []]);
  assert.ok(copy.ok, JSON.stringify(copy));
  assert.ok(copy.leftOut.includes("hidden_words"));
  assert.doesNotMatch(holds(copy.bytes), /Quay/);
  assert.match(holds(copy.bytes), /kept/);
  assert.equal(textOf(copy.bytes).match(/\[<> [<> ]+\]/g)?.length, COUNT);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a small PDF too heavy to be changed or to be shown is refused, and its page said to be unread", async () => {
  const changed = await within(file(Array.from({ length: 4 }, () => `<</PieceInfo 1 /L ${HEAVY}>>`)));
  assert.deepEqual(changed.found.unread, []);
  assert.deepEqual([changed.copy.code, changed.copy.detail], ["file_unreadable", "too_large"]);
  // A font that says how wide so many letters are, and as much beside it.
  const widths = `[${"5 ".repeat(900_000)}]`;
  const font = `<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 0 /Widths 201 0 R /X ${widths}>>`;
  const shown = await within(file([font, widths], {}, { resources: "/Font <</F1 90 0 R /F2 200 0 R>>" }, "/F2 9 Tf "));
  assert.deepEqual([shown.found.found[0].places, shown.found.unread.length], [[], 1]);
});
