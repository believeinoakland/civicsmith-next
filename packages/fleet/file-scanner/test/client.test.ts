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
const { differentEngines, fileScanner } = await import("../contract.ts");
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
  await everyAnswer(down, { ok: false, code: "scanner-unreachable" });
});

test("an answer in no form the contract states is taken for nothing", async () => {
  const unreadable = { ok: false, code: "scanner-answer-unreadable" };
  await everyAnswer(answering({ ok: false, code: "unknown" }, 404), unreadable);
  await everyAnswer(answering({ ok: false, code: "a-code-of-a-later-build" }), unreadable);
  await everyAnswer(answering([]), unreadable);
  await everyAnswer(fileScanner({ fetch: async () => new Response("<html>", { status: 502 }) }), unreadable);
  const { startMirror: _, ...rest } = everyMethod(answering({ ok: true }));
  for (const [method, answer] of Object.entries(rest)) assert.deepEqual(await answer, unreadable, method);
  assert.deepEqual(await answering({ ok: false, code: "service-refused" }).rebuild({ target, tool }), unreadable);
});

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("verdicts are taken only when each is one the contract states, for the file asked about", async () => {
  const unreadable = { ok: false, code: "scanner-answer-unreadable" };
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

// canon:a7gg5j — A hold is released by two different members, each with a reason
test("two verdicts are of different engines only when both name one and share no name", () => {
  const of = (...engineFamily: string[]) => ({ engineFamily });
  assert.equal(differentEngines(of("clamav"), of("sophos")), true);
  assert.equal(differentEngines(of("scanii", "sophos"), of("sophos")), false);
  assert.equal(differentEngines(of("clamav"), of("C-ICAP with ClamAV")), false);
  assert.equal(differentEngines(of("clamav"), of()), false);
  assert.equal(differentEngines(of("clamav"), of(" ")), false);
});
