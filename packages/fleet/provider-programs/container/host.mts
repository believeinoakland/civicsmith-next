// The program host: the server in a sign-in's container, reached only by the Durable Object that holds the sign-in. It
// opens the sealed state for one request, runs the provider's program with it in a home folder made for that request,
// passes on what the program answers, seals what changed, and deletes the folder. It logs nothing.

import { randomUUID } from "node:crypto";
import { chown, mkdir, rm } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import type { AnswerEvent, AnswerFailure, AnswerUse } from "../contract.ts";
import {
  HOST,
  type HostAsk,
  type HostFinished,
  type HostHealth,
  type HostLine,
  type HostOpened,
  type HostStopped,
  isFields,
  isText,
  parsed,
  type Sealing,
  textOrNull,
} from "../src/wire.ts";
import type { Adapter, Heard, Run, SigningIn } from "./adapter.mts";
import { Program, type Runs } from "./process.mts";
import { areWhole, isSealing, open, type Packed, pack, put, readUnder, seal, unpack } from "./seal.mts";

export interface HostOptions {
  readonly program: string;
  readonly adapter: Adapter;
  readonly runs: Runs;
  /** The folder the home folders are made in. */
  readonly homes: string;
}

/** How often a running program's kept files are looked at: a token it renews may end the one sealed before. */
const LOOK_MS = 2000;
/** How long they must stay as they are to be taken: a file may be half written when it is read. */
const SETTLED_MS = 100;
/** How much of an answer waits for a worker that does not take it, in bytes. */
const UNSENT_MAX = 8 * 1024 * 1024;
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

  /** Makes a home folder with the files of a sign-in in it, and then the program's settings, which are always this
   *  build's: a program may have changed its own. */
  static async make(options: HostOptions, files: Packed = []): Promise<Home> {
    const made = new Home(options);
    const { user } = options.runs;
    for (const folder of [made.home, join(made.home, "work")]) {
      await mkdir(folder, { recursive: true, mode: 0o700 });
      if (user !== null) await chown(folder, user.uid, user.gid);
    }
    await unpack(made.home, files, user);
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

/** An answer under way: what ends it, and when it has ended. */
interface Answer {
  readonly over: (code: AnswerFailure) => void;
  readonly ended: Promise<void>;
}

class Host {
  private signing: { readonly home: Home; readonly under: SigningIn } | null = null;
  private answering: Answer | null = null;
  /** The last state sealed here, for a worker that did not hear of it. */
  private sealed: string | null = null;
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
    return files === null || !areWhole(files)
      ? { ok: false, code: "sign-in-refused" }
      : { ok: true, sealed: seal(files, sealing) };
  }

  private async drop(): Promise<void> {
    const { signing } = this;
    this.signing = null;
    await signing?.home.remove();
  }

  get answers(): boolean {
    return this.answering !== null;
  }

  /** Ends the answer under way, if any, once all it keeps is sealed. */
  async stop(): Promise<HostStopped> {
    this.answering?.over("cut-off");
    await this.answering?.ended;
    return { ok: true, sealed: this.sealed };
  }

  /** Begins an answer, whose lines go to `to`. There is one at a time: two would spend one renewing token. */
  ask(asked: HostAsk, to: (line: HostLine) => void): Answer {
    let over: (code: AnswerFailure) => void = () => {};
    const cut = new Promise<AnswerFailure>((resolve) => {
      over = resolve;
    });
    const ended = this.answer(asked, to, { over, cut })
      .catch((): AnswerEvent => ({ kind: "failed", code: "program-failed", use: null }))
      .then((end) => {
        // Before the last line: who hears it may ask again at once.
        this.answering = null;
        to(end);
      });
    this.answering = { over, ended };
    return this.answering;
  }

  private async answer(
    asked: HostAsk,
    to: (line: HostLine) => void,
    ends: { readonly over: (code: AnswerFailure) => void; readonly cut: Promise<AnswerFailure> },
  ): Promise<AnswerEvent> {
    const { adapter } = this.options;
    const files = open(asked.sealed, asked);
    if (files === null) return { kind: "failed", code: "signed-out", use: null };
    const home = await Home.make(this.options, files);
    let use: AnswerUse | null = null;
    let kept = files;
    const packed = () => pack(home.home, adapter.keeps).catch(() => null);
    /** Seals the kept files anew where they changed. Files that are gone, or not whole, are not taken for a sign-in. */
    const look = async (): Promise<void> => {
      const now = await packed();
      const said = JSON.stringify(now);
      if (now === null || said === JSON.stringify(kept) || !areWhole(now, kept)) return;
      await new Promise((resolve) => setTimeout(resolve, SETTLED_MS));
      if (JSON.stringify(await packed()) !== said) return;
      kept = now;
      this.sealed = seal(now, asked);
      to({ kind: "sealed", sealed: this.sealed });
    };
    let looking: Promise<void> = Promise.resolve();
    const looks = setInterval(() => {
      looking = looking.then(look);
    }, LOOK_MS);
    let end: AnswerEvent;
    try {
      end = await this.hear(home, asked, to, ends, (heard) => {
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
    return end.kind === "text" ? end : { ...end, use };
  }

  /** Hears an answer to its end, which comes with whatever comes first: the program's, a tool, a stop, or the time. */
  private async hear(
    home: Home,
    asked: HostAsk,
    to: (line: HostLine) => void,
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
        if (heard.kind === "text") to(heard);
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
    await this.stop();
    await this.drop();
    const { adapter } = this.options;
    const files = adapter.signOut === null ? null : open(sealed, sealing);
    if (adapter.signOut === null || files === null) return { ok: false };
    const home = await Home.make(this.options, files);
    try {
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

/** A request to answer, or null when it is not one this build sends. */
function hostAskOf(v: Readonly<Record<string, unknown>>): HostAsk | null {
  const { sealed, ask, answerMs, silenceMs } = v;
  const isTime = (ms: unknown): ms is number => typeof ms === "number" && ms > 0;
  if (!isSealing(v) || !isText(sealed) || !isTime(answerMs) || !isTime(silenceMs) || !isFields(ask)) return null;
  const { instructions, prompt, model } = ask;
  if (!isText(instructions) || !isText(prompt) || !textOrNull(model)) return null;
  return { key: v.key, bound: v.bound, sealed, ask: { instructions, prompt, model }, answerMs, silenceMs };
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
          return json(to, await host.stop());
        case HOST.finish:
          return isSealing(asked)
            ? json(to, await host.finish(typeof asked.code === "string" ? asked.code : null, asked))
            : json(to, { ok: false }, 400);
        case HOST.signOut:
          return isSealing(asked) && typeof asked.sealed === "string"
            ? json(to, await host.signOut(asked.sealed, asked))
            : json(to, { ok: false }, 400);
        case HOST.ask: {
          const ask = hostAskOf(asked);
          if (ask === null) return json(to, { ok: false }, 400);
          if (host.answers) return json(to, { ok: false }, 409);
          to.writeHead(200, { "content-type": "application/x-ndjson" });
          to.flushHeaders();
          const answer = host.ask(ask, (line) => {
            if (to.destroyed) return;
            to.write(`${JSON.stringify(line)}\n`);
            if (to.writableLength > UNSENT_MAX) answer.over("cut-off");
          });
          // Nobody hears it any more: a program that went on would renew the sign-in unheard.
          to.once("close", () => answer.over("cut-off"));
          await answer.ended;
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
