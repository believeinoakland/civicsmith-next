// The stake declared in a project's matter, shown at the public door once the project has published: as it is declared,
// and again by `project-stakes` where that word was lost.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { showMatterStake } from "@civicsmith/slice-public-read";
import { hasPublished } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type DueProject, inOrderOfWork, keepAt, keptAt } from "./kept.ts";
import { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const PROJECTS_AT_ONCE = 50;
const HOUR = 60 * 60_000;
/** What is kept of a stake once it was shown: since when it is declared so, and whether there is one, since the words of
 *  one may be expunged and its instant stand. */
const markOf = ({ stake, since }: { readonly stake: string | null; readonly since: Instant | null }): string =>
  `${stake === null ? "none" : "declared"} ${since}`;

/** Has the door show the stake as it is declared now, and answers its mark. */
function shown(state: State, project: Id<string>) {
  const declared = state.given.stake(project);
  if (declared === null) return refuse("stake_unread");
  const { stake, since } = declared;
  const says = stake === null || since === null ? null : { says: stake, since };
  const done = showMatterStake(state.given.publicRead, project, says);
  return done.ok ? accept(markOf(declared)) : done;
}
export const showStake: typeof C.showStake = (projects, project) => {
  const done = shown(State.of(projects), project);
  return done.ok ? accept(true) : done;
};

/** Shows it and notes which it was, so that the consumer leaves it alone until it is declared anew. */
function showAndNote(state: State, project: Id<string>): void {
  const done = shown(state, project);
  if (!done.ok) return;
  state.transact(state.whole(), project, (tx) => {
    keepAt(tx, project, "stake", done.value);
    return accept(true);
  });
}
export const stakeWatcher: typeof C.stakeWatcher = (projects) => {
  const state = State.of(projects);
  return async (project) => showAndNote(state, project);
};

/** The projects that published and whose stake was declared, or cleared, since it was last shown. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function due(state: State, now: Instant): readonly DueProject[] {
  return state.given.everyProject().flatMap((project) => {
    const declared = state.given.stake(project);
    if (declared === null || keptAt(state, project, "stake") === markOf(declared)) return [];
    return hasPublished(state.given.publication, project) ? [{ project, since: declared.since ?? now }] : [];
  });
}
export function stakesConsumer(state: State): ConsumerSpec {
  const isDue = (now: Instant) => (due(state, now).length > 0 ? now : null);
  return {
    name: "project-stakes",
    phase: must(parsePhase(8), "a phase"),
    wake: isDue,
    due: isDue,
    holdsItself: false,
    run: async () => {
      const now = state.instant();
      const batch = inOrderOfWork(state, due(state, now), now, HOUR, PROJECTS_AT_ONCE);
      for (const project of batch) showAndNote(state, project);
      return { endedRows: batch.length > 0 };
    },
  };
}
