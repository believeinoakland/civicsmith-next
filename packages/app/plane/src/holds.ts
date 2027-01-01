// What litigation holds are given of the packages around them: which cases a call may see, whose matter alone a project is,
// and what the store, and the package of published cases, tell of removals that went on while a hold stood.

import type { HiddenReader, JoinedSinceReader, OwnMatterReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type PackageStore, removedWhileHeld } from "@civicsmith/kernel-store";
import { type Preparing, preparedCaseSeen } from "@civicsmith/slice-case-preparation";
import { actionOfFiling, type Filings, textsOfAction } from "@civicsmith/slice-filings";
import type { CaseReader, RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { PublishedPosition } from "@civicsmith/slice-public-docket";
import { type Publication, publishedCases, publishedRemovedUnderHold } from "@civicsmith/slice-publication";

// ---- the cases ----

const CASES = 200;
/** A published case is the whole team's to see; one only prepared, its project's. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const casesOf =
  (publication: Publication, preparing: Preparing): CaseReader =>
  (ctx, project, id) => {
    if (typeof project !== "string" || typeof id !== "string") return null;
    const of = project as Id<string>;
    for (let after: Parameters<typeof publishedCases>[2] = null; ; ) {
      const { items, next } = publishedCases(publication, of, after, CASES);
      const found = items.find((one) => one.case === id);
      if (found !== undefined) return { case: found.case, project: of, title: found.title };
      if (next === null) return preparedCaseSeen(preparing, ctx, project, id);
      after = next;
    }
  };

// ---- whose alone a project is ----

/** What tells whose matter a project is: whether it is its creator's own; whether it is hidden, and since when; who owns
 *  it, and since when they take part; whether anything of it is published, or was let out; and what of it others saw. */
export type AloneGiven = {
  readonly ownMatter: OwnMatterReader;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly joinedSince: JoinedSinceReader;
  readonly isPublished: (project: Id<string>) => boolean;
  /** Whether a copy of a draft in it was ever let out for review. */
  readonly isLetOut: (project: Id<string>) => boolean;
  /** Whether others saw a thing of it: one that came by the inbox, before it was anybody's, or a text that was sent. */
  readonly isSeenByOthers: (thing: Id<string>) => boolean;
};
/** The one member who ever could see into a project, and some things of it, or `null` where there were others, or that
 *  can't be told. It is hidden since the instant at which its creator joined it, by making it, so that nobody saw it before. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const aloneIn =
  ({ ownMatter, hidden, owners, joinedSince, isPublished, isLetOut, isSeenByOthers }: AloneGiven) =>
  (project: Id<string>, things: readonly Id<string>[]): Actor | null => {
    const [owner, ...more] = owners(project)?.owners ?? [];
    if (owner === undefined || more.length > 0 || !ownMatter(project) || isPublished(project)) return null;
    if (isLetOut(project) || things.some(isSeenByOthers)) return null;
    const since = hidden(project);
    const isSinceMade = since?.hidden === true && since.lastHidden !== null;
    return isSinceMade && since.lastHidden === joinedSince(project, owner) ? owner : null;
  };
/** Whether a project has a published case. */
export const hasPublished =
  (publication: Publication) =>
  (project: Id<string>): boolean =>
    publishedCases(publication, project, null, 1).items.length > 0;

/** Whether a bundle is a text that was sent, which whoever it went to has read. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function wasTextSent(filings: Filings, ctx: CallContext, bundle: Id<string>): boolean {
  const action = actionOfFiling(filings, bundle);
  return (
    action !== null && textsOfAction(filings, ctx, action).some(({ text, sent }) => text === bundle && sent !== null)
  );
}

// ---- what was removed while a hold stood ----

/** The store's own feed of it, of every package's removals, as litigation holds read one. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removedFrom =
  (store: PackageStore): RemovedUnderHoldSource =>
  (after, limit) => {
    const from = after === null ? 0 : Number(after);
    const { removed, next } = removedWhileHeld(store, from, limit);
    return {
      removed: removed.map(({ project, about, ground, by, at, isLocked }) => {
        const [over = project, ...also] = about as readonly Id<string>[];
        // The store says that a hold stood, or may have; which it was is found by what each is on.
        const known = { over, also, project, by, at, isLocked, hold: "unknown" } as const;
        return { ...known, ground: ground ?? "confidential" };
      }),
      next: removed.length === 0 ? after : String(next),
    };
  };

/** What was published and deleted for cause. It names a deletion by the key that signed it, and is asked of no one thing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const publishedRemoved =
  (publication: Publication): RemovedUnderHoldSource =>
  (after, limit) => {
    const { removed, next } = publishedRemovedUnderHold(publication, after as PublishedPosition | null, limit);
    return {
      removed: removed.map(({ project, ground, by, at, hold }) => ({ over: null, project, ground, by, at, hold })),
      next: next ?? after,
    };
  };
