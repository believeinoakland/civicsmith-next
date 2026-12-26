// What a project begun from another is brought of this package: the selection, then the milestones, each in one commit.
// Given again, it passes over whatever was brought or named here before, so it goes on where it stopped.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type StayedBehind, stancesNow } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { Waited } from "./acts.ts";
import { actsOf, unlinkableNow } from "./documents.ts";
import { type Eyes, Left, takingPart } from "./eyes.ts";
import { keyOf, milestonesFrom, selectedFrom, thingOf, waitedKey } from "./folds.ts";
import { MILESTONES_MAX, Milestones, writeMilestone } from "./milestones.ts";
import { chosenShown, SELECTION_MAX, seenIn, uncitable, writeChange } from "./selection.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** Both projects as the caller sees them: they must own the one and have joined the other. */
function both(state: State, ctx: CallContext, project: string, from: string) {
  const into = takingPart(state, ctx, project);
  if (!into.ok) return into;
  const { acts } = into.value.gate;
  if (!acts.may || !acts.owns) return refuse("not_an_owner");
  const of = takingPart(state, ctx, from);
  return of.ok ? accept({ into: into.value, of: of.value }) : of;
}
/** What the selection of the one holds that the other never named, the newest first, and whether any more of it is there
 *  no longer. */
function toBring({ into, of }: { readonly into: Eyes; readonly of: Eyes }, left: Left) {
  const { last } = selectedFrom(actsOf(into.state, into.project, "project_selection"));
  const all = chosenShown(of, left)
    .map(({ make }) => make())
    .filter(({ selected }) => !last.has(keyOf(selected)));
  const there: readonly C.Selected[] = all.filter(({ gone }) => !gone).map(({ selected }) => selected);
  return { there, anyGone: there.length < all.length };
}

// canon:8q1yq0 — A fork does not disclose the original
export const bringJournal: typeof C.bringJournal = async (joining, ctx, project, from, reason) => {
  const state = State.joining(joining);
  const why = { words: reason, drafted: null };
  const before = both(state, ctx, project, from);
  if (!before.ok) return before;
  const absent = new Set((await uncitable(state, ctx, toBring(before.value, new Left()).there)).map(keyOf));
  const left = new Left();
  const stayed = new Set<StayedBehind>();
  let noRoom = false;
  // Nothing can be named here that only the other project reaches, as what its members told it, or that was retired.
  const now = both(state, ctx, project, from);
  if (!now.ok) return now;
  const waited = new Milestones(now.value.of).inOrder().flatMap((one) => one.waitsFor.map(waitedKey));
  const seen = waited.filter((one) => now.value.of.of(one) === "seen");
  const named = [...toBring(now.value, new Left()).there.map(thingOf), ...seen];
  const unlinked = unlinkableNow(state, ctx, now.value.into.project, named);

  const selection = state.transact(project, ctx, (tx) => {
    const again = both(state, ctx, project, from);
    if (!again.ok) return again;
    const { into } = again.value;
    const held = seenIn(into, selectedFrom(actsOf(state, project, "project_selection")).held);
    const { there, anyGone } = toBring(again.value, left);
    const all = there.filter((one) => !absent.has(keyOf(one)) && !unlinked.has(thingOf(one)));
    if (anyGone || all.length < there.length) stayed.add("selected");
    const add = all.slice(0, Math.max(0, SELECTION_MAX.held - held));
    if (add.length < all.length) noRoom = true;
    const written = writeChange(state, tx, into, { add, remove: [], why, undid: null });
    if (written.ok) return accept(true);
    if (written.code === "too_many") return written;
    throw new TypeError("project-journal: what is brought can't be named here, though it was asked");
  });
  // More than the record holds of a project with what is withheld from the owner: none of it is brought.
  if (!selection.ok) {
    if (selection.code !== "too_many") return selection;
    noRoom = true;
  }

  // canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
  const milestones = state.transact(project, ctx, (tx) => {
    const again = both(state, ctx, project, from);
    if (!again.ok) return again;
    const { into, of } = again.value;
    const there = milestonesFrom(actsOf(state, project, "project_milestones"));
    const drawn = new Set(
      stancesNow(state.given.stances, project, null).flatMap((one) => (one.state === "left" ? [] : [one.question])),
    );
    let room = MILESTONES_MAX.standing - [...there.values()].filter(({ off }) => !off).length;
    // A milestone keeps the name it was drawn, so that one brought once is known, though it was taken off here since.
    for (const one of new Milestones(of).inOrder().filter(({ off }) => !off)) {
      const shown = one.waitsFor.filter((item) => left.shows(of.waited(item)));
      const brought = there.get(one.milestone);
      if (brought !== undefined) {
        const came = new Set([...brought.waitsFor, ...brought.takenOff.map(({ item }) => item)].map(waitedKey));
        if (shown.some((item) => !came.has(waitedKey(item)))) stayed.add("waits_for");
        continue;
      }
      const waitsFor = shown.filter((item: Waited) => {
        if (of.waited(item) !== "seen") return false;
        return !("question" in item) || (drawn.has(item.question as never) && !unlinked.has(item.question));
      });
      if (waitsFor.length === 0) {
        stayed.add("milestone");
        continue;
      }
      if (room <= 0) {
        noRoom = true;
        continue;
      }
      room -= 1;
      const { milestone, name, day } = one;
      const set = { did: "milestone_set", milestone, name, day, waitsFor, takenOff: [], reason: why } as const;
      if (!writeMilestone(state, tx, into, set).ok) {
        noRoom = true;
        room = 0;
      } else if (waitsFor.length < shown.length) stayed.add("waits_for");
    }
    return accept(true);
  });
  if (!milestones.ok) return milestones;
  return accept({ withheld: left.any, noRoom, stayed: [...stayed] });
};
