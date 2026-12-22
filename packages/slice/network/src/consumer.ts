// The consumer `weekly-seal`: seals the weeks that ended, asks for their timestamps, and opens what relates to the
// editions published.
import type { Instant } from "@civicsmith/kernel-grammar";
import { arm, type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import type { Network } from "../contract.ts";
import type { Budget } from "./gather.ts";
import { earliest, Kernel, type Work } from "./kernel.ts";
import { openEditions, openWake } from "./open.ts";
import { must } from "./outcome.ts";
import { sealWake, sealWeeks } from "./seal.ts";
import { stampWake, stampWeeks } from "./stamp.ts";

/** After what members wait for: nobody waits for a seal. */
const PHASE = 80;
/** What one run reads, seals and asks after before it leaves the rest to the next. */
const BUDGET = 20_000;

/** Does each piece of work, none of them stopped by another's failure, which is told once all had their turn. One that
 *  threw is put off as any other failure is, so that the others are not held with it. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
async function runOnce(kernel: Kernel): Promise<ConsumerRun> {
  const budget: Budget = { left: BUDGET };
  const pieces: readonly [Work, () => boolean | Promise<boolean>][] = [
    ["seal", () => sealWeeks(kernel, budget)],
    ["timestamp", () => stampWeeks(kernel)],
    ["opening", () => openPiece(kernel, budget)],
  ];
  const failed: unknown[] = [];
  let endedRows = false;
  for (const [work, piece] of pieces) {
    try {
      if (await piece()) endedRows = true;
    } catch (error) {
      failed.push(error);
      kernel.putOff(work, kernel.wait(work)?.week ?? null, null);
    }
  }
  if (failed.length > 0) throw failed[0];
  return { endedRows };
}

function openPiece(kernel: Kernel, budget: Budget): boolean {
  if (kernel.waits("opening")) return false;
  const did = openEditions(kernel, budget);
  kernel.proceed("opening");
  return did;
}

const wakeOf = (kernel: Kernel): Instant | null => earliest(sealWake(kernel), stampWake(kernel), openWake(kernel));

export function weeklySeal(kernel: Kernel): ConsumerSpec {
  return {
    name: "weekly-seal",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: () => wakeOf(kernel),
    due: () => wakeOf(kernel),
    run: () => runOnce(kernel),
    holdsItself: false,
  };
}

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armWeeklySeal = (network: Network): Promise<Instant | null> => arm(Kernel.of(network).start.scheduler);
