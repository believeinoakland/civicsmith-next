// Where the source stands, by what Git shows, and what is installed beside it, by what pnpm does.
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { InterfaceUnconfirmed, NotOnMainLine, Source, SourceUnread, TreeChanged } from "../contract.ts";
import { placesIn } from "./folder.ts";

const run = promisify(execFile);

/** What Git printed, or `null` where it did not answer. */
async function git(folder: string, ...args: readonly string[]): Promise<string | null> {
  try {
    return (await run("git", ["-C", folder, ...args], { maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
  } catch {
    return null;
  }
}

/** Whether Git was told to look past changes to a file: its letter is then a small one, or `S`. */
const isLookedPast = (line: string): boolean => /^(?:[a-z]|S) /.test(line);

/** The packages that `pnpm store status` names, each as it was unpacked no longer. One that this repository patches is
 *  always among them, since it is meant to differ, so nothing is said of it here. */
const alteredIn = (printed: string): readonly string[] =>
  (/packages are modified:\n([\s\S]*?)\n\s*\n/.exec(`${printed}\n\n`)?.[1] ?? "")
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.includes("(patch_hash="));

/** Whether what is installed in a checkout is what its lock names, unchanged since; `null` where that can't be told. */
async function isInstalledAsLocked(top: string): Promise<boolean | null> {
  const lock = await readFile(join(top, "pnpm-lock.yaml"), "utf8").catch(() => null);
  if (lock === null) return true;
  const installed = await readFile(join(top, "node_modules/.pnpm/lock.yaml"), "utf8").catch(() => null);
  if (installed !== lock) return false;
  // It ends with 1 where a package was changed, and prints which.
  const said = await run("pnpm", ["store", "status"], { cwd: top }).catch(
    ({ code, stdout }: { readonly code?: unknown; readonly stdout?: string }) => (code === 1 ? { stdout } : null),
  );
  if (said?.stdout === undefined) return null;
  const isAnswer = /modified|untouched/i.test(said.stdout);
  return isAnswer ? alteredIn(said.stdout).length === 0 : null;
}

/** Whether every file of the interface's folder is one that the checkout's commit has. */
async function isOfCommit(top: string, folder: string): Promise<boolean> {
  if ((await git(folder, "rev-parse", "--show-toplevel")) !== top) return false;
  const held = new Set((await git(folder, "ls-files", "-z"))?.split("\0"));
  return (await placesIn(folder)).every((place) => held.has(place));
}

export async function sourceOf(
  folder: string,
  interfaceFolder: string,
): Promise<Outcome<Source, TreeChanged | NotOnMainLine | InterfaceUnconfirmed | SourceUnread>> {
  const top = await git(folder, "rev-parse", "--show-toplevel");
  if (top === null) return { ok: false, code: "source_unread" };
  const [changed, added, held, commit, mainLine] = await Promise.all([
    git(top, "status", "--porcelain", "--untracked-files=all"),
    // Only what the checkout itself ignores is passed over, and not what this machine was told to.
    git(top, "ls-files", "--others", "--exclude-per-directory=.gitignore"),
    git(top, "ls-files", "-v"),
    git(top, "rev-parse", "HEAD"),
    git(top, "rev-parse", "--verify", "refs/remotes/origin/main"),
  ]);
  if (changed === null || added === null || held === null || commit === null || mainLine === null)
    return { ok: false, code: "source_unread" };
  if (changed !== "" || added !== "" || held.split("\n").some(isLookedPast)) return { ok: false, code: "tree_changed" };
  const shared = await git(top, "merge-base", commit, mainLine);
  if (shared !== commit) return { ok: false, code: "not_on_main_line" };
  const isAsLocked = await isInstalledAsLocked(top);
  if (isAsLocked !== true) return { ok: false, code: isAsLocked === null ? "source_unread" : "tree_changed" };
  return (await isOfCommit(top, interfaceFolder))
    ? { ok: true, value: { commit } }
    : { ok: false, code: "interface_unconfirmed" };
}
