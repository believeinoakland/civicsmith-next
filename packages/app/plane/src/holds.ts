// What litigation holds are given of the packages around them: which cases a call may see, whose matter alone a project is,
// and what the store, and the package of published cases, tell of removals that went on while a hold stood.

import type { HiddenReader, JoinedSinceReader, OwnMatterReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageStore, removedWhileHeld } from "@civicsmith/kernel-store";
import { type Preparing, preparedCaseSeen } from "@civicsmith/slice-case-preparation";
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
      if (found !== undefined) return { case: found.case, project: of };
      if (next === null) return preparedCaseSeen(preparing, ctx, project, id);
      after = next;
    }
  };

// ---- whose alone a project is ----

/** What tells whose matter a project is: whether it is its creator's own; whether it is hidden, and since when; who owns
 *  it, and since when they take part; whether anything of it is published; and what of it others saw before. */
export type AloneGiven = {
  readonly ownMatter: OwnMatterReader;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly joinedSince: JoinedSinceReader;
  readonly isPublished: (project: Id<string>) => boolean;
  /** Whether a thing came by the inbox, where others could see it before it was anybody's. */
  readonly cameToAll: (thing: Id<string>) => boolean;
};
/** The one member who ever could see into a project, and some things of it, or `null` where there were others, or that
 *  can't be told. It is  hidden since the instant at which its creator joined it, by making it, so that nobody saw it before. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const aloneIn =
  ({ ownMatter, hidden, owners, joinedSince, isPublished, cameToAll }: AloneGiven) =>
  (project: Id<string>, things: readonly Id<string>[]): Actor | null => {
    const [owner, ...more] = owners(project)?.owners ?? [];
    if (owner === undefined || more.length > 0 || !ownMatter(project) || isPublished(project)) return null;
    if (things.some(cameToAll)) return null;
    const since = hidden(project);
    const isSinceMade = since?.hidden === true && since.lastHidden !== null;
    return isSinceMade && since.lastHidden === joinedSince(project, owner) ? owner : null;
  };
/** Whether a project has a published case. */
export const hasPublished =
  (publication: Publication) =>
  (project: Id<string>): boolean =>
    publishedCases(publication, project, null, 1).items.length > 0;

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
