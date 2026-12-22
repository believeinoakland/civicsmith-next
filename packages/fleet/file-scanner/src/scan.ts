// The built-in scan: the mirrored signatures handed to the scanning container when it does not hold them, then
// duplicates of one call's files, scanned by one ClamAV run that loads the set once.

import type { RunDone, SetHeld } from "../container/wire.mts";
import type {
  NotScannedReason,
  Refused,
  ScanCode,
  SignatureVersions,
  Target,
  UnknownCause,
  Verdict,
  VerdictResult,
  Verdicts,
} from "../contract.ts";
import { type Asking, asking, endedBy, TIDY_MS } from "./containers.ts";
import type { Deps } from "./deps.ts";
import { scannerLimits } from "./limits.ts";
import { CURRENT, type CurrentSet, versionsOf } from "./mirror.ts";
import { measure, openOwn, openTarget, parseTarget, readOwn, statedDigest } from "./store.ts";
import { isFields } from "./wire.ts";

const MINUTE = 60_000;
/** What the container is given to take the signatures and every copy of one call. */
const PREPARE_MS = 15 * MINUTE;
/** What a run is given past the time ClamAV is told, which the container itself ends it by. */
const RUN_OVER_MS = 5 * MINUTE;

/** Sees that the container holds the set, handing it over only when it does not. */
async function holdSet(deps: Deps, ask: Asking, store: R2Bucket, current: CurrentSet): Promise<boolean> {
  const held = await ask<SetHeld>("/sigs");
  if (held === null) return false;
  if (held.set === current.set) return true;
  // A receipt of its own keeps this hand-over apart from another call's.
  const receipt = `/sigs/${current.set}/${deps.id()}`;
  for (const [name, file] of Object.entries(current.files)) {
    const body = await openOwn(store, file.key);
    if (body === null || (await ask(`${receipt}/${name}`, { method: "PUT", body })) === null) return false;
  }
  const files = encodeURIComponent(Object.keys(current.files).join(","));
  return (await ask(`${receipt}/load?files=${files}`, { method: "POST" })) !== null;
}

const NOT_RUN = (reason: NotScannedReason): VerdictResult => ({ result: "not-scanned", reason });

/** A cause as a container can state one, or null. */
function causeOf(v: unknown): UnknownCause | null {
  if (!isFields(v)) return null;
  if (v.code === "limit-reached" && typeof v.limit === "string") return { code: v.code, limit: v.limit };
  if (v.code === "unopenable" && typeof v.type === "string") return { code: v.code, type: v.type };
  return null;
}

/** The result a container states, taken only when it is one it can state. */
function resultOf(v: unknown): VerdictResult {
  if (isFields(v)) {
    if (v.result === "clean") return { result: "clean" };
    if (v.result === "found" && Array.isArray(v.findings) && v.findings.length > 0) {
      return { result: "found", findings: v.findings.map(String) };
    }
    if (v.result === "encrypted") return { result: "encrypted", type: String(v.type) };
    if (v.result === "not-run") return NOT_RUN("batch-budget");
    const cause = v.result === "unknown" ? causeOf(v.cause) : null;
    if (cause !== null) return { result: "unknown", cause };
  }
  return { result: "unknown", cause: { code: "engine-error" } };
}

/** Puts a copy of one file in the job's folder. Null when it is there whole, else why it is not. */
async function place(
  deps: Deps,
  ask: Asking,
  store: R2Bucket,
  target: Target,
  path: string,
): Promise<NotScannedReason | null> {
  const { stream, outcome } = openTarget(store, target);
  const put = await ask(path, { method: "PUT", body: stream });
  const end = await endedBy(outcome, deps);
  if (put !== null && end !== "unread" && end.ok) return null;
  await ask(path, { method: "DELETE" });
  return end === "unread" || end.ok || end.code === "stopped" ? "engine-unavailable" : end.code;
}

/** Why the mirrored set cannot be scanned with, or the set. */
// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
async function usableSet(
  deps: Deps,
  ask: Asking,
  store: R2Bucket,
  current: CurrentSet | null,
): Promise<NotScannedReason | CurrentSet> {
  if (current === null) return "signatures-absent";
  const fresh = Date.parse(current.published) >= deps.now() - scannerLimits.signaturesMaxAgeMs;
  if (!fresh) return "signatures-stale";
  return (await holdSet(deps, ask, store, current)) ? current : "engine-unavailable";
}

export async function scan(deps: Deps, asked: unknown): Promise<Verdicts | Refused<ScanCode>> {
  const started = deps.now();
  if (!Array.isArray(asked) || asked.length === 0 || asked.length > scannerLimits.scanBatch) {
    return { ok: false, code: "bad-batch" };
  }
  const { store } = deps;
  if (store === null) return { ok: false, code: "store-not-bound" };
  const current = await readOwn<CurrentSet>(store, CURRENT);
  const signatures: SignatureVersions | null = versionsOf(current);
  const ask = asking(deps, deps.scanner, PREPARE_MS);
  const set = await usableSet(deps, ask, store, current);

  const job = `/job/${deps.id()}`;
  const results: VerdictResult[] = [];
  const placed: number[] = [];
  let bytes = 0;
  for (const [i, given] of (asked as readonly unknown[]).entries()) {
    const target = parseTarget(given);
    let reason: NotScannedReason | null = null;
    if (target === null) reason = "bad-target";
    else if (typeof set === "string") reason = set;
    else {
      const size = await measure(store, target, scannerLimits.scanBytes);
      if (!size.ok) reason = size.code;
      // One run's copies are held to one file's most, so a batch of large files never fills the container's disk.
      else if (bytes + size.bytes > scannerLimits.scanBytes) reason = "batch-budget";
      else {
        reason = await place(deps, ask, store, target, `${job}/${i}`);
        if (reason === null) {
          placed.push(i);
          bytes += size.bytes;
        }
      }
    }
    results.push(NOT_RUN(reason ?? "engine-unavailable"));
  }

  let engineVersion: string | null = null;
  let ran = false;
  if (typeof set !== "string" && placed.length > 0) {
    const query = new URLSearchParams({ set: set.set, limits: JSON.stringify(scannerLimits.clamav) });
    const run = asking(deps, deps.scanner, scannerLimits.clamav.scanMs + RUN_OVER_MS);
    const done = await run<RunDone>(`${job}/scan?${query}`, { method: "POST" });
    // A run that states no results is no run.
    if (done !== null && isFields(done.results)) {
      ran = true;
      engineVersion = typeof done.engineVersion === "string" ? done.engineVersion : null;
      for (const i of placed) results[i] = resultOf(done.results[String(i)]);
    }
  }
  // A run removes its own copies; a job that never ran is given up.
  if (typeof set !== "string" && !ran) {
    await asking(deps, deps.scanner, TIDY_MS)(job, { method: "DELETE" });
  }
  const scannedAt = new Date(deps.now()).toISOString();
  const latencyMs = Math.max(0, deps.now() - started);
  return {
    ok: true,
    verdicts: results.map(
      (result, i): Verdict => ({
        ...result,
        digest: statedDigest(asked[i]),
        tool: "clamav",
        engine: "clamav",
        engineFamily: ["clamav"],
        engineVersion,
        signatures,
        definitionsAt: null,
        scannedAt,
        latencyMs,
        reference: null,
      }),
    ),
  };
}
