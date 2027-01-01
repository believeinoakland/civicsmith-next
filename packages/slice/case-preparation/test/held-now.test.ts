// By which prepared case a held finding stands now: the table of `held-now.ts`, every state of its own case against every one
// of the last that was prepared for the same edition.
import assert from "node:assert/strict";
import { test } from "node:test";
import { workersSuite } from "@civicsmith/workers-test";
import type { HeldState } from "../contract.ts";
import { standsBy } from "../src/held-now.ts";

workersSuite(new URL("./workers/held-now.cases.ts", import.meta.url));

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
test("a later prepared case stands in for one that is void, and only where it has the finding and isn't void itself", () => {
  const states: readonly HeldState["is"][] = ["held", "undetermined", "published", "void"];
  const stands = states.map((own) => [
    own,
    standsBy(own, null),
    ...states.flatMap((later) => [true, false].map((holds) => standsBy(own, { stands: later, holds }))),
  ]);
  const own = (by: HeldState["is"]) => [by, ...Array.from({ length: 9 }, () => "own")];
  assert.deepEqual(stands, [
    own("held"),
    own("undetermined"),
    own("published"),
    ["void", "own", "later", "own", "later", "own", "later", "own", "own", "own"],
  ]);
});
