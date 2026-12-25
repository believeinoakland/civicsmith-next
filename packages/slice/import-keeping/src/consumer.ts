// The consumer that removes the files nothing marks or names any longer.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dropDue, dropOne } from "./files.ts";
import { RUN_MS, RUN_PIECES } from "./limits.ts";
import type { HeldState } from "./state.ts";

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function fileOn(state: HeldState, _ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let pieces = 0;
  while (pieces < RUN_PIECES && state.now() < until && (await dropOne(state))) pieces += 1;
  return { endedRows: pieces > 0 };
}
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function fileDue(state: HeldState): Instant | null {
  const due = dropDue(state);
  return due === null ? null : instantAt(Math.max(due, 0), "millisecond");
}
