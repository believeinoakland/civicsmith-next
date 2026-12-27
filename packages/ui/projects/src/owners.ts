// Who owns a project, and whether any of its owners is still an active member, for Projects and Project alike.

import { type Ask, each, look, type Reading, refreshed } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** Who takes part, with what is known of each owner. */
export type WhoWith = {
  readonly given: Answer<"participants">;
  readonly each: readonly Reading<Answer<"memberFacts">>[];
};
export const askWho = (project: string): Ask<WhoWith> =>
  each(refreshed(look(OPS.participants, { project })), (all) =>
    all.filter(({ owner }) => owner).map(({ member }) => look(OPS.memberFacts, { member })),
  );

/** Whether an owner is still an active member; `null` where that isn't known. */
export const isActive = ({ each: facts }: WhoWith, member: string): boolean | null =>
  facts.flatMap((one) => (one.is === "read" ? [one.value] : [])).find((one) => one.member === member)?.active ?? null;

/** Whether it is known that no owner is active, each having been looked up. */
// canon:vabm8t — The rescue needs every owner inactive, never just one
export const isOwnerless = (who: WhoWith): boolean =>
  who.given.filter(({ owner }) => owner).every(({ member }) => isActive(who, member) === false);
