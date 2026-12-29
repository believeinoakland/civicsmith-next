// What Turborepo doesn't run, kept in the same cache by the same rules: run once for each state of what it rests on.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Rules } from "./relay.ts";
import { FILE_PASS, isFilePass, isSuitePass, machineStore, type Store, whyOf } from "./stores.ts";

/** Where this machine keeps its passes: in the main worktree, for all of them. */
export function passesFolder(root: string): string {
  const git = execFileSync("git", ["rev-parse", "--git-common-dir"], { cwd: root }).toString().trim();
  return join(resolve(root, git), "../.turbo/passes");
}
export const ownPasses = (root: string): Store => machineStore(passesFolder(root));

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

/** Whether a store holds a pass under `hash`. One that fails is passed over: whoever may not take that for a test that
 *  hasn't passed asks a store that says so (`gaveUp`, patience.ts). `isSuite`: whether it is Turborepo's. */
export async function isHeld(hash: string, stores: readonly Store[], isSuite = false): Promise<boolean> {
  for (const store of stores) {
    const body = await store.read(hash).catch(() => null);
    if (body !== null && (isSuite ? isSuitePass(body) : isFilePass(body))) return true;
  }
  return false;
}

/** Keeps a pass under `hash` in every store that can be reached, and says where that failed twice. */
export async function keepIn(
  hash: string,
  stores: readonly Store[],
  pass: Uint8Array<ArrayBuffer> = new TextEncoder().encode(FILE_PASS),
): Promise<void> {
  for (const store of stores)
    await store
      .keep(hash, pass)
      .catch(() => store.keep(hash, pass))
      .catch((error: unknown) =>
        console.error(
          `A new pass couldn't be kept by ${store.name} (${whyOf(error)}): other machines don't know of it.`,
        ),
      );
}

/** Runs the suite unless a store holds a pass under `hash`, and keeps the pass in all of them where the code stood
 *  still meanwhile. A store that fails is passed over. Null where nothing had to run, or else the exit code. */
export async function runOnce(
  hash: string,
  stores: readonly Store[],
  changed: Rules["changed"],
  run: () => number | Promise<number>,
): Promise<number | null> {
  if (await isHeld(hash, stores)) return null;
  const code = await run();
  if (code === 0 && !changed()) await keepIn(hash, stores);
  return code;
}
