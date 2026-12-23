// A suite that Turborepo doesn't run, kept in the same cache by the same rules: run once for each state of its folder.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Rules } from "./relay.ts";
import type { Store } from "./stores.ts";

/** The hash of every file in `folder` that Git doesn't ignore, and of `beside`: what else the suite rests on. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function hashOf(root: string, folder: string, beside: readonly string[]): string {
  const hash = createHash("sha256").update(JSON.stringify([folder, ...beside]));
  const listed = execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", folder], { cwd: root }).toString();
  for (const file of [...new Set(listed.split("\0"))].sort()) {
    if (file === "" || !existsSync(join(root, file))) continue;
    const text = readFileSync(join(root, file));
    hash.update(JSON.stringify([file, text.byteLength, (statSync(join(root, file)).mode & 0o111) !== 0])).update(text);
  }
  return hash.digest("hex").slice(0, 16);
}

/** Runs the suite unless a store holds a pass under `hash`, and keeps the pass in all of them where the code stood
 *  still meanwhile. A store that fails is passed over. Null where nothing had to run, or else the exit code. */
export async function runOnce(
  hash: string,
  stores: readonly Store[],
  changed: Rules["changed"],
  run: () => number,
): Promise<number | null> {
  for (const store of stores) if ((await store.read(hash).catch(() => null)) !== null) return null;
  const code = run();
  if (code === 0 && !changed())
    for (const store of stores) await store.keep(hash, new TextEncoder().encode("passed")).catch(() => {});
  return code;
}
