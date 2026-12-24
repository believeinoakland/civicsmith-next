// What went for good while a litigation hold covered it, as each package's own feed says, made one form for the package
// that keeps the holds, which tells whoever is owed word of it. A package left out here is one whose removals nobody is
// told of.
import type { EveryProjectReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Actor, ExpungeGround } from "@civicsmith/kernel-store";
import type { RemovedUnderHoldSource } from "@civicsmith/slice-action";

/** One removal as a package tells it: whatever it names beside these is its own. */
type Told = {
  readonly project?: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly hold: "in_place" | "unknown";
} & ({ readonly at: Instant } | { readonly at: unknown; readonly when: Instant });
type Page<P> = { readonly next: P | null } & (
  | { readonly expunged: readonly Told[] }
  | { readonly removed: readonly Told[] }
);
type Feed<P> = (after: P | null, limit: number) => Page<P>;

const removedOf = (page: Page<unknown>, project: Id<string> | null) =>
  ("expunged" in page ? page.expunged : page.removed).map((one) => ({
    project: one.project ?? project,
    ground: one.ground,
    by: one.by,
    at: "when" in one ? one.when : one.at,
    hold: one.hold,
  }));

/** A feed of the whole team's. */
export const ofTeam =
  <P extends string | number>(feed: Feed<P>): RemovedUnderHoldSource =>
  (after, limit) => {
    const page = feed(after === null ? null : (JSON.parse(after) as P), limit);
    return { removed: removedOf(page, null), next: page.next === null ? null : JSON.stringify(page.next) };
  };

/** A feed that a package keeps for each project, gone through project by project. Its position holds how far each was
 *  read. */
export const ofProjects =
  <P extends string | number>(
    projects: EveryProjectReader,
    feed: (project: Id<string>) => Feed<P>,
  ): RemovedUnderHoldSource =>
  (after, limit) => {
    const read = new Map(after === null ? [] : (JSON.parse(after) as readonly (readonly [Id<string>, P])[]));
    for (const project of projects()) {
      const page = feed(project)(read.get(project) ?? null, limit);
      const removed = removedOf(page, project);
      if (removed.length === 0 || page.next === null) continue;
      return { removed, next: JSON.stringify([...read.set(project, page.next)]) };
    }
    return { removed: [], next: after };
  };
