// The program as the platform runs it: the entry, which hands every request to the one object, and the object, which
// starts every package once, serves, and keeps the alarm.
import { fire, heal, start, watch } from "@civicsmith/kernel-scheduler";
import { obtainStorageObject, parseStoreName } from "@civicsmith/kernel-store";
import { readPublicPath } from "@civicsmith/slice-public-read";
import { restorationUnderway } from "@civicsmith/slice-restore";
import type { Installed, MainProgram, Release, StoreObject } from "../contract.ts";
import type { AlarmStorage } from "./bound.ts";
import { compose, type Instance } from "./compose.ts";
import { answer, FROM, refused } from "./door.ts";
import { PATHS } from "./paths.ts";

/** The object's state, as far as this program uses it. */
type State = {
  readonly storage: AlarmStorage;
  blockConcurrencyWhile<T>(first: () => Promise<T>): Promise<T>;
  waitUntil(goingOn: Promise<unknown>): void;
};

/** Where the entry asks the object after its alarm. No request from outside reaches it by this name. */
const WATCH = "https://store.internal/watch";
/** The scheduler heals its alarm at most once in five seconds, so what is written just after is looked for once more. */
const HEALED_AGAIN = 5_500;

/** Logs what happened, by codes, names and numbers; and of an error where it was thrown, its message left out, since a
 *  message may quote what a member wrote. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
function log(event: string, facts: Readonly<Record<string, unknown>>, error?: unknown): void {
  const stack = error instanceof Error ? (error.stack ?? "").split("\n") : [];
  const thrown = stack.filter((line) => /^\s+at /u.test(line)).slice(0, 8);
  const at = error === undefined ? {} : { error: error instanceof Error ? error.name : typeof error, at: thrown };
  console[error === undefined ? "log" : "error"](JSON.stringify({ event, ...facts, ...at }));
}

/** The object of a program of one release. */
const storeOf = (release: Release): MainProgram["Store"] =>
  class Store implements StoreObject {
    readonly #state: State;
    /** What was started; `null` where it could not be, which every request is then told. */
    #instance: Instance | null = null;
    /** Whether the scheduler took up its work, which it does once the copy is somebody's (`Instance.works`). */
    #scheduled = false;
    #healing: Promise<void> | null = null;

    constructor(state: never, env: Installed) {
      this.#state = state;
      void this.#state.blockConcurrencyWhile(async () => {
        const began = Date.now();
        try {
          const instance = await compose(this.#state.storage, env, release);
          if (!restorationUnderway(instance.restoring)) instance.install();
          await instance.admitWhole();
          this.#instance = instance;
          await this.#schedule(instance);
          log("started", { build: release.build, milliseconds: Date.now() - began });
        } catch (error) {
          this.#instance = null;
          // The one message logged: `kept` makes it of codes and packages' names alone.
          const code = error instanceof Error && error.message.startsWith("app/plane: ") ? error.message : null;
          log("not_started", { build: release.build, code }, error);
        }
      });
    }

    /** Has the scheduler reconcile its alarm, the first time the copy is somebody's. */
    // canon:446hnh — At a start the instance reconciles the alarm from durable state
    async #schedule({ works, scheduler }: Instance): Promise<void> {
      if (this.#scheduled || !works()) return;
      this.#scheduled = true;
      await start(scheduler);
    }

    /** Heals the alarm once a request is answered, and once more when it may be healed again. */
    // canon:8v5qqb — The watchdog, and healing the alarm on a request
    async #heal(instance: Instance): Promise<void> {
      if (!instance.works()) return;
      await this.#schedule(instance);
      await heal(instance.scheduler);
      this.#healing ??= (async () => {
        await new Promise((resolve) => setTimeout(resolve, HEALED_AGAIN));
        this.#healing = null;
        if (instance.works()) await heal(instance.scheduler);
      })().catch((error: unknown) => log("not_healed", {}, error));
      this.#state.waitUntil(this.#healing);
    }

    async fetch(request: Request): Promise<Response> {
      const instance = this.#instance;
      if (instance === null) return refused("not_started");
      instance.begins();
      const waits = (goingOn: Promise<unknown>) => this.#state.waitUntil(goingOn);
      try {
        if (request.url === WATCH) {
          const { rearmed } = instance.works() ? await watch(instance.scheduler) : { rearmed: false };
          if (rearmed) log("alarm_rearmed", {});
          return new Response(null, { status: 204 });
        }
        const said = await answer(instance, release, request, waits);
        // What was asked is done by now, so a clock that could not be healed changes nothing of the answer.
        await this.#heal(instance).catch((error: unknown) => log("not_healed", {}, error));
        return said;
      } catch (error) {
        log("request_failed", { path: pathLogged(request) }, error);
        return refused("failed");
      }
    }

    // canon:06a5jy — Firing
    async alarm(): Promise<void> {
      const instance = this.#instance;
      if (instance === null || !instance.works()) return;
      instance.begins();
      const { threw, held, inFlight, admission, budgetSpent } = await fire(instance.scheduler);
      if (threw.length > 0 || held.length > 0 || admission !== null)
        log("firing", { threw, held, inFlight, admission, budgetSpent });
    }
  };

/** Which of the program's own addresses a request was for, and of any other nothing: an address may name a case, a
 *  person or a document. */
const pathLogged = (request: Request): string => {
  const { pathname } = new URL(request.url);
  return Object.values(PATHS).find((path) => pathname.startsWith(path)) ?? "other";
};

/** The handle on the team's one object, or `null` where the installation bound none. */
function objectOf(env: Installed): { fetch(request: Request): Promise<Response> } | null {
  const name = parseStoreName(env.STORE_NAME);
  const stub = name.ok ? obtainStorageObject(env, name.value) : name;
  return stub.ok ? (stub.value as unknown as { fetch(request: Request): Promise<Response> }) : null;
}

/** Whether an address is the program's own or a published file or datum, and not a page of the interface's. */
function isObjects({ pathname, search }: URL): boolean {
  if (pathname.startsWith("/api/")) return true;
  const asked = readPublicPath(pathname + search);
  const drawn = ["team", "cases", "case", "finding", "docket", "entry", "seals", "fingerprint", "checker"];
  return asked.ok && (asked.value.form === "data" || !drawn.includes(asked.value.target.at));
}

export const mainProgram = (release: Release): MainProgram => ({
  Store: storeOf(release),
  worker: {
    async fetch(request, env) {
      // Pages are the interface's files, which ask this program for what they show.
      if (env.ASSETS !== undefined && !isObjects(new URL(request.url))) return env.ASSETS.fetch(request);
      const object = objectOf(env);
      if (object === null) return refused("not_started");
      const headers = new Headers(request.headers);
      for (const name of Object.values(FROM)) headers.delete(name);
      const { country } = (request as { readonly cf?: { readonly country?: unknown } }).cf ?? {};
      const source = request.headers.get("cf-connecting-ip");
      if (source !== null) headers.set(FROM.source, source);
      if (typeof country === "string") headers.set(FROM.country, country);
      try {
        return await object.fetch(new Request(request, { headers }));
      } catch (error) {
        log("object_unreached", { path: pathLogged(request) }, error);
        return refused("failed");
      }
    },
    async scheduled(_controller, env) {
      const answered = await objectOf(env)?.fetch(new Request(WATCH));
      // Thrown, so that the platform's own list of its schedule's runs keeps the failure.
      if (answered?.status !== 204) throw new Error("app/plane: the watchdog had no answer");
    },
  },
});
