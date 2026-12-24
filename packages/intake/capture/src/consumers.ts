// What hangs on the alarm: four consumers, each a list of steps. A step says when it next wants to run, asked afresh
// of its own rows each time, and does a bounded piece of what is due. One that fails stops no other: it is put off, a
// little longer each time, so that its wake moves on and the scheduler doesn't hold the rest back with it.
import { compareInstants, type Instant, instantAt, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, DUE_GRACE_MILLISECONDS, parsePhase } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { nextRequest, workRequests } from "./advance.ts";
import { nextArchive } from "./archives.ts";
import { clearFiles, nextClear } from "./clear.ts";
import { markDue, nextDue, workDue } from "./derive.ts";
import { clearGone, nextGone } from "./expunge.ts";
import { nextFolder, workFolders } from "./frontier.ts";
import { documentId } from "./ids.ts";
import { nextFiles, workFiles } from "./keep.ts";
import { CLEARS, CONTINUES, DERIVES, UNPACKS } from "./names.ts";
import { nextLook, workLooks } from "./outcomes.ts";
import { remove } from "./rows.ts";
import { keep, State } from "./state.ts";
import { KEPT } from "./tables.ts";
import { workArchives } from "./unpack.ts";
import { dropUploads, nextUpload } from "./uploads.ts";
import { accept, must } from "./values.ts";

/** One step of a consumer's. */
type Step = {
  readonly name: string;
  /** The instant from which it wants to run, or `null` while nothing of it is due. A row that can't move is not in it. */
  readonly next: (state: State, now: Instant) => Instant | null;
  /** Does some of what is due, the longest waiting first, beginning nothing after `until`, in milliseconds by the clock
   *  (but for the files of an archive that the archive worker cuts, `unpack.ts`), and never more than a batch of its
   *  own, since the clock may stand still. Answers whether any row was ended. */
  readonly work: (state: State, ctx: CallContext, until: number) => Promise<boolean>;
};

/** Requests end before the packages that wait for them are run: a later phase reads what this one ended. */
const CONTINUE: readonly Step[] = [
  { name: "requests", next: nextRequest, work: workRequests },
  { name: "looks", next: nextLook, work: workLooks },
  { name: "files", next: nextFiles, work: workFiles },
];
const DERIVE: readonly Step[] = [
  { name: "made", next: nextDue, work: workDue },
  { name: "folders", next: nextFolder, work: workFolders },
];
const CLEAR: readonly Step[] = [
  { name: "uploads", next: nextUpload, work: dropUploads },
  { name: "gone", next: nextGone, work: clearGone },
  { name: "cleared", next: nextClear, work: clearFiles },
];

/** Apart from the rest, since the archive worker may take minutes over one archive. */
const UNPACK: readonly Step[] = [{ name: "archives", next: nextArchive, work: workArchives }];

/** How long one step begins new work for: with three in a consumer, well within what an alarm may run. */
const STEP_MS = 20_000;
const MINUTE = 60_000;
/** How long a step that failed is put off at most. */
const LONGEST = 60 * MINUTE;

const putOff = (name: string) => `put off: ${name}`;
type PutOff = { readonly times: number; readonly until: Instant | null };
function heldBack(state: State, step: Step): PutOff {
  const [times = "0", until = ""] = (state.kept(putOff(step.name)) ?? "").split(" ");
  const read = parseInstant(until);
  return { times: Number(times), until: read.ok ? read.value : null };
}
/** When a step may next run: when it wants to, but not before what it was put off to. */
function wants(state: State, step: Step, now: Instant): Instant | null {
  const next = step.next(state, now);
  const { until } = next === null ? { until: null } : heldBack(state, step);
  return next !== null && until !== null && compareInstants(until, next) > 0 ? until : next;
}
const earliest = (all: readonly (Instant | null)[]): Instant | null =>
  all.reduce((first, one) => (one !== null && (first === null || compareInstants(one, first) < 0) ? one : first), null);

/** Runs each step that is due. What a step threw is thrown at the end, when the others have run, for the scheduler to
 *  tell of under the consumer's name. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
async function runSteps(state: State, ctx: CallContext, steps: readonly Step[]): Promise<{ endedRows: boolean }> {
  const failed: unknown[] = [];
  let endedRows = false;
  for (const step of steps) {
    try {
      const due = wants(state, step, state.instant());
      if (due === null || Date.parse(due) > state.now() + DUE_GRACE_MILLISECONDS) continue;
      endedRows = (await step.work(state, ctx, state.now() + STEP_MS)) || endedRows;
      if (heldBack(state, step).times > 0)
        state.transact(null, (tx) => accept(remove(tx, KEPT, { name: putOff(step.name) })));
    } catch (error) {
      failed.push(error);
      const times = heldBack(state, step).times + 1;
      const until = instantAt(state.now() + Math.min(MINUTE * 2 ** (times - 1), LONGEST), "millisecond");
      state.transact(null, (tx) => accept(keep(tx, putOff(step.name), `${times} ${until}`)));
    }
  }
  if (failed.length > 0) throw failed.length === 1 ? failed[0] : new AggregateError(failed, "capture: steps failed");
  return { endedRows };
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const consumer = (
  state: State,
  { name, phase }: { readonly name: string; readonly phase: number },
  steps: readonly Step[],
): ConsumerSpec => {
  const next = (now: Instant) => earliest(steps.map((step) => wants(state, step, now)));
  return {
    name,
    phase: must(parsePhase(phase), "the phase"),
    wake: next,
    due: next,
    run: (ctx) => runSteps(state, ctx, steps),
    holdsItself: false,
  };
};
export const consumers = (state: State): readonly ConsumerSpec[] => [
  consumer(state, CONTINUES, CONTINUE),
  consumer(state, DERIVES, DERIVE),
  consumer(state, CLEARS, CLEAR),
  consumer(state, UNPACKS, UNPACK),
];

/** Marks what waits on the use of these documents' files due. It arms nothing: the caller's own work, or the alarm's
 *  watch, finds the wake. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export const useJudged: typeof C.useJudged = (handle, documents) => {
  const state = State.of(handle);
  state.transact(null, (tx) => {
    for (const one of documents) {
      const document = documentId(one);
      if (document !== null) markDue(tx, state, document);
    }
    return accept(true);
  });
};
