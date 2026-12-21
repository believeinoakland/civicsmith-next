import type { ByteLedger, PlatformFigures } from "../contract.ts";

const mib = 1_048_576;

export const platformFigures: PlatformFigures = Object.freeze({
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  isolateMemoryBytes: 128 * mib,
  // Civicsmith's own measured idle of the old bundle, not a platform figure; to be measured again on the new bundle.
  idleBytes: 50 * mib,
  // canon:z6j3h0 — An invocation's CPU limit is about 30 seconds by default, and 300,000 ms when configured
  cpuMs: 300_000,
  // canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
  landBatchBytes: mib,
  // canon:zhq3qn — A request body of at most 100 MiB, framing included, reaches a Worker through its own address, as measured
  requestBodyMax: 100 * mib,
});

function byteCount(n: number): number {
  if (!Number.isSafeInteger(n) || n < 0) throw new TypeError(`a byte count is a non-negative integer, not ${n}`);
  return n;
}

export function byteLedger(): ByteLedger {
  const byTag = new Map<string, number>();
  let held = 0;
  let peak = 0;
  return {
    hold(n: number, tag: string): void {
      byteCount(n);
      byTag.set(tag, (byTag.get(tag) ?? 0) + n);
      held += n;
      if (held > peak) peak = held;
    },
    release(n: number, tag: string): void {
      byteCount(n);
      const had = byTag.get(tag) ?? 0;
      const off = Math.min(n, had);
      byTag.set(tag, had - off);
      held -= off;
    },
    peak: () => peak,
    held: () => held,
  };
}

export function capFor(heldMb: number): number {
  if (!Number.isFinite(heldMb) || heldMb < 0) {
    throw new TypeError(`capFor takes a non-negative number of megabytes, not ${heldMb}`);
  }
  const { isolateMemoryBytes, idleBytes } = platformFigures;
  return Math.max(0, Math.floor((isolateMemoryBytes - idleBytes) / mib - heldMb));
}
