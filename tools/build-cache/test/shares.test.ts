// How a large run is shared out over machines.

import assert from "node:assert/strict";
import { test } from "node:test";
import { sharesOf } from "../src/shares.ts";
import { checkout, manifest } from "./support.ts";

test("a small run stays on one machine, and a large one is shared out with each task in one share and the type checks together", (t) => {
  const names = Array.from({ length: 30 }, (_, at) => `p${at}`);
  const files = Object.fromEntries(
    names.flatMap((name, at) => [
      [`packages/y/${name}/package.json`, manifest(name, [], "node -e 0")],
      [`packages/y/${name}/test/${name}.test.ts`, `// ${"x".repeat(at * 10_000)}\n`],
    ]),
  );
  const root = checkout(t, files);
  const tasksOf = (some: readonly string[]) =>
    some.flatMap((name) =>
      ["typecheck", "test"].map((task) => ({
        taskId: `@civicsmith/${name}#${task}`,
        package: `@civicsmith/${name}`,
        task,
      })),
    );
  assert.equal(sharesOf(root, tasksOf(names.slice(0, 2))).length, 1);
  const shares = sharesOf(root, tasksOf(names));
  assert.equal(shares.length, 4);
  const all = tasksOf(names).map(({ taskId }) => taskId);
  assert.deepEqual(shares.flat().sort(), all.sort());
  assert.equal(shares.filter((share) => share.some((task) => task.endsWith("#typecheck"))).length, 1);
});
