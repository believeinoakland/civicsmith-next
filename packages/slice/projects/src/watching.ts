// The watching of a project's work: whether it is watched, and the project's watches made to fit what its condition
// names, or ended. The watches are `slice/operations`'; the note that the work is watched stands here. A stop between
// the two leaves the note as it was, and the same act repeated goes on: the watches are stood up before it is noted, and
// stopped before the note is taken off.
import { documentsAt } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { type InvestigationSource, watchInvestigation, watchReader } from "@civicsmith/slice-operations";
import { PROJECTS_PAGE_MAX, TEXT_MAX } from "@civicsmith/slice-project-stances";
import { actsInOrder, type WatchId } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { actsOn, heldAt, lastOn, writeAct } from "./documents.ts";
import { actingIn, type Eyes } from "./eyes.ts";
import { isOpen } from "./life.ts";
import { needsHeld, objectiveHeld } from "./objective.ts";
import { sourcesNamed } from "./sources.ts";
import type { State } from "./state.ts";
import { accept, must, refuse, type Text, textOf } from "./values.ts";

/** Since when and by whom the work is watched, and what became of each source at the last act that fitted the watches;
 *  or `null` while it isn't watched. */
export function watchHeld(
  state: State,
  project: Id<string>,
): { readonly by: Actor; readonly at: Instant; readonly sources: readonly InvestigationSource[] } | null {
  const acts = actsOn(state, project, "watch");
  const last = acts.at(-1);
  if (last === undefined || last.word !== "on") return null;
  const begun = acts[acts.findLastIndex(({ word }) => word === "off") + 1] ?? last;
  return { by: begun.by, at: begun.at, sources: heldAt<"watched">(state, project, last).body.sources };
}
export const isWatched = (state: State, project: Id<string>): boolean => lastOn(state, project, "watch")?.word === "on";

type Noted = { readonly on: boolean; readonly why: Text | null; readonly sources: readonly InvestigationSource[] };
/** Notes that the work is watched, or no longer, where the last act there is still the one given. */
const noteWatch = (state: State, ctx: CallContext, project: Id<string>, watched: Noted, after: string | null) =>
  state.transact(ctx, project, (tx) => {
    if ((lastOn(state, project, "watch")?.act ?? null) !== after) return refuse("moved");
    // A project closed meanwhile ended its watching, or is about to.
    if (watched.on && !isOpen(state, project)) return refuse("project_closed");
    writeAct<"watched">(state, tx, ctx, project, { did: "watched", ...watched });
    return accept(true);
  });

/** Has the project's watches fit these documents, in the member's own call. A source that this member may not see is
 *  kept as it was told before: what became of it is not theirs to say. */
function fitted(state: State, ctx: CallContext, project: Id<string>, documents: readonly Id<string>[]) {
  const answer = watchInvestigation(state.given.operating, null, ctx, project, documents);
  if (!answer.ok) return answer;
  const before = watchHeld(state, project)?.sources ?? [];
  return accept(
    answer.value.map((source) =>
      "why" in source && source.why === "document_unknown"
        ? (before.find(({ document }) => document === source.document) ?? source)
        : source,
    ),
  );
}

/** Ends the project's watches that stand for its work's sake, and the watching of it. It is a member's own act that
 *  ends them, whose reason is kept with that act. A member who may no longer act for the project ends nothing. */
export function endWatching(state: State, ctx: CallContext, project: Id<string>, why: Text | null = null): void {
  for (let last = lastOn(state, project, "watch"); last?.word === "on"; last = lastOn(state, project, "watch")) {
    if (!fitted(state, ctx, project, []).ok) return;
    noteWatch(state, ctx, project, { on: false, why, sources: [] }, last.act);
  }
}

/** What the work's watches are made to fit: the sources that the condition names to the member who acts, and those it
 *  names with sight of everything, which stand though this member can't see them. */
const sourcesWatched = (state: State, ctx: CallContext, project: Id<string>) =>
  sourcesNamed(state, project, [state.whole(), ctx]);

/** Makes the watches fit the condition as it stands, while the work is watched, and returns whether it still is. The
 *  condition and the life are read again after
 *  the note, since whoever wrote either meanwhile may have fitted the watches to what stood then. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export async function fitWatches(state: State, ctx: CallContext, project: Id<string>): Promise<boolean> {
  while (isWatched(state, project)) {
    const last = lastOn(state, project, "watch");
    const condition = lastOn(state, project, "condition")?.act;
    if (needsHeld(state, project).length === 0 || !isOpen(state, project)) {
      endWatching(state, ctx, project);
      return false;
    }
    const sources = fitted(state, ctx, project, await sourcesWatched(state, ctx, project));
    if (!sources.ok) return false;
    const noted = noteWatch(state, ctx, project, { on: true, why: null, sources: sources.value }, last?.act ?? null);
    if (noted.ok && lastOn(state, project, "condition")?.act === condition && isOpen(state, project)) return true;
  }
  return false;
}

// ---- as it is shown ----

type SourceShown = C.Watched["sources"][number];
type NoWatch = Extract<InvestigationSource, { readonly why: string }>["why"];
/** Why no watch can stand for a source, whoever asks: facts of the document, told to whoever sees it. That a member
 *  stopped one is read of the watch itself, and that nobody saw the document says nothing to one who does. */
const OF_THE_DOCUMENT: ReadonlySet<NoWatch> = new Set(["no_public_address", "address_closed", "document_limited"]);

/** A watch, and whether it was stopped by the system, as where the condition named its source no longer. */
type WatchFound = { readonly watch: WatchId; readonly isBySystem: boolean };
/** The project's own watch of each address it ever watched, by the documents that came from there. */
function watchesOf(state: State, project: Id<string>): ReadonlyMap<Id<string>, WatchFound> {
  const { acts, capturing } = state.given;
  const found = new Map<Id<string>, WatchFound>();
  let after: string | null = null;
  do {
    const asked = { kinds: ["watch"], project, among: null, order: "newest", after, limit: 200 } as const;
    type Listed = { readonly called: string; readonly one: WatchFound };
    const page: { readonly items: readonly Listed[]; readonly next: string | null } = must(
      actsInOrder(acts, state.whole(), asked, ({ act, called, stopped }) => ({
        called,
        one: { watch: act as WatchId, isBySystem: stopped !== null && stopped.by === null },
      })),
      "the watches of a project",
    );
    for (const { called, one } of page.items)
      for (const document of documentsAt(capturing, called)) if (!found.has(document)) found.set(document, one);
    after = page.next;
  } while (after !== null);
  return found;
}
/** The watching as a reader is told it: every source the condition names now that they may see, each asked anew. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export async function watchedShown(eyes: Eyes): Promise<C.Watched | null> {
  const { state, ctx, project } = eyes;
  const held = watchHeld(state, project);
  if (held === null) return null;
  // One they may not see is answered as one not held: it is left out, and nothing says so.
  const seen = (await sourcesNamed(state, project, [ctx])).filter((document) => eyes.of(document) === "seen");
  const watches = watchesOf(state, project);
  const { seen: mayRead, standing } = watchReader(state.given.operating);
  const shown = (document: Id<string>): SourceShown => {
    const { watch, isBySystem } = watches.get(document) ?? { watch: null, isBySystem: false };
    const isRead = watch !== null && mayRead(ctx, watch);
    if (watch !== null && standing(watch)?.ended === false) return { document, watch: isRead ? watch : null };
    // One that ended since the condition named its source no longer is no choice of a member's.
    if (isRead && !isBySystem) return { document, why: "stopped_by_member" };
    const kept = held.sources.find((source) => source.document === document);
    return kept !== undefined && "why" in kept && OF_THE_DOCUMENT.has(kept.why) ? kept : { document, why: "not_yet" };
  };
  return {
    by: held.by,
    at: held.at,
    sources: seen.slice(0, PROJECTS_PAGE_MAX).map(shown),
    more: seen.length > PROJECTS_PAGE_MAX,
  };
}

/** The sources a member's own act on the condition answers: those that were tried and that they may see. */
export async function sourcesTold(eyes: Eyes): Promise<readonly InvestigationSource[] | null> {
  const watched = await watchedShown(eyes);
  return watched === null
    ? null
    : watched.sources.filter((source): source is InvestigationSource => !("why" in source && source.why === "not_yet"));
}

// ---- the act ----

/** Whether two answers of one source say the same: that a watch stands, whichever, or why none does. */
const isSame = (a: InvestigationSource, b: InvestigationSource): boolean =>
  ("why" in a ? a.why : "watched") === ("why" in b ? b.why : "watched");
const isUnchanged = (before: readonly InvestigationSource[], now: readonly InvestigationSource[]): boolean =>
  before.length === now.length &&
  now.every((source) => before.some((one) => one.document === source.document && isSame(one, source)));

export type WatchAsked = { readonly project: string; readonly watched: boolean; readonly reason: string };
export async function watchRun(state: State, ctx: CallContext, asked: WatchAsked) {
  const first = actingIn(state, ctx, asked.project);
  if (!first.ok) return first;
  const { project } = first.value;
  const why = textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  if (!asked.watched) {
    if (!isWatched(state, project)) return refuse("watch_unchanged");
    endWatching(state, ctx, project, why.value);
    return isWatched(state, project) ? lost(state, ctx, project) : accept({ watched: null });
  }
  for (;;) {
    if (!isOpen(state, project)) return refuse("project_closed");
    if (objectiveHeld(state, project) === null) return refuse("objective_missing");
    if (needsHeld(state, project).length === 0) return refuse("condition_missing");
    const last = lastOn(state, project, "watch");
    const condition = lastOn(state, project, "condition")?.act;
    const sources = fitted(state, ctx, project, await sourcesWatched(state, ctx, project));
    if (!sources.ok) return lost(state, ctx, project);
    const before = watchHeld(state, project);
    if (before !== null && isUnchanged(before.sources, sources.value)) return refuse("watch_unchanged");
    const noted = noteWatch(
      state,
      ctx,
      project,
      { on: true, why: why.value, sources: sources.value },
      last?.act ?? null,
    );
    if (!noted.ok) {
      // Closed before it was noted: the watches just stood up end with the project.
      if (noted.code === "project_closed" && !isWatched(state, project)) fitted(state, ctx, project, []);
      continue;
    }
    // Whoever wrote the condition or closed the project meanwhile saw no watching to end or to fit.
    if (lastOn(state, project, "condition")?.act !== condition || !isOpen(state, project))
      await fitWatches(state, ctx, project);
    return accept({ watched: await watchedShown(first.value) });
  }
}
/** Why the member may no longer act for the project, who could as the act began. */
function lost(state: State, ctx: CallContext, project: Id<string>) {
  const now = actingIn(state, ctx, project);
  if (now.ok) throw new TypeError("projects: the watches were refused to a member who may act");
  return now;
}
