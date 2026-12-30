// Whether main has moved on in what a test rests on: the test would then run twice, now and once main was taken in. It
// is told by the thing itself: this checkout, with all that isn't committed, is merged with main as main stands now, in
// a folder of its own, and what lacks a pass is hashed there too.

import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { hashesIn, inCommit } from "./carry.ts";
import { countsIn } from "./changes.ts";
import { restsOf } from "./rests.ts";
import { tidied } from "./tidied.ts";

const MAIN = "refs/remotes/origin/main";
const FETCH_MS = 20_000;

type Merged = { readonly commit: string; readonly isClean: boolean; readonly changed: readonly string[] };

/** This checkout with main merged in, as a commit that no branch holds, or null where main has nothing that is lacking
 *  here, or isn't known. Without a network, main is what was last fetched. */
export async function mergedWithMain(root: string): Promise<Merged | null> {
  const own = mkdtempSync(join(tmpdir(), "index-"));
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0" };
  const git = (args: readonly string[], more: NodeJS.ProcessEnv = {}) => {
    const { status, stdout } = spawnSync("git", args, {
      cwd: root,
      env: { ...env, ...more },
      encoding: "utf8",
      maxBuffer: 1 << 28,
      stdio: ["ignore", "pipe", "ignore"],
    });
    return { status, said: (stdout ?? "").trim() };
  };
  // A merge that isn't committed yet has main as its second parent: what it settled is not to be merged anew.
  const merging = git(["rev-parse", "-q", "--verify", "MERGE_HEAD"]).said;
  const parents = ["HEAD", ...(merging === "" ? [] : [merging])].flatMap((each) => ["-p", each]);
  const commitOf = (tree: string): string =>
    git(["-c", "user.name=check", "-c", "user.email=check@localhost", "commit-tree", tree, ...parents, "-m", "check"])
      .said;
  const merge = (): Merged | null => {
    spawnSync("git", ["fetch", "-q", "--no-tags", "origin", `+refs/heads/main:${MAIN}`], {
      cwd: root,
      env,
      stdio: "ignore",
      timeout: FETCH_MS,
    });
    if (git(["merge-base", "--is-ancestor", MAIN, "HEAD"]).status !== 1) return null;
    const index = resolve(root, git(["rev-parse", "--git-path", "index"]).said);
    const alone = { GIT_INDEX_FILE: join(own, "index") };
    if (existsSync(index)) copyFileSync(index, alone.GIT_INDEX_FILE);
    if (git(["add", "-A"], alone).status !== 0) return null;
    const here = commitOf(git(["write-tree"], alone).said);
    const { status, said } = git(["merge-tree", "--write-tree", "--no-messages", here, MAIN]);
    const [tree = ""] = said.split("\n");
    if ((status !== 0 && status !== 1) || tree === "") return null;
    const changed = git(["diff", "--name-only", "--no-renames", "-z", here, tree]).said.split("\0").filter(Boolean);
    return { commit: commitOf(tree), isClean: status === 0, changed };
  };
  return tidied(merge, () => rmSync(own, { recursive: true, force: true }));
}

/** What `named` finds in the merged checkout. Where that can't be read, since the merge has conflicts, all of it. */
async function inMerged(
  root: string,
  { commit, isClean }: Merged,
  all: readonly string[],
  named: (folder: string) => string[] | Promise<string[]>,
): Promise<string[]> {
  try {
    return await inCommit(root, commit, named);
  } catch (error) {
    if (!isClean) return [...all];
    console.error(`Whether main changed what these tests rest on can't be told: ${String(error)}`);
    return [];
  }
}

export type Suite = { readonly taskId: string; readonly directory: string; readonly hash: string };

/** Those of the suites whose hash would be another once main was taken in, by name. */
export async function suitesBehind(root: string, turbo: string, suites: readonly Suite[]): Promise<string[]> {
  const merged = suites.length === 0 ? null : await mergedWithMain(root);
  if (merged === null || !merged.changed.some(countsIn(root))) return [];
  const all = suites.map(({ taskId }) => taskId);
  return inMerged(root, merged, all, async (folder) => {
    const then = await hashesIn(root, turbo, folder, suites);
    return suites.flatMap(({ taskId, hash }) => (then.get(taskId) === hash ? [] : [taskId]));
  });
}

type Program = {
  readonly name: string;
  readonly file: string;
  readonly args: readonly string[];
  readonly hash: string;
};

/** The same of single test files and check programs. */
export async function programsBehind(root: string, programs: readonly Program[]): Promise<string[]> {
  const merged = programs.length === 0 ? null : await mergedWithMain(root);
  if (merged === null || merged.changed.length === 0) return [];
  const all = programs.map(({ name }) => name);
  return inMerged(root, merged, all, (folder) => {
    /** The same place in the merged checkout, where what only this one has, as what Git ignores, is laid too. */
    const there = (path: string): string => {
      const place = relative(root, path);
      if (place.startsWith("..") || !existsSync(path)) return path;
      if (!existsSync(join(folder, place))) cpSync(path, join(folder, place), { recursive: true });
      return join(folder, place);
    };
    return programs.flatMap(({ name, file, args, hash }) => {
      const its = args.map((arg) => {
        const [, option = "", value = ""] = arg.match(/^(--[\w-]+=)?(.*)$/s) ?? [];
        if (!value.includes("/")) return arg;
        const place = there(resolve(root, value));
        return isAbsolute(value) ? `${option}${place}` : arg;
      });
      return restsOf(folder, there(file), its).hash === hash ? [] : [name];
    });
  });
}
