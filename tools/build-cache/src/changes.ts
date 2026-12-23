// Whether the code changed while its tests ran. Turborepo takes a task's hash before it runs it, so a pass made while
// someone was editing may belong to other code than its hash says.

import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";

const PLACES = ["packages", "tools", "*.json", "pnpm-lock.yaml"];

/** Starts watching the checkout at `root`. What it returns gives the time (ms) of the earliest change since then to a
 *  file a task may rest on, or null where there was none. */
export function watchOf(root: string): () => number | null {
  const times = (): Map<string, number> => {
    const listed = execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "--", ...PLACES], {
      cwd: root,
      maxBuffer: 1 << 28,
    });
    const found = new Map<string, number>();
    for (const file of listed.toString().split("\0")) {
      const state =
        file === "" || file.endsWith(".md") ? undefined : statSync(join(root, file), { throwIfNoEntry: false });
      if (state !== undefined) found.set(file, state.ctimeMs);
    }
    return found;
  };
  const start = Date.now();
  const before = times();
  return () => {
    const now = times();
    const changed = [...now].flatMap(([file, time]) => (before.get(file) === time ? [] : [time]));
    // When a file went is not known, only that it did.
    if ([...before.keys()].some((file) => !now.has(file))) changed.push(start);
    return changed.length === 0 ? null : Math.min(...changed);
  };
}
