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

const isOnCase = ({ hold }: Reached, of: string): boolean => "case" in hold.on && hold.on.case === of;
const stopsPublishing = (one: Reached, of: string | null): boolean =>
  one.how === "named" || (of !== null && isOnCase(one, of));

export const publicationHeld: typeof C.publicationHeld = (handle, project, of) =>
  orUntold(() => reaching(State.of(handle))(project).some((one) => stopsPublishing(one, of)));

export const publishingHeld: typeof C.publishingHeld = (handle) => {
  const state = State.of(handle);
  return ({ project, case: of, carries }) =>
    orUntold(() => {
      const reached = [...new Set<Id<string>>([project, ...carries])].map(reaching(state));
      if (reached.some((all) => all.some((one) => stopsPublishing(one, of)))) return true;
      return reached.some((all) => all.some(({ how }) => how === "untold")) ? null : false;
    });
};

export const registerBundleAction: typeof C.registerBundleAction = (handle, name, source) => {
  const { bundleActions, hasBegun } = State.of(handle);
  if (hasBegun || bundleActions.has(name)) return refuse("source_taken");
  bundleActions.set(name, source);
  return accept(true);
};
