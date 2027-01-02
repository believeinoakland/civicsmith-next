// Passes kept under the form of a hash before this one, which counted the comments of the items a package uses, carried
// over to the hashes that the same code has now. A commit of that form has beneath.ts and lacks uncommented.ts.

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, matchesGlob } from "node:path";
import { pathToFileURL } from "node:url";
import { beneathOf, listsCounted } from "./beneath.ts";
import { Lockfile } from "./lockfile.ts";
import { readIn, settingsOf } from "./machine.ts";
import { digest, FROM_ROOT, type Package, packagesOf, testTasks } from "./packages.ts";
import type { Store } from "./stores.ts";
import { tidied } from "./tidied.ts";

const TOOL = "tools/build-cache/src/";
/** How many passes are asked for at once. */
const AT_ONCE = 16;

/** Lays a commit of the repository at `root` out in a folder of its own for as long as `act` runs. */
export async function inCommit<T>(root: string, commit: string, act: (folder: string) => T | Promise<T>): Promise<T> {
  const folder = mkdtempSync(join(tmpdir(), "commit-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  const clean = (): void => {
    // Twice forced, it takes one too whose laying out was cut off, which Git keeps locked.
    spawnSync("git", ["worktree", "remove", "--force", "--force", folder], { cwd: root, stdio: "ignore" });
    rmSync(folder, { recursive: true, force: true });
    rmSync(join(root, ".turbo", basename(folder)), { recursive: true, force: true });
  };
  return tidied(() => {
    git("worktree", "add", "--detach", "--force", folder, commit);
    return act(folder);
  }, clean);
}

/** Whether a commit is of the form before the present one. Of those before that no pass is taken. */
export function isOfOldForm(root: string, commit: string): boolean {
  const { stdout } = spawnSync("git", ["ls-tree", "--name-only", commit, TOOL], { cwd: root, encoding: "utf8" });
  const has = (name: string) => stdout.split("\n").includes(`${TOOL}${name}`);
  return has("beneath.ts") && !has("values.ts") && !has("uncommented.ts");
}

/** The commits that passes may be taken from: `base`, and the last ones since then from before the present form, such as
 *  a branch's own last commit before main brought it that form. */
export function commitsBefore(root: string, base: string): string[] {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root }).toString().trim().split("\n");
  const since = git("rev-list", "--parents", "HEAD", `^${base}`)
    .filter((line) => line !== "")
    .map((line) => line.split(" "));
  const old = since.filter(([commit = ""]) => isOfOldForm(root, commit));
  const followed = new Set(old.flatMap(([, ...parents]) => parents));
  const last = old.flatMap(([commit = ""]) => (followed.has(commit) ? [] : [commit]));
  return [...(isOfOldForm(root, base) ? git("rev-parse", `${base}^{commit}`) : []), ...last];
}

/** What the tests of each package rest on under the present form, by its name and task. */
function restsOf(root: string): Map<string, string> {
  const beneath = beneathOf(root);
  const lockfile = new Lockfile(root);
  const settings = [settingsOf(readIn(root)), ...["tsconfig.base.json", ".node-version"].map(readIn(root))];
  const all = execFileSync("git", ["ls-files", "-z"], { cwd: root, maxBuffer: 1 << 28 })
    .toString()
    .split("\0");
  const fileOf = (file: string): string => {
    const path = join(root, file);
    if (!existsSync(path)) return "";
    return `${file} ${statSync(path).mode & 0o111 ? "x" : ""} ${digest(readFileSync(path))}`;
  };
  const restOf = (each: Package, task: string): string => {
    const own = each.files.filter(
      (file) => !/^(?:CLAUDE\.md|README\.md|biome\.json)$/.test(file.slice(each.folder.length + 1)),
    );
    const outside = (each.tasks[task]?.inputs ?? []).flatMap((input) =>
      input.startsWith(FROM_ROOT) ? all.filter((file) => matchesGlob(file, input.slice(FROM_ROOT.length))) : [],
    );
    return digest(
      [
        ...settings,
        lockfile.givenTo("."),
        lockfile.givenTo(each.folder),
        ...[...own, ...outside].map(fileOf),
        beneath.get(each.folder) ?? "",
      ].join("\n"),
    );
  };
  return new Map(
    packagesOf(root).flatMap((each) =>
      testTasks(each).map((task) => [`${each.manifest.name}#${task}`, restOf(each, task)] as const),
    ),
  );
}

/** Each test's hash in the commit laid out at `folder`, or that of the suites named alone, by that commit's own rules.
 *  These read contracts by the canon tool's code beside their own and by the parser installed here: so both are laid
 *  together in this checkout. */
export async function hashesIn(
  root: string,
  turbo: string,
  folder: string,
  only?: readonly { readonly taskId: string; readonly directory: string }[],
): Promise<Map<string, string>> {
  const code = join(root, ".turbo", basename(folder));
  try {
    for (const part of ["build-cache/src", "canon/cli"])
      cpSync(join(folder, "tools", part), join(code, part), { recursive: true });
    symlinkSync(join(root, "tools/build-cache/node_modules"), join(code, "build-cache/node_modules"));
    const then = (await import(
      pathToFileURL(join(code, "build-cache/src/beneath.ts")).href
    )) as typeof import("./beneath.ts");
    const places = listsCounted(folder, [...new Set((only ?? []).map(({ directory }) => directory))]);
    // One package's list takes a fraction of the time that all of them do.
    if (places.length === 0 || places.length > 12) then.writeBeneath(folder, then.beneathOf(folder));
    else for (const place of places) then.writeBeneath(folder, then.beneathOf(folder, false, place));
  } finally {
    rmSync(code, { recursive: true, force: true });
  }
  const machine = (await import(pathToFileURL(join(folder, "tools/build-cache/src/machine.ts")).href)) as {
    environment: typeof import("./machine.ts").environment;
  };
  const names =
    only?.map(({ taskId }) => taskId) ??
    [...new Set(packagesOf(folder).flatMap(testTasks))].filter((task) => task !== "walk");
  const said = execFileSync(turbo, ["run", ...names, "--dry=json"], {
    cwd: folder,
    env: machine.environment(folder, process.env),
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "ignore"],
  }).toString();
  const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as { tasks: { taskId: string; hash: string }[] };
  return new Map(tasks.map(({ taskId, hash }) => [taskId, hash]));
}

/** Where a pass was made: the test, its hash there, and the commit. */
export type Source = { readonly task: string; readonly hash: string; readonly commit: string };

type Planned = { readonly package: string; readonly task: string; readonly hash: string };

/** The passes of a commit that the present code's tests could have, by the hash a test has now: those of a package whose
 *  own files, and all that counts beneath it, are what they were there. */
export const sourcesIn = (
  root: string,
  turbo: string,
  commit: string,
  planned: readonly Planned[],
  now: ReadonlyMap<string, string>,
): Promise<Map<string, Source>> =>
  inCommit(root, commit, async (folder) => {
    const then = restsOf(folder);
    const same = planned.filter(({ package: name, task }) => {
      const rest = now.get(`${name}#${task}`);
      return rest !== undefined && rest === then.get(`${name}#${task}`);
    });
    const hashes = same.length === 0 ? new Map<string, string>() : await hashesIn(root, turbo, folder);
    return new Map(
      same.flatMap((each) => {
        const task = `${each.package}#${each.task}`;
        const hash = hashes.get(task);
        return hash === undefined ? [] : [[each.hash, { task, hash, commit }] as const];
      }),
    );
  });

/** The pass with a note after it that says where it was taken from. A pass is packed by zstd, which has a frame for
 *  such notes that whoever unpacks it passes over. */
export function noted(pass: Uint8Array, { task, hash, commit }: Source): Uint8Array<ArrayBuffer> {
  const note = new TextEncoder().encode(
    `Carried over: ${task} passed under the hash ${hash} at the commit ${commit}. Its package and the items it uses of contracts are the same here but for comments (harvest map §6 item 470).`,
  );
  const whole = new Uint8Array(pass.byteLength + 8 + note.byteLength);
  whole.set(pass);
  const frame = new DataView(whole.buffer, pass.byteLength);
  frame.setUint32(0, 0x184d2a50, true);
  frame.setUint32(4, note.byteLength, true);
  whole.set(note, pass.byteLength + 8);
  return whole;
}

/** Gives each test that no store has a pass for the pass that it had in one of the commits, the first that has one, and
 *  answers what was carried, by the hash a test has now, and the tests still without. A store that fails is passed over:
 *  the test then runs. Once the code has `changed` since those hashes were taken, nothing is carried. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export async function carryOver<T extends Planned>(
  root: string,
  turbo: string,
  commits: readonly string[],
  tests: readonly T[],
  stores: readonly Store[],
  changed: () => boolean = () => false,
): Promise<{ readonly carried: Map<string, Source>; readonly lacking: readonly T[] }> {
  const carried = new Map<string, Source>();
  if (commits.length === 0) return { carried, lacking: tests };
  const read = async (hash: string) => {
    for (const store of stores) {
      const pass = await store.read(hash).catch(() => null);
      if (pass !== null) return pass;
    }
    return null;
  };
  const lacks = async (act: (test: T) => Promise<boolean>, of: readonly T[]): Promise<T[]> => {
    const left: T[] = [];
    const waiting = [...of];
    const work = async (): Promise<void> => {
      for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) if (!(await act(next))) left.push(next);
    };
    await Promise.all(Array.from({ length: AT_ONCE }, work));
    return of.filter((each) => left.includes(each));
  };
  let lacking = await lacks(async ({ hash }) => (await read(hash)) !== null, tests);
  if (lacking.length === 0) return { carried, lacking };
  const now = restsOf(root);
  if (changed()) return { carried, lacking };
  for (const commit of commits) {
    if (lacking.length === 0) break;
    const sources = await sourcesIn(root, turbo, commit, lacking, now);
    lacking = await lacks(async ({ hash }) => {
      const source = sources.get(hash);
      const pass = source === undefined ? null : await read(source.hash);
      if (source === undefined || pass === null) return false;
      for (const store of stores) await store.keep(hash, noted(pass, source)).catch(() => {});
      carried.set(hash, source);
      return true;
    }, lacking);
  }
  return { carried, lacking };
}
