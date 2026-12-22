// The consumer `weekly-seal`: seals the weeks that ended, asks for their timestamps, and opens what relates to the
// editions published.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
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
export const BUDGET = 20_000;

/** Does each piece of work, none of them stopped by another's failure, which is told once all had their turn. One that
 *  threw is put off as any other failure is, so that the others are not held with it. */
async function runOnce(kernel: Kernel, most: number): Promise<ConsumerRun> {
  const budget: Budget = { left: most };
  const pieces: readonly Piece[] = [
    { work: "seal", run: () => sealWeeks(kernel, budget), wake: sealWake },
    { work: "timestamp", run: () => stampWeeks(kernel), wake: stampWake },
    { work: "opening", run: () => openPiece(kernel, budget), wake: openWake },
  ];
  const failed: unknown[] = [];
  const ended: Piece[] = [];
  for (const piece of pieces) {
    try {
      if (await piece.run()) ended.push(piece);
    } catch (error) {
      failed.push(error);
      putOff(kernel, piece.work);
    }
  }
  if (failed.length === 0) return { endedRows: ended.length > 0 };
  // A run that throws cannot say that it ended rows, so a wake left in the past would have the consumer held.
  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  for (const { work, wake } of ended) {
    const at = wake(kernel);
    if (at !== null && compareInstants(at, kernel.now()) <= 0) putOff(kernel, work);
  }
  throw failed[0];
}

type Piece = {
  readonly work: Work;
  readonly run: () => boolean | Promise<boolean>;
  readonly wake: (kernel: Kernel) => Instant | null;
};

const putOff = (kernel: Kernel, work: Work): void => kernel.putOff(work, kernel.wait(work)?.week ?? null, null);

function openPiece(kernel: Kernel, budget: Budget): boolean {
  if (kernel.waits("opening")) return false;
  const did = openEditions(kernel, budget);
  kernel.proceed("opening");
  return did;
}

const wakeOf = (kernel: Kernel): Instant | null => earliest(sealWake(kernel), stampWake(kernel), openWake(kernel));

export function weeklySeal(kernel: Kernel, budget: number): ConsumerSpec {
  return {
    name: "weekly-seal",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: () => wakeOf(kernel),
    due: () => wakeOf(kernel),
    run: () => runOnce(kernel, budget),
    holdsItself: false,
  };
}

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armWeeklySeal = (network: Network): Promise<Instant | null> => arm(Kernel.of(network).start.scheduler);
