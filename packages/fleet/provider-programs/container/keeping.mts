// A program's sign-in between two requests: the files it is in go to the keyholder and come from it. They are carried by
// `curl`, run as the program's own user, and never opened here: this looks at where a file lies, how large it is and
// when it was written, and at nothing in it.

import { spawn } from "node:child_process";
import { constants } from "node:fs";
import { chmod, chown, lstat, mkdir, open, readdir, readlink, realpath, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, sep } from "node:path";
import type { Writable } from "node:stream";
import type { programDoor } from "../contract.ts";
import { type HostRef, isFields, parsed } from "../src/wire.ts";
import type { Runs } from "./process.mts";

/** The keyholder's door as this container finds it. */
export type Door = typeof programDoor;

/** A place a sign-in is kept in, under the home folder: a file, or a folder with all in it, ending in `/`; or the files
 *  of a folder, and of those in it, whose names match. */
export type Keep = string | { readonly folder: string; readonly names: RegExp };

/** Where a key given to a program is, under its home folder. The program is handed it as it starts. */
export const KEY_PLACE = ".program-key";

/** The kept files there are, each by its place, with what changes whenever it is written. */
export type Places = ReadonlyMap<string, string>;

/** How long a file must stay as it is to be taken as written to its end. */
export const SETTLED_MS = 100;

const PATH = "/usr/local/bin:/usr/bin:/bin";
const WAIT_S = 30;

type Owner = Runs["user"];

/** Finds the files `keeps` names, in order of their places; a link, in a path or at its end, is passed over, since it may
 *  lead out of the home folder. */
export async function placesIn(home: string, keeps: readonly Keep[]): Promise<Places> {
  const root = await realpath(home);
  const found = new Map<string, string>();
  const take = async (path: string, names: RegExp | null): Promise<void> => {
    const stat = await lstat(path, { bigint: true }).catch(() => null);
    if (stat?.isDirectory()) {
      for (const name of (await readdir(path)).sort()) await take(join(path, name), names);
    } else if (stat?.isFile() && (names === null || names.test(basename(path)))) {
      found.set(relative(root, path), `${stat.ino} ${stat.size} ${stat.mtimeNs}`);
    }
  };
  for (const keep of keeps) {
    const [path, names] = typeof keep === "string" ? [keep, null] : [keep.folder, keep.names];
    const place = join(root, path);
    if ((await realpath(place).catch(() => null)) === place.replace(/\/$/, "")) await take(place, names);
  }
  return new Map([...found].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export const asOne = (places: Places): string => JSON.stringify([...places]);

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Whether a program has written a file of its sign-in to its end: it is there, is not empty, and stays as it is. */
export async function isSettled(home: string, path: string, ms: number): Promise<boolean> {
  const seen = async () => (await placesIn(home, [path])).get(path);
  const first = await seen();
  if (first === undefined || first.split(" ")[1] === "0") return false;
  await pause(ms);
  return (await seen()) === first;
}

/** Whether a file holds a text, as `grep` finds it, as the program's own user. */
export const holds = async (home: string, path: string, text: string, user: Owner): Promise<boolean> =>
  (await run("grep", ["-qF", "--", text, join(home, path)], "", user)).exit === 0;

/** Makes the folders above a place under a home folder, for the program alone, and returns the place's own path. */
async function above(home: string, path: string, owner: Owner): Promise<string> {
  const file = join(home, path);
  if (!file.startsWith(home + sep)) throw new Error("a kept file lies outside the home folder");
  const made: string[] = [];
  for (let folder = dirname(file); folder.length > home.length; folder = dirname(folder)) made.unshift(folder);
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  if (owner !== null) for (const each of made) await chown(each, owner.uid, owner.gid);
  return file;
}

/** Writes one file of this build's under a home folder, for the program alone to read. */
export async function put(home: string, path: string, text: string, owner: Owner): Promise<string> {
  const file = await above(home, path, owner);
  await writeFile(file, text, { mode: 0o600 });
  if (owner !== null) await chown(file, owner.uid, owner.gid);
  return file;
}

/** What a program wrote into the folder it works in, for an adapter; null when no file of its own is there. A link, at
 *  the end of the path or on the way, and a second name of a file elsewhere are not read: they may lead to its sign-in.
 *  That is judged of the file once it is open, so that nothing put in its place meanwhile is read. */
export async function readWork(home: string, path: string): Promise<string | null> {
  const root = await realpath(home);
  const place = join(root, path);
  if (!place.startsWith(join(root, "work") + sep)) throw new Error("only the working folder is read");
  // Not waited for, should it be a pipe.
  const { O_RDONLY, O_NOFOLLOW, O_NONBLOCK } = constants;
  const file = await open(place, O_RDONLY | O_NOFOLLOW | O_NONBLOCK).catch(() => null);
  if (file === null) return null;
  try {
    const stat = await file.stat();
    const isThere = stat.isFile() && stat.nlink === 1 && (await readlink(`/proc/self/fd/${file.fd}`)) === place;
    return isThere ? await file.readFile("utf8") : null;
  } finally {
    await file.close();
  }
}

/** The folders of a machine that any user may write in. */
const SHARED = ["/tmp", "/var/tmp", "/dev/shm", "/run/lock"];

/** Deletes what a program left in the folders open to all: it is told of a folder of its own for such files, and may not
 *  heed it. What is its own is known by its user, so nothing is done where it runs as the host's. */
export async function clearShared(user: Owner): Promise<void> {
  if (user === null) return;
  for (const folder of SHARED)
    for (const name of await readdir(folder).catch(() => [])) {
      const stat = await lstat(join(folder, name)).catch(() => null);
      if (stat?.uid === user.uid) await rm(join(folder, name), { recursive: true, force: true, maxRetries: 5 });
    }
}

/** Runs a command that is none of ours, as the program's user, with what it is told on its input. Its output is returned,
 *  or goes to `to` and never comes here. */
function run(
  command: string,
  args: readonly string[],
  input: string,
  user: Owner,
  to: Writable | null = null,
): Promise<{ readonly exit: number | null; readonly said: string }> {
  return new Promise((resolve) => {
    let said = "";
    const child = spawn(command, args, {
      env: { PATH },
      stdio: ["pipe", to ?? "pipe", "ignore"],
      ...(user === null ? {} : user),
    });
    child.once("error", () => resolve({ exit: null, said }));
    child.once("close", (exit) => resolve({ exit, said }));
    child.stdout?.on("data", (chunk: Buffer) => {
      said += chunk.toString("utf8");
    });
    child.stdin?.on("error", () => {});
    child.stdin?.end(input);
  });
}

const quoted = (text: string): string => `"${text.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;

/** Whether a place can be named to `curl` as it is. A sign-in's files are named by their program, and none was seen that
 *  cannot. */
const isPlain = (place: string): boolean => /^[\x20-\x7e]+$/.test(place) && !/["\\]/.test(place);

/** The keyholder, as a container asks it for one sign-in's files. */
export class Keeper {
  private readonly door: Door;
  private readonly ref: HostRef;
  private readonly user: Owner;

  constructor(door: Door, ref: HostRef, user: Owner) {
    this.door = door;
    this.ref = ref;
    this.user = user;
  }

  /** One request, told to `curl` on its input: what opens the files is then in no list of processes. Returns the status,
   *  null when none came, and the answer, or an empty one where it went elsewhere. */
  private async ask(
    path: string,
    options: readonly string[],
    to: Writable | null = null,
  ): Promise<{ readonly status: number | null; readonly said: string }> {
    const { door, ref } = this;
    const config = [
      `url = ${quoted(`http://${door.host}${path}`)}`,
      ...(["signIn", "member", "holder"] as const).map((of) => `header = ${quoted(`${door.headers[of]}: ${ref[of]}`)}`),
      `max-time = ${WAIT_S}`,
      'noproxy = "*"',
      "silent",
      ...options,
      ...(to === null ? ['write-out = "\\n%{http_code}"'] : ["fail"]),
    ];
    // `-q` comes first and has it read no settings of its own, which the program could have written.
    const { exit, said } = await run("curl", ["-q", "-K", "-"], `${config.join("\n")}\n`, this.user, to);
    // By `fail`, 22 is an answer of 400 or more.
    if (to !== null) return { status: exit === 0 ? 200 : exit === 22 ? 404 : null, said };
    const end = said.lastIndexOf("\n");
    return { status: exit === 0 ? Number(said.slice(end + 1)) : null, said: said.slice(0, Math.max(end, 0)) };
  }

  /** Has the files kept brought back under a home folder. */
  async restore(home: string): Promise<"restored" | "unknown" | "unreachable"> {
    const list = await this.ask(this.door.files, []);
    if (list.status !== 200) return list.status === 404 ? "unknown" : "unreachable";
    const places = list.said.split("\n").filter((place) => place !== "");
    if (places.length === 0 || !places.every(isPlain)) return "unknown";
    for (const place of places) {
      const file = await above(home, place, this.user);
      const { status } = await this.ask(`${this.door.file}?path=${encodeURIComponent(place)}`, [
        `output = ${quoted(file)}`,
      ]);
      if (status !== 200) return status === 404 ? "unknown" : "unreachable";
      await chmod(file, 0o600);
    }
    return "restored";
  }

  /** Has the files at these places kept in place of those before. */
  async keep(home: string, places: Places): Promise<"kept" | "not-whole" | "unknown" | "unreachable"> {
    const names = [...places.keys()];
    if (names.length === 0 || !names.every(isPlain)) return "not-whole";
    const { status, said } = await this.ask(
      this.door.files,
      names.map((place) => `form = ${quoted(`f=@"${join(home, place)}";filename="${place}"`)}`),
    );
    if (status !== 200) return status === 404 ? "unknown" : "unreachable";
    const answer = parsed(said);
    return isFields(answer) && answer.ok === true ? "kept" : "not-whole";
  }

  /** Has the key the member gave written under a home folder, by the program's own user; false when there is none. What is
   *  no character of a line is left out: the keyholder ends what it gives with one. */
  async writeKey(home: string): Promise<boolean> {
    const file = join(home, KEY_PLACE);
    const writer = spawn("/bin/sh", ["-c", 'umask 077; tr -cd "[:graph:]" > "$1"', "sh", file], {
      env: { PATH },
      stdio: ["pipe", "ignore", "ignore"],
      ...(this.user === null ? {} : this.user),
    });
    const written = new Promise<number | null>((resolve) => {
      writer.once("error", () => resolve(null));
      writer.once("close", resolve);
    });
    writer.stdin.on("error", () => {});
    const given = await this.typeCode(writer.stdin);
    writer.stdin.end();
    if (given && (await written) === 0) return true;
    await written;
    await rm(file, { force: true });
    return false;
  }

  /** Has the code the member gave typed into a program, by the pipe that is the program's own input; false when there is
   *  none. */
  async typeCode(into: Writable): Promise<boolean> {
    return (await this.ask(this.door.code, ['request = "POST"'], into)).status === 200;
  }
}
