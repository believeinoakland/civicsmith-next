// Whose matter alone a project has been since it was made, by which what its owner removes there goes for good.
import assert from "node:assert/strict";
import test from "node:test";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { type AloneGiven, aloneIn } from "../src/holds.ts";

const [MADE, LATER] = ["2026-12-01T10:00:00.000Z", "2026-12-09T10:00:00.000Z"] as readonly string[] as Instant[];
const PROJECT = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
const ann = "ann" as Actor;
const alone = (more: Partial<AloneGiven> = {}) =>
  aloneIn({
    ownMatter: () => true,
    hidden: () => ({ hidden: true, lastHidden: MADE as Instant }),
    owners: () => ({ owners: [ann], active: [ann] }),
    joinedSince: () => MADE as Instant,
    isPublished: () => false,
    isLetOut: () => false,
    isSeenByOthers: () => false,
    ...more,
  })(PROJECT, [PROJECT]);

// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
test("a project is one member's alone only where nobody else could ever see into it, and what can't be told is no", () => {
  assert.equal(alone(), ann);
  assert.equal(alone({ hidden: () => ({ hidden: true, lastHidden: LATER as Instant }) }), null, "hidden later");
  assert.equal(alone({ hidden: () => ({ hidden: false, lastHidden: MADE as Instant }) }), null, "opened since");
  assert.equal(alone({ ownMatter: () => false }), null, "joined by another");
  assert.equal(alone({ isPublished: () => true }), null, "with a case published");
  assert.equal(alone({ isLetOut: () => true }), null, "with a copy let out for review");
  assert.equal(alone({ isSeenByOthers: () => true }), null, "with a thing that others saw");
  // The reader of a member's own matter says yes of an id that names no project.
  assert.equal(alone({ owners: () => null, hidden: () => null, joinedSince: () => null }), null, "no such project");
});
