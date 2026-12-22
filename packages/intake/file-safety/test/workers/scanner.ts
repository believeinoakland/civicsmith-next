// The file scanner as the cases know it: what it says of each file, what each tool answers, and every call that reached
// it. A file nobody spoke of is clean.
import type {
  FileScanner,
  Handling,
  OfferedToolId,
  ToolCall,
  ToolCatalog,
  ToolEntry,
  ToolKind,
  Verdict,
  VerdictResult,
} from "@civicsmith/fleet-file-scanner";
import { scannerLimits } from "@civicsmith/fleet-file-scanner";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { Clock } from "@civicsmith/kernel-store";

type Method = Exclude<keyof FileScanner, never>;
type Answers = { [M in Method]: Awaited<ReturnType<FileScanner[M]>> };
type Answer<M extends Method> =
  Answers[M] | ((...given: Parameters<FileScanner[M]>) => Answers[M] | Promise<Answers[M]>);

export const CLEAN: VerdictResult = { result: "clean" };
export const foundAs = (...findings: string[]): VerdictResult => ({ result: "found", findings });
export const warnedOf = (...findings: string[]): VerdictResult => ({ result: "suspicious", findings });

const OWN: Handling = {
  ownServers: true,
  sends: ["file-bytes"],
  neverSends: ["file-name", "member-identity", "ip-address"],
  recipient: { code: "own-server", company: null },
  subProcessors: "not-stated",
  region: "own-servers",
  fileRetention: "own-configuration",
  resultRetention: "own-configuration",
  sharing: {
    value: "none",
    said: { page: "https://maker.example/a", readOn: "2026-12-01", words: "We share nothing." },
  },
};
const COMPANY: Handling = {
  ...OWN,
  ownServers: false,
  recipient: { code: "company", company: "Example Ltd" },
  region: "not-stated",
};

const entry = (tool: OfferedToolId, kind: ToolKind, given: Partial<ToolEntry> = {}): ToolEntry => ({
  tool,
  company: "Example Ltd",
  product: tool,
  generic: false,
  kinds: [kind],
  transport: "https",
  reach: "public",
  hosts: [],
  regions: null,
  maxBytes: null,
  engines: [tool],
  credentials: ["api_key"],
  settings: [],
  test: "eicar",
  handling: COMPANY,
  privateMode: null,
  license: "own-license",
  sources: ["https://maker.example/a"],
  ...given,
});

/** The catalog: a scanner of the organization's own, a company's, a generic one and one that keeps bad files; a
 *  sandbox; a rebuilder; a tool of web reputation; and two log tools. */
const CATALOG: ToolCatalog = {
  ok: true,
  readOn: "2026-12-01",
  offered: [
    entry("metadefender-core", "scan", {
      handling: OWN,
      reach: "tunnel",
      settings: [{ name: "host", required: true, shape: "text" }],
    }),
    entry("scanii", "scan", {
      regions: { us1: [], eu1: [] },
      settings: [{ name: "region", required: true, shape: "text" }],
    }),
    entry("icap", "scan", {
      company: null,
      product: null,
      generic: true,
      engines: [],
      credentials: [],
      settings: [
        { name: "host", required: true, shape: "text" },
        { name: "engines", required: true, shape: "list" },
        { name: "handling", required: true, shape: "handling" },
      ],
    }),
    entry("sophos-intelix", "scan", {
      maxBytes: 100,
      handling: {
        ...COMPANY,
        sharing: {
          value: "maker-research",
          said: { page: "https://maker.example/b", readOn: "2026-12-01", words: "Kept." },
        },
      },
    }),
    entry("joe-sandbox", "sandbox"),
    entry("opswat-deep-cdr", "rebuild", { test: "macro-document" }),
    entry("cloudflare-intel", "web-reputation", { test: "test-address" }),
    entry("splunk-hec", "log", {
      test: "zero-counts",
      settings: [{ name: "index", required: false, shape: "text" }],
      handling: { ...OWN, sends: ["counts"], sharing: { value: "no-sample-sent" } },
    }),
    entry("https-webhook", "log", {
      company: null,
      product: null,
      generic: true,
      credentials: [],
      test: "zero-counts",
      settings: [
        { name: "host", required: true, shape: "text" },
        { name: "handling", required: true, shape: "handling" },
      ],
      handling: { ...COMPANY, sharing: { value: "no-sample-sent" } },
    }),
  ],
  refused: [{ tool: "jotti", reason: "shares-samples" }],
  held: [{ tool: "votiro", missing: "sharing-not-stated" }],
};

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
    safeView: () => pdfView("%PDF-1.7 a view"),
    tools: () => CATALOG,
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
    refreshList: () => ({ ok: true, version: "1", fetchedAt: now() }),
    forwardCounts: () => ({ ok: true, sentAt: now() }),
    testTool: (tool) => ({ ok: true, passed: true, outcome: PASSES[tool.tool] ?? "test-file-found" }),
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

const PASSES: Readonly<Record<string, "macro-removed" | "test-address-listed" | "counts-accepted">> = {
  "opswat-deep-cdr": "macro-removed",
  "cloudflare-intel": "test-address-listed",
  "splunk-hec": "counts-accepted",
  "https-webhook": "counts-accepted",
};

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

/** A safe view as the scanner answers one, the stream anew at each call. */
export function pdfView(body: string | Uint8Array, given: object = {}, pieces = 1): Answers["safeView"] {
  const bytes = encoded(body);
  return {
    ok: true,
    pdf: streamOf(bytes, pieces),
    digest: sha256(bytes) as Sha256Hex,
    pages: 3,
    sourcePages: 3,
    sourcePagesExact: true,
    truncated: false,
    ...given,
  };
}

export const rebuilt = (body: string | Uint8Array): Answers["rebuild"] => ({
  ok: true,
  bytes: streamOf(encoded(body)),
  contentType: "application/pdf",
  removed: ["JavaScript"],
  removedCount: 1,
});

export { CATALOG };
