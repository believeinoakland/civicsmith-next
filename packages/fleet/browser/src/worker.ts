// The Worker's entry. The main program reaches its default export through a service binding; it hosts the three classes
// of container, all of one image and each asleep when idle. No other file imports it.

import { DurableObject } from "cloudflare:workers";
import image from "../container/packages.json" with { type: "json" };
import { fieldsOf } from "./codec.ts";
import { Awake, answerOf, handle, json, PAGES_EACH, type Reach, sealingKeyOf } from "./handler.ts";
import { browserLimitsImpl as limits } from "./limits.ts";
import { type Line, socketLine } from "./line.ts";
import { Machine } from "./machine.ts";
import { Member as MemberBrowser, type PageSocket } from "./member.ts";
import { Pool } from "./pool.ts";
import { JOINING, PATHS } from "./wire.ts";

/** What the Worker is deployed with, under the names `browserConfiguration` states. */
export interface Env {
  readonly OUTLETS?: DurableObjectNamespace<Outlet>;
  readonly PAGES?: DurableObjectNamespace<Pages>;
  readonly MEMBERS?: DurableObjectNamespace<Member>;
  /** The key all that is remembered is sealed under, with each member's own secret. The main program has no copy. */
  readonly SEALING_KEY?: string;
  readonly VERSION?: string;
}

const now = (): number => Date.now();
const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Answers a request for a connection, and does `work` over it for as long as it lasts. */
function upgraded(work: (socket: WebSocket) => void): Response {
  const { 0: theirs, 1: ours } = new WebSocketPair();
  ours.binaryType = "arraybuffer";
  ours.accept();
  work(ours);
  return new Response(null, { status: 101, webSocket: theirs });
}

/** Serves one line in a place taken for it. A failure is a defect, and what it says may hold an address, so it is told
 *  by its closing alone. */
const serving = (ctx: DurableObjectState, leave: () => void, serve: (line: Line) => Promise<void>): Response =>
  upgraded((socket) => {
    const line = socketLine(socket);
    ctx.waitUntil(
      serve(line)
        .catch(() => {})
        .finally(() => {
          leave();
          line.close();
        }),
    );
  });

class Pooled extends DurableObject<Env> {
  readonly #pool: Pool;

  constructor(ctx: DurableObjectState, env: Env, size: "basic" | "standard-1", most: number) {
    super(ctx, env);
    this.#pool = new Pool({
      machine: new Machine({ platform: ctx.container, size, now, wait, later: (work) => ctx.waitUntil(work) }),
      most,
      build: env.VERSION || null,
      now,
      setAlarm: (at) => ctx.waitUntil(ctx.storage.setAlarm(at)),
      later: (work) => ctx.waitUntil(work.catch(() => {})),
    });
  }

  override async fetch(): Promise<Response> {
    const taken = this.#pool.take();
    return "leave" in taken ? serving(this.ctx, taken.leave, (line) => this.#pool.serve(line)) : json(taken);
  }

  override alarm(): Promise<void> {
    return this.#pool.tick();
  }
}

/** The machine plain requests leave from. */
export class Outlet extends Pooled {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env, "basic", limits.sendsAtOnce);
  }
}

/** A machine that opens pages in no one's browser. */
export class Pages extends Pooled {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env, "standard-1", PAGES_EACH);
  }
}

/** The object that counts the members' browsers awake: a name no member's can be. */
const AWAKE = ".awake";

/** One member's browser, or the count of them. */
export class Member extends DurableObject<Env> {
  readonly #name: string;
  readonly #member: MemberBrowser;
  readonly #awake: Awake;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const count = async (path: "take" | "leave", owner: string): Promise<never> => {
      const at = env.MEMBERS?.get(env.MEMBERS.idFromName(AWAKE));
      const said = await at?.fetch(`https://awake/${path}`, { method: "POST", body: owner });
      return (await said?.json()) as never;
    };
    // Every object here is reached by its name, which the runtime then gives it, in an alarm too.
    this.#name = ctx.id.name ?? "";
    this.#awake = new Awake(ctx.storage, now);
    this.#member = new MemberBrowser(this.#name, {
      storage: ctx.storage,
      machine: new Machine({
        platform: ctx.container,
        size: "standard-1",
        now,
        wait,
        later: (work) => ctx.waitUntil(work),
      }),
      sealingKey: sealingKeyOf(env.SEALING_KEY),
      build: env.VERSION || null,
      now,
      wait,
      // What fails says no more here: its message may hold an address.
      later: (work) => ctx.waitUntil(work.catch(() => {})),
      random: (length) => crypto.getRandomValues(new Uint8Array(length)),
      awake: (owner) => count("take", owner),
      asleep: (owner) => count("leave", owner),
    });
  }

  override async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (this.#name === AWAKE) {
      const owner = await request.text();
      if (pathname === "/take") return json(await this.#awake.take(owner));
      await this.#awake.leave(owner);
      return json({ ok: true });
    }
    if (request.headers.get("upgrade") !== "websocket") {
      const asked: unknown = await request.json();
      return json((await answerOf(this.#member, pathname, asked)) ?? {});
    }
    if (pathname === PATHS.visit) {
      const taken = this.#member.take();
      return "leave" in taken ? serving(this.ctx, taken.leave, (line) => this.#member.visit(line)) : json(taken);
    }
    if (pathname === PATHS.oversee)
      return serving(
        this.ctx,
        () => {},
        (line) => this.#member.oversee(line),
      );
    return upgraded((socket) => {
      if (!this.#member.page(request.headers.get(JOINING) ?? "", pageSocket(socket))) socket.close();
    });
  }

  override alarm(): Promise<void> {
    return this.#member.tick();
  }
}

const pageSocket = (socket: WebSocket): PageSocket => ({
  send: (bytes) => {
    try {
      socket.send(bytes);
    } catch {}
  },
  close: () => socket.close(),
  on(heard, gone) {
    socket.addEventListener("message", ({ data }) => {
      if (data instanceof ArrayBuffer) heard(new Uint8Array(data));
    });
    socket.addEventListener("close", gone);
    socket.addEventListener("error", gone);
  },
});

/** The way to a class of objects, where the class is bound. */
const reachOf = (namespace: DurableObjectNamespace | undefined): Reach =>
  namespace === undefined
    ? null
    : (name, request) => namespace.get(namespace.idFromName(name)).fetch(request as unknown as Request);

export default {
  fetch: (request, env) =>
    handle(
      {
        build: env.VERSION || null,
        engine: String(fieldsOf(image).engine),
        sealingKey: sealingKeyOf(env.SEALING_KEY),
        outlets: reachOf(env.OUTLETS),
        pages: reachOf(env.PAGES),
        members: reachOf(env.MEMBERS),
      },
      request,
    ),
} satisfies ExportedHandler<Env>;
