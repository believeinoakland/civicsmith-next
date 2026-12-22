// The calls to outside tools. In each the tool is cleared first, then the file read and checked against its digest,
// then the tool's private mode confirmed; only then does anything leave, through the tool's own adapter.

import type {
  AddressChecked,
  AddressCode,
  CallRefused,
  CountsInvalid,
  CountsRecord,
  FileScanner,
  NotScannedReason,
  Rebuilt,
  Refused,
  StoreCode,
  Submitted,
  TargetCode,
  ToolKind,
  ToolRefused,
  ToolTested,
  Verdict,
  VerdictResult,
} from "../../contract.ts";
import { endedBy } from "../containers.ts";
import type { Deps } from "../deps.ts";
import { countKinds, scannerLimits } from "../limits.ts";
import { heldTo } from "../safe-view.ts";
import {
  measure,
  openTarget,
  parseTarget,
  type ReadOutcome,
  statedDigest,
  storeRefusal,
  verifyTarget,
} from "../store.ts";
import { normalFamily } from "../verdicts.ts";
import { isFields } from "../wire.ts";
import type {
  Call,
  ConfirmMode,
  EngineAnswer,
  LogAdapter,
  RebuildAdapter,
  ReputationAdapter,
  SandboxAdapter,
  ScanAdapter,
} from "./adapter.ts";
import { TEST_ADDRESSES } from "./catalog.ts";
import { type Cleared, clear } from "./check.ts";
import { logs } from "./logs.ts";
import { type AdapterRefusal, type FileToSend, NoAnswer, netOf, serviceRefused } from "./net.ts";
import { macroDocument, testFile, zeroCounts } from "./probes.ts";
import { isPublicHost } from "./public.ts";
import { rebuilders } from "./rebuilders.ts";
import { reputations } from "./reputation.ts";
import { sandboxes } from "./sandboxes.ts";
import { scanners } from "./scanners.ts";

type Asked = Readonly<Record<string, unknown>>;
type Answer<Method extends keyof FileScanner> = Exclude<
  Awaited<ReturnType<FileScanner[Method]>>,
  { code: "scanner-absent" }
>;

/** The adapters, by what each does; the catalog offers a tool for a kind only when it has one here. */
const adapters: {
  readonly scan: Readonly<Record<string, ScanAdapter>>;
  readonly rebuild: Readonly<Record<string, RebuildAdapter>>;
  readonly sandbox: Readonly<Record<string, SandboxAdapter>>;
  readonly "web-reputation": Readonly<Record<string, ReputationAdapter>>;
  readonly log: Readonly<Record<string, LogAdapter>>;
} = { scan: scanners, rebuild: rebuilders, sandbox: sandboxes, "web-reputation": reputations, log: logs };

type AdapterOf<Kind extends ToolKind> = (typeof adapters)[Kind][string];

/** A tool cleared for a kind, with its adapter and the call it is given. */
interface Ready<Kind extends ToolKind> {
  readonly adapter: AdapterOf<Kind>;
  readonly call: Call;
  /** The name of a copy the call left in the organization's own storage, once it has ended. */
  readonly copyLeft: () => string | null;
}

function ready<Kind extends ToolKind>(
  deps: Deps,
  asked: unknown,
  kind: Kind,
  spends = true,
): Ready<Kind> | ToolRefused {
  const tool = clear(deps, asked, kind, spends);
  if ("ok" in tool) return tool;
  const adapter = adapters[kind][tool.entry.tool] as AdapterOf<Kind> | undefined;
  if (adapter === undefined) throw new Error(`no adapter for ${tool.entry.tool}`);
  let left: string | null = null;
  const leftBehind = (copy: string): void => {
    left = copy;
  };
  return { adapter, call: { deps, tool, net: netOf(deps, tool), leftBehind }, copyLeft: () => left };
}

/** An adapter's answer, or the refusal it ended in. A failure that is no refusal is a defect and passes through. */
async function answerOf<T>(work: Promise<T>): Promise<T | AdapterRefusal> {
  try {
    return await work;
  } catch (e) {
    if (e instanceof NoAnswer) return e.refusal;
    throw e;
  }
}
const isRefusal = (v: unknown): v is AdapterRefusal => isFields(v) && v.ok === false;

/** Whether the file may be sent: true when the tool needs no private mode, or confirms the one it needs. */
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
async function inMode(call: Call, confirm: ConfirmMode | undefined): Promise<boolean> {
  if (Object.keys(call.tool.mode).length === 0) return true;
  if (confirm === undefined) throw new Error("a private mode with no way to confirm it");
  return (await answerOf(confirm(call))) === true;
}

// canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
/** A stored file read, checked and cleared to be sent. `sent` says, once the tool has answered, what was wrong with the
 *  bytes then read, which are read anew each time, or whether they were read whole. */
interface Outgoing {
  readonly ok: true;
  readonly file: FileToSend;
  sent(): Promise<TargetCode | "whole" | "unread">;
}

async function outgoing(
  { adapter, call }: { readonly adapter: { readonly confirmMode?: ConfirmMode }; readonly call: Call },
  store: R2Bucket,
  asked: unknown,
): Promise<Outgoing | Refused<TargetCode | "private-mode-unconfirmed">> {
  const target = parseTarget(asked);
  if (target === null) return { ok: false, code: "bad-target" };
  const max = Math.min(scannerLimits.scanBytes, call.tool.entry.maxBytes ?? scannerLimits.scanBytes);
  const size = await measure(store, target, max);
  if (!size.ok) return size;
  const held = await verifyTarget(store, target);
  if (!held.ok) return held;
  if (!(await inMode(call, adapter.confirmMode))) return { ok: false, code: "private-mode-unconfirmed" };
  const read: Promise<ReadOutcome>[] = [];
  return {
    ok: true,
    file: {
      bytes: size.bytes,
      stream() {
        const { stream, outcome } = openTarget(store, target);
        read.push(outcome);
        return stream;
      },
    },
    async sent() {
      let whole = false;
      for (const outcome of read) {
        const end = await endedBy(outcome, call.deps);
        if (end === "unread") continue;
        if (end.ok) whole = true;
        else if (end.code !== "stopped") return end.code;
      }
      return whole ? "whole" : "unread";
    },
  };
}

/** What a tool's word on a file it did not take whole comes to: an answer its interface does not state. */
const HASTY = serviceRefused(200).refusal as Extract<CallRefused, { code: "service-refused" }>;

const compact = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The engine an answer is stated by, and every name it goes by. A tool of many engines states each by its own name
 *  when the catalog knows it, and otherwise as the tool's unlisted one. */
function engineOf(
  { entry, engines }: Cleared,
  reported: string | undefined,
): { engine: string; engineFamily: string[] } {
  if (reported === undefined) return { engine: engines[0] ?? entry.tool, engineFamily: [...engines] };
  const name = compact(reported);
  const known = engines.find((e) => compact(e) === name) ?? engines.find((e) => name.includes(compact(e)));
  const engine = known ?? engines.find((e) => e.endsWith("-unlisted")) ?? entry.tool;
  return { engine, engineFamily: normalFamily([engine]) };
}

/** A result with no credential in the words the tool gave it. */
function withheld({ withhold }: Cleared, result: VerdictResult): VerdictResult {
  if (result.result === "found" || result.result === "suspicious") {
    return { ...result, findings: result.findings.map(withhold) };
  }
  if (result.result === "unknown" && result.cause.code === "tool-undecided") {
    return { ...result, cause: { ...result.cause, said: withhold(result.cause.said) } };
  }
  return result;
}

function verdictOf(
  { call, copyLeft }: Pick<Ready<ToolKind>, "call" | "copyLeft">,
  started: number,
  digest: string | null,
  answer: EngineAnswer | Extract<VerdictResult, { result: "not-scanned" }>,
): Verdict {
  const { deps, tool } = call;
  const { engine, engineVersion, definitionsAt, reference, digest: stated, ...result } = answer as EngineAnswer;
  const copy = copyLeft();
  return {
    ...withheld(tool, result as VerdictResult),
    digest: digest ?? tool.withhold(stated) ?? null,
    tool: tool.entry.tool,
    ...engineOf(tool, engine),
    engineVersion: tool.withhold(engineVersion) ?? null,
    signatures: null,
    definitionsAt: tool.withhold(definitionsAt) ?? null,
    scannedAt: new Date(deps.now()).toISOString(),
    latencyMs: Math.max(0, deps.now() - started),
    reference: tool.withhold(reference) ?? null,
    ...(copy === null ? {} : { copyLeft: copy }),
  };
}

const notScanned = (refusal: Refused<string> | CallRefused): Extract<VerdictResult, { result: "not-scanned" }> => ({
  result: "not-scanned",
  reason: refusal.code as NotScannedReason,
  ...("status" in refusal ? { status: refusal.status } : {}),
});

const noStore: Refused<StoreCode> = { ok: false, code: "store-not-bound" };

export async function scanWith(deps: Deps, asked: Asked): Promise<Answer<"scanWith">> {
  const started = deps.now();
  const tool = ready(deps, asked.tool, "scan");
  if ("ok" in tool) return tool;
  const { store } = deps;
  if (store === null) return noStore;
  const digest = statedDigest(asked.target);
  const verdicts = (answers: readonly Parameters<typeof verdictOf>[3][]) => ({
    ok: true as const,
    verdicts: answers.map((a) => verdictOf(tool, started, digest, a)),
  });
  const out = await outgoing(tool, store, asked.target);
  if (!out.ok) return verdicts([notScanned(out)]);
  const answers = await answerOf(tool.adapter.scan(tool.call, out.file));
  if (isRefusal(answers) && answers.code === "private-mode-not-honored") return { ok: false, code: answers.code };
  const sent = await out.sent();
  if (sent !== "whole" && sent !== "unread") return verdicts([notScanned({ ok: false, code: sent })]);
  if (isRefusal(answers)) return verdicts([notScanned(answers)]);
  if (answers.length === 0) return verdicts([{ result: "unknown", cause: { code: "no-engine-reported" } }]);
  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  return verdicts(answers.map((a) => (a.result === "clean" && sent === "unread" ? notScanned(HASTY) : a)));
}

/** How long a sandbox is left before it is asked again. */
const SANDBOX_POLL_MS = 60_000;

export async function submitToSandbox(deps: Deps, asked: Asked): Promise<Answer<"submitToSandbox">> {
  const tool = ready(deps, asked.tool, "sandbox");
  if ("ok" in tool) return tool;
  const { store } = deps;
  if (store === null) return noStore;
  const out = await outgoing(tool, store, asked.target);
  if (!out.ok) return out;
  const reference = await answerOf(tool.adapter.submit(tool.call, out.file));
  const sent = await out.sent();
  if (sent !== "whole" && sent !== "unread") return { ok: false, code: sent };
  if (typeof reference !== "string") return reference as CallRefused;
  // A reference that repeats a credential cannot be answered, nor used without it.
  if (sent === "unread" || tool.call.tool.withhold(reference) !== reference) return HASTY;
  return { ok: true, reference, pollAfterMs: SANDBOX_POLL_MS } satisfies Submitted;
}

export async function sandboxResult(deps: Deps, asked: Asked): Promise<Answer<"sandboxResult">> {
  const started = deps.now();
  // Reading a result asks nothing new of the tool, so a budget its submission used up does not stop it.
  const tool = ready(deps, asked.tool, "sandbox", false);
  if ("ok" in tool) return tool;
  const { reference, submittedAt } = asked;
  if (typeof reference !== "string" || reference === "" || !isInstant(submittedAt)) {
    return { ok: false, code: "bad-result-request" };
  }
  const answer = await answerOf(tool.adapter.result(tool.call, reference));
  if (isRefusal(answer)) return answer as CallRefused;
  if (answer === null && started - Date.parse(submittedAt) <= scannerLimits.sandboxMs) {
    return { ok: true, state: "running", pollAfterMs: SANDBOX_POLL_MS };
  }
  const said = answer ?? notScanned({ ok: false, code: "time-limit" });
  return {
    ok: true,
    state: "done",
    verdicts: [{ ...verdictOf(tool, started, null, said), reference }],
  };
}

const REMOVED_NAMES = 200;

export async function rebuild(deps: Deps, asked: Asked): Promise<Answer<"rebuild">> {
  const tool = ready(deps, asked.tool, "rebuild");
  if ("ok" in tool) return tool;
  const { store } = deps;
  if (store === null) return noStore;
  const out = await outgoing(tool, store, asked.target);
  if (!out.ok) return out;
  const answer = await answerOf(tool.adapter.rebuild(tool.call, out.file));
  const sent = await out.sent();
  const changed = sent === "whole" || sent === "unread" ? null : sent;
  if (isRefusal(answer)) {
    return changed === null ? (answer as CallRefused | Refused<"rebuild-unsupported">) : { ok: false, code: changed };
  }
  const { response, removed } = answer;
  if (sent !== "whole" || response.body === null) {
    await response.body?.cancel().catch(() => {});
    return changed === null
      ? { ok: false, code: "service-refused", status: response.status }
      : { ok: false, code: changed };
  }
  const { withhold } = tool.call.tool;
  return {
    ok: true,
    bytes: heldTo(response.body as ReadableStream<Uint8Array>, scannerLimits.scanBytes),
    contentType: withhold(response.headers.get("content-type")) ?? "application/octet-stream",
    removed: removed.slice(0, REMOVED_NAMES).map((name) => withhold(name).slice(0, REMOVED_NAMES)),
    removedCount: removed.length,
  } satisfies Rebuilt;
}

/** A public web address in its one normal spelling, or null. */
function publicAddress(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 8192 || !URL.canParse(v)) return null;
  const url = new URL(v);
  if (!/^https?:$/.test(url.protocol) || url.username !== "" || url.password !== "") return null;
  return isPublicHost(url.hostname) ? url.href : null;
}

export async function checkAddress(deps: Deps, asked: Asked): Promise<Answer<"checkAddress">> {
  const address = publicAddress(asked.address);
  if (address === null) return { ok: false, code: "bad-address" };
  const tool = ready(deps, asked.tool, "web-reputation");
  if ("ok" in tool) return tool;
  const { adapter, call } = tool;
  if (adapter.refresh !== undefined && deps.store === null) return noStore;
  const found = await answerOf(adapter.look(call, deps.store, address));
  if (isRefusal(found)) return found as CallRefused | Refused<AddressCode>;
  const { withhold } = call.tool;
  return {
    ok: true,
    listed: found.risks.length > 0,
    categories: found.categories.map(withhold),
    risks: found.risks.map(withhold),
    privacy: adapter.privacy,
  } satisfies AddressChecked;
}

export async function refreshList(deps: Deps, asked: Asked): Promise<Answer<"refreshList">> {
  const tool = ready(deps, asked.tool, "web-reputation");
  if ("ok" in tool) return tool;
  const { adapter, call } = tool;
  if (adapter.refresh === undefined) return { ok: false, code: "no-local-list" };
  if (deps.store === null) return noStore;
  return adapter.refresh(call, deps.store);
}

const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const isInstant = (v: unknown): v is string =>
  typeof v === "string" && INSTANT.test(v) && Number.isFinite(Date.parse(v));

/** The record, or the name of the first field that is not as the contract states. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
function recordOf(v: unknown): CountsRecord | CountsInvalid {
  const invalid = (field: string): CountsInvalid => ({ ok: false, code: "counts-invalid", field });
  if (!isFields(v)) return invalid("record");
  const other = (fields: Asked, known: readonly string[]): string | undefined =>
    Object.keys(fields).find((k) => !known.includes(k));
  const extra = other(v, ["period", "counts"]);
  if (extra !== undefined) return invalid(extra);
  const { period, counts } = v;
  if (!isFields(period)) return invalid("period");
  const extraPeriod = other(period, ["from", "to"]);
  if (extraPeriod !== undefined) return invalid(`period.${extraPeriod}`);
  const { from, to } = period;
  if (!isInstant(from)) return invalid("period.from");
  if (!isInstant(to) || Date.parse(from) >= Date.parse(to)) return invalid("period.to");
  if (!isFields(counts)) return invalid("counts");
  const wrong = Object.entries(counts).find(
    ([k, n]) => !(countKinds as readonly string[]).includes(k) || !Number.isSafeInteger(n) || (n as number) < 0,
  );
  return wrong === undefined ? { period: { from, to }, counts } : invalid(`counts.${wrong[0]}`);
}

export async function forwardCounts(deps: Deps, asked: Asked): Promise<Answer<"forwardCounts">> {
  const record = recordOf(asked.record);
  if ("ok" in record) return record;
  const tool = ready(deps, asked.tool, "log");
  if ("ok" in tool) return tool;
  const sent = await answerOf(tool.adapter.forward(tool.call, record));
  if (isRefusal(sent)) return sent as CallRefused;
  return { ok: true, sentAt: new Date(deps.now()).toISOString() };
}

const passed = (outcome: Extract<ToolTested, { passed: true }>["outcome"]): ToolTested => ({
  ok: true,
  passed: true,
  outcome,
});
type Failure = Extract<ToolTested, { passed: false }>["outcome"];
const failed = (outcome: Failure): ToolTested => ({ ok: true, passed: false, outcome });
const refusedIn = (refusal: AdapterRefusal): ToolTested => ({
  ok: true,
  passed: false,
  outcome: refusal.code as Failure,
  ...("status" in refusal ? { status: refusal.status } : {}),
});

const inMemory = (bytes: Uint8Array): FileToSend => ({
  bytes: bytes.length,
  stream: () => new Response(bytes).body as ReadableStream<Uint8Array>,
});

const isFound = (a: EngineAnswer): boolean => a.result === "found";

const tests: { readonly [Kind in ToolKind]: (ready: Ready<Kind>) => Promise<ToolTested> } = {
  async scan({ adapter, call }) {
    const answers = await adapter.scan(call, inMemory(testFile()));
    return answers.some(isFound) ? passed("test-file-found") : failed("test-file-missed");
  },
  async sandbox({ adapter, call }) {
    const reference = await adapter.submit(call, inMemory(testFile()));
    for (;;) {
      const answer = await adapter.result(call, reference);
      if (answer !== null) return isFound(answer) ? passed("test-file-found") : failed("test-file-missed");
      const late = await answerOf(call.net.pause());
      if (isRefusal(late)) return failed("sandbox-still-running");
    }
  },
  async rebuild({ adapter, call }) {
    const { response, removed } = await adapter.rebuild(call, inMemory(macroDocument()));
    const reader = response.body?.getReader();
    const first = await reader?.read();
    await reader?.cancel();
    if (first === undefined || first.done) return failed("no-file-returned");
    return removed.length > 0 ? passed("macro-removed") : failed("nothing-removed");
  },
  async "web-reputation"({ adapter, call }) {
    const address = TEST_ADDRESSES[call.tool.entry.tool];
    if (address === undefined) throw new Error(`no test address for ${call.tool.entry.tool}`);
    const { store } = call.deps;
    if (adapter.refresh !== undefined) {
      if (store === null) return failed("store-not-bound");
      const fetched = await adapter.refresh(call, store);
      if (!fetched.ok) return refusedIn(fetched as AdapterRefusal);
    }
    const { risks } = await adapter.look(call, store, address);
    return risks.length > 0 ? passed("test-address-listed") : failed("test-address-missed");
  },
  async log({ adapter, call }) {
    await adapter.forward(call, zeroCounts(call.deps.now()));
    return passed("counts-accepted");
  },
};

// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
export async function testTool(deps: Deps, asked: Asked): Promise<Answer<"testTool">> {
  const run = async <Kind extends ToolKind>(kind: Kind): Promise<Answer<"testTool">> => {
    const tool = ready(deps, asked.tool, kind);
    if ("ok" in tool) return tool;
    const { confirmMode } = tool.adapter as { readonly confirmMode?: ConfirmMode };
    if (!(await inMode(tool.call, confirmMode))) return failed("private-mode-unconfirmed");
    let tested: ToolTested | AdapterRefusal;
    try {
      tested = await answerOf(tests[kind](tool));
    } catch (e) {
      const refusal = storeRefusal(e);
      if (refusal === null) throw e;
      return failed(refusal.code);
    }
    if (isRefusal(tested)) return refusedIn(tested);
    return tested.passed && tool.copyLeft() !== null ? failed("copy-not-deleted") : tested;
  };
  // A tool is tested by the first of the kinds it is offered for; a tool not offered is refused whatever the kind.
  for (const kind of ["scan", "sandbox", "rebuild", "web-reputation"] as const) {
    const answer = await run(kind);
    if (answer.ok || answer.code !== "kind-not-offered") return answer;
  }
  return run("log");
}
