// The program host: the server in a sign-in's container, reached only by the Durable Object that holds the sign-in. It
// opens the sealed state for one request, runs the provider's program with it in a home folder made for that request,
// passes on what the program answers, seals what changed, and deletes the folder. It logs nothing.

import { randomUUID } from "node:crypto";
import { chown, mkdir, rm } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import type { AnswerEvent, AnswerFailure, AnswerUse, Ask } from "../contract.ts";
import {
  HOST,
  type HostAsk,
  type HostFinished,
  type HostHealth,
  type HostLine,
  type HostOpened,
  isFields,
  parsed,
  type Sealing,
} from "../src/wire.ts";
import type { Adapter, Heard, Run, SigningIn } from "./adapter.mts";
import { Program, type Runs } from "./process.mts";
import { isSealing, open, pack, put, readUnder, seal, unpack } from "./seal.mts";

export interface HostOptions {
  readonly program: string;
  readonly adapter: Adapter;
  readonly runs: Runs;
  /** The folder the home folders are made in. */
  readonly homes: string;
}

/** How often a running program's kept files are looked at: a token it renews may end the one sealed before. */
const LOOK_MS = 2000;
const VERSION_MS = 60_000;
const SIGN_OUT_MS = 60_000;

/** A home folder, and all that was started in it. */
class Home implements Run {
  readonly home: string;
  private readonly started: Program[] = [];
  private readonly options: HostOptions;

  private constructor(options: HostOptions) {
    this.options = options;
    this.home = join(options.homes, randomUUID());
  }

  static async make(options: HostOptions): Promise<Home> {
    const made = new Home(options);
    const { user } = options.runs;
    for (const folder of [made.home, join(made.home, "work")]) {
      await mkdir(folder, { recursive: true, mode: 0o700 });
      if (user !== null) await chown(folder, user.uid, user.gid);
    }
    for (const [path, text] of Object.entries(options.adapter.files ?? {})) await made.write(path, text);
    return made;
  }

  start(command: Parameters<Run["start"]>[0]): Program {
    const program = new Program(this.options.runs, {
      ...command,
      home: this.home,
      env: { ...this.options.adapter.env, ...command.env },
    });
    this.started.push(program);
    return program;
  }

  write(path: string, text: string): Promise<string> {
    return put(this.home, path, text, this.options.runs.user);
  }

  read(path: string): Promise<string | null> {
    return readUnder(this.home, path);
  }

  async stop(): Promise<void> {
    await Promise.all(this.started.map((program) => program.kill()));
  }

  async remove(): Promise<void> {
    await this.stop();
    await rm(this.home, { recursive: true, force: true, maxRetries: 5 });
  }
}

class Host {
  private signing: { readonly home: Home; readonly under: SigningIn } | null = null;
  private stopping: (() => void) | null = null;
  private readonly options: HostOptions;
  private readonly found: Promise<string | null>;

  constructor(options: HostOptions) {
    this.options = options;
    this.found = this.version();
  }

  /** The version the program itself states: the first number of three parts it prints. */
  private async version(): Promise<string | null> {
    const home = await Home.make(this.options);
    try {
      const program = home.start({ argv: this.options.adapter.version }).listen();
      program.feed("");
      const end = new Promise<null>((resolve) => setTimeout(() => resolve(null), VERSION_MS).unref());
      await Promise.race([program.exited, end]);
      return program.text.match(/\d+\.\d+\.\d+/)?.[0] ?? null;
    } finally {
      await home.remove();
    }
  }

  async health(): Promise<HostHealth> {
    return { ok: true, program: this.options.program, version: await this.found };
  }

  async open(): Promise<HostOpened> {
    await this.drop();
    const home = await Home.make(this.options);
    const under = await this.options.adapter.signIn(home).catch(() => null);
    if (under === null || !under.page.startsWith("https://")) {
      await home.remove();
      return { ok: false, code: "no-sign-in-page" };
    }
    this.signing = { home, under };
    return { ok: true, page: under.page, codeToType: under.codeToType };
  }

  async finish(code: string | null, sealing: Sealing): Promise<HostFinished> {
    if (this.signing === null) return { ok: false, code: "sign-in-lapsed" };
    const { home, under } = this.signing;
    const stands = await under.finish(code).catch(() => "refused" as const);
    if (stands === "waiting") return { ok: false, code: "sign-in-waiting" };
    // Read once the program has ended, so that no file is half written.
    await home.stop();
    const files = stands === "done" ? await pack(home.home, this.options.adapter.keeps) : null;
    await this.drop();
    return files === null || files.length === 0
      ? { ok: false, code: "sign-in-refused" }
      : { ok: true, sealed: seal(files, sealing) };
  }

  private async drop(): Promise<void> {
    const { signing } = this;
    this.signing = null;
    await signing?.home.remove();
  }

  stop(): void {
    this.stopping?.();
  }

  async ask(asked: HostAsk, to: (line: HostLine) => Promise<void>): Promise<void> {
    const { adapter, runs } = this.options;
    // From here on, before anything is waited for: a stop may come at once.
    let over: (code: AnswerFailure) => void = () => {};
    const cut = new Promise<AnswerFailure>((resolve) => {
      over = resolve;
    });
    this.stopping = () => over("cut-off");
    const files = open(asked.sealed, asked);
    if (files === null) return to({ kind: "failed", code: "signed-out", use: null });
    const home = await Home.make(this.options);
    let use: AnswerUse | null = null;
    let kept = JSON.stringify(files);
    /** Seals the kept files anew where they changed. Files that are gone are not taken for a sign-in. */
    const look = async (): Promise<void> => {
      const now = await pack(home.home, adapter.keeps).catch(() => null);
      const said = JSON.stringify(now);
      if (now === null || now.length === 0 || said === kept || now.some(([, bytes]) => bytes === "")) return;
      kept = said;
      await to({ kind: "sealed", sealed: seal(now, asked) });
    };
    let looking: Promise<void> = Promise.resolve();
    const looks = setInterval(() => {
      looking = looking.then(look);
    }, LOOK_MS);
    let end: AnswerEvent;
    try {
      await unpack(home.home, files, runs.user);
      end = await this.hear(home, asked, to, { over, cut }, (heard) => {
        use =
          use === null
            ? heard
            : {
                input: use.input + heard.input,
                cached: use.cached === null || heard.cached === null ? null : use.cached + heard.cached,
                output: use.output + heard.output,
              };
      });
    } catch {
      end = { kind: "failed", code: "program-failed", use: null };
    }
    clearInterval(looks);
    await home.stop();
    await looking;
    await look();
    await home.remove();
    this.stopping = null;
    await to({ ...end, use } as AnswerEvent);
  }

  /** Hears an answer to its end, which comes with whatever comes first: the program's, a tool, a stop, or the time. */
  private async hear(
    home: Home,
    asked: HostAsk,
    to: (line: HostLine) => Promise<void>,
    { over, cut }: { readonly over: (code: AnswerFailure) => void; readonly cut: Promise<AnswerFailure> },
    uses: (use: AnswerUse) => void,
  ): Promise<AnswerEvent> {
    const failed = (code: AnswerFailure): AnswerEvent => ({ kind: "failed", code, use: null });
    const total = setTimeout(() => over("time-limit"), asked.answerMs);
    let silence = setTimeout(() => over("time-limit"), asked.silenceMs);
    const hearing = this.options.adapter.answer(home, asked.ask);
    try {
      for (;;) {
        const next = await Promise.race([hearing.next(), cut]);
        if (typeof next === "string") return failed(next);
        if (next.done) return failed("program-failed");
        const heard: Heard = next.value;
        clearTimeout(silence);
        silence = setTimeout(() => over("time-limit"), asked.silenceMs);
        if (heard.kind === "tool") return failed("tool-tried");
        if (heard.kind === "text") await to(heard);
        else if (heard.kind === "use") uses(heard.use);
        else if (heard.kind === "failed") return failed(heard.code);
        else return { kind: "done", whole: heard.whole, use: null };
      }
    } finally {
      clearTimeout(total);
      clearTimeout(silence);
    }
  }

  async signOut(sealed: string, sealing: Sealing): Promise<{ readonly ok: boolean }> {
    await this.drop();
    const { adapter, runs } = this.options;
    const files = adapter.signOut === null ? null : open(sealed, sealing);
    if (adapter.signOut === null || files === null) return { ok: false };
    const home = await Home.make(this.options);
    try {
      await unpack(home.home, files, runs.user);
      if (typeof adapter.signOut === "function") return { ok: await adapter.signOut(home) };
      const program = home.start({ argv: adapter.signOut }).listen();
      program.feed("");
      const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), SIGN_OUT_MS).unref());
      return { ok: (await Promise.race([program.exited, late])) === 0 };
    } catch {
      return { ok: false };
    } finally {
      await home.remove();
    }
  }
}

const json = (to: ServerResponse, body: object, status = 200): void => {
  to.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
};

export function createHost(options: HostOptions): Server {
  const host = new Host(options);
  return createServer((from, to) => {
    void (async () => {
      const chunks: Buffer[] = [];
      for await (const chunk of from) chunks.push(chunk as Buffer);
      const asked = parsed(Buffer.concat(chunks).toString("utf8") || "{}");
      if (from.url === HOST.health) return json(to, await host.health());
      if (from.method !== "POST" || !isFields(asked)) return json(to, { ok: false }, 404);
      switch (from.url) {
        case HOST.open:
          return json(to, await host.open());
        case HOST.stop:
          host.stop();
          return json(to, { ok: true });
        case HOST.finish:
          return isSealing(asked)
            ? json(to, await host.finish(typeof asked.code === "string" ? asked.code : null, asked))
            : json(to, { ok: false }, 400);
        case HOST.signOut:
          return isSealing(asked) && typeof asked.sealed === "string"
            ? json(to, await host.signOut(asked.sealed, asked))
            : json(to, { ok: false }, 400);
        case HOST.ask: {
          if (!isSealing(asked) || typeof asked.sealed !== "string" || !isFields(asked.ask)) {
            return json(to, { ok: false }, 400);
          }
          to.writeHead(200, { "content-type": "application/x-ndjson" });
          to.flushHeaders();
          await host.ask({ ...(asked as unknown as HostAsk), ask: asked.ask as unknown as Ask }, async (line) => {
            if (to.destroyed) return;
            if (!to.write(`${JSON.stringify(line)}\n`)) {
              await new Promise<void>((resolve) => {
                to.once("drain", resolve).once("close", resolve);
              });
            }
          });
          to.end();
          return;
        }
        default:
          return json(to, { ok: false }, 404);
      }
    })().catch(() => {
      if (to.headersSent) to.destroy();
      else json(to, { ok: false }, 500);
    });
  });
}
