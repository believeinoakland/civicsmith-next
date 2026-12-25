// The file scanner as these cases know it: what it says of each file, how it draws one, and every call that reached it. A
// file nobody spoke of is clean, and any other call is not answered.
import type { FileScanner, ToolEntry, VerdictResult } from "@civicsmith/fleet-file-scanner";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Clock } from "@civicsmith/kernel-store";

type Drawn = Awaited<ReturnType<FileScanner["safeView"]>>;
type Scanned = Awaited<ReturnType<FileScanner["scan"]>>;

const said = { page: "https://maker.example/a", readOn: "2026-12-01", words: "We share nothing." };
const HANDLING: ToolEntry["handling"] = {
  ownServers: true,
  sends: ["file-bytes"],
  neverSends: ["file-name", "member-identity", "ip-address"],
  recipient: { code: "own-server", company: null },
  subProcessors: "not-stated",
  region: "own-servers",
  fileRetention: "own-configuration",
  resultRetention: "own-configuration",
  sharing: { value: "none", said },
};
/** A scanner of the organization's own, which may work on every file. */
const TOOL: ToolEntry = {
  tool: "metadefender-core",
  company: "Example Ltd",
  product: "metadefender-core",
  generic: false,
  kinds: ["scan"],
  transport: "https",
  reach: "tunnel",
  hosts: [],
  regions: null,
  maxBytes: null,
  engines: ["metadefender-core"],
  credentials: ["api_key"],
  settings: [{ name: "host", required: true, shape: "text" }],
  test: "eicar",
  handling: HANDLING,
  privateMode: null,
  license: "own-license",
  sources: ["https://maker.example/a"],
};
/** A log tool, which is sent counts alone. */
const LOG: ToolEntry = {
  ...TOOL,
  tool: "splunk-hec",
  product: "splunk-hec",
  kinds: ["log"],
  reach: "public",
  engines: [],
  settings: [],
  test: "zero-counts",
  handling: { ...HANDLING, sends: ["counts"], sharing: { value: "no-sample-sent" } },
};

export function fakeScanner(clock: Clock) {
  const now = () => new Date(clock.now()).toISOString();
  const calls: { readonly method: string; readonly given: readonly unknown[] }[] = [];
  const says = new Map<string, VerdictResult>();
  /** What a case has it answer in the place of what it usually does. */
  const answers: { scan?: Scanned; safeView?: Drawn | (() => Drawn | Promise<Drawn>) } = {};
  const verdict = (tool: "clamav" | "metadefender-core", digest: string) => ({
    ...((tool === "clamav" ? says.get(digest) : undefined) ?? { result: "clean" as const }),
    digest,
    tool,
    engine: tool,
    engineFamily: [tool],
    engineVersion: "1.0",
    signatures: tool === "clamav" ? { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" } : null,
    definitionsAt: null,
    scannedAt: now(),
    latencyMs: 5,
    reference: null,
  });
  const usual: Partial<{ [Method in keyof FileScanner]: FileScanner[Method] }> = {
    scan: async (targets) =>
      answers.scan ?? { ok: true, verdicts: targets.map(({ digest }) => verdict("clamav", digest)) },
    safeView: async () => {
      const { safeView = pdfView("%PDF-1.7 a view") } = answers;
      return typeof safeView === "function" ? safeView() : safeView;
    },
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [TOOL, LOG], refused: [], held: [] }),
    scanWith: async ({ target }) => ({ ok: true, verdicts: [verdict("metadefender-core", target.digest)] }),
    testTool: async ({ tool }) => ({
      ok: true,
      passed: true,
      outcome: tool === "splunk-hec" ? "counts-accepted" : "test-file-found",
    }),
    forwardCounts: async () => ({ ok: true, sentAt: now() }),
  };
  const scanner = new Proxy(usual, {
    get:
      (target, method) =>
      async (...given: readonly unknown[]) => {
        calls.push({ method: String(method), given });
        const answer = Reflect.get(target, method) as ((...all: readonly unknown[]) => Promise<unknown>) | undefined;
        return answer === undefined ? { ok: false, code: "worker-unreachable", status: null } : answer(...given);
      },
  }) as unknown as FileScanner;
  const called = (method: keyof FileScanner) => calls.filter((one) => one.method === method);
  return {
    scanner,
    answers,
    called,
    /** Has the built-in scanner say so of a file; the latest said stands. */
    say: (file: Uint8Array | string, result: VerdictResult) => void says.set(sha256(file), result),
    /** How often a file was sent to an outside tool. */
    sentOut: (file: Uint8Array): number =>
      called("scanWith").filter(
        ({ given }) => (given[0] as { readonly target: { readonly digest: string } }).target.digest === sha256(file),
      ).length,
  };
}

/** A safe view as the scanner answers one, its bytes in so many pieces. */
export function pdfView(body: string | Uint8Array, given: object = {}, pieces = 1): Drawn {
  const bytes = typeof body === "string" ? new TextEncoder().encode(body) : body;
  const size = Math.ceil(bytes.length / pieces);
  const pdf = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let at = 0; at < bytes.length; at += size) controller.enqueue(bytes.slice(at, at + size));
      controller.close();
    },
  });
  return {
    ok: true,
    pdf,
    digest: sha256(bytes),
    pages: 3,
    sourcePages: 3,
    sourcePagesExact: true,
    truncated: false,
    ...given,
  };
}
