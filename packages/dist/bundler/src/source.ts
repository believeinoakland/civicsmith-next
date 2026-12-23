// Where the source stands, by what Git shows.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { NotOnMainLine, Source, SourceUnread, TreeChanged } from "../contract.ts";

const run = promisify(execFile);

/** What Git printed, or `null` where it did not answer. */
async function git(folder: string, ...args: readonly string[]): Promise<string | null> {
  try {
    return (await run("git", ["-C", folder, ...args], { maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
  } catch {
    return null;
  }
}

export async function sourceOf(folder: string): Promise<Outcome<Source, TreeChanged | NotOnMainLine | SourceUnread>> {
  const [changed, commit, mainLine] = await Promise.all([
    git(folder, "status", "--porcelain", "--untracked-files=all"),
    git(folder, "rev-parse", "HEAD"),
    git(folder, "rev-parse", "--verify", "refs/remotes/origin/main"),
  ]);
  if (changed === null || commit === null || mainLine === null) return { ok: false, code: "source_unread" };
  if (changed !== "") return { ok: false, code: "tree_changed" };
  const shared = await git(folder, "merge-base", commit, mainLine);
  return shared === commit ? { ok: true, value: { commit } } : { ok: false, code: "not_on_main_line" };
}
