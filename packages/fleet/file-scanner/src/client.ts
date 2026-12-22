// The client: each method is one request over the binding, and an answer is taken only in a shape the contract states.
// The scanner that answers may be another build, so a code or a verdict this build does not know is refused as
// unreadable; above all, nothing unknown can be taken for a clean file.

import type {
  AddressChecked,
  AddressCode,
  CallCode,
  CountsInvalid,
  FileScanner,
  ListErrorCode,
  ListRefreshed,
  MirrorErrorCode,
  MirrorStage,
  NotRenderableCause,
  NotScannedReason,
  Rebuilt,
  Refused,
  RefusedToolReason,
  RenderFailedCause,
  RouteUnknown,
  SafeView,
  SandboxResult,
  ScanCode,
  ScannerBinding,
  ScannerVersion,
  StoreCode,
  Submitted,
  TargetCode,
  TestFailed,
  TestPassed,
  ToolCatalog,
  ToolCode,
  ToolTested,
  Unanswered,
  UnknownCause,
  Verdict,
  VerdictResult,
  VerdictTool,
} from "../contract.ts";
import { scannerLimits } from "./limits.ts";
import { isFields, isTexts, PARTICULARS, PATHS, type Path, splitParticulars } from "./wire.ts";

type Fields = Readonly<Record<string, unknown>>;

/** Codes a method answers. Each table names every member of its type, so a code added to the contract fails to compile
 *  here until the client knows it. */
type Table<Code extends string> = Readonly<Record<Code, true>>;

const TARGET: Table<TargetCode> = {
  "bad-target": true,
  "file-not-found": true,
  "file-unreadable": true,
  "digest-mismatch": true,
  "too-large": true,
};
const STORE: Table<StoreCode> = { "store-not-bound": true, "store-unavailable": true };
const CALL: Table<CallCode> = {
  "service-refused": true,
  "service-unreachable": true,
  "time-limit": true,
  "host-not-allowed": true,
  "private-mode-unconfirmed": true,
  "private-mode-not-honored": true,
};
const TOOL: Table<ToolCode> = {
  "tool-unknown": true,
  "tool-refused": true,
  "tool-held": true,
  "kind-not-offered": true,
  "tool-id-malformed": true,
  "region-unknown": true,
  "host-missing": true,
  "host-malformed": true,
  "host-has-credential": true,
  "host-not-public": true,
  "port-refused": true,
  "setting-missing": true,
  "setting-malformed": true,
  "credential-missing": true,
  "handling-not-stated": true,
  "shares-samples": true,
  "handling-not-confirmed": true,
  "tunnel-not-bound": true,
  "monthly-limit-reached": true,
};
const SCAN: Table<Exclude<ScanCode, StoreCode>> = { "bad-batch": true };
const ADDRESS: Table<AddressCode> = { ...STORE, "bad-address": true, "list-absent": true, "list-stale": true };
const LIST: Table<ListErrorCode> = { ...CALL, "list-unreadable": true, "list-checksum-mismatch": true };
const COUNTS: Table<CountsInvalid["code"]> = { "counts-invalid": true };
const { "private-mode-not-honored": _, ...UNSCANNED } = CALL;
const REASONS: Table<NotScannedReason> = {
  ...TARGET,
  ...UNSCANNED,
  "batch-budget": true,
  "signatures-absent": true,
  "signatures-stale": true,
  "engine-unavailable": true,
};
const RESULTS: Table<VerdictResult["result"]> = {
  clean: true,
  found: true,
  suspicious: true,
  unknown: true,
  encrypted: true,
  "not-scanned": true,
};
const CAUSES: Table<UnknownCause["code"]> = {
  "limit-reached": true,
  unopenable: true,
  "engine-error": true,
  "no-engine-reported": true,
  "tool-undecided": true,
};
const REFUSED_FOR: Table<RefusedToolReason> = {
  "shares-samples": true,
  "not-confidential": true,
  "address-would-leave": true,
  "visits-the-address": true,
  "names-requests": true,
};
const NOT_RENDERABLE: Table<NotRenderableCause> = {
  "not-a-pdf": true,
  "not-an-office-document": true,
  "directory-over-limit": true,
  "conversion-failed": true,
  "no-pages": true,
};
const RENDER_FAILED: Table<RenderFailedCause> = {
  "renderer-unavailable": true,
  "first-page-over-limit": true,
  "view-over-limit": true,
  "drawing-failed": true,
};
const PASSED: Table<TestPassed> = {
  "test-file-found": true,
  "macro-removed": true,
  "test-address-listed": true,
  "counts-accepted": true,
};
const FAILED: Table<TestFailed> = {
  ...CALL,
  ...LIST,
  ...STORE,
  "rebuild-unsupported": true,
  "test-file-missed": true,
  "sandbox-still-running": true,
  "nothing-removed": true,
  "no-file-returned": true,
  "copy-not-deleted": true,
  "test-address-missed": true,
};
const PRIVACY: Table<AddressChecked["privacy"]> = { "hash-prefix": true, "own-cloudflare-account": true };
const STAGES: Table<MirrorStage> = { seed: true, download: true, store: true, verify: true };
const MIRROR: Table<MirrorErrorCode> = {
  "updater-unavailable": true,
  "mirror-refused": true,
  "verifier-unavailable": true,
  "signature-invalid": true,
  "build-time-missing": true,
  "run-failed": true,
};
const TOOLS: Table<VerdictTool> = {
  clamav: true,
  scanii: true,
  "metadefender-cloud": true,
  "metadefender-core": true,
  icap: true,
  "defender-storage": true,
  "sophos-intelix": true,
  "opswat-deep-cdr": true,
  "glasswall-halo": true,
  "joe-sandbox": true,
  vmray: true,
  "falcon-sandbox": true,
  wildfire: true,
  "cloudflare-intel": true,
  "google-web-risk": true,
  "splunk-hec": true,
  sentinel: true,
  "google-secops": true,
  elastic: true,
  "syslog-tls": true,
  "https-webhook": true,
};

const has = <Code extends string>(table: Table<Code>, code: unknown): code is Code =>
  typeof code === "string" && Object.hasOwn(table, code);

const UNREADABLE = { ok: false, code: "answer-unreadable" } as const;

const textOrNull = (v: unknown): boolean => v === null || typeof v === "string";
const isStatus = (v: unknown): boolean => Number.isSafeInteger(v);
const isInstant = (v: unknown): boolean => typeof v === "string" && Number.isFinite(Date.parse(v));
const instantOrNull = (v: unknown): boolean => v === null || isInstant(v);
const numberOrNull = (v: unknown): boolean => v === null || typeof v === "number";
/** Whether a field that may be left out is, or passes the check. */
const leftOutOr = (v: unknown, check: (v: unknown) => boolean): boolean => v === undefined || check(v);
const isText = (v: unknown): boolean => typeof v === "string";

/** The codes whose refusal carries a further field, with that field's check. */
const CARRIES: Readonly<Record<string, readonly [field: string, check: (v: unknown) => boolean]>> = {
  "service-refused": ["status", isStatus],
  "tool-refused": ["reason", (v) => has(REFUSED_FOR, v)],
  "setting-missing": ["field", (v) => typeof v === "string"],
  "setting-malformed": ["field", (v) => typeof v === "string"],
  "credential-missing": ["field", (v) => typeof v === "string"],
  "handling-not-stated": ["field", (v) => typeof v === "string"],
  "counts-invalid": ["field", (v) => typeof v === "string"],
};

function isResult(v: Readonly<Record<string, unknown>>): boolean {
  if (!has(RESULTS, v.result)) return false;
  switch (v.result) {
    case "clean":
      return true;
    case "found":
    case "suspicious":
      return isTexts(v.findings) && v.findings.length > 0;
    case "encrypted":
      return typeof v.type === "string";
    case "unknown":
      return isCause(v.cause);
    case "not-scanned":
      return has(REASONS, v.reason) && leftOutOr(v.status, isStatus);
  }
}

function isCause(v: unknown): boolean {
  if (!isFields(v) || !has(CAUSES, v.code)) return false;
  switch (v.code) {
    case "limit-reached":
      return isText(v.limit);
    case "unopenable":
      return isText(v.type);
    case "tool-undecided":
      return isText(v.said);
    case "engine-error":
    case "no-engine-reported":
      return true;
  }
}

const isSignatures = (v: unknown): boolean =>
  isFields(v) && [v.main, v.daily, v.bytecode].every(numberOrNull) && isInstant(v.published);

const isVerdict = (v: unknown): v is Verdict =>
  isFields(v) &&
  isResult(v) &&
  textOrNull(v.digest) &&
  has(TOOLS, v.tool) &&
  typeof v.engine === "string" &&
  isTexts(v.engineFamily) &&
  v.engineFamily.length > 0 &&
  textOrNull(v.engineVersion) &&
  (v.signatures === null || isSignatures(v.signatures)) &&
  textOrNull(v.definitionsAt) &&
  isInstant(v.scannedAt) &&
  typeof v.latencyMs === "number" &&
  textOrNull(v.reference) &&
  leftOutOr(v.copyLeft, isText);

const isMirrorError = (v: unknown): boolean =>
  v === null || (isFields(v) && has(MIRROR, v.code) && leftOutOr(v.file, isText) && leftOutOr(v.said, isText));

const isMirror = (v: unknown): boolean =>
  isFields(v) &&
  (v.versions === null || isSignatures(v.versions)) &&
  [v.mirroredAt, v.lastAttempt, v.requestedAt].every(instantOrNull) &&
  isMirrorError(v.lastError) &&
  (v.running === null || (isFields(v.running) && has(STAGES, v.running.stage) && isInstant(v.running.since)));

const isListState = (v: unknown): boolean =>
  isFields(v) &&
  isText(v.id) &&
  textOrNull(v.version) &&
  instantOrNull(v.fetchedAt) &&
  (v.lastError === null ||
    (isFields(v.lastError) && has(LIST, v.lastError.code) && leftOutOr(v.lastError.status, isStatus)));

/** Whether every figure of `known` is in `v`, as a number, and in the parts of it as well. */
const statesFigures = (v: unknown, known: object): boolean =>
  isFields(v) &&
  Object.entries(known).every(([name, figure]) =>
    typeof figure === "number" ? typeof v[name] === "number" : statesFigures(v[name], figure as object),
  );

/** A tool's id here is only text: a later build may offer a tool this one does not know, and what it answers must still
 *  say which build it is. */
const isVersion = (v: Fields): boolean =>
  v.worker === "file-scanner" &&
  textOrNull(v.build) &&
  [v.clamav, v.libreoffice, v.poppler, v.catalogReadOn].every(isText) &&
  isMirror(v.signatures) &&
  Array.isArray(v.lists) &&
  v.lists.every(isListState) &&
  [v.offered, v.refused, v.held].every(isTexts) &&
  statesFigures(v.limits, scannerLimits);

const areVerdicts = (v: unknown): v is readonly Verdict[] => Array.isArray(v) && v.every(isVerdict);

/** What came back, before any method reads it: a refusal the method knows, an answer, or no answer at all. */
type Reply<Code extends string> =
  | { readonly kind: "refused"; readonly refusal: Unanswered | Refused<Code> }
  | { readonly kind: "answer"; readonly fields: Fields; readonly body: ReadableStream<Uint8Array> | null };

const unreachable = (status: number | null): Unanswered => ({ ok: false, code: "worker-unreachable", status });

const isRouteUnknown = (v: Fields): v is Fields & RouteUnknown =>
  v.ok === false && v.code === "route-unknown" && textOrNull(v.build);

const no = (refusal: Unanswered): { readonly kind: "refused"; readonly refusal: Unanswered } => ({
  kind: "refused",
  refusal,
});

async function ask<Code extends string>(
  binding: ScannerBinding | null | undefined,
  path: Path,
  body: object | null,
  codes: Table<Code>,
  carries: typeof CARRIES = CARRIES,
): Promise<Reply<Code>> {
  if (binding === null || binding === undefined) return no({ ok: false, code: "scanner-absent" });
  let status: number | null = null;
  let fields: unknown;
  let file: ReadableStream<Uint8Array> | null = null;
  try {
    const response = await binding.fetch(
      new Request(
        `https://file-scanner${path}`,
        body === null
          ? {}
          : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) },
      ),
    );
    status = response.status;
    const particulars = response.headers.get(PARTICULARS);
    if (particulars !== null) {
      const split = await splitParticulars(response.body as ReadableStream<Uint8Array> | null, Number(particulars));
      fields = split?.fields;
      file = split?.file ?? null;
    } else {
      fields = await response.json();
    }
  } catch (error) {
    // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
    if (!(error instanceof SyntaxError)) return no({ ok: false, code: "worker-unreachable", status: null });
    return no(status === 200 ? UNREADABLE : unreachable(status));
  }
  if (isFields(fields)) {
    if (fields.ok === true) return { kind: "answer", fields, body: file };
    if (isRouteUnknown(fields)) return no(fields);
    if (fields.ok === false && has(codes, fields.code)) {
      const more = Object.hasOwn(carries, fields.code) ? carries[fields.code] : undefined;
      if (more === undefined || more[1](fields[more[0]])) {
        return { kind: "refused", refusal: fields as unknown as Refused<Code> };
      }
    }
  }
  await file?.cancel().catch(() => {});
  // The scanner answers with another status only where it names its build; the platform, in its place, names none.
  const isScanner = status === 200 || (isFields(fields) && textOrNull(fields.build));
  return no(isScanner ? UNREADABLE : unreachable(status));
}

/** `answer` when the method finds the fields in shape, else the one refusal for an answer that is not. */
const taken = <T>(ok: boolean, fields: Fields): T | Unanswered => (ok ? (fields as unknown as T) : UNREADABLE);

const SAFE_VIEW_CARRIES: typeof CARRIES = {
  encrypted: ["again", (v) => v === false],
  "not-renderable": ["cause", (v) => has(NOT_RENDERABLE, v)],
  "time-limit": ["again", (v) => v === true],
  "render-failed": ["cause", (v) => has(RENDER_FAILED, v)],
};
/** Whether a refusal says if the same call may succeed later, where the contract has it say so. */
const saysAgain = (refusal: Fields): boolean =>
  !Object.hasOwn(SAFE_VIEW_CARRIES, String(refusal.code)) || typeof refusal.again === "boolean";

export function fileScanner(binding: ScannerBinding | null | undefined): FileScanner {
  return {
    async version() {
      const r = await ask(binding, PATHS.version, null, { "store-unavailable": true });
      return r.kind === "refused" ? r.refusal : taken<ScannerVersion>(isVersion(r.fields), r.fields);
    },

    async scan(targets) {
      const r = await ask(binding, PATHS.scan, { targets }, { ...STORE, ...SCAN });
      if (r.kind === "refused") return r.refusal;
      const { verdicts } = r.fields;
      // A verdict is of the file asked about, or it is of none: one out of place would clear the wrong file.
      if (!areVerdicts(verdicts) || verdicts.length !== targets.length) return UNREADABLE;
      return verdicts.every((v, i) => v.digest === targets[i]?.digest || v.result === "not-scanned")
        ? { ok: true, verdicts }
        : UNREADABLE;
    },

    async startMirror() {
      const r = await ask(binding, PATHS.mirror, {}, STORE);
      return r.kind === "refused" ? r.refusal : { ok: true };
    },

    async safeView(request) {
      const r = await ask(
        binding,
        PATHS.safeView,
        request,
        {
          ...STORE,
          ...TARGET,
          "bad-route": true,
          encrypted: true,
          "not-renderable": true,
          "time-limit": true,
          "render-failed": true,
        },
        SAFE_VIEW_CARRIES,
      );
      if (r.kind === "refused") {
        return saysAgain(r.refusal as unknown as Fields)
          ? (r.refusal as Exclude<Awaited<ReturnType<FileScanner["safeView"]>>, SafeView>)
          : UNREADABLE;
      }
      const f = r.fields;
      if (
        r.body === null ||
        typeof f.digest !== "string" ||
        !Number.isSafeInteger(f.pages) ||
        !Number.isSafeInteger(f.sourcePages) ||
        typeof f.sourcePagesExact !== "boolean" ||
        typeof f.truncated !== "boolean"
      ) {
        await r.body?.cancel().catch(() => {});
        return UNREADABLE;
      }
      return { ...(f as unknown as Omit<SafeView, "pdf">), pdf: r.body };
    },

    async tools() {
      const r = await ask(binding, PATHS.tools, null, {});
      if (r.kind === "refused") return r.refusal;
      const f = r.fields;
      return taken<ToolCatalog>(Array.isArray(f.offered) && Array.isArray(f.refused) && Array.isArray(f.held), f);
    },

    async scanWith(request) {
      const r = await ask(binding, PATHS.toolScan, request, {
        ...STORE,
        ...TOOL,
        "private-mode-not-honored": true,
      });
      if (r.kind === "refused") return r.refusal as Exclude<Awaited<ReturnType<FileScanner["scanWith"]>>, { ok: true }>;
      const { verdicts } = r.fields;
      if (!areVerdicts(verdicts) || verdicts.length === 0) return UNREADABLE;
      return verdicts.every((v) => v.digest === request.target.digest || v.result === "not-scanned")
        ? { ok: true, verdicts }
        : UNREADABLE;
    },

    async submitToSandbox(request) {
      const r = await ask(binding, PATHS.sandbox, request, { ...STORE, ...TARGET, ...TOOL, ...CALL });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["submitToSandbox"]>>, Submitted>;
      }
      const f = r.fields;
      return taken<Submitted>(typeof f.reference === "string" && Number.isSafeInteger(f.pollAfterMs), f);
    },

    async sandboxResult(request) {
      const r = await ask(binding, PATHS.sandboxResult, request, { ...TOOL, ...CALL, "bad-result-request": true });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["sandboxResult"]>>, SandboxResult>;
      }
      const f = r.fields;
      return taken<SandboxResult>(
        (f.state === "running" && Number.isSafeInteger(f.pollAfterMs)) ||
          (f.state === "done" && areVerdicts(f.verdicts) && f.verdicts.length > 0),
        f,
      );
    },

    async rebuild(request) {
      const r = await ask(binding, PATHS.rebuild, request, {
        ...STORE,
        ...TARGET,
        ...TOOL,
        ...CALL,
        "rebuild-unsupported": true,
      });
      if (r.kind === "refused") return r.refusal as Exclude<Awaited<ReturnType<FileScanner["rebuild"]>>, Rebuilt>;
      const f = r.fields;
      if (
        r.body === null ||
        typeof f.contentType !== "string" ||
        !isTexts(f.removed) ||
        !Number.isSafeInteger(f.removedCount)
      ) {
        await r.body?.cancel().catch(() => {});
        return UNREADABLE;
      }
      return { ...(f as unknown as Omit<Rebuilt, "bytes">), bytes: r.body };
    },

    async checkAddress(request) {
      const r = await ask(binding, PATHS.address, request, { ...ADDRESS, ...TOOL, ...CALL });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["checkAddress"]>>, AddressChecked>;
      }
      const f = r.fields;
      return taken<AddressChecked>(
        isTexts(f.categories) && isTexts(f.risks) && f.listed === f.risks.length > 0 && has(PRIVACY, f.privacy),
        f,
      );
    },

    async refreshList(tool) {
      const r = await ask(binding, PATHS.list, { tool }, { ...STORE, ...TOOL, ...LIST, "no-local-list": true });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["refreshList"]>>, ListRefreshed>;
      }
      const f = r.fields;
      return taken<ListRefreshed>(isText(f.version) && isInstant(f.fetchedAt), f);
    },

    async forwardCounts(request) {
      const r = await ask(binding, PATHS.counts, request, { ...TOOL, ...CALL, ...COUNTS });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["forwardCounts"]>>, { ok: true }>;
      }
      return taken<{ ok: true; sentAt: string }>(typeof r.fields.sentAt === "string", r.fields);
    },

    async testTool(tool) {
      const r = await ask(binding, PATHS.test, { tool }, TOOL);
      if (r.kind === "refused") return r.refusal as Exclude<Awaited<ReturnType<FileScanner["testTool"]>>, { ok: true }>;
      const f = r.fields;
      return taken<ToolTested>(
        f.passed === true
          ? has(PASSED, f.outcome)
          : f.passed === false && has(FAILED, f.outcome) && leftOutOr(f.status, isStatus),
        f,
      );
    },
  };
}
