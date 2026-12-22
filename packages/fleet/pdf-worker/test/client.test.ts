// The client's own promises: what it sends, and what it makes of an answer that is not the worker's.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type PdfWorkerBinding, pdfWorker } from "../contract.ts";

const request = { capture: "a".repeat(64), namespace: "bio", from: 2, count: 1 } as const;

const read = {
  ok: true,
  build: "1.2.3",
  pageCount: 5,
  from: 2,
  pages: [{ page: 2, text: "words", unread: null }],
  cutShort: false,
};

/** A binding that answers every request with `answer`. */
const answering = (answer: unknown): PdfWorkerBinding => ({
  fetch: async () => ({ json: async () => structuredClone(answer) }),
});

test("an answer of the contract's is given as it came", async () => {
  const refusals = [
    { ok: false, build: null, code: "request-malformed", field: "count" },
    { ok: false, build: "1", code: "over-worker-bound", size: 9, bound: 8, key: "limit.pdf.worker_bytes" },
    { ok: false, build: "1", code: "no-file-at-digest" },
    { ok: false, build: "1", code: "password-required" },
    { ok: false, build: "1", code: "document-unreadable" },
    { ok: false, build: "1", code: "file-store-unbound" },
    { ok: false, build: "1", code: "file-store-failed" },
  ];
  for (const answer of [read, ...refusals]) {
    assert.deepEqual(await pdfWorker(answering(answer)).readText(request), answer);
  }
});

test("an answer the contract does not describe is never passed on as one", async () => {
  const page = read.pages[0];
  for (const answer of [
    null,
    "words",
    [],
    {},
    { ...read, build: undefined },
    { ...read, pageCount: "5" },
    { ...read, from: -1 },
    { ...read, cutShort: undefined },
    { ...read, pages: {} },
    { ...read, pages: [{ ...page, text: null }] },
    { ...read, pages: [{ ...page, unread: "a reason of a later build's" }] },
    { ...read, pages: [{ ...page, page: 3 }] },
    { ...read, pages: [page, page] },
    { ...read, pageCount: 2 },
    { ok: false, build: "1", code: "a code of a later build's" },
    { ok: false, build: "1", code: "toString" },
    { ok: false, build: "1", code: "request-malformed" },
    { ok: false, build: "1", code: "over-worker-bound", size: 9 },
    { ok: false, code: "password-required" },
  ]) {
    assert.deepEqual(
      await pdfWorker(answering(answer)).readText(request),
      { ok: false, code: "answer-unrecognized" },
      JSON.stringify(answer),
    );
  }
  for (const answer of [null, { ok: true, build: "1" }, { ok: true, worker: "another-worker", build: "1" }]) {
    assert.deepEqual(await pdfWorker(answering(answer)).version(), { ok: false, code: "answer-unrecognized" });
  }
});

test("a page of the platform's that is not JSON is unrecognized, and a binding that fails is unreachable", async () => {
  const page: PdfWorkerBinding = {
    fetch: async () => new Response("<h1>Worker threw exception</h1>", { status: 500 }),
  };
  const rejecting: PdfWorkerBinding = { fetch: () => Promise.reject(new Error("the worker is not there")) };
  const throwing: PdfWorkerBinding = {
    fetch() {
      throw new Error("the binding is broken");
    },
  };
  assert.deepEqual(await pdfWorker(page).readText(request), { ok: false, code: "answer-unrecognized" });
  for (const binding of [rejecting, throwing]) {
    assert.deepEqual(await pdfWorker(binding).readText(request), { ok: false, code: "worker-unreachable" });
    assert.deepEqual(await pdfWorker(binding).version(), { ok: false, code: "worker-unreachable" });
  }
});
