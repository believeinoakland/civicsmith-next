// The consumer `capture-derive`: it takes what fell due, makes it, judges links, reads folders and removes the files
// that no copy is any longer. Each piece says for itself what of it is left, so a run that is cut off leaves nothing to
// mend.
import { armCapture } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { make } from "./derive.ts";
import { clearFiles, filesWait } from "./files.ts";
import { foldersWait, readFolder } from "./folders.ts";
import { isJudgingOwed, judgeNext } from "./judging.ts";
import { claimNext, isFeedAhead, takeFeed } from "./making.ts";
import type { State } from "./state.ts";
import { MAKING } from "./tables.ts";
import { must } from "./values.ts";

/** How much of each kind of work one run does. */
const DOCUMENTS = 25;
const JUDGED = 40;
const FOLDERS = 3;

function makingWaits(state: State): string | null {
  const [row] = state.rows(
    sql`SELECT min(coalesce(until, '')) AS until FROM ${MAKING} WHERE state IN ('due', 'claimed')`,
  );
  return row?.until == null ? null : String(row.until);
}
/** The instant from which there is something to do, asked of the tables each time. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function wakeOf(state: State, now: Instant): Instant | null {
  if (isFeedAhead(state) || isJudgingOwed(state)) return now;
  const waits = [makingWaits(state), foldersWait(state), filesWait(state)].filter((one) => one !== null).sort();
  const [first] = waits;
  return first === undefined ? null : first < now ? now : (first as Instant);
}

export const deriveConsumer = (state: State): ConsumerSpec => ({
  name: "capture-derive",
  // After the consumers of `intake/gathering`, which bring a page's parts in.
  phase: must(parsePhase(4), "the phase"),
  wake: (now) => wakeOf(state, now),
  due: (now) => wakeOf(state, now),
  holdsItself: false,
  async run(ctx) {
    let done = 0;
    while (takeFeed(state)) done += 1;
    for (let i = 0; i < DOCUMENTS; i += 1) {
      const claim = claimNext(state);
      if (claim === null) break;
      await make(state, ctx, claim);
      done += 1;
    }
    let judged = 0;
    while (judged < JUDGED && judgeNext(state, ctx)) judged += 1;
    let read = 0;
    while (read < FOLDERS && (await readFolder(state, ctx))) read += 1;
    const isCleared = await clearFiles(state);
    if (judged > 0) await armCapture(state.given.capturing);
    return { endedRows: done + judged + read > 0 || isCleared };
  },
});
