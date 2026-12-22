// The provider's program as a process of the container: run as a user of its own, with an environment made for it, that
// can read neither the host's memory nor its environment. What it prints is given to the adapter and never logged.

import { type ChildProcess, spawn } from "node:child_process";
import { delimiter, join } from "node:path";
import { createInterface } from "node:readline";

/** Where programs are and whom they run as. */
export interface Runs {
  /** The folder of the programs' commands. */
  readonly bin: string;
  /** The user programs run as; null leaves the host's own, for a host that may not change it. */
  readonly user: { readonly uid: number; readonly gid: number } | null;
  /** Certificate authorities to trust besides the system's, one file of them all; null for the system's alone. */
  readonly ca: string | null;
}

export interface Command {
  readonly argv: readonly string[];
  readonly home: string;
  readonly env?: Readonly<Record<string, string>>;
  /** Whether it needs a terminal; its error output then comes with its output. */
  readonly terminal?: boolean;
}

/** The names under which programs in Node, Python, Go and Rust look for the authorities they trust. */
const CA_NAMES = ["NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE"] as const;

const quoted = (word: string): string => `'${word.replaceAll("'", `'\\''`)}'`;

/** How much of what a program prints is kept to be read: enough for a sign-in page or an error. */
const HEARD_MAX = 256 * 1024;

export class Program {
  readonly child: ChildProcess;
  readonly exited: Promise<number | null>;
  private heard = "";
  private readonly waiting = new Set<() => void>();

  constructor(runs: Runs, command: Command) {
    const { argv, home, env = {}, terminal = false } = command;
    const [name = "", ...rest] = argv;
    const file = join(runs.bin, name);
    const [spawned, args] = terminal
      ? // `script` gives the program a terminal, wide enough that no address in what it prints is broken by a line's end.
        ["script", ["-qefc", `stty cols 4000 rows 50; exec ${[file, ...rest].map(quoted).join(" ")}`, "/dev/null"]]
      : [file, rest];
    this.child = spawn(spawned, args, {
      cwd: join(home, "work"),
      env: {
        PATH: [runs.bin, "/usr/local/bin", "/usr/bin", "/bin"].join(delimiter),
        HOME: home,
        LANG: "C.UTF-8",
        TERM: terminal ? "xterm" : "dumb",
        NO_COLOR: "1",
        ...(runs.ca === null ? {} : Object.fromEntries(CA_NAMES.map((n) => [n, runs.ca as string]))),
        ...env,
      },
      stdio: ["pipe", "pipe", "pipe"],
      // Its own process group, so that what it started ends with it.
      detached: true,
      ...(runs.user === null ? {} : runs.user),
    });
    this.exited = new Promise((resolve) => {
      this.child.once("error", () => resolve(null));
      this.child.once("close", (code) => resolve(code));
    });
    void this.exited.then(() => this.wake());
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

  /** Ends the program and what it started. */
  async kill(): Promise<void> {
    const { pid } = this.child;
    if (pid !== undefined && this.child.exitCode === null && this.child.signalCode === null) {
      try {
        process.kill(-pid, "SIGKILL");
      } catch {
        // It had ended.
      }
    }
    await this.exited;
  }
}
