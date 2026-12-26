// What is said of an address that a watch and a follow both look at.
import assert from "node:assert/strict";
import { test } from "node:test";
import { watchedByAny } from "../src/watched.ts";

// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
test("an address is watched without change where one reader says so and none saw a change", () => {
  const all = [true, false, null];
  const said = all.map((one) =>
    all.map((other) =>
      watchedByAny(
        () => one,
        () => other,
      )("https://a.example.org/", "2026-12-01T00:00:00Z" as never, "2026-12-02T00:00:00Z" as never),
    ),
  );
  assert.deepEqual(said, [
    [true, false, true],
    [false, false, false],
    [true, false, null],
  ]);
});
