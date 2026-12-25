// The one consumer: it removes what was kept under a litigation hold that covers it no more, where the release was not
// told. What there is to do is read from the versions kept, so a run stopped at any instant begins again there.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { freeKept, hasFree } from "./keeping.ts";
import { must } from "./outcome.ts";
import type { DraftsState } from "./state.ts";

const PHASE = must(parsePhase(4), "the consumer's phase");

/** The moment from which there is work: now, where anything is kept that no hold covers; else none. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
const workFrom = (state: DraftsState, now: Instant): Instant | null =>
  // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
  state.given.projects().some((project) => hasFree(state.shelf(project))) ? now : null;

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const keptVersionsGoing = (state: DraftsState): ConsumerSpec => ({
  name: "kept-versions",
  phase: PHASE,
  wake: (now) => workFrom(state, now),
  due: (now) => workFrom(state, now),
  run: async () => {
    let endedRows = false;
    for (const project of state.given.projects()) if (freeKept(state.shelf(project))) endedRows = true;
    return { endedRows };
  },
  holdsItself: false,
});
