import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import type { FileScanner, Target, ToolCall, Verdict } from "../contract.ts";

const loaded: string[] = [];
const hooks = registerHooks({
  load(url, context, next) {
    loaded.push(url);
    return next(url, context);
  },
});
const { differentEngines, fileScanner, scannerLimits } = await import("../contract.ts");
hooks.deregister();

const json = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status });
const answering = (body: unknown, status?: number): FileScanner =>
  fileScanner({ fetch: async () => json(body, status) });

const digest = "1".repeat(64);
const target: Target = { digest, objects: [{ key: "files/1", bytes: 1, digest }] };
const tool: ToolCall = { tool: "scanii", id: "t1" };
const VERDICT: Verdict = {
  result: "clean",
  digest,
  tool: "clamav",
  engine: "clamav",
  engineFamily: ["clamav"],
  engineVersion: "1.4.3",
  signatures: null,
  definitionsAt: null,
  scannedAt: "2026-10-07T12:00:00.000Z",
  latencyMs: 1,
  reference: null,
};

const everyMethod = (scanner: FileScanner): Record<keyof FileScanner, Promise<unknown>> => ({
  version: scanner.version(),
  scan: scanner.scan([target]),
  startMirror: scanner.startMirror(),
  safeView: scanner.safeView({ target, route: "pdf" }),
  tools: scanner.tools(),
  scanWith: scanner.scanWith({ target, tool }),
  submitToSandbox: scanner.submitToSandbox({ target, tool }),
  sandboxResult: scanner.sandboxResult({ tool, reference: "r", submittedAt: "2026-10-07T12:00:00Z" }),
  rebuild: scanner.rebuild({ target, tool }),
  checkAddress: scanner.checkAddress({ address: "https://example.org/", tool }),
  refreshList: scanner.refreshList(tool),
  forwardCounts: scanner.forwardCounts({ record: { period: { from: "", to: "" }, counts: {} }, tool }),
  testTool: scanner.testTool(tool),
});
async function everyAnswer(scanner: FileScanner, refusal: object): Promise<void> {
  for (const [method, answer] of Object.entries(everyMethod(scanner))) assert.deepEqual(await answer, refusal, method);
}

test("importing the contract brings in neither the Worker's entry nor a container's program", () => {
  assert.ok(loaded.some((url) => url.endsWith("/file-scanner/src/client.ts")));
  assert.deepEqual(
    loaded.filter((url) => /worker\.ts|\/container\/|cloudflare/.test(url)),
    [],
  );
});

test("an instance with no scanner, or one whose scanner does not answer, is told so by every method", async () => {
  await everyAnswer(fileScanner(undefined), { ok: false, code: "scanner-absent" });
  await everyAnswer(fileScanner(null), { ok: false, code: "scanner-absent" });
  const down = fileScanner({ fetch: () => Promise.reject(new Error("down")) });
  const unreachable = (status: number | null) => ({ ok: false, code: "worker-unreachable", status });
  await everyAnswer(down, unreachable(null));
  await everyAnswer(fileScanner({ fetch: async () => new Response("<html>", { status: 502 }) }), unreachable(502));
  await everyAnswer(answering({ error: "overloaded" }, 503), unreachable(503));
  const cut = new ReadableStream({ start: (c) => c.error(new Error("the connection was lost")) });
  assert.deepEqual(await fileScanner({ fetch: async () => new Response(cut) }).tools(), unreachable(null));
  const route = { ok: false, code: "route-unknown", build: "9" };
  await everyAnswer(answering(route, 404), route);
});

test("an answer in no form the contract states is taken for nothing", async () => {
  const unreadable = { ok: false, code: "answer-unreadable" };
  await everyAnswer(answering({ ok: false, code: "unknown", build: null }, 404), unreadable);
  await everyAnswer(answering({ ok: false, code: "a-code-of-a-later-build" }), unreadable);
  await everyAnswer(answering([]), unreadable);
  await everyAnswer(fileScanner({ fetch: async () => new Response("<html>") }), unreadable);
  const { startMirror: _, ...rest } = everyMethod(answering({ ok: true }));
  for (const [method, answer] of Object.entries(rest)) assert.deepEqual(await answer, unreadable, method);
  assert.deepEqual(await answering({ ok: false, code: "service-refused" }).rebuild({ target, tool }), unreadable);
});

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("verdicts are taken only when each is one the contract states, for the file asked about", async () => {
  const unreadable = { ok: false, code: "answer-unreadable" };
  const scan = (verdicts: unknown) => answering({ ok: true, verdicts }).scan([target]);
  assert.deepEqual(await scan([VERDICT]), { ok: true, verdicts: [VERDICT] });
  const { result: _, ...unsaid } = VERDICT;
  for (const wrong of [
    [],
    [VERDICT, VERDICT],
    [{ ...VERDICT, digest: "2".repeat(64) }],
    [{ ...VERDICT, result: "fine" }],
    [{ ...VERDICT, result: "found", findings: [] }],
    [{ ...VERDICT, result: "unknown" }],
    [{ ...VERDICT, result: "not-scanned", reason: "tired" }],
    [{ ...VERDICT, engineFamily: [] }],
    [{ ...VERDICT, tool: "nonsense" }],
    [{ ...VERDICT, signatures: {} }],
    [{ ...VERDICT, scannedAt: "yesterday" }],
    [{ ...VERDICT, latencyMs: undefined }],
    [{ ...VERDICT, reference: undefined }],
    [{ ...VERDICT, definitionsAt: undefined }],
    [{ ...VERDICT, result: "unknown", cause: { code: "limit-reached" } }],
    [unsaid],
    [null],
  ]) {
    assert.deepEqual(await scan(wrong), unreadable, JSON.stringify(wrong));
    if (wrong.length === 1) {
      const answer = await answering({ ok: true, verdicts: wrong }).scanWith({ target, tool });
      assert.deepEqual(answer, unreadable, JSON.stringify(wrong));
    }
  }
});

test("an answer that names what this build does not know, or contradicts itself, is taken for nothing", async () => {
  const unreadable = { ok: false, code: "answer-unreadable" };
  const address = { ok: true, listed: true, categories: [], risks: ["X"], privacy: "hash-prefix" };
  const check = (body: object) => answering(body).checkAddress({ address: "https://example.org/", tool });
  assert.deepEqual(await check(address), address);
  assert.deepEqual(await check({ ...address, listed: false }), unreadable);
  assert.deepEqual(await check({ ...address, privacy: "told-everyone" }), unreadable);
  for (const body of [
    { ok: true, passed: true, outcome: "zzz" },
    { ok: true, passed: true, outcome: "test-file-missed" },
    { ok: true, passed: false, outcome: "test-file-found" },
    { ok: false, code: "tool-refused", reason: "zzz" },
  ]) {
    assert.deepEqual(await answering(body).testTool(tool), unreadable, JSON.stringify(body));
  }
  for (const body of [
    { ok: false, code: "not-renderable", cause: "zzz", again: false },
    { ok: false, code: "render-failed", cause: "zzz", again: true },
    { ok: false, code: "render-failed", cause: "drawing-failed" },
    { ok: false, code: "encrypted", again: true },
  ]) {
    assert.deepEqual(await answering(body).safeView({ target, route: "pdf" }), unreadable, JSON.stringify(body));
  }
});

test("a version is taken only whole, though it may name a tool of a later build", async () => {
  const none = {
    versions: null,
    mirroredAt: null,
    lastAttempt: null,
    lastError: null,
    running: null,
    requestedAt: null,
  };
  const version = {
    ok: true,
    worker: "file-scanner",
    build: "2.0.0",
    clamav: "1.4.3",
    libreoffice: "7.4.7",
    poppler: "22.12",
    signatures: none,
    lists: [],
    catalogReadOn: "2026-10-06",
    offered: ["a-tool-of-a-later-build"],
    refused: [],
    held: [],
    limits: scannerLimits,
  };
  assert.deepEqual(await answering(version).version(), version);
  const unreadable = { ok: false, code: "answer-unreadable" };
  for (const wrong of [
    { signatures: {} },
    { signatures: { ...none, lastError: { code: "zzz" } } },
    { limits: {} },
    { limits: { ...scannerLimits, clamav: {} } },
    { lists: undefined },
    { lists: [{ id: "t1" }] },
    { poppler: undefined },
    { worker: "pdf-worker" },
  ]) {
    assert.deepEqual(await answering({ ...version, ...wrong }).version(), unreadable, JSON.stringify(wrong));
  }
});

// canon:a7gg5j — A hold is released by two different members, each with a reason
test("two verdicts are of different engines only when both name one and share no name", () => {
  const of = (...engineFamily: string[]) => ({ engineFamily });
  assert.equal(differentEngines(of("clamav"), of("sophos")), true);
  assert.equal(differentEngines(of("scanii", "sophos"), of("sophos")), false);
  assert.equal(differentEngines(of("clamav"), of("C-ICAP with ClamAV")), false);
  assert.equal(differentEngines(of("clamav"), of()), false);
  assert.equal(differentEngines(of("clamav"), of(" ")), false);
});
