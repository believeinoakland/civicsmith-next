// The provider's program as a process of the container: run as a user of its own, with an environment made for it, that
// can read neither the host's memory nor its environment. What it prints is given to the adapter and never logged.

import { type ChildProcess, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readdir, readFile } from "node:fs/promises";
import { delimiter, isAbsolute, join } from "node:path";
import { createInterface } from "node:readline";
import type { Writable } from "node:stream";

/** Where programs are and whom they run as. */
export interface Runs {
  /** The folder of the programs' commands. */
  readonly bin: string;
  /** The user programs run as; null leaves the host's own, for a host that may not change it. */
  readonly user: { readonly uid: number; readonly gid: number } | null;
  /** Certificate authorities to trust besides the system's, one file of them all; null for the system's alone. */
  readonly ca: string | null;
}

/** A key that a program takes by its environment, and the file it is in. */
export interface Key {
  readonly name: string;
  readonly file: string;
}

export interface Command {
  /** The command's name in `bin`, or the whole path of one of the machine's own, and its arguments. */
  readonly argv: readonly string[];
  readonly home: string;
  readonly env?: Readonly<Record<string, string>>;
  /** Whether it needs a terminal; its error output then comes with its output. */
  readonly terminal?: boolean;
  /** Left out at a terminal, where a program is only ever signed in to. */
  readonly key?: Key | undefined;
}

/** The names under which programs in Node, Python, Go and Rust look for the authorities they trust. */
const CA_NAMES = ["NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE"] as const;

/** The folder of a home folder that temporary files go to, so that they are deleted with it; and the names it is found by. */
export const TEMPORARY = "tmp";
const TEMPORARY_NAMES = ["TMPDIR", "TMP", "TEMP"] as const;

const quoted = (word: string): string => `'${word.replaceAll("'", `'\\''`)}'`;

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
/** Has the machine's shell, as the program's user, take a key from its file into the environment, and then become the
 *  program: the key passes neither the host nor a list of arguments. */
const WITH_KEY = 'IFS= read -r key < "$1"; export "$2=$key"; shift 2; exec "$@"';

/** How much of what a program prints is kept to be read: enough for a sign-in page or an error. */
const HEARD_MAX = 256 * 1024;

/** How long the end of a program is waited for, and then that of its output, which something else may hold open. */
const END_MS = 5000;
const OUTPUT_MS = 1000;

/** In the environment of a program and of all it starts, by which they are known wherever they have gone. */
const MARK = "PROGRAM_RUN";

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Which of these processes have a mark in their environment. `grep` looks, and tells of none but its name: an environment
 *  may hold a key. */
function marked(names: readonly string[], mark: string): Promise<ReadonlySet<string>> {
  return new Promise((resolve) => {
    const files = names.map((name) => `/proc/${name}/environ`);
    const grep = spawn("grep", ["-lszxF", "--", `${MARK}=${mark}`, ...files], {
      env: { PATH: "/usr/bin:/bin" },
      stdio: ["ignore", "pipe", "ignore"],
    });
    let said = "";
    grep.stdout.on("data", (chunk: Buffer) => {
      said += chunk.toString("latin1");
    });
    const found = () => resolve(new Set([...said.matchAll(/^\/proc\/(\d+)\/environ$/gm)].map(([, name = ""]) => name)));
    grep.once("error", found);
    grep.once("close", found);
  });
}

/** The processes still there of the program `leader`: those of its group, those with its mark, and those that either
 *  started. A terminal's program is in a session of its own, which the end of the terminal does not end. */
async function living(leader: number, mark: string, known: Set<number>): Promise<readonly number[]> {
  const names = (await readdir("/proc").catch(() => [])).filter((name) => /^\d+$/.test(name));
  const its = await marked(names, mark);
  const seen = await Promise.all(
    names.map(async (name) => {
      const stat = await readFile(`/proc/${name}/stat`, "latin1").catch(() => "");
      // The fields after the command's name, which is in brackets and may hold any character.
      const [state = "", parent, group] = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      return { id: Number(name), ended: /^[ZX]?$/.test(state), parent: Number(parent), group: Number(group) };
    }),
  );
  for (let more = true; more; ) {
    more = false;
    for (const { id, parent, group } of seen) {
      if (known.has(id) || !(its.has(String(id)) || group === leader || known.has(parent))) continue;
      known.add(id);
      more = true;
    }
  }
  return seen.filter(({ id, ended }) => !ended && known.has(id)).map(({ id }) => id);
}

export class Program {
  readonly child: ChildProcess;
  /** The program has ended and all it printed was read: its exit code, or null where it has none. */
  readonly exited: Promise<number | null>;
  private heard = "";
  private readonly waiting = new Set<() => void>();
  private readonly mark = randomUUID();
  private ending: Promise<void> | null = null;
  private readonly user: Runs["user"];

  constructor(runs: Runs, command: Command) {
    this.user = runs.user;
    const { argv, home, env = {}, terminal = false, key } = command;
    const [name = "", ...rest] = argv;
    const file = isAbsolute(name) ? name : join(runs.bin, name);
    const [spawned, args]: readonly [string, readonly string[]] = terminal
      ? // `script` gives the program a terminal, wide enough that no address in what it prints is broken by a line's end,
        // and one that does not repeat what is typed.
        [
          "script",
          ["-qefc", `stty cols 4000 rows 50 -echo; exec ${[file, ...rest].map(quoted).join(" ")}`, "/dev/null"],
        ]
      : key === undefined
        ? [file, rest]
        : ["/bin/sh", ["-c", WITH_KEY, "sh", key.file, key.name, file, ...rest]];
    this.child = spawn(spawned, args, {
      cwd: join(home, "work"),
      env: {
        PATH: [runs.bin, "/usr/local/bin", "/usr/bin", "/bin"].join(delimiter),
        HOME: home,
        ...Object.fromEntries(TEMPORARY_NAMES.map((n) => [n, join(home, TEMPORARY)])),
        LANG: "C.UTF-8",
        TERM: terminal ? "xterm" : "dumb",
        NO_COLOR: "1",
        ...(runs.ca === null ? {} : Object.fromEntries(CA_NAMES.map((n) => [n, runs.ca as string]))),
        ...env,
        [MARK]: this.mark,
      },
      stdio: ["pipe", "pipe", "pipe"],
      // Its own process group, by which what it started is known.
      detached: true,
      ...(runs.user === null ? {} : runs.user),
    });
    this.exited = new Promise((resolve) => {
      this.child.once("error", () => resolve(null));
      this.child.once("close", (code) => resolve(code));
    });
    void this.exited.then(() => this.wake());
    // What it leaves behind would hold its output open, and so its answer.
    this.child.once("exit", () => void this.end());
    // A program that ends before it has read its input breaks the pipe; its exit says what there is to know.
    this.child.stdin?.on("error", () => {});
    const hear = (chunk: Buffer): void => {
      this.heard = (this.heard + chunk.toString("utf8")).slice(-HEARD_MAX);
      this.wake();
    };
    this.child.stderr?.on("data", hear);
    this.hear = hear;
  }

  private readonly hear: (chunk: Buffer) => void;

  private wake(): void {
    for (const f of this.waiting) f();
  }

  /** What the program has printed to its error output, and to its output where `listen` was called, without the codes a
   *  terminal is driven by. */
  get text(): string {
    return this.heard.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\r/g, "");
  }

  /** Takes the program's output into `text` as well. */
  listen(): this {
    this.child.stdout?.on("data", this.hear);
    return this;
  }

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  /** Has `by` type into the program what is not to come here, and says what `by` does; false when it has no input. A
   *  program may repeat what is typed into it, so from before the first of it what it prints goes to `cat`, which drops
   *  it, and this process has no end of either pipe any more. */
  async typedBy(by: (input: Writable) => Promise<boolean>): Promise<boolean> {
    for (const stream of [this.child.stdout, this.child.stderr]) {
      if (stream === null || stream.destroyed) continue;
      const drain = spawn("cat", [], {
        env: { PATH: "/usr/bin:/bin" },
        stdio: [stream, "ignore", "ignore"],
        ...(this.user === null ? {} : this.user),
      });
      await once(drain, "spawn");
      stream.destroy();
    }
    return this.child.stdin !== null && (await by(this.child.stdin));
  }

  /** Waits until `find` finds something in `text`, or the program ends, or the time is over; null for the latter two. */
  async until<T>(find: (text: string) => T | null, ms: number): Promise<T | null> {
    const over = Date.now() + ms;
    let ended = false;
    void this.exited.then(() => {
      ended = true;
    });
    for (;;) {
      const found = find(this.text);
      if (found !== null) return found;
      const left = over - Date.now();
      if (ended || left <= 0) return null;
      await new Promise<void>((resolve) => {
        const done = () => {
          clearTimeout(timer);
          this.waiting.delete(done);
          resolve();
        };
        const timer = setTimeout(done, left);
        this.waiting.add(done);
      });
    }
  }

  /** The output line by line, to its end. */
  lines(): AsyncIterable<string> {
    return createInterface({ input: this.child.stdout as NonNullable<ChildProcess["stdout"]>, crlfDelay: Infinity });
  }

  /** The output as it comes. */
  async *pieces(): AsyncGenerator<string, void> {
    const decoder = new TextDecoder();
    for await (const chunk of this.child.stdout as AsyncIterable<Buffer>) yield decoder.decode(chunk, { stream: true });
  }

  write(text: string): void {
    this.child.stdin?.write(text);
  }

  /** Gives the program its whole input. */
  feed(text: string): void {
    this.child.stdin?.end(text);
  }

  private end(): Promise<void> {
    this.ending ??= this.sweep();
    return this.ending;
  }

  /** Ends every process of the program's, and looks again until there is none: one may start another meanwhile. */
  private async sweep(): Promise<void> {
    const { pid } = this.child;
    if (pid === undefined) return;
    const known = new Set<number>();
    const signal = (to: number): void => {
      try {
        process.kill(to, "SIGKILL");
      } catch {
        // It had ended.
      }
    };
    signal(-pid);
    for (const over = Date.now() + END_MS; Date.now() < over; await pause(20)) {
      const left = await living(pid, this.mark, known);
      for (const each of left) signal(each);
      if (left.length === 0) return;
    }
  }

  /** Ends the program and what it started. */
  async kill(): Promise<void> {
    await this.end();
    await Promise.race([this.exited, pause(OUTPUT_MS)]);
    for (const stream of [this.child.stdin, this.child.stdout, this.child.stderr]) stream?.destroy();
  }
}
