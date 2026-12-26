// The consumer that files a case's documents; that removes from here what was expunged where it was filed; and that
// removes the files nothing marks or names any longer.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dropDue, dropOne } from "./files.ts";
import { fileNext, filingDue } from "./filing.ts";
import { RUN_MS, RUN_PIECES } from "./limits.ts";
import { forgetDue, forgetNext, hearGone } from "./removing.ts";
import type { HeldState } from "./state.ts";

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function fileOn(state: HeldState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let pieces = 0;
  for (let isMore = true; isMore && pieces < RUN_PIECES && state.now() < until; ) {
    isMore = false;
    for (const work of [
      async () => hearGone(state, ctx),
      () => forgetNext(state, ctx),
      () => dropOne(state),
      () => fileNext(state, ctx),
    ]) {
      if (!(await work())) continue;
      isMore = true;
      pieces += 1;
    }
  }
  return { endedRows: pieces > 0 };
}
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function fileDue(state: HeldState): Instant | null {
  const dues = [forgetDue(state), dropDue(state), filingDue(state)].filter((due) => due !== null);
  return dues.length === 0 ? null : instantAt(Math.max(Math.min(...dues), 0), "millisecond");
}
