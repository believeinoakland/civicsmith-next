// The browser whole, but for the platform: the contract's client, the Worker's code, and the container's own program
// with a real engine, joined as a deployment joins them. What the platform gives is stood for here: storage, objects
// by name, connections, and the container's start.

import { existsSync } from "node:fs";
import { type AddressInfo, connect } from "node:net";
import { Duplex } from "node:stream";
import { type Given, machines as real } from "../container/given.mts";
import { serve } from "../container/serve.mts";
import type { Browser, BrowserBinding, ViewSocket } from "../contract.ts";
import { browser } from "../contract.ts";
import { fieldsOf } from "../src/codec.ts";
import { Awake, answerOf, handle, json, PAGES_EACH, type Reach } from "../src/handler.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import { type SocketLike, socketLine } from "../src/line.ts";
import { Machine, type Platform } from "../src/machine.ts";
import { Member, type MemberDeps, type PageSocket } from "../src/member.ts";
import { Pool } from "../src/pool.ts";
import { JOINING, PATHS } from "../src/wire.ts";
import type { Internet } from "./site.ts";

const CHROMIUM = [
  process.env.CHROMIUM,
  "/opt/pw-browsers/chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path !== undefined && existsSync(path));

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** The same, for a wait that may outlast the test: it keeps no process from ending. */
export const idly = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms).unref());

/** Waits for what has no other sign, for as long as the test runner allows a test. */
export async function until(is: () => unknown): Promise<void> {
  while (!(await is())) await sleep(20);
}

type Listener = (event: { readonly data: unknown }) => void;

/** One end of a pair of connected sockets. What arrives before it is accepted is held, as the platform holds it. */
class End implements SocketLike, ViewSocket {
  binaryType = "blob";
  other: End | null = null;
  readonly #listeners = new Map<string, Listener[]>();
  readonly #held: (readonly [string, unknown])[] = [];
  #accepted = false;
  #closed = false;

  accept(): void {
    this.#accepted = true;
    for (const [kind, data] of this.#held.splice(0)) this.tell(kind, data);
  }

  tell(kind: string, data?: unknown): void {
    if (!this.#accepted) return void this.#held.push([kind, data]);
    setImmediate(() => {
      for (const listener of this.#listeners.get(kind) ?? []) listener({ data });
    });
  }

  addEventListener(kind: string, listener: Listener | (() => void)): void {
    this.#listeners.set(kind, [...(this.#listeners.get(kind) ?? []), listener as Listener]);
  }

  send(data: Uint8Array | string): void {
    if (this.#closed) throw new Error("the socket is closed");
    this.other?.tell("message", typeof data === "string" ? data : new Uint8Array(data).buffer);
  }

  close(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.tell("close");
    this.other?.gone();
  }

  gone(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.tell("close");
  }
}

export function socketPair(): readonly [End, End] {
  const [a, b] = [new End(), new End()];
  a.other = b;
  b.other = a;
  return [a, b];
}

/** An answer that a connection is made, which Node lets nobody build. */
const upgraded = (theirs: End): Response => ({ status: 101, webSocket: theirs }) as unknown as Response;

/** The machine's clock, as a test can move it forward: what was to be done by then is done at once. */
export function clockOf(): Given & { readonly pass: (ms: number) => void } {
  const waiting = new Set<{ readonly at: number; readonly work: () => void }>();
  let ahead = 0;
  const now = (): number => real.now() + ahead;
  return {
    now,
    random: real.random,
    after(ms, work) {
      const one = {
        at: now() + ms,
        work: () => {
          waiting.delete(one);
          stop();
          work();
        },
      };
      const stop = real.after(ms, () => one.work());
      waiting.add(one);
      return () => {
        waiting.delete(one);
        stop();
      };
    },
    pass(ms) {
      ahead += ms;
      for (const one of [...waiting].sort((a, b) => a.at - b.at)) if (one.at <= now()) one.work();
    },
  };
}

/** A Durable Object's storage, of what the Worker's code asks of one, in memory. `fails` says which writes do. */
export function memoryStorage(fails: (name: string) => boolean = () => false) {
  const held = new Map<string, unknown>();
  let alarm: number | null = null;
  const storage = {
    async get(key: string) {
      return structuredClone(held.get(key));
    },
    async put(key: string | Record<string, unknown>, value?: unknown) {
      const entries = typeof key === "string" ? [[key, value] as const] : Object.entries(key);
      if (entries.some(([name]) => fails(name))) throw new Error("the storage failed");
      for (const [name, one] of entries) held.set(name, structuredClone(one));
    },
    async delete(key: string | readonly string[]) {
      for (const name of typeof key === "string" ? [key] : key) held.delete(name);
    },
    async list({ prefix = "", limit = Number.POSITIVE_INFINITY }: { prefix?: string; limit?: number } = {}) {
      return new Map(
        [...held]
          .filter(([name]) => name.startsWith(prefix))
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .slice(0, limit)
          .map(([name, one]) => [name, structuredClone(one)]),
      );
    },
    async deleteAll() {
      held.clear();
    },
    async setAlarm(at: number) {
      alarm = at;
    },
    async deleteAlarm() {
      alarm = null;
    },
  } as unknown as MemberDeps["storage"];
  return { storage, held, alarm: () => alarm };
}

/** The user the image's engine runs as, taken here where this machine lets us: with its sandbox then on. */
const isRoot = process.getuid?.() === 0;

export const SEALING_KEY = "a key of the browser's own, 32 or more";

export type Rig = {
  readonly browser: Browser;
  readonly binding: BrowserBinding;
  /** The clock of the Worker's objects, which a test moves. */
  readonly clock: { ahead: number };
  /** The clock of the containers' own program, moved forward by so much. */
  readonly pass: (ms: number) => void;
  /** Which writes to a member's storage fail; a test sets it. */
  readonly faults: { put: (name: string) => boolean };
  /** What a member's object keeps, by their name. */
  readonly held: (owner: string) => ReadonlyMap<string, unknown>;
  /** Fires the alarm of an object, by its name. */
  readonly tick: (name: string) => Promise<void>;
  /** Ends a member's object, as the platform does with one it moves; its container goes on. */
  readonly evict: (owner: string) => void;
  /** Ends a container under its object, as the platform may. */
  readonly kill: (name: string) => Promise<void>;
  /** The names of the objects whose containers run. */
  readonly running: () => readonly string[];
  readonly stopping: (name: string) => Promise<void>;
  readonly close: () => Promise<void>;
};

/** How long the platform takes to end a container it is told to. */
const ENDS_MS = 50;

export function rig(
  internet: Internet,
  more: { readonly sealingKey?: string | null; readonly program?: string } = {},
): Rig {
  const program = more.program ?? CHROMIUM;
  if (program === undefined) throw new Error("these tests need Chromium: name its program in CHROMIUM");
  const given = clockOf();
  const faults: Rig["faults"] = { put: () => false };
  const clock = { ahead: 0 };
  const now = (): number => Date.now() + clock.ahead;
  type Machinery = { platform: Platform; stop: () => Promise<void>; kill: () => Promise<void> };
  const machines = new Map<string, Machinery>();
  const sealingKey = more.sealingKey === undefined ? SEALING_KEY : more.sealingKey;

  /** A container: the image's own program, listening on a port of this machine. */
  const machineOf = (name: string): Machinery => {
    const known = machines.get(name);
    if (known !== undefined) return known;
    let running: {
      readonly port: number;
      readonly serving: ReturnType<typeof serve>;
      readonly sockets: Set<{ destroy(): void }>;
    } | null = null;
    const kill = async (): Promise<void> => {
      const was = running;
      running = null;
      for (const socket of was?.sockets ?? []) socket.destroy();
      await was?.serving.stop();
    };
    const platform = {
      get running() {
        return running !== null;
      },
      images: { browser: "an image" },
      start() {
        const serving = serve({
          engine: {
            program,
            user: null,
            more: [`--ignore-certificate-errors-spki-list=${internet.spki}`, ...(isRoot ? ["--no-sandbox"] : [])],
          },
          network: internet.network,
          given,
          trust: { ca: internet.ca },
        });
        const sockets = new Set<{ destroy(): void }>();
        serving.server.on("connection", (socket) => sockets.add(socket));
        serving.server.listen(0, "127.0.0.1");
        running = {
          get port() {
            return (serving.server.address() as AddressInfo | null)?.port ?? 1;
          },
          serving,
          sockets,
        };
      },
      monitor: () => new Promise<void>(() => {}),
      // It is told to run until it has gone.
      async destroy() {
        await running?.serving.stop();
        for (const socket of running?.sockets ?? []) socket.destroy();
        await sleep(ENDS_MS);
        await kill();
      },
      setInactivityTimeout: async () => {},
      getTcpPort: () => ({
        connect() {
          const socket = connect({ host: "127.0.0.1", port: running?.port ?? 1 });
          const opened = new Promise<void>((resolve, reject) => {
            socket.once("connect", resolve).once("error", reject);
          });
          socket.on("error", () => {});
          return { ...Duplex.toWeb(socket), opened, closed: Promise.resolve() };
        },
      }),
    } as unknown as Platform;
    const made: Machinery = { platform, kill, stop: async () => running?.serving.stop() };
    machines.set(name, made);
    return made;
  };

  const awake = new Awake(memoryStorage().storage as DurableObjectStorage, now);
  const stores = new Map<string, ReturnType<typeof memoryStorage>>();
  const members = new Map<string, Member>();
  const pools = new Map<string, Pool>();
  const storeOf = (owner: string) => {
    const store = stores.get(owner) ?? memoryStorage((name) => faults.put(name));
    stores.set(owner, store);
    return store;
  };
  const deps = (name: string, size: "basic" | "standard-1") => ({
    platform: machineOf(name).platform,
    size,
    now,
    wait: idly,
    later: (work: Promise<unknown>) => void work.catch(() => {}),
  });
  const memberOf = (owner: string): Member => {
    const member =
      members.get(owner) ??
      new Member(owner, {
        storage: storeOf(owner).storage,
        machine: new Machine(deps(owner, "standard-1")),
        sealingKey,
        build: "build-1",
        now,
        wait: idly,
        later: (work) => void work.catch(() => {}),
        random: (length) => crypto.getRandomValues(new Uint8Array(length)),
        awake: (name) => awake.take(name),
        asleep: (name) => awake.leave(name),
      });
    members.set(owner, member);
    return member;
  };
  const pooled =
    (size: "basic" | "standard-1", most: number): Reach =>
    async (name) => {
      const pool =
        pools.get(name) ??
        new Pool({
          machine: new Machine(deps(name, size)),
          most,
          build: "build-1",
          now,
          setAlarm: () => {},
          later: (work) => void work.catch(() => {}),
        });
      pools.set(name, pool);
      const taken = pool.take();
      if (!("leave" in taken)) return json(taken);
      const [theirs, ours] = socketPair();
      ours.accept();
      const line = socketLine(ours);
      void pool.serve(line).finally(() => {
        taken.leave();
        line.close();
      });
      return upgraded(theirs);
    };
  const toMember: Reach = async (owner, request) => {
    const member = memberOf(owner);
    const { pathname } = new URL(request.url);
    if (request.headers.get("upgrade") !== "websocket")
      return json((await answerOf(member, pathname, await request.json())) ?? {});
    const [theirs, ours] = socketPair();
    if (pathname === PATHS.page) {
      ours.accept();
      const socket: PageSocket = {
        send: (bytes) => {
          try {
            ours.send(bytes);
          } catch {}
        },
        close: () => ours.close(),
        on(heard, gone) {
          ours.addEventListener("message", ({ data }) => heard(new Uint8Array(data as ArrayBuffer)));
          ours.addEventListener("close", gone);
        },
      };
      if (!member.page(request.headers.get(JOINING) ?? "", socket)) ours.close();
      return upgraded(theirs);
    }
    const taken = pathname === PATHS.visit ? member.take() : { leave() {} };
    if (!("leave" in taken)) return json(taken);
    ours.accept();
    const line = socketLine(ours);
    void (pathname === PATHS.visit ? member.visit(line) : member.oversee(line)).finally(() => {
      taken.leave();
      line.close();
    });
    return upgraded(theirs);
  };
  const binding: BrowserBinding = {
    fetch: (request) =>
      handle(
        {
          build: "build-1",
          engine: "Chromium/1",
          sealingKey,
          outlets: pooled("basic", limits.sendsAtOnce),
          pages: pooled("standard-1", PAGES_EACH),
          members: toMember,
        },
        request,
      ),
  };
  return {
    browser: browser(binding),
    binding,
    clock,
    pass: given.pass,
    faults,
    held: (owner) => storeOf(owner).held,
    tick: (name) => pools.get(name)?.tick() ?? memberOf(name).tick(),
    evict: (owner) => void members.delete(owner),
    kill: (name) => machineOf(name).kill(),
    running: () => [...machines].filter(([, { platform }]) => platform.running).map(([name]) => name),
    stopping: (name) => machineOf(name).stop(),
    async close() {
      await Promise.all([...machines.values()].map(({ kill }) => kill()));
    },
  };
}

export { fieldsOf };
