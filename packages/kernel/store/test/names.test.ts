// The names callers supply: a store's, a package's and an actor's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseActor, parsePackageName, parseStoreName } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

test("a store's name is lower-case words joined by hyphens, and nothing else", () => {
  for (const name of ["bio", "oakland-team", "team-2", "a1-b2-c3"]) assert.equal(value(parseStoreName(name)), name);
  for (const bad of ["", "Bio", "bio_team", "-bio", "bio-", "bio--team", " bio", 7, null, undefined, {}]) {
    refusedWith(parseStoreName(bad), "store_name_malformed", String(bad));
  }
});

test("a package's name is @civicsmith/ and lower-case words joined by hyphens", () => {
  for (const name of ["@civicsmith/kernel-store", "@civicsmith/app", "@civicsmith/a1-b2"]) {
    assert.equal(value(parsePackageName(name)), name);
  }
  for (const bad of [
    "kernel-store",
    "@other/kernel-store",
    "@civicsmith/",
    "@civicsmith/Kernel",
    "@civicsmith/a_b",
    3,
  ]) {
    refusedWith(parsePackageName(bad), "package_name_malformed", String(bad));
  }
});

// canon:6zg5ny — A lease is held by a named actor and expires by itself
test("an actor is named: an empty name, one of spaces only, or a value that is not text is refused", () => {
  for (const name of ["member-a", "token:sweeper", "Ana"]) assert.equal(value(parseActor(name)), name);
  for (const bad of ["", "   ", null, undefined, 0, ["member-a"]])
    refusedWith(parseActor(bad), "actor_unnamed", String(bad));
});
