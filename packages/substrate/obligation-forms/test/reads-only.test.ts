// Which of the projects by which readers are told apart somebody is in who only reads one of them.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import { projectsIn } from "../contract.ts";

const OPEN = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
const OWN = "PROJ-2026-bbbbbbbbbbbbbbbb" as Id<string>;
const OTHER = "PROJ-2026-cccccccccccccccc" as Id<string>;

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("an administrator reads a duty as whoever is outside the projects that they haven't joined", () => {
  const of = { projects: [OPEN, OWN, OTHER] };
  const sight = { projects: [OPEN, OWN] };
  assert.deepEqual(projectsIn(of, sight), [OPEN, OWN]);
  assert.deepEqual(projectsIn(of, { ...sight, readsOnly: [OPEN] }), [OWN]);
  // What is kept away counts as it did, and takes the other project of the same paper with it.
  const kept = { projects: [OPEN, OWN], readsOnly: [OPEN], keptAway: [OTHER] };
  assert.deepEqual(projectsIn({ ...of, joint: [[OWN, OTHER]] }, kept), []);
  assert.deepEqual(projectsIn(of, { projects: "all" }), [OPEN, OWN, OTHER]);
});
