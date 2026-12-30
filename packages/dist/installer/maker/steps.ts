// An image made in a folder, stage by stage: each step carried out as `docker build` does, for the steps that a release's
// Dockerfile has. A command runs as root with the stage's folder as its root, in a container that is thrown away.
import { spawn } from "node:child_process";
import { chmod, cp, lstat, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import type { Act, Making, Mount, Stage } from "./dockerfile.ts";
import { laidOut, packed } from "./layers.ts";
import type { Config, Fetched, ToSend } from "./registry.ts";
import { fileIn, folderIn, within } from "./within.ts";

export class Absent extends Error {}
export class CommandFailed extends Error {}

type Given = {
  readonly making: Making;
  /** The release's files, by their places. */
  readonly files: ReadonlyMap<string, Uint8Array>;
  readonly fetches: (from: { readonly image: string; readonly digest: string }, folder: string) => Promise<Fetched>;
  /** A folder with nothing in it, and room for all the stages. */
  readonly folder: string;
  readonly now: () => Date;
};
/** A stage that is there: its folder, and what the image that it began from says of itself. */
type Made = { readonly root: string; readonly base: Config };

const isThere = async (path: string): Promise<boolean> => (await lstat(path).catch(() => null)) !== null;

async function ran(command: string, args: readonly string[], how: { readonly env?: Record<string, string> } = {}) {
  const child = spawn(command, args, { stdio: "ignore", ...how });
  return new Promise<number | null>((resolve) => child.on("error", () => resolve(null)).on("close", resolve));
}

// ---- a command ----

/** The names that a program expects under `/dev`, by the numbers Linux gives them. */
const DEVICES = { null: 3, zero: 5, full: 7, random: 8, urandom: 9 } as const;

/** Shows a command the machine's devices and processes below its root, where nobody else sees them there: they end with
 *  the command, so that nothing of the machine's is ever taken for the image's, or deleted with it. */
const SHOWN = `for one in dev proc; do mount --rbind "/$one" "$0/$one" || exit 125; done; exec chroot "$@"`;
const APART = ["--mount", "--propagation", "private", "/bin/sh", "-c"];

/** Has a folder be the root of a command, and answers how it is run there, and how what it is given for that is taken
 *  away: the names of the network looked up as the machine does, and where the platform lets nothing be shown, devices of
 *  its own. */
async function readied(root: string, undo: (() => Promise<unknown>)[]): Promise<readonly string[]> {
  // One that is a link would have the machine's shown elsewhere.
  for (const name of ["dev", "proc"])
    if ((await folderIn(root, name)) !== join(root, name)) throw new CommandFailed(name);
  for (const path of ["/etc/resolv.conf", "/etc/hosts"]) {
    const at = await fileIn(root, path);
    const before = await readFile(at).catch(() => null);
    undo.push(() => (before === null ? rm(at, { force: true }) : writeFile(at, before)));
    await writeFile(at, await readFile(path).catch(() => ""));
  }
  if ((await ran("unshare", [...APART, SHOWN, root, root, "/bin/sh", "-c", "exit 0"])) === 0)
    return ["unshare", ...APART, SHOWN, root, root];
  for (const [device, minor] of Object.entries(DEVICES)) {
    const node = join(root, "dev", device);
    if (await isThere(node)) continue;
    undo.push(() => rm(node, { force: true }));
    await ran("mknod", ["-m", "666", node, "c", "1", String(minor)]);
  }
  return ["chroot", root];
}

/** Puts what a command is to see of another stage where it asks for it, and answers how it is taken away again. */
async function mounted(root: string, { source, target }: Mount, from: Made): Promise<() => Promise<unknown>> {
  const wanted = await within(from.root, source);
  if (!(await isThere(wanted))) throw new Absent(source);
  const at = await within(root, target);
  if (await isThere(at)) throw new Absent(target);
  // The first folder that has to be made for it goes with it.
  let first = at;
  while (!(await isThere(dirname(first)))) first = dirname(first);
  await mkdir(dirname(at), { recursive: true });
  await cp(wanted, at, { recursive: true, verbatimSymlinks: true });
  return () => rm(first, { recursive: true, force: true });
}

const envOf = ({ config }: Config): Record<string, string> =>
  Object.fromEntries(
    (config?.Env ?? []).map((one) => [one.slice(0, one.indexOf("=")), one.slice(one.indexOf("=") + 1)]),
  );
const PATH = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin";

async function run(
  made: Made,
  { command, mounts, args, env, dir }: Extract<Act, { do: "run" }>,
  stages: ReadonlyMap<number, Made>,
) {
  const { root, base } = made;
  const user = base.config?.User ?? "";
  // A base that has its commands run by another than root is none of a release's.
  if (user !== "" && user !== "root" && user !== "0") throw new CommandFailed("user");
  const undo: (() => Promise<unknown>)[] = [];
  try {
    const [program = "", ...first] = await readied(root, undo);
    for (const mount of mounts) undo.push(await mounted(root, mount, there(stages.get(mount.from))));
    const where = dir ?? (base.config?.WorkingDir || "/");
    await folderIn(root, where);
    const all = { PATH, HOME: "/root", ...envOf(base), ...args, ...env };
    // `cd` is the image's own shell's, so that a link on the way is read as the image has it.
    const shell = ["/bin/sh", "-c", 'cd "$0" && exec /bin/sh -c "$1"', where, command];
    const code = await ran(program, [...first, ...shell], { env: all });
    if (code !== 0) throw new CommandFailed(String(code));
  } finally {
    for (const does of undo.reverse()) await does();
  }
}

// ---- files ----

const there = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error("a stage is missing");
  return value;
};

const isFolder = async (path: string): Promise<boolean> => (await stat(path).catch(() => null))?.isDirectory() === true;

async function put(root: string, { files, mode }: Extract<Act, { do: "put" }>, given: Given["files"]): Promise<void> {
  for (const { from, to } of files) {
    const bytes = given.get(from);
    if (bytes === undefined) throw new Absent(from);
    const isInto = files.length === 1 && (await isFolder(await within(root, to)));
    const at = await fileIn(root, isInto ? `${to}/${basename(from)}` : to);
    await rm(at, { force: true });
    await writeFile(at, bytes);
    // The release has no modes: a file of it is read by all and written by its owner.
    await chmod(at, mode ?? 0o644);
  }
}

/** Copies out of another stage. What is copied is root's here, whoever had it there. */
async function take(root: string, act: Extract<Act, { do: "take" }>, from: Made): Promise<void> {
  const source = await within(from.root, act.source);
  if (!(await isThere(source))) throw new Absent(act.source);
  const copies = async (one: string, to: string): Promise<void> => {
    // `install` sets a mode and `cp` keeps one. A link has none, and `install` would read what it leads to on this machine.
    const isDone = await (act.mode === null || !(await lstat(one)).isFile()
      ? ran("cp", ["-a", "--no-preserve=ownership", one, to])
      : ran("install", [`--mode=${act.mode.toString(8)}`, one, to]));
    if (isDone !== 0) throw new Error("a file can't be copied");
  };
  if (!(await isFolder(source))) {
    const target =
      act.isInto || (await isFolder(await within(root, act.to))) ? `${act.to}/${basename(act.source)}` : act.to;
    const at = await fileIn(root, target);
    // One written over would be another in each place that is a hard link to it.
    await rm(at, { force: true });
    return copies(source, at);
  }
  await merged(source, root, act.to, copies);
}

/** Lays what a folder holds over a folder of the image, whose own links to folders stay. */
async function merged(
  source: string,
  root: string,
  to: string,
  copies: (one: string, to: string) => Promise<void>,
): Promise<void> {
  const at = await within(root, to);
  if (!(await isThere(at))) {
    await folderIn(root, dirname(to));
    await mkdir(at);
    await chmod(at, (await stat(source)).mode & 0o7777);
  }
  for (const one of await readdir(source, { withFileTypes: true })) {
    const path = `${to}/${one.name}`;
    if (one.isDirectory()) await merged(join(source, one.name), root, path, copies);
    else {
      const target = await within(root, path, true);
      await rm(target, { force: true });
      await copies(join(source, one.name), target);
    }
  }
}

// ---- the stages ----

async function begun({ from }: Stage, place: number, given: Given, stages: ReadonlyMap<number, Made>): Promise<Made> {
  const root = join(given.folder, `stage-${place}`);
  if ("stage" in from) {
    const before = there(stages.get(from.stage));
    if ((await ran("cp", ["-a", before.root, root])) !== 0) throw new Error("a stage can't be copied");
    return { root, base: before.base };
  }
  const folder = join(given.folder, `base-${place}`);
  await mkdir(folder);
  const image = await given.fetches(from, folder);
  await laidOut(image, root);
  // Its packed layers aren't needed any more, and the disk is.
  await rm(folder, { recursive: true });
  return { root, base: image.config };
}

/** Makes an image, and answers it ready to be sent. */
export async function madeOf(given: Given): Promise<ToSend> {
  const stages = new Map<number, Made>();
  for (const [place, stage] of given.making.stages) {
    const made = await begun(stage, place, given, stages);
    for (const act of stage.acts) {
      if (act.do === "folder") await folderIn(made.root, act.path);
      else if (act.do === "run") await run(made, act, stages);
      else if (act.do === "put") await put(made.root, act, given.files);
      else await take(made.root, act, there(stages.get(act.from)));
    }
    stages.set(place, made);
  }
  const { root, base } = there(stages.get(given.making.last));
  const { says } = there(given.making.stages.get(given.making.last));
  for (const [place, made] of stages) if (place !== given.making.last) await rm(made.root, { recursive: true });
  const file = join(given.folder, "layer");
  const { digest, unpacked } = await packed(root, file);
  const of = base.config ?? {};
  const config = {
    ...{ architecture: "amd64", os: "linux", created: given.now().toISOString() },
    config: {
      ...of,
      Env: Object.entries({ ...envOf(base), ...says.env }).map(([name, value]) => `${name}=${value}`),
      ...(says.command === null ? {} : { Cmd: says.command }),
      ...(says.dir === null ? {} : { WorkingDir: says.dir }),
      ExposedPorts: { ...of.ExposedPorts, ...Object.fromEntries(says.ports.map((port) => [port, {}])) },
    },
    rootfs: { type: "layers", diff_ids: [unpacked] },
  };
  return { config: Buffer.from(JSON.stringify(config)), layer: { file, digest } };
}
