// One sign-in, in the Durable Object that is its own: whom it serves, and the container its program runs in. The files
// the program keeps its sign-in in never come here, and neither does a request to its provider: both go between the
// container and the keyholder, by a door the platform is given for it. The object passes on what names a sign-in there.

import { type ProgramSignInName, type ProgramSignIns, programDoor } from "@civicsmith/fleet-keyholder";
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
import {
  HOST,
  HOST_KEY_HEADER,
  HOST_PORT,
  type HostAsk,
  type HostHealth,
  type HostRef,
  jsonLines,
  read,
} from "./wire.ts";

/** The platform's container of a Durable Object, as far as it is used here. Of what the platform lets the owner of a
 *  container do, what would let it read a file there is left out: `exec` and the snapshots. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type Machine = Pick<
  Container,
  | "running"
  | "images"
  | "start"
  | "monitor"
  | "destroy"
  | "getTcpPort"
  | "interceptOutboundHttp"
  | "interceptOutboundHttps"
  | "setInactivityTimeout"
>;

/** What the object works with, all of it handed in. */
export interface HoldDeps {
  readonly storage: Pick<DurableObjectStorage, "get" | "put" | "delete" | "setAlarm" | "deleteAll" | "deleteAlarm">;
  readonly machine: Machine | undefined;
  /** The keyholder's door for the container of `program`, which every request out of it passes; null where the
   *  installation gave none. */
  readonly door: (program: string) => Fetcher | null;
  /** The keyholder, which keeps the files of the sign-ins. */
  readonly keyholder: ProgramSignIns;
  /** The version of the program installed; null when there is none. */
  readonly installed: (program: string) => string | null;
  readonly now: () => number;
  /** Waits so long; when `over` is aborted, nobody waits any more, and no timer stays. */
  readonly wait: (ms: number, over?: AbortSignal) => Promise<void>;
  readonly random: (bytes: number) => Uint8Array;
  readonly later: (work: Promise<unknown>) => void;
}

/** What is kept of a sign-in here. Neither the member nor the holder is: only their digests. */
interface Kept {
  readonly signIn: string;
  readonly program: string;
  readonly member: string;
  readonly holder: string;
  readonly phase: "open" | "signed-in";
  /** Whether the program was told to take the code the member gave. */
  readonly codeTaken: boolean;
  readonly lapses: number;
}

const KEPT = "sign-in";
/** The name of a sign-in that is over and whose files the keyholder has not said it erased. */
const ENDING = "ending";
/** The version the container was last found to run, for an object that did not find it itself. */
const RUNNING = "running";
/** What the container that is up was told to take requests by. It is new with each start, and opens nothing else. */
const HOST_KEY = "host-key";

/** How soon the keyholder is asked again to erase one, where it did not answer, and how often after that. */
const ENDING_MS = 60_000;
const STILL_ENDING_MS = 60 * 60_000;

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

/** What names a sign-in to the keyholder and opens its files there. None of it is the provider's token. */
const refOf = (kept: Kept, holder: string): HostRef & { readonly signIn: ProgramSignInName } => ({
  signIn: kept.signIn as ProgramSignInName,
  member: kept.member,
  holder,
});

/** What a keyholder that did not do what it was asked comes to here: one that may answer later, or one that is not there
 *  or not installed whole. */
const keyholderCode = (code: string): "container-unavailable" | "keyholder-missing" =>
  code === "keyholder-unreachable" ? "container-unavailable" : "keyholder-missing";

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
  /** The key of the running container, once it is read or made. */
  private key: string | null = null;
  private readonly deps: HoldDeps;

  constructor(deps: HoldDeps) {
    this.deps = deps;
  }

  // ---- signing in ----

  async open(
    signIn: string,
    program: string,
    member: string,
  ): Promise<Omit<SignInOpened, "signIn"> | ReturnType<typeof no<OpenCode>>> {
    const row = rowOf(program);
    if (row === undefined) return no("program-unknown");
    if (this.deps.door(program) === null) return no("keyholder-missing");
    // Counted from before the program began to wait, so that it never lapses sooner than the member is told.
    const lapses = this.deps.now() + (row.signInMs ?? programLimits.signInMs);
    return this.taking(async () => {
      const holder = base64url(this.deps.random(32)) as Holder;
      const kept: Kept = {
        signIn,
        program,
        member: await digest(member),
        holder: await digest(holder),
        phase: "open",
        codeTaken: false,
        lapses,
      };
      const refused = await this.start(program);
      const begun =
        refused ??
        (await this.deps.keyholder.begin({
          ...refOf(kept, holder),
          program,
          code: row.signInEnds === "code-pasted",
        }));
      if (typeof begun === "string" || !begun.ok) {
        await this.halt();
        return no(typeof begun === "string" ? begun : keyholderCode(begun.code));
      }
      // Before the program is asked for its page: from here on there is something to erase.
      await this.deps.storage.put(KEPT, kept);
      const opened = await this.asked(HOST.open, {}, read.opened);
      if (opened === null || !opened.ok) {
        await this.end();
        return no(opened?.code ?? "container-unavailable");
      }
      await this.rest(lapses);
      return {
        ok: true,
        holder,
        page: opened.page,
        codeToType: opened.codeToType,
        give: begun.give,
        lapses: new Date(lapses).toISOString(),
      };
    });
  }

  async finish(ref: Presented): Promise<{ readonly ok: true } | ReturnType<typeof no<FinishCode>>> {
    const kept = await this.kept(ref);
    if (!("program" in kept)) return kept;
    if (kept.phase === "signed-in") return no("sign-in-finished");
    if (this.taken()) return no("busy");
    return this.taking(async () => {
      // What a sign-in under way knows is in its container alone: a new one could not finish it.
      if (this.deps.now() >= kept.lapses || !this.machine().running) return this.settle(kept);
      const refused = await this.lacksCode(kept);
      if (refused !== null) return no(refused);
      const finished = await this.asked(HOST.finish, refOf(kept, ref.holder), read.finished);
      // The member signed out meanwhile.
      if (this.gone) return no("sign-in-unknown");
      // The host may still be at it, and gives its end to whoever asks again.
      if (finished === null && this.machine().running) return no("container-unavailable");
      // It may have finished for a caller, or an object, that did not hear of it.
      if (finished === null || (!finished.ok && finished.code === "sign-in-lapsed")) return this.settle(kept);
      if (finished.ok) return this.signedIn(kept);
      if (finished.code !== "sign-in-waiting") await this.end();
      return no(finished.code);
    });
  }

  private async signedIn(kept: Kept): Promise<{ readonly ok: true }> {
    await this.deps.storage.put(KEPT, { ...kept, phase: "signed-in" } satisfies Kept);
    await this.rest();
    return { ok: true };
  }

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  /** What a sign-in that no container can finish any more came to: the keyholder has its files only where it ended well,
   *  whether or not that was heard here. While the keyholder does not say, nothing of it is destroyed. */
  private async settle(kept: Kept): Promise<{ readonly ok: true } | ReturnType<typeof no<FinishCode>>> {
    const stands = await this.deps.keyholder.state(kept.signIn as ProgramSignInName);
    if (this.gone) return no("sign-in-unknown");
    if (!stands.ok && stands.code !== "program-sign-in-absent") return no(keyholderCode(stands.code));
    if (stands.ok && stands.files) return this.signedIn(kept);
    await this.end();
    return no("sign-in-lapsed");
  }

  /** Why a sign-in that ends with a code from its page cannot be finished yet, or null. A code the program has taken is
   *  its own to judge. */
  private async lacksCode(kept: Kept): Promise<"code-needed" | "container-unavailable" | "keyholder-missing" | null> {
    if (rowOf(kept.program)?.signInEnds !== "code-pasted" || kept.codeTaken) return null;
    const stands = await this.deps.keyholder.state(kept.signIn as ProgramSignInName);
    if (!stands.ok) return stands.code === "program-sign-in-absent" ? "code-needed" : keyholderCode(stands.code);
    if (!stands.code) return "code-needed";
    await this.deps.storage.put(KEPT, { ...kept, codeTaken: true } satisfies Kept);
    return null;
  }

  // ---- an answer ----

  /** Begins an answer, and gives its lines as they go to the caller. The object reads the container's to its end
   *  whether or not the caller stays, so that it knows when the container is free. */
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
    if (ask.model !== null && !row.modelTaken) return no("model-not-taken");
    if (askBytes(ask) > row.promptBytes) return no("prompt-too-long");
    if (this.taken()) return no("busy");
    return this.taking(async () => {
      const ready = await this.start(kept.program);
      if (ready !== null) return no(ready);
      const asked: HostAsk = {
        ...refOf(kept, ref.holder),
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
      // A caller who leaves ends the program's work.
      let stopping: Promise<void> | null = null;
      const to = passage(() => {
        stopping = this.stop();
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
        else return line;
      }
    } catch {
      // The container ended, or is silent.
    }
    if (why === "time-limit") await this.halt();
    else if (this.machine().running) await this.stop();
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
    // Without its door the program cannot be shown its sign-in, and what is kept is destroyed all the same.
    if (kept.phase === "signed-in" && (await this.freed()) && this.deps.door(kept.program) !== null) {
      programSignedOut = await this.taking(async () => {
        if ((await this.start(kept.program)) !== null) return false;
        return (await this.asked(HOST.signOut, refOf(kept, holder), read.signedOut))?.ok === true;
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
        await this.stop();
        await this.answering;
      }
      return true;
    };
    return (await this.within(free(), STEP_MS).catch(() => LATE)) === true;
  }

  /** What the object does when its alarm fires: a sign-in nobody finished is destroyed, a container nobody uses is ended,
   *  and the keyholder is asked again to erase what it did not say it had. Nothing is lost by it: the container's disk
   *  held nothing but for the length of a request. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async tick(): Promise<void> {
    const ending = await this.deps.storage.get<string>(ENDING);
    if (this.taken()) {
      if (ending === undefined) return this.rest();
      // It is being erased, and this alarm is all that goes on with it should the object stop before that is done.
      return this.deps.storage.setAlarm(this.deps.now() + ENDING_MS);
    }
    if (ending !== undefined) return this.erase(ending, STILL_ENDING_MS);
    const kept = await this.deps.storage.get<Kept>(KEPT);
    if (kept?.phase === "open") {
      if (this.deps.now() < kept.lapses) return this.rest(kept.lapses);
      return this.taking(async () => {
        const settled = await this.settle(kept);
        if (settled.ok || this.gone) return;
        await this.halt();
        await this.deps.storage.setAlarm(this.deps.now() + ENDING_MS);
      });
    }
    await this.taking(async () => {
      if (this.machine().running && this.found === null) await this.stop();
      await this.halt();
    });
  }

  // ---- within ----

  // canon:g9d4dd — A member's own subscription serves only that member
  /** The sign-in, when the ref is its own; otherwise one refusal, whatever does not fit. */
  private async kept(
    ref: Presented,
    opens = true,
  ): Promise<Kept | ReturnType<typeof no<"keyholder-missing" | "sign-in-unknown">>> {
    const kept = await this.deps.storage.get<Kept>(KEPT);
    const [member, holder] = await Promise.all([digest(ref.member), digest(ref.holder)]);
    if (kept === undefined || !same(kept.member, member) || !same(kept.holder, holder)) return no("sign-in-unknown");
    return opens && this.deps.door(kept.program) === null ? no("keyholder-missing") : kept;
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

  /** Ends an answer the host has under way, once what the program renewed is with the keyholder. */
  private async stop(): Promise<void> {
    await this.asked(HOST.stop, {}, read.stopped);
  }

  /** Has the program's container up and answering, or says why it is not. */
  private async start(
    program: string,
  ): Promise<Exclude<RunCode, "busy" | "program-unknown"> | "keyholder-missing" | null> {
    const machine = this.machine();
    const row = rowOf(program);
    const version = this.deps.installed(program);
    const image = machine.images[program];
    if (row === undefined || version === null || image === undefined) return "program-not-installed";
    const door = this.deps.door(program);
    if (door === null) return "keyholder-missing";
    if (machine.running && this.found !== null) return null;
    if (machine.running) {
      // Up since before this object was. It may be of the build before this one, whose images were others.
      const health = await this.ready();
      if (health !== null) await this.stop();
      if (health?.program === program && health.version === version) return this.finds(version);
      await this.halt();
    }
    this.found = null;
    // The member signed out while this waited: what is started now would be ended by nobody.
    if (this.gone) return "container-unavailable";
    this.key = base64url(this.deps.random(32));
    await this.deps.storage.put(HOST_KEY, this.key);
    try {
      // The two ways out of the container, both the keyholder's. Registered before the start, so that the certificate the
      // door answers with is there when the program begins.
      await machine.interceptOutboundHttp(programDoor.host, door);
      await machine.interceptOutboundHttps("*", door);
      machine.start({
        image,
        enableInternet: false,
        env: { KEYHOLDER_DOOR: JSON.stringify(programDoor), HOST_KEY: this.key },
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
          const response = await this.send(HOST.health);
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

  private async send(path: string, asked: object = {}): Promise<Response> {
    this.key ??= (await this.deps.storage.get<string>(HOST_KEY)) ?? "";
    return this.machine()
      .getTcpPort(HOST_PORT)
      .fetch(`http://host${path}`, {
        method: "POST",
        headers: { [HOST_KEY_HEADER]: this.key },
        body: JSON.stringify(asked),
      });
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
    if (this.machine().running) {
      await this.machine()
        .destroy()
        .catch(() => {});
    }
    this.key = null;
    await this.deps.storage.delete(RUNNING);
    await this.deps.storage.delete(HOST_KEY);
  }

  private async end(): Promise<void> {
    this.gone = true;
    const kept = await this.deps.storage.get<Kept>(KEPT);
    // Before anything else, so that whatever stops here in the middle leaves it to the alarm.
    if (kept !== undefined) {
      await this.deps.storage.put(ENDING, kept.signIn);
      await this.deps.storage.delete(KEPT);
      await this.deps.storage.setAlarm(this.deps.now() + ENDING_MS);
    }
    await this.halt();
    if (kept === undefined) await this.clear();
    else await this.erase(kept.signIn, ENDING_MS);
  }

  // canon:9wkf8f — The member can disconnect at any time
  /** Has the keyholder erase what it keeps of a sign-in that is over, and then forgets it here too; or sets the alarm to
   *  ask again after so many milliseconds. */
  private async erase(signIn: string, again: number): Promise<void> {
    if (this.machine().running) await this.halt();
    const ended = await this.deps.keyholder.end(signIn as ProgramSignInName);
    // One that is not there at all, or was never installed whole, may keep it still.
    if (ended.ok) await this.clear();
    else await this.deps.storage.setAlarm(this.deps.now() + again);
  }

  private async clear(): Promise<void> {
    await this.deps.storage.deleteAlarm();
    await this.deps.storage.deleteAll();
  }
}
