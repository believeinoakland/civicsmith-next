// The file scanner as the cases know it: what it says of each file, what each tool answers, and every call that reached
// it. A file nobody spoke of is clean.
import type { FileScanner, OfferedToolId, ToolCall, Verdict, VerdictResult } from "@civicsmith/fleet-file-scanner";
import { scannerLimits } from "@civicsmith/fleet-file-scanner";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Clock } from "@civicsmith/kernel-store";

/** What file safety asks of the scanner; the rest is asked by other packages. */
type Method = Exclude<keyof FileScanner, "safeView" | "tools" | "refreshList" | "forwardCounts" | "testTool">;
type Answers = { [M in Method]: Awaited<ReturnType<FileScanner[M]>> };
type Answer<M extends Method> =
  Answers[M] | ((...given: Parameters<FileScanner[M]>) => Answers[M] | Promise<Answers[M]>);

export const CLEAN: VerdictResult = { result: "clean" };
export const foundAs = (...findings: string[]): VerdictResult => ({ result: "found", findings });
export const warnedOf = (...findings: string[]): VerdictResult => ({ result: "suspicious", findings });

export type Scanner = ReturnType<typeof fakeScanner>;

export function fakeScanner(clock: Clock) {
  const now = () => new Date(clock.now()).toISOString();
  const calls: { readonly method: Method; readonly given: readonly unknown[] }[] = [];
  const says = new Map<string, VerdictResult>();
  const answers: { [M in Method]?: Answer<M> } = {};

  const verdict = (tool: Verdict["tool"], digest: string, result: VerdictResult, engine: string = tool): Verdict => ({
    ...result,
    digest,
    tool,
    engine,
    engineFamily: [engine],
    engineVersion: "1.0",
    signatures: tool === "clamav" ? { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" } : null,
    definitionsAt: null,
    scannedAt: now(),
    latencyMs: 5,
    reference: null,
  });
  /** What a tool was last said to answer of a file, or of every file. */
  const said = (tool: string, digest: string): VerdictResult =>
    says.get(`${tool} ${digest}`) ?? says.get(`${tool} *`) ?? CLEAN;

  const usual: { [M in Method]: (...given: Parameters<FileScanner[M]>) => Answers[M] | Promise<Answers[M]> } = {
    version: () => ({
      ok: true,
      worker: "file-scanner",
      build: "b1",
      clamav: "1.5.1",
      libreoffice: "25.8",
      poppler: "25.12",
      signatures: {
        versions: { main: 1, daily: 2, bytecode: 3, published: now() },
        mirroredAt: now(),
        lastAttempt: "2026-12-22T06:00:00.000Z",
        lastError: null,
        running: null,
        requestedAt: null,
      },
      lists: [],
      catalogReadOn: "2026-12-01",
      offered: [],
      refused: [],
      held: [],
      limits: scannerLimits,
    }),
    scan: (targets) => ({
      ok: true,
      verdicts: targets.map(({ digest }) => verdict("clamav", digest, said("clamav", digest))),
    }),
    startMirror: () => ({ ok: true }),
    scanWith: ({ target, tool }) => {
      const name = tool.tool as OfferedToolId;
      return { ok: true, verdicts: [verdict(name, target.digest, said(name, target.digest))] };
    },
    submitToSandbox: ({ target }) => ({ ok: true, reference: `ref ${target.digest}`, pollAfterMs: 60_000 }),
    sandboxResult: ({ tool, reference }) => {
      const digest = reference.slice(4);
      const name = tool.tool as OfferedToolId;
      return { ok: true, state: "done", verdicts: [verdict(name, digest, said(name, digest))] };
    },
    rebuild: () => rebuilt("rebuilt without its macros"),
    checkAddress: ({ address }) => {
      const listed = says.has(`listed ${address}`);
      return { ok: true, listed, categories: [], risks: listed ? ["malware"] : [], privacy: "hash-prefix" };
    },
  };

  const scanner = Object.fromEntries(
    (Object.keys(usual) as Method[]).map((method) => [
      method,
      async (...given: readonly unknown[]) => {
        calls.push({ method, given });
        const answer = (answers[method] ?? usual[method]) as unknown;
        return typeof answer === "function" ? (answer as (...all: readonly unknown[]) => unknown)(...given) : answer;
      },
    ]),
  ) as unknown as FileScanner;

  return {
    scanner,
    calls,
    answers,
    /** Has the built-in scanner, or a tool, say so of a file, or of every file for `*`; the latest said stands. */
    say: (tool: string, file: Uint8Array | string, result: VerdictResult) =>
      void says.set(`${tool} ${file === "*" ? file : sha256(file)}`, result),
    list: (address: string) => void says.set(`listed ${address}`, CLEAN),
    unlist: (address: string) => void says.delete(`listed ${address}`),
    verdict,
    called: (method: Method) => calls.filter((one) => one.method === method),
    /** The tools a file was sent to, in order. */
    sentTo: (file: Uint8Array | string): readonly string[] =>
      calls.flatMap(({ given: [first] }) => {
        const asked = first as { readonly target?: { readonly digest: string }; readonly tool?: ToolCall } | undefined;
        return asked?.tool !== undefined && asked.target?.digest === sha256(file) ? [asked.tool.tool] : [];
      }),
  };
}

const streamOf = (bytes: Uint8Array, pieces = 1): ReadableStream<Uint8Array> =>
  new ReadableStream({
    start(controller) {
      const size = Math.ceil(bytes.length / pieces);
      for (let at = 0; at < bytes.length; at += size) controller.enqueue(bytes.slice(at, at + size));
      controller.close();
    },
  });
const encoded = (body: string | Uint8Array): Uint8Array =>
  typeof body === "string" ? new TextEncoder().encode(body) : body;

export const rebuilt = (body: string | Uint8Array): Answers["rebuild"] => ({
  ok: true,
  bytes: streamOf(encoded(body)),
  contentType: "application/pdf",
  removed: ["JavaScript"],
  removedCount: 1,
});
