// One sign-in, in the Durable Object that is its own: whom it serves, what is sealed of it, and the container its
// program runs in. The object never has the program's files open: they are sealed and opened in the container, and what
// comes out of it is already sealed. It holds one half of what opens them, and the caller the other.

import type { Ask, AskCode, FinishCode, OpenCode, RefCode, RunCode, SignInOpened } from "../contract.ts";
import { askBytes, programLimits, rowOf } from "./programs.ts";
import {
  HOST,
  HOST_PORT,
  type HostAsk,
  type HostFinished,
  type HostHealth,
  type HostLine,
  type HostOpened,
  isFields,
  jsonLines,
  type Sealing,
} from "./wire.ts";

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
  readonly storage: Pick<DurableObjectStorage, "get" | "put" | "setAlarm" | "deleteAll" | "deleteAlarm">;
  readonly machine: Machine | undefined;
  /** The gate every request out of the container of `program` passes. */
  readonly gate: (program: string) => Fetcher;
  /** The key of this worker's own that states are sealed under, as it was installed. */
  readonly sealKey: string | null;
  /** The version of the program installed; null when there is none. */
  readonly installed: (program: string) => string | null;
  readonly now: () => number;
  readonly wait: (ms: number) => Promise<void>;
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

const READY_MS = 60_000;
const READY_POLL_MS = 250;
/** How long a request that is not an answer may take in the container: a page to appear, a code to be taken. */
const STEP_MS = 90_000;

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

export class Hold {
  /** Set while the program answers, and to what ends it. */
  private answering: { readonly stop: () => Promise<void>; readonly ended: Promise<void> } | null = null;
  /** Held by a step that has the container; a second one is refused, not queued. */
  private stepping = false;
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
    const ready = await this.start(program);
    if (ready !== null) return no(ready);
    const opened = await this.step<HostOpened>(HOST.open, {});
    if (opened === null || !opened.ok) {
      await this.end();
      return no(opened === null ? "container-unavailable" : opened.code);
    }
    const holder = base64url(this.deps.random(32));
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
  }

  async finish(
    ref: Presented,
    code: string | null,
  ): Promise<{ readonly ok: true } | ReturnType<typeof no<FinishCode>>> {
    const kept = await this.kept(ref);
    if (!("program" in kept)) return kept;
    if (kept.phase === "signed-in") return no("sign-in-finished");
    if (this.stepping) return no("busy");
    // What a sign-in under way knows is in its container alone: a new one could not finish it.
    if (this.deps.now() >= kept.lapses || !this.machine().running) {
      await this.end();
      return no("sign-in-lapsed");
    }
    if (rowOf(kept.program)?.signInEnds === "code-pasted" && code === null) return no("code-needed");
    const finished = await this.taking(async () =>
      this.step<HostFinished>(HOST.finish, { code, ...(await this.sealing(kept, ref.holder)) }),
    );
    if (finished === null) {
      if (this.machine().running) return no("container-unavailable");
      await this.end();
      return no("sign-in-lapsed");
    }
    if (!finished.ok) {
      if (finished.code !== "sign-in-waiting") await this.end();
      return no(finished.code);
    }
    await this.deps.storage.put(STATE, finished.sealed);
    await this.deps.storage.put(KEPT, { ...kept, phase: "signed-in" } satisfies Kept);
    await this.rest();
    return { ok: true };
  }

  // ---- an answer ----

  /** Begins an answer, and gives its lines as they go to the caller. The object reads the container's to their end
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
    if (this.answering !== null || this.stepping) return no("busy");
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
      const response = await this.send(HOST.ask, asked).catch(() => null);
      if (response === null || response.status !== 200 || response.body === null) {
        await response?.body?.cancel().catch(() => {});
        return no("container-unavailable");
      }
      const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
      const passing = this.pass(response.body, writable.getWriter(), this.found ?? "").finally(async () => {
        this.answering = null;
        await this.rest();
      });
      const stop = async () => {
        await this.send(HOST.stop, {})
          .then((r) => r.body?.cancel())
          .catch(() => {});
      };
      this.answering = { stop, ended: passing };
      this.deps.later(passing);
      return { ok: true, body: readable };
    });
  }

  private async pass(
    from: ReadableStream<Uint8Array>,
    to: WritableStreamDefaultWriter<Uint8Array>,
    version: string,
  ): Promise<void> {
    let listening = true;
    let ended = false;
    const write = async (value: object): Promise<void> => {
      if (!listening) return;
      try {
        await to.write(utf8(`${JSON.stringify(value)}\n`));
      } catch {
        // The caller left: the program's work ends, and what it renewed is still taken.
        listening = false;
        await this.answering?.stop();
      }
    };
    // A caller who leaves while the program is silent is noticed here, before a next write could fail.
    void to.closed.catch(async () => {
      if (!ended) await this.answering?.stop();
    });
    await write({ ok: true, stream: "ndjson", version });
    try {
      for await (const line of jsonLines(from)) {
        if (!isFields(line)) break;
        const said = line as unknown as HostLine;
        if (said.kind === "sealed") {
          // Kept before anything after it is passed on: the token it replaces may be spent already.
          await this.deps.storage.put(STATE, said.sealed);
          continue;
        }
        if (said.kind !== "text") ended = true;
        await write(said);
      }
    } catch {
      // The container ended.
    }
    if (!ended) await write({ kind: "failed", code: "cut-off", use: null });
    ended = true;
    await to.close().catch(() => {});
  }

  // ---- standing, moving on, the end ----

  async standing(ref: Presented) {
    const kept = await this.kept(ref, false);
    if (!("program" in kept)) return kept;
    return {
      ok: true,
      program: kept.program,
      state: kept.phase,
      running: this.machine().running ? this.found : null,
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
    if (this.answering !== null || this.stepping) return no("busy");
    return this.taking(async () => {
      if (this.machine().running && this.found !== version) await this.halt();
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
    const answering = this.answering;
    if (answering !== null) {
      await answering.stop();
      await Promise.race([answering.ended, this.deps.wait(STEP_MS)]);
    }
    const sealed = await this.deps.storage.get<string>(STATE);
    let programSignedOut = false;
    // Without the worker's key the program cannot be shown its sign-in, and the state is destroyed all the same.
    if (
      sealed !== undefined &&
      this.deps.sealKey !== null &&
      !this.stepping &&
      (await this.start(kept.program)) === null
    ) {
      const said = await this.step<{ ok: boolean }>(HOST.signOut, {
        sealed,
        ...(await this.sealing(kept, ref.holder)),
      });
      programSignedOut = said?.ok === true;
    }
    await this.end();
    return { ok: true, programSignedOut };
  }

  /** What the object does when its alarm fires: a sign-in nobody finished is destroyed, and a container nobody uses is
   *  ended. Nothing is lost by it: the state is sealed here, and the container's disk held none. */
  async tick(): Promise<void> {
    if (this.answering !== null || this.stepping) return this.rest();
    const kept = await this.deps.storage.get<Kept>(KEPT);
    if (kept?.phase === "open") {
      if (this.deps.now() < kept.lapses) return this.rest(kept.lapses);
      return this.end();
    }
    await this.halt();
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

  private async taking<T>(work: () => Promise<T>): Promise<T> {
    this.stepping = true;
    try {
      return await work();
    } finally {
      this.stepping = false;
    }
  }

  /** Has the program's container up and answering, or says why it is not. */
  private async start(program: string): Promise<Exclude<RunCode, "busy" | "program-unknown"> | null> {
    const machine = this.machine();
    const row = rowOf(program);
    const version = this.deps.installed(program);
    const image = machine.images[program];
    if (row === undefined || version === null || image === undefined) return "program-not-installed";
    if (!machine.running) {
      this.found = null;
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
        await machine.setInactivityTimeout(programLimits.idleMs);
      } catch {
        return "container-unavailable";
      }
    }
    if (this.found === null) {
      const health = await this.ready();
      if (health === null) {
        await this.halt();
        return "container-unavailable";
      }
      if (health.program !== program || health.version !== version) {
        await this.halt();
        return "version-differs";
      }
      this.found = version;
    }
    return null;
  }

  private async ready(): Promise<HostHealth | null> {
    for (let waited = 0; waited < READY_MS && this.machine().running; waited += READY_POLL_MS) {
      try {
        const response = await this.machine().getTcpPort(HOST_PORT).fetch(`http://host${HOST.health}`);
        const said: unknown = await response.json();
        if (isFields(said) && said.ok === true) return said as unknown as HostHealth;
      } catch {
        // Not listening yet.
      }
      await this.deps.wait(READY_POLL_MS);
    }
    return null;
  }

  private send(path: string, asked: object): Promise<Response> {
    return this.machine()
      .getTcpPort(HOST_PORT)
      .fetch(`http://host${path}`, { method: "POST", body: JSON.stringify(asked) });
  }

  /** One request that answers at once; null when the container gives no answer. */
  private async step<T>(path: string, asked: object): Promise<T | null> {
    try {
      const response = await Promise.race([this.send(path, asked), this.deps.wait(STEP_MS).then(() => null)]);
      if (response === null || response.status !== 200) return null;
      const said: unknown = await response.json();
      return isFields(said) ? (said as T) : null;
    } catch {
      return null;
    }
  }

  private async rest(until = 0): Promise<void> {
    const idle = this.deps.now() + programLimits.idleMs;
    await this.deps.storage.setAlarm(until > 0 ? Math.min(until, idle) : idle);
  }

  private async halt(): Promise<void> {
    this.found = null;
    if (this.machine().running)
      await this.machine()
        .destroy()
        .catch(() => {});
  }

  private async end(): Promise<void> {
    await this.halt();
    await this.deps.storage.deleteAlarm();
    await this.deps.storage.deleteAll();
  }
}
