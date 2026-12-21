import type { ByteLedger, PlatformFigures } from "../contract.ts";

const mib = 1_048_576;

export const platformFigures: PlatformFigures = Object.freeze({
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  isolateMemoryBytes: 128 * mib,
  idleBytes: 50 * mib,
  cpuMs: 300_000,
  landBatchBytes: mib,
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
