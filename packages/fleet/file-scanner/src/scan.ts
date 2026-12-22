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
import { askContainer, endedBy } from "./containers.ts";
import type { Deps } from "./deps.ts";
import { scannerLimits } from "./limits.ts";
import { CURRENT, type CurrentSet, versionsOf } from "./mirror.ts";
import { measure, openTarget, parseTarget, readOwn, statedDigest } from "./store.ts";
import { isFields } from "./wire.ts";

/** Sees that the container holds the set, handing it over only when it does not. */
async function holdSet(deps: Deps, store: R2Bucket, current: CurrentSet): Promise<boolean> {
  const held = await askContainer<SetHeld>(deps.scanner, "/sigs");
  if (held === null) return false;
  if (held.set === current.set) return true;
  // A receipt of its own keeps this hand-over apart from another call's.
  const receipt = `/sigs/${current.set}/${deps.id()}`;
  for (const [name, file] of Object.entries(current.files)) {
    const object = await store.get(file.key);
    if (object === null) return false;
    const put = { method: "PUT", body: object.body as ReadableStream<Uint8Array> };
    if ((await askContainer(deps.scanner, `${receipt}/${name}`, put)) === null) return false;
  }
  const files = encodeURIComponent(Object.keys(current.files).join(","));
  return (await askContainer(deps.scanner, `${receipt}/load?files=${files}`, { method: "POST" })) !== null;
}

const NOT_RUN = (reason: NotScannedReason): VerdictResult => ({ result: "not-scanned", reason });

/** The result a container states, taken only when it is one it can state. */
function resultOf(v: unknown): VerdictResult {
  if (isFields(v)) {
    if (v.result === "clean") return { result: "clean" };
    if (v.result === "found" && Array.isArray(v.findings) && v.findings.length > 0) {
      return { result: "found", findings: v.findings.map(String) };
    }
    if (v.result === "encrypted") return { result: "encrypted", type: String(v.type) };
    if (v.result === "unknown" && isFields(v.cause)) return { result: "unknown", cause: v.cause as UnknownCause };
  }
  return { result: "unknown", cause: { code: "engine-error" } };
}

/** Puts a copy of one file in the job's folder. Null when it is there whole, else why it is not. */
async function place(deps: Deps, store: R2Bucket, target: Target, path: string): Promise<NotScannedReason | null> {
  const { stream, outcome } = openTarget(store, target);
  const put = await askContainer(deps.scanner, path, { method: "PUT", body: stream });
  const end = await endedBy(outcome, deps);
  if (put !== null && end !== "unread" && end.ok) return null;
  await askContainer(deps.scanner, path, { method: "DELETE" });
  return end === "unread" || end.ok || end.code === "stopped" ? "engine-unavailable" : end.code;
}

/** Why the mirrored set cannot be scanned with, or the set. */
// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
async function usableSet(
  deps: Deps,
  store: R2Bucket,
  current: CurrentSet | null,
): Promise<NotScannedReason | CurrentSet> {
  if (current === null) return "signatures-absent";
  const fresh = Date.parse(current.published) >= deps.now() - scannerLimits.signaturesMaxAgeMs;
  if (!fresh) return "signatures-stale";
  return (await holdSet(deps, store, current)) ? current : "engine-unavailable";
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
  const set = await usableSet(deps, store, current);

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
        reason = await place(deps, store, target, `${job}/${i}`);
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
    const done = await askContainer<RunDone>(deps.scanner, `${job}/scan?${query}`, { method: "POST" });
    if (done !== null) {
      ran = true;
      engineVersion = done.engineVersion;
      for (const i of placed) results[i] = resultOf(done.results[String(i)]);
    }
  }
  // A run removes its own copies; a job that never ran is given up.
  if (typeof set !== "string" && !ran) {
    await askContainer(deps.scanner, job, { method: "DELETE" });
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
