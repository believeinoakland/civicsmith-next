// What other packages ask of holds, each an answer of the one judge (`reach.ts`) read for that asker: anything at all
// covers what would be removed; for what is published, only what a hold names counts, and a hold on that very case.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { anyStands } from "./held.ts";
import { type Reached, reaching } from "./reach.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What can't be read is said to be so, and never read as "none". */
const orUntold = <T>(ask: () => T): T | null => {
  try {
    return ask();
  } catch {
    return null;
  }
};

// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const holdCheck: typeof C.holdCheck = (handle) => {
  const state = State.of(handle);
  return (target) =>
    Promise.resolve(
      orUntold(() => (target.form === "whole" ? anyStands(state) : reaching(state)(target.bundle).length > 0)),
    );
};

/** Whether what reaches these things stops an edition of that case, and keeps what is written over of its draft: a hold
 *  that names one of them, or is on that very case. One that only keeps a thing does neither. */
function stopped(all: readonly Reached[], of: string | null): boolean | null {
  if (all.some(({ how, hold: { on } }) => how === "named" || (of !== null && "case" in on && on.case === of)))
    return true;
  return all.some(({ how }) => how === "untold") ? null : false;
}
export const publicationHeld: typeof C.publicationHeld = (handle, project, of) =>
  orUntold(() => stopped(reaching(State.of(handle))(project), of));

export const publishingHeld: typeof C.publishingHeld = (handle) => {
  const state = State.of(handle);
  return ({ project, case: of, carries }) =>
    orUntold(() => stopped([...new Set<Id<string>>([project, ...carries])].flatMap(reaching(state)), of));
};

export const registerBundleAction: typeof C.registerBundleAction = (handle, name, source) => {
  const { bundleActions, hasBegun } = State.of(handle);
  if (hasBegun || bundleActions.has(name)) return refuse("source_taken");
  bundleActions.set(name, source);
  return accept(true);
};
