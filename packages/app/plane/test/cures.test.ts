// What the weekly list of members' work is told of the cures of a breach.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { DeterminationsChanged } from "@civicsmith/slice-determinations";
import { curesWorked } from "../src/cures.ts";

// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
test("a cure linked or ended is a member's work in its project, each its own line, and nothing else told is", () => {
  const told = ["determined", "cured", "cure_moved", "cure_ended", "expunged"].map(
    (did, i) =>
      ({ position: i + 1, determination: "one", project: "a project", did, at: "2026-12-01T00:00:00Z" }) as never,
  ) as readonly DeterminationsChanged[];
  const list = curesWorked((after, limit) => told.slice(Number(after ?? 0), Number(after ?? 0) + limit));
  const lines = list(1 as never, 4);
  assert.deepEqual(
    lines.map(({ position, project, byMember }) => [position, project, byMember]),
    [
      [2, "a project", true],
      [3, "a project", false],
      [4, "a project", true],
      [5, "a project", false],
    ],
  );
  assert.equal(new Set(lines.map(({ row }) => row)).size, 4);
});
