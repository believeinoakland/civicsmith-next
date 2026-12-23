// The program host: the server in a sign-in's container, which answers only the Durable Object that holds the sign-in. It
// has the keyholder bring the program's files into a home folder made for one request, runs the provider's program with
// them, passes on what the program answers, has what changed brought to the keyholder, and deletes the folder. It opens
// none of those files, and logs nothing.

import { randomUUID, timingSafeEqual } from "node:crypto";
import { chown, mkdir, rm } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import type { AnswerEvent, AnswerFailure, AnswerUse } from "../contract.ts";
import {
  HOST,
  HOST_KEY_HEADER,
  type HostAsk,
  type HostFinished,
  type HostHealth,
  type HostKeyOpened,
  type HostOpened,
  type HostRef,
  type HostStopped,
  isFields,
  isText,
  parsed,
  textOrNull,
} from "../src/wire.ts";
import { type Adapter, byKey, type Heard, KEY_FILE, type Run, type SigningIn } from "./adapter.mts";
import {
  asOne,
  clearShared,
  type Door,
  holds,
  isSettled,
  Keeper,
  placesIn,
  put,
  readWork,
  SETTLED_MS,
} from "./keeping.mts";
import { Program, type Runs, TEMPORARY } from "./process.mts";

export interface HostOptions {
  readonly program: string;
  readonly adapter: Adapter;
  readonly runs: Runs;
  /** The folder the home folders are made in. */
  readonly homes: string;
  readonly door: Door;
  /** What a request must bring: the object that started the container has it, and the program beside this has not. */
  readonly key: string;
}

/** How often a running program's kept files are looked at: a token it renews may end the one sealed before. */
const LOOK_MS = 2000;
/** The same for the file by which a sign-in is known to have ended, of which nothing else tells that it is whole. */
const WRITTEN_MS = 500;
/** How often the keyholder is tried once an answer has ended, and how long apart: what is not kept then is lost. */
const TRIES = 3;
const TRY_MS = 1000;
/** How much of an answer waits for a keyholder that does not take it, in bytes. */
const UNSENT_MAX = 8 * 1024 * 1024;
const VERSION_MS = 60_000;
const SIGN_OUT_MS = 60_000;

/** A home folder, and all that was started in it. */
class Home implements Run {
  readonly home: string;
  /** Whether it has a key in it, which the keyholder brought or the program made of its sign-in. */
  keyed = false;
  private readonly started: Program[] = [];
  private readonly options: HostOptions;

  private constructor(options: HostOptions) {
    this.options = options;
    this.home = join(options.homes, randomUUID());
  }

  /** Makes a home folder with the files of a sign-in in it, where `keeper` has some, and then the program's settings, which
   *  are always this build's: a program may have changed its own. Or says why the files could not be had. */
  static async make(options: HostOptions): Promise<Home>;
  static async make(options: HostOptions, keeper: Keeper): Promise<Home | "unknown" | "unreachable">;
  static async make(options: HostOptions, keeper?: Keeper): Promise<Home | "unknown" | "unreachable"> {
    const made = new Home(options);
    const { user } = options.runs;
    for (const folder of [made.home, join(made.home, "work"), join(made.home, TEMPORARY)]) {
      await mkdir(folder, { recursive: true, mode: 0o700 });
      if (user !== null) await chown(folder, user.uid, user.gid);
    }
    const brought = await keeper?.restore(made.home);
    if (brought === "unknown" || brought === "unreachable") {
      await made.remove();
      return brought;
    }
    for (const [path, text] of Object.entries(options.adapter.files ?? {})) await made.write(path, text);
    made.keyed = (await placesIn(made.home, [KEY_FILE])).size > 0;
    return made;
  }

  /** The files of the program's sign-in there are now: of one that was given a key, the key alone. */
  places(): ReturnType<typeof placesIn> {
    return placesIn(this.home, this.keyed ? [KEY_FILE] : this.options.adapter.keeps);
  }

  start(command: Parameters<Run["start"]>[0]): Program {
    const { env, keyName } = this.options.adapter;
    const program = new Program(this.options.runs, {
      ...command,
      home: this.home,
      env: { ...env, ...command.env },
      key: this.keyed && keyName !== undefined ? { file: join(this.home, KEY_FILE), name: keyName } : null,
    });
    this.started.push(program);
    return program;
  }

  write(path: string, text: string): Promise<string> {
    return put(this.home, path, text, this.options.runs.user);
  }

  read(path: string): Promise<string | null> {
    return readWork(this.home, path);
  }

  settled(path: string): Promise<boolean> {
    return isSettled(this.home, path, WRITTEN_MS);
  }

  holds(path: string, text: string): Promise<boolean> {
    return holds(this.home, path, text, this.options.runs.user);
  }

  async stop(): Promise<void> {
    await Promise.all(this.started.map((program) => program.kill()));
  }

  async remove(): Promise<void> {
    await this.stop();
    await rm(this.home, { recursive: true, force: true, maxRetries: 5 });
    await clearShared(this.options.runs.user);
  }
}

/** An answer under way: what ends it, and when it has ended. */
interface Answer {
  readonly over: (code: AnswerFailure) => void;
  readonly ended: Promise<void>;
}

class Host {
  /** A sign-in under way; `done` once the program says it has ended and only its files are still to be kept. */
  private signing: { readonly home: Home; readonly under: Pick<SigningIn, "finish">; done: boolean } | null = null;
  /** The end of a sign-in while it is made: whoever asks again meanwhile is given the same. */
  private finishing: Promise<HostFinished> | null = null;
  private answering: Answer | null = null;
  private readonly options: HostOptions;
  private readonly found: Promise<string | null>;

  constructor(options: HostOptions) {
    this.options = options;
    this.found = this.version();
  }

  /** The version the program itself states: the first number of three parts it prints, with what marks it as one before
   *  a release. */
  private async version(): Promise<string | null> {
    const home = await Home.make(this.options);
    try {
      const program = home.start({ argv: this.options.adapter.version }).listen();
      program.feed("");
      const end = new Promise<null>((resolve) => setTimeout(() => resolve(null), VERSION_MS).unref());
      await Promise.race([program.exited, end]);
      return program.text.match(/\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?/)?.[0] ?? null;
    } finally {
      await home.remove();
    }
  }

  async health(): Promise<HostHealth> {
    return { ok: true, program: this.options.program, version: await this.found };
  }

  async open(): Promise<HostOpened> {
    // Asked for in a home folder of its own, whose end clears the shared folders of all that is the program's.
    await this.found;
    await this.drop();
    const home = await Home.make(this.options);
    const under = await this.options.adapter.signIn(home).catch(() => null);
    if (under === null || !under.page.startsWith("https://")) {
      await home.remove();
      return { ok: false, code: "no-sign-in-page" };
    }
    this.signing = { home, under, done: false };
    return { ok: true, page: under.page, codeToType: under.codeToType };
  }

  /** Makes ready for the key that a person gives in place of a sign-in. */
  async openKey(): Promise<HostKeyOpened> {
    await this.found;
    await this.drop();
    const home = await Home.make(this.options);
    this.signing = { home, under: byKey(home), done: false };
    return { ok: true };
  }

  private keeper(ref: HostRef): Keeper {
    return new Keeper(this.options.door, ref, this.options.runs.user);
  }

  finish(ref: HostRef): Promise<HostFinished> {
    this.finishing ??= this.end(ref).finally(() => {
      this.finishing = null;
    });
    return this.finishing;
  }

  private async end(ref: HostRef): Promise<HostFinished> {
    const { signing } = this;
    if (signing === null) return { ok: false, code: "sign-in-lapsed" };
    const { home, under } = signing;
    const keeper = this.keeper(ref);
    if (!signing.done) {
      const stands = await under
        .finish((into) => into.typedBy((input) => keeper.typeCode(input)))
        .catch(() => "refused" as const);
      if (stands === "waiting") return { ok: false, code: "sign-in-waiting" };
      // Taken once the program has ended, so that no file is half written.
      await home.stop();
      signing.done = stands === "done";
      home.keyed = (await placesIn(home.home, [KEY_FILE])).size > 0;
    }
    const kept = signing.done ? await keeper.keep(home.home, await home.places()) : null;
    // The sign-in stands with the provider and its files are here still: asked again, only they are tried.
    if (kept === "unreachable") return { ok: false, code: "sign-in-waiting" };
    await this.drop();
    if (kept === "kept") return { ok: true };
    // The provider accepted it, and the keyholder keeps it no more, or takes what the program wrote for no sign-in.
    return { ok: false, code: kept === null ? "sign-in-refused" : "sign-in-lapsed" };
  }

  private async drop(): Promise<void> {
    const { signing } = this;
    this.signing = null;
    await signing?.home.remove();
  }

  get answers(): boolean {
    return this.answering !== null;
  }

  /** Ends the answer under way, if any, once all it keeps is with the keyholder. */
  async stop(): Promise<HostStopped> {
    this.answering?.over("cut-off");
    await this.answering?.ended;
    return { ok: true };
  }

  /** Begins an answer, whose lines go to `to`. There is one at a time: two would spend one renewing token. */
  ask(asked: HostAsk, to: (line: AnswerEvent) => void): Answer {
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
    to: (line: AnswerEvent) => void,
    ends: { readonly over: (code: AnswerFailure) => void; readonly cut: Promise<AnswerFailure> },
  ): Promise<AnswerEvent> {
    const keeper = this.keeper(asked);
    const home = await Home.make(this.options, keeper);
    if (typeof home === "string") {
      return { kind: "failed", code: home === "unknown" ? "signed-out" : "cut-off", use: null };
    }
    let use: AnswerUse | null = null;
    let seen = asOne(await home.places());
    /** Has the files kept anew where they changed; false when the keyholder did not answer. It refuses files that are gone
     *  or not whole, which are no sign-in. */
    const look = async (): Promise<boolean> => {
      const now = await home.places();
      const said = asOne(now);
      if (said === seen) return true;
      await pause(SETTLED_MS);
      if (asOne(await home.places()) !== said) return true;
      if ((await keeper.keep(home.home, now)) === "unreachable") return false;
      seen = said;
      return true;
    };
    let looking: Promise<unknown> = Promise.resolve();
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
    await looking.catch(() => {});
    for (let tries = 1; !(await look()) && tries < TRIES; tries++) await pause(TRY_MS);
    await home.remove();
    return end.kind === "text" ? end : { ...end, use };
  }

  /** Hears an answer to its end, which comes with whatever comes first: the program's, a tool, a stop, or the time. */
  private async hear(
    home: Home,
    asked: HostAsk,
    to: (line: AnswerEvent) => void,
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

  async signOut(ref: HostRef): Promise<{ readonly ok: boolean }> {
    await this.stop();
    await this.drop();
    const { adapter } = this.options;
    if (adapter.signOut === null) return { ok: false };
    const home = await Home.make(this.options, this.keeper(ref));
    if (typeof home === "string") return { ok: false };
    // A key is good until it is withdrawn at its provider's, which no program does.
    if (home.keyed) {
      await home.remove();
      return { ok: false };
    }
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

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** What opens a sign-in's files, in a form that a header of a request can carry; or null. */
function refOf(v: Readonly<Record<string, unknown>>): HostRef | null {
  const { signIn, member, holder } = v;
  const isPart = (part: unknown): part is string => isText(part) && /^[\w-]+$/.test(part);
  return isPart(signIn) && isPart(member) && isPart(holder) ? { signIn, member, holder } : null;
}

/** A request to answer, or null when it is not one this build sends. */
function hostAskOf(v: Readonly<Record<string, unknown>>): HostAsk | null {
  const { ask, answerMs, silenceMs } = v;
  const ref = refOf(v);
  const isTime = (ms: unknown): ms is number => typeof ms === "number" && ms > 0;
  if (ref === null || !isTime(answerMs) || !isTime(silenceMs) || !isFields(ask)) return null;
  const { instructions, prompt, model } = ask;
  if (!isText(instructions) || !isText(prompt) || !textOrNull(model)) return null;
  return { ...ref, ask: { instructions, prompt, model }, answerMs, silenceMs };
}

const json = (to: ServerResponse, body: object, status = 200): void => {
  to.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
};

export function createHost(options: HostOptions): Server {
  const host = new Host(options);
  const key = Buffer.from(options.key);
  const isKey = (given: unknown): boolean => {
    const it = Buffer.from(String(given ?? ""));
    return it.length === key.length && timingSafeEqual(it, key);
  };
  return createServer((from, to) => {
    // Whatever runs in the container can call this server too.
    if (!isKey(from.headers[HOST_KEY_HEADER])) return json(to, { ok: false }, 403);
    void (async () => {
      const chunks: Buffer[] = [];
      for await (const chunk of from) chunks.push(chunk as Buffer);
      const asked = parsed(Buffer.concat(chunks).toString("utf8") || "{}");
      if (from.url === HOST.health) return json(to, await host.health());
      if (from.method !== "POST" || !isFields(asked)) return json(to, { ok: false }, 404);
      const ref = refOf(asked);
      switch (from.url) {
        case HOST.open:
          return json(to, await host.open());
        case HOST.openKey:
          return json(to, await host.openKey());
        case HOST.stop:
          return json(to, await host.stop());
        case HOST.finish:
          return ref === null ? json(to, { ok: false }, 400) : json(to, await host.finish(ref));
        case HOST.signOut:
          return ref === null ? json(to, { ok: false }, 400) : json(to, await host.signOut(ref));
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
          // Nobody hears it any more.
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
