import type { ProbeOptions, ProbeResult, WorkMeter, WorkReport, WorkSegment } from "../contract.ts";

// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
// The Workers runtime freezes the clock during synchronous execution as a timing-attack defence: a reading taken
// before and after a block of compute is the same, and the clock moves only at an I/O boundary. A Worker therefore
// cannot time its own compute, so the meter counts the work that drives the cost (calls and bytes per label) and
// reports no duration at all rather than zeros that look like measurements.
export function makeMeter(): WorkMeter {
  const segments = new Map<string, { calls: number; bytes: number }>();
  // Counted before the work runs, so a block that throws or is killed mid-way is still on the meter.
  const count = (label: string, bytes: number | undefined): void => {
    let segment = segments.get(label);
    if (segment === undefined) {
      segment = { calls: 0, bytes: 0 };
      segments.set(label, segment);
    }
    segment.calls++;
    if (bytes !== undefined && Number.isFinite(bytes)) segment.bytes += bytes;
  };
  return {
    sync<T>(label: string, fn: () => T, bytes?: number): T {
      count(label, bytes);
      return fn();
    },
    async cpuAwait<T>(label: string, fn: () => T | PromiseLike<T>, bytes?: number): Promise<T> {
      count(label, bytes);
      return await fn();
    },
    report(): WorkReport {
      let workCalls = 0;
      let workBytes = 0;
      const copy: Record<string, WorkSegment> = {};
      for (const [label, segment] of segments) {
        workCalls += segment.calls;
        workBytes += segment.bytes;
        // A defined property, so a label such as `__proto__` is an ordinary entry, never the prototype.
        Object.defineProperty(copy, label, {
          value: { calls: segment.calls, bytes: segment.bytes },
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
      return { workCalls, workBytes, segments: copy };
    },
  };
}

// A fixed recurrence with no allocation and nothing an optimiser can remove, so each step costs about the same.
// Not a digest: a digest's cost depends on its input and on the platform's acceleration, which makes steps unequal.
function burn(iterations: number): number {
  let x = 1;
  for (let i = 0; i < iterations; i++) x = (x * 1103515245 + 12345) % 2147483647;
  return x;
}

// canon:hvkc0q — Past its CPU limit an invocation is ended at once, with no chance to record anything; an ended alarm is retried with a fresh budget
// Exceeding the CPU limit ends the isolate with no chance to record anything, so the ceiling is found in steps,
// each followed by an awaited, durable checkpoint: when the isolate is killed, the last checkpoint written survives,
// and the next probe starts from it. The checkpoint's write is also the I/O that lets the frozen clock move.
export async function cpuProbe(options: ProbeOptions): Promise<ProbeResult> {
  const { checkpoint, now, startStep = 0, maxStep = 40, iterationsPerStep = 2_000_000, budgetMs = 20_000 } = options;
  const t0 = now();
  let step = startStep;
  let elapsedMs = 0;
  for (; step < maxStep; step++) {
    burn(iterationsPerStep);
    elapsedMs = now() - t0;
    await checkpoint(step + 1, elapsedMs);
    if (elapsedMs >= budgetMs) return { completed: step + 1, elapsedMs, end: "budget_reached" };
  }
  return { completed: step, elapsedMs, end: "max_step_reached" };
}
