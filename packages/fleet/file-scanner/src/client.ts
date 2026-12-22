// The client: each method is one request over the binding, and an answer is taken only in a shape the contract states.
// The scanner that answers may be another build, so a code or a verdict this build does not know is refused as
// unreadable; above all, nothing unknown can be taken for a clean file.

import type {
  AddressChecked,
  AddressCode,
  BindingCode,
  CallCode,
  CountsInvalid,
  FileScanner,
  ListErrorCode,
  ListRefreshed,
  NotScannedReason,
  Rebuilt,
  Refused,
  SafeView,
  SandboxResult,
  ScanCode,
  ScannerBinding,
  ScannerVersion,
  StoreCode,
  Submitted,
  TargetCode,
  ToolCatalog,
  ToolCode,
  ToolTested,
  UnknownCause,
  Verdict,
  VerdictResult,
} from "../contract.ts";
import { decodeParticulars, isFields, isTexts, PARTICULARS, PATHS, type Path } from "./wire.ts";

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
const STORE: Table<StoreCode> = { "store-not-bound": true };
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
const SCAN: Table<Exclude<ScanCode, BindingCode | StoreCode>> = { "bad-batch": true };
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

const has = <Code extends string>(table: Table<Code>, code: unknown): code is Code =>
  typeof code === "string" && Object.hasOwn(table, code);

const refused = (code: BindingCode): Refused<BindingCode> => ({ ok: false, code });
const UNREADABLE = refused("scanner-answer-unreadable");

const textOrNull = (v: unknown): boolean => v === null || typeof v === "string";
const isStatus = (v: unknown): boolean => Number.isSafeInteger(v);

/** The codes whose refusal carries a further field, with that field's check. */
const CARRIES: Readonly<Record<string, readonly [field: string, check: (v: unknown) => boolean]>> = {
  "service-refused": ["status", isStatus],
  "tool-refused": ["reason", (v) => typeof v === "string"],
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
      return isFields(v.cause) && has(CAUSES, v.cause.code);
    case "not-scanned":
      return has(REASONS, v.reason);
  }
}

const isVerdict = (v: unknown): v is Verdict =>
  isFields(v) &&
  isResult(v) &&
  textOrNull(v.digest) &&
  typeof v.tool === "string" &&
  typeof v.engine === "string" &&
  isTexts(v.engineFamily) &&
  v.engineFamily.length > 0 &&
  textOrNull(v.engineVersion) &&
  typeof v.scannedAt === "string";

const areVerdicts = (v: unknown): v is readonly Verdict[] => Array.isArray(v) && v.every(isVerdict);

type Fields = Readonly<Record<string, unknown>>;

/** What came back, before any method reads it: a refusal the method knows, an answer, or no answer at all. */
type Reply<Code extends string> =
  | { readonly kind: "refused"; readonly refusal: Refused<BindingCode | Code> }
  | { readonly kind: "answer"; readonly fields: Fields; readonly body: ReadableStream<Uint8Array> | null };

const no = (code: BindingCode): { readonly kind: "refused"; readonly refusal: Refused<BindingCode> } => ({
  kind: "refused",
  refusal: refused(code),
});

async function ask<Code extends string>(
  binding: ScannerBinding | null | undefined,
  path: Path,
  body: object | null,
  codes: Table<Code>,
  carries: typeof CARRIES = CARRIES,
): Promise<Reply<Code>> {
  if (binding === null || binding === undefined) return no("scanner-absent");
  let response: Response;
  let fields: unknown;
  let file: ReadableStream<Uint8Array> | null = null;
  try {
    response = await binding.fetch(
      new Request(
        `https://file-scanner${path}`,
        body === null
          ? {}
          : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) },
      ),
    );
  } catch {
    return no("scanner-unreachable");
  }
  const particulars = response.headers.get(PARTICULARS);
  if (particulars !== null) {
    fields = decodeParticulars(particulars);
    file = response.body as ReadableStream<Uint8Array> | null;
  } else {
    try {
      fields = await response.json();
    } catch {
      return no("scanner-answer-unreadable");
    }
  }
  if (isFields(fields)) {
    if (fields.ok === true) return { kind: "answer", fields, body: file };
    if (fields.ok === false && has(codes, fields.code)) {
      const more = Object.hasOwn(carries, fields.code) ? carries[fields.code] : undefined;
      if (more === undefined || more[1](fields[more[0]])) {
        return { kind: "refused", refusal: fields as unknown as Refused<Code> };
      }
    }
  }
  await file?.cancel().catch(() => {});
  return no("scanner-answer-unreadable");
}

/** `answer` when the method finds the fields in shape, else the one refusal for an answer that is not. */
const taken = <T>(ok: boolean, fields: Fields): T | Refused<BindingCode> =>
  ok ? (fields as unknown as T) : UNREADABLE;

const AGAIN = (v: unknown): boolean => typeof v === "boolean";
const SAFE_VIEW_CARRIES: typeof CARRIES = {
  encrypted: ["again", AGAIN],
  "not-renderable": ["cause", (v) => typeof v === "string"],
  "time-limit": ["again", AGAIN],
  "render-failed": ["again", AGAIN],
};

export function fileScanner(binding: ScannerBinding | null | undefined): FileScanner {
  return {
    async version() {
      const r = await ask(binding, PATHS.version, null, {});
      if (r.kind === "refused") return r.refusal;
      const f = r.fields;
      return taken<ScannerVersion>(
        textOrNull(f.build) && typeof f.clamav === "string" && isFields(f.signatures) && isFields(f.limits),
        f,
      );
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
      if (r.kind === "refused") return r.refusal as Exclude<Awaited<ReturnType<FileScanner["safeView"]>>, SafeView>;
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
      return taken<AddressChecked>(typeof f.listed === "boolean" && isTexts(f.categories) && isTexts(f.risks), f);
    },

    async refreshList(tool) {
      const r = await ask(binding, PATHS.list, { tool }, { ...STORE, ...TOOL, ...LIST, "no-local-list": true });
      if (r.kind === "refused") {
        return r.refusal as Exclude<Awaited<ReturnType<FileScanner["refreshList"]>>, ListRefreshed>;
      }
      const f = r.fields;
      return taken<ListRefreshed>(typeof f.version === "string" && typeof f.fetchedAt === "string", f);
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
      return taken<ToolTested>(typeof f.passed === "boolean" && typeof f.outcome === "string", f);
    },
  };
}
