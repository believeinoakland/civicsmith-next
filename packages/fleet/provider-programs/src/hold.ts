// One sign-in, in the Durable Object that is its own: whom it serves, what is sealed of it, and the container its
// program runs in. The object never has the program's files open: they are sealed and opened in the container, and what
// comes out of it is already sealed. It holds one half of what opens them, and the caller the other.

import type {
  AnswerEvent,
  AnswerFailure,
  Ask,
  AskCode,
  FinishCode,
  Holder,
  OpenCode,
  RefCode,
  RunCode,
  SignInOpened,
} from "../contract.ts";
import { askBytes, programLimits, rowOf } from "./programs.ts";
import { HOST, HOST_PORT, type HostAsk, type HostHealth, jsonLines, read, type Sealing } from "./wire.ts";

/** The platform's container of a Durable Object, as far as it is used here. */
export type Machine = Pick<
  Container,
  | "running"
  | "images"
  | "start"
  | "monitor"
  | "destroy"
  | "getTcpPort"
  | "interceptOutboundHttps"
  | "setInactivityTimeout"
>;

/** What the object works with, all of it handed in. */
export interface HoldDeps {
  readonly storage: Pick<DurableObjectStorage, "get" | "put" | "delete" | "setAlarm" | "deleteAll" | "deleteAlarm">;
  readonly machine: Machine | undefined;
  /** The gate every request out of the container of `program` passes. */
  readonly gate: (program: string) => Fetcher;
  /** The key of this worker's own that states are sealed under, as it was installed. */
  readonly sealKey: string | null;
  /** The version of the program installed; null when there is none. */
  readonly installed: (program: string) => string | null;
  readonly now: () => number;
  /** Waits so long; when `over` is aborted, nobody waits any more, and no timer stays. */
  readonly wait: (ms: number, over?: AbortSignal) => Promise<void>;
  readonly random: (bytes: number) => Uint8Array;
  readonly later: (work: Promise<unknown>) => void;
}

/** What is kept of a sign-in besides its state. Neither the member nor the holder is: only their digests. */
interface Kept {
  readonly program: string;
  readonly member: string;
  readonly holder: string;
  readonly phase: "open" | "signed-in";
  readonly lapses: number;
}

const KEPT = "sign-in";
const STATE = "state";
/** The version the container was last found to run, for an object that did not find it itself. */
const RUNNING = "running";

const READY_MS = 60_000;
const READY_POLL_MS = 250;
/** How long a request that is not an answer may take in the container: a page to appear, a code to be taken. */
const STEP_MS = 90_000;
/** How much of an answer is held for a caller who does not read it, in bytes. */
const UNREAD_MAX = 8 * 1024 * 1024;

const LATE: unique symbol = Symbol("late");

const no = <Code extends string>(code: Code): { readonly ok: false; readonly code: Code } => ({ ok: false, code });

const base64 = (bytes: Uint8Array): string => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
export const base64url = (bytes: Uint8Array): string =>
  base64(bytes).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

const digest = async (text: string): Promise<string> =>
  base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8(text))));

/** Compares two digests in a time that does not depend on where they differ. */
function same(a: string, b: string): boolean {
  let differs = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) differs |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return differs === 0;
}

export const MIN_SEAL_KEY = 32;

/** A ref as it is presented to the object. */
export interface Presented {
  readonly member: string;
  readonly holder: string;
}

/** An answer on its way to the caller. What they have not read is held here, so that one who reads slowly, or stops and
 *  stays, keeps nothing the container says from being taken. `left` is called when they leave, or hold too much. */
function passage(left: () => void) {
  let to: ReadableStreamDefaultController<Uint8Array> | null = null;
  const leave = (): void => {
    // Closed already: the answer is whole here, and another may be under way.
    if (to === null) return;
    to = null;
    left();
  };
  const body = new ReadableStream<Uint8Array>(
    {
      start(controller) {
        to = controller;
      },
      cancel: leave,
    },
    { highWaterMark: UNREAD_MAX, size: (chunk) => chunk.byteLength },
  );
  return {
    body,
    write(value: object): void {
      if (to === null) return;
      if ((to.desiredSize ?? 0) > 0) return to.enqueue(utf8(`${JSON.stringify(value)}\n`));
      to.error(new Error("the answer was not read"));
      leave();
    },
    close(): void {
      to?.close();
      to = null;
    },
  };
}

export class Hold {
  /** Set while the program answers: when it has ended. */
  private answering: Promise<void> | null = null;
  /** Set while a step has the container: when it is over. A second step is refused, not queued. */
  private step: Promise<unknown> | null = null;
  /** Set while the member signs out: nothing else begins. */
  private leaving: Promise<{ readonly ok: true; readonly programSignedOut: boolean }> | null = null;
  /** Set once the sign-in is destroyed: what was still under way then keeps nothing of it. */
  private gone = false;
  /** The version the running container was found to hold. */
  private found: string | null = null;
  private readonly id: string;
  private readonly deps: HoldDeps;

  constructor(id: string, deps: HoldDeps) {
    this.id = id;
    this.deps = deps;
  }

  // ---- signing in ----

  async open(program: string, member: string): Promise<Omit<SignInOpened, "signIn"> | ReturnType<typeof no<OpenCode>>> {
    if (this.deps.sealKey === null) return no("seal-key-missing");
    const row = rowOf(program);
    if (row === undefined) return no("program-unknown");
    // Counted from before the program began to wait, so that it never lapses sooner than the member is told.
    const lapses = this.deps.now() + (row.signInMs ?? programLimits.signInMs);
    return this.taking(async () => {
      const ready = await this.start(program);
      const opened = ready === null ? await this.asked(HOST.open, {}, read.opened) : null;
      if (opened === null || !opened.ok) {
        await this.end();
        return no(ready ?? opened?.code ?? "container-unavailable");
      }
      const holder = base64url(this.deps.random(32)) as Holder;
      const kept: Kept = { program, member: await digest(member), holder: await digest(holder), phase: "open", lapses };
      await this.deps.storage.put(KEPT, kept);
      await this.rest(lapses);
      return {
        ok: true,
        holder,
        page: opened.page,
        codeToType: opened.codeToType,
        lapses: new Date(lapses).toISOString(),
      };
    });
  }

  async finish(
    ref: Presented,
    code: string | null,
  ): Promise<{ readonly ok: true } | ReturnType<typeof no<FinishCode>>> {
    const kept = await this.kept(ref);
    if (!("program" in kept)) return kept;
    if (kept.phase === "signed-in") return no("sign-in-finished");
    if (this.taken()) return no("busy");
    // What a sign-in under way knows is in its container alone: a new one could not finish it.
    if (this.deps.now() >= kept.lapses || !this.machine().running) {
      await this.end();
      return no("sign-in-lapsed");
    }
    if (rowOf(kept.program)?.signInEnds === "code-pasted" && code === null) return no("code-needed");
    return this.taking(async () => {
      const sealing = await this.sealing(kept, ref.holder);
      const finished = await this.asked(HOST.finish, { code, ...sealing }, read.finished);
      // The member signed out meanwhile.
      if (this.gone) return no("sign-in-unknown");
      if (finished === null) {
        if (this.machine().running) return no("container-unavailable");
        await this.end();
        return no("sign-in-lapsed");
      }
      if (!finished.ok) {
        if (finished.code !== "sign-in-waiting") await this.end();
        return no(finished.code);
      }
      await this.deps.storage.put({ [STATE]: finished.sealed, [KEPT]: { ...kept, phase: "signed-in" } satisfies Kept });
      await this.rest();
      return { ok: true };
    });
  }

  // ---- an answer ----

  /** Begins an answer, and gives its lines as they go to the caller. The object reads the container's to its end
   *  whether or not the caller stays, since the last of them may be the sign-in renewed. */
  async ask(
    ref: Presented,
    ask: Ask,
  ): Promise<{ readonly ok: true; readonly body: ReadableStream<Uint8Array> } | ReturnType<typeof no<AskCode>>> {
    const kept = await this.kept(ref);
    if (!("program" in kept)) return kept;
    if (kept.phase !== "signed-in") return no("sign-in-open");
    const row = rowOf(kept.program);
    if (row === undefined) return no("program-unknown");
    if (ask.model === null && row.modelNeeded) return no("model-needed");
    if (askBytes(ask) > row.promptBytes) return no("prompt-too-long");
    if (this.taken()) return no("busy");
    return this.taking(async () => {
      const ready = await this.start(kept.program);
      if (ready !== null) return no(ready);
      const sealed = await this.deps.storage.get<string>(STATE);
      if (sealed === undefined) return no("sign-in-unknown");
      const asked: HostAsk = {
        ...(await this.sealing(kept, ref.holder)),
        sealed,
        ask,
        answerMs: programLimits.answerMs,
        silenceMs: programLimits.silenceMs,
      };
      const response = await this.within(this.send(HOST.ask, asked), STEP_MS).catch((): typeof LATE => LATE);
      if (response === LATE) {
        // It may have begun all the same.
        await this.halt();
        return no("container-unavailable");
      }
      if (response.status !== 200 || response.body === null) {
        await response.body?.cancel().catch(() => {});
        return no(response.status === 409 ? "busy" : "container-unavailable");
      }
      // A caller who leaves ends the program's work, and what it renewed is still taken.
      let stopping: Promise<void> | null = null;
      const to = passage(() => {
        stopping = this.regain();
        this.deps.later(stopping);
      });
      const passing = this.pass(response.body, to, this.found ?? "")
        .catch((): AnswerEvent => ({ kind: "failed", code: "cut-off", use: null }))
        .then(async (end) => {
          // A stop still on its way would end the next answer.
          await stopping;
          this.answering = null;
          try {
            await this.rest();
          } finally {
            // Last of all: who hears it may ask again at once.
            to.write(end);
            to.close();
          }
        });
      this.answering = passing;
      this.deps.later(passing);
      return { ok: true, body: to.body };
    });
  }

  /** Passes on what the container says of an answer, but for its end, which is given once the container is free. */
  private async pass(
    from: ReadableStream<Uint8Array>,
    to: Pick<ReturnType<typeof passage>, "write">,
    version: string,
  ): Promise<AnswerEvent> {
    const over = this.deps.now() + programLimits.answerMs + STEP_MS;
    let why = "cut-off" as AnswerFailure;
    // The host keeps the limits itself. These are for a host that no longer does.
    const timed = {
      getReader: () => {
        const reader = from.getReader();
        return {
          read: async () => {
            const left = Math.min(over - this.deps.now(), programLimits.silenceMs + STEP_MS);
            const got = await this.within(reader.read(), left);
            if (got !== LATE) return got;
            why = "time-limit";
            throw new Error("the container is silent");
          },
          cancel: () => reader.cancel(),
        };
      },
    };
    to.write({ ok: true, stream: "ndjson", version });
    try {
      for await (const said of jsonLines(timed)) {
        const line = read.line(said);
        if (line === null) break;
        if (line.kind === "text") to.write(line);
        // Kept before anything after it is passed on: the token it replaces may be spent already.
        else if (line.kind === "sealed") await this.keep(line.sealed);
        else return line;
      }
    } catch {
      // The container ended, or is silent.
    }
    if (why === "time-limit") await this.halt();
    else if (this.machine().running) await this.regain();
    return { kind: "failed", code: why, use: null };
  }

  // ---- standing, moving on, the end ----

  async standing(ref: Presented) {
    const kept = await this.kept(ref, false);
    if (!("program" in kept)) return kept;
    return {
      ok: true,
      program: kept.program,
      state: kept.phase,
      running: this.machine().running ? (this.found ?? (await this.deps.storage.get<string>(RUNNING)) ?? null) : null,
      answering: this.answering !== null,
    } as const;
  }

  async update(
    ref: Presented,
    version: string,
  ): Promise<
    | { readonly ok: true; readonly version: string }
    | { readonly ok: false; readonly code: "version-not-installed"; readonly installed: string | null }
    | ReturnType<typeof no<RefCode | RunCode | "sign-in-open">>
  > {
    const kept = await this.kept(ref);
    if (!("program" in kept)) return kept;
    // Its container is the only place a sign-in under way lives.
    if (kept.phase !== "signed-in") return no("sign-in-open");
    const installed = this.deps.installed(kept.program);
    if (installed !== version) return { ok: false, code: "version-not-installed", installed };
    if (this.taken()) return no("busy");
    return this.taking(async () => {
      const ready = await this.start(kept.program);
      if (ready !== null) return no(ready);
      await this.rest();
      return { ok: true, version };
    });
  }

  async signOut(
    ref: Presented,
  ): Promise<{ readonly ok: true; readonly programSignedOut: boolean } | ReturnType<typeof no<RefCode>>> {
    const kept = await this.kept(ref, false);
    if (!("program" in kept)) return kept;
    this.leaving ??= this.leave(kept, ref.holder).finally(() => {
      this.leaving = null;
    });
    return this.leaving;
  }

  private async leave(kept: Kept, holder: string): Promise<{ readonly ok: true; readonly programSignedOut: boolean }> {
    let programSignedOut = false;
    // Without the worker's key the program cannot be shown its sign-in, and the state is destroyed all the same.
    if (kept.phase === "signed-in" && (await this.freed()) && this.deps.sealKey !== null) {
      programSignedOut = await this.taking(async () => {
        if ((await this.start(kept.program)) !== null) return false;
        const sealed = await this.deps.storage.get<string>(STATE);
        if (sealed === undefined) return false;
        const asked = { sealed, ...(await this.sealing(kept, holder)) };
        return (await this.asked(HOST.signOut, asked, read.signedOut))?.ok === true;
      });
    }
    await this.end();
    return { ok: true, programSignedOut };
  }

  /** Ends an answer under way and waits until nothing has the container; false when that takes too long. */
  private async freed(): Promise<boolean> {
    const free = async (): Promise<true> => {
      while (this.step !== null) await this.step.catch(() => {});
      if (this.answering !== null) {
        await this.regain();
        await this.answering;
      }
      return true;
    };
    return (await this.within(free(), STEP_MS).catch(() => LATE)) === true;
  }

  /** What the object does when its alarm fires: a sign-in nobody finished is destroyed, and a container nobody uses is
   *  ended. Nothing is lost by it: the state is sealed here, and the container's disk held none. */
  async tick(): Promise<void> {
    if (this.taken()) return this.rest();
    const kept = await this.deps.storage.get<Kept>(KEPT);
    if (kept?.phase === "open") {
      if (this.deps.now() < kept.lapses) return this.rest(kept.lapses);
      return this.end();
    }
    await this.taking(async () => {
      if (this.machine().running && this.found === null) await this.regain();
      await this.halt();
    });
  }

  // ---- within ----

  // canon:g9d4dd — A member's own subscription serves only that member
  /** The sign-in, when the ref is its own; otherwise one refusal, whatever does not fit. */
  private async kept(
    ref: Presented,
    opens = true,
  ): Promise<Kept | ReturnType<typeof no<"seal-key-missing" | "sign-in-unknown">>> {
    if (opens && this.deps.sealKey === null) return no("seal-key-missing");
    const kept = await this.deps.storage.get<Kept>(KEPT);
    const [member, holder] = await Promise.all([digest(ref.member), digest(ref.holder)]);
    if (kept === undefined || !same(kept.member, member) || !same(kept.holder, holder)) return no("sign-in-unknown");
    return kept;
  }

  /** The key this sign-in's state is sealed under: made of the worker's key and the holder together, so that neither
   *  opens it without the other, and bound to the sign-in, its program and its member. */
  private async sealing(kept: Kept, holder: string): Promise<Sealing> {
    const bound = `provider-programs/state/v1|${this.id}|${kept.program}|${kept.member}`;
    const secret = await crypto.subtle.importKey("raw", utf8(`${this.deps.sealKey}|${holder}`), "HKDF", false, [
      "deriveBits",
    ]);
    const bits = await crypto.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt: utf8(this.id), info: utf8(bound) },
      secret,
      256,
    );
    return { key: base64(new Uint8Array(bits)), bound };
  }

  private machine(): Machine {
    if (this.deps.machine === undefined) throw new Error("the class has no container");
    return this.deps.machine;
  }

  /** Whether something has the container, or is about to end the sign-in. */
  private taken(): boolean {
    return this.answering !== null || this.step !== null || this.leaving !== null;
  }

  private async taking<T>(work: () => Promise<T>): Promise<T> {
    const step = work();
    this.step = step;
    try {
      return await step;
    } finally {
      this.step = null;
    }
  }

  /** What `work` comes to, or `LATE` when it takes longer than `ms`: it then goes on, and nobody hears its end. */
  private async within<T>(work: Promise<T>, ms: number): Promise<T | typeof LATE> {
    const over = new AbortController();
    try {
      return await Promise.race([work, this.deps.wait(ms, over.signal).then((): typeof LATE => LATE)]);
    } finally {
      over.abort();
    }
  }

  private async keep(sealed: string): Promise<void> {
    if (!this.gone) await this.deps.storage.put(STATE, sealed);
  }

  /** Ends an answer the host has under way, and keeps the last state the host sealed: an object that was ended in the
   *  middle of an answer heard neither. */
  private async regain(): Promise<void> {
    const stopped = await this.asked(HOST.stop, {}, read.stopped);
    if (stopped !== null && stopped.sealed !== null) await this.keep(stopped.sealed);
  }

  /** Has the program's container up and answering, or says why it is not. */
  private async start(program: string): Promise<Exclude<RunCode, "busy" | "program-unknown"> | null> {
    const machine = this.machine();
    const row = rowOf(program);
    const version = this.deps.installed(program);
    const image = machine.images[program];
    if (row === undefined || version === null || image === undefined) return "program-not-installed";
    if (machine.running && this.found !== null) return null;
    if (machine.running) {
      // Up since before this object was. It may be of the build before this one, whose images were others.
      const health = await this.ready();
      if (health !== null) await this.regain();
      if (health?.program === program && health.version === version) return this.finds(version);
      await this.halt();
    }
    this.found = null;
    // The member signed out while this waited: what is started now would be ended by nobody.
    if (this.gone) return "container-unavailable";
    try {
      // Registered before the start, so that the certificate the gate answers with is there when the program begins.
      await machine.interceptOutboundHttps("*", this.deps.gate(program));
      machine.start({
        image,
        enableInternet: false,
        instance: { vcpu: 0.5, memoryMib: row.memoryMib, diskMb: 4000 },
      });
      // Watched so that its end is not an unhandled rejection; every request finds out for itself.
      this.deps.later(machine.monitor().catch(() => {}));
      // From here on it is ended when nobody uses it, whatever becomes of the step that started it.
      await this.rest();
      await machine.setInactivityTimeout(programLimits.idleMs);
    } catch {
      await this.halt();
      return "container-unavailable";
    }
    const health = await this.ready();
    if (!this.gone && health?.program === program && health.version === version) return this.finds(version);
    await this.halt();
    return this.gone || health === null ? "container-unavailable" : "version-differs";
  }

  private async finds(version: string): Promise<null> {
    this.found = version;
    await this.deps.storage.put(RUNNING, version);
    return null;
  }

  private async ready(): Promise<HostHealth | null> {
    let waited = true;
    const answers = async (): Promise<HostHealth | null> => {
      while (waited && this.machine().running) {
        try {
          const response = await this.machine().getTcpPort(HOST_PORT).fetch(`http://host${HOST.health}`);
          const health = read.health(await response.json());
          if (health !== null) return health;
        } catch {
          // Not listening yet.
        }
        await this.deps.wait(READY_POLL_MS);
      }
      return null;
    };
    const health = await this.within(answers(), READY_MS);
    waited = false;
    return health === LATE ? null : health;
  }

  private send(path: string, asked: object): Promise<Response> {
    return this.machine()
      .getTcpPort(HOST_PORT)
      .fetch(`http://host${path}`, { method: "POST", body: JSON.stringify(asked) });
  }

  /** One request that answers at once, read as `reads` has it; null when the container gives no such answer in time. */
  private async asked<T>(path: string, asked: object, reads: (said: unknown) => T | null): Promise<T | null> {
    const answer = async (): Promise<T | null> => {
      const response = await this.send(path, asked);
      const said: unknown = await response.json();
      return response.status === 200 ? reads(said) : null;
    };
    const said = await this.within(answer(), STEP_MS).catch(() => null);
    return said === LATE ? null : said;
  }

  private async rest(until = 0): Promise<void> {
    if (this.gone) return;
    const idle = this.deps.now() + programLimits.idleMs;
    await this.deps.storage.setAlarm(until > 0 ? Math.min(until, idle) : idle);
  }

  private async halt(): Promise<void> {
    this.found = null;
    if (!this.machine().running) return;
    await this.machine()
      .destroy()
      .catch(() => {});
    await this.deps.storage.delete(RUNNING);
  }

  private async end(): Promise<void> {
    this.gone = true;
    await this.halt();
    await this.deps.storage.deleteAlarm();
    await this.deps.storage.deleteAll();
  }
}
