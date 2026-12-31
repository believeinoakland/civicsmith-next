// Which files changed while tests ran. Turborepo takes a task's hash before it runs it, so a pass made while
// someone was editing may belong to other code than its hash says. On which tasks such a file bears, bears.ts tells.

import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { join, matchesGlob } from "node:path";
import { declaredOutside } from "./reaches.ts";

/** What no hash holds (turbo.json's inputs): a package's own words, and what lies outside the packages and is neither
 *  the root's settings nor declared by a package. A worker may write these while its tests run. */
export const WORDS = /^(?:(?:packages\/[^/]+|tools)\/[^/]+\/(?:CLAUDE|README)\.md|docs\/.*|\..+\/.*|[^/]+\.md)$/;

/** Whether a task may rest on a file of the checkout at `root`, given by its path from there. */
export function countsIn(root: string): (file: string) => boolean {
  const declared = declaredOutside(root);
  return (file) => file !== "" && (!WORDS.test(file) || declared.some((pattern) => matchesGlob(file, pattern)));
}

/** Starts watching the checkout at `root`. What it returns names the files a task may rest on that changed since,
 *  came or went: also one that was put back as it was. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function watchOf(root: string): () => string[] {
  const counts = countsIn(root);
  const times = (): Map<string, number> => {
    const listed = execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard"], {
      cwd: root,
      maxBuffer: 1 << 28,
    });
    const found = new Map<string, number>();
    for (const file of listed.toString().split("\0").filter(counts)) {
      const state = statSync(join(root, file), { throwIfNoEntry: false });
      if (state !== undefined) found.set(file, state.ctimeMs);
    }
    return found;
  };
  const before = times();
  return () => {
    const now = times();
    return [...new Set([...before.keys(), ...now.keys()])].filter((file) => before.get(file) !== now.get(file));
  };
}
