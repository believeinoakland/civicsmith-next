// The program as the platform runs it: the entry, which hands every request to the one object, and the object, which
// starts every package once, serves, and keeps the alarm.
import { agentConfiguration, answerDesk } from "@civicsmith/fleet-agent";
import { fire, heal, start, watch } from "@civicsmith/kernel-scheduler";
import { obtainStorageObject, parseStoreName } from "@civicsmith/kernel-store";
import { readPublicPath } from "@civicsmith/slice-public-read";
import { restorationUnderway } from "@civicsmith/slice-restore";
import { GIVE_PATH } from "@civicsmith/tool-browser-capture";
import type { Installed, MainProgram, Release, StoreObject } from "../contract.ts";
import type { AlarmStorage } from "./bound.ts";
import { compose, type Instance } from "./compose.ts";
import { answer, FROM, refused } from "./door.ts";
import { inWords } from "./file-refused.ts";
import { PATHS } from "./paths.ts";

/** The object's state, as far as this program uses it. */
type State = {
  readonly storage: AlarmStorage;
  blockConcurrencyWhile<T>(first: () => Promise<T>): Promise<T>;
  waitUntil(goingOn: Promise<unknown>): void;
};

/** Where the entry asks the object after its alarm. No request from outside reaches it by this name. */
const WATCH = "https://store.internal/watch";
/** Where the entry hands on what the assistant's worker asks, each by its own path. No request from outside reaches it by
 *  this name either: what comes from outside keeps the address it was sent to. */
const DESK = "https://desk.internal/";
/** The scheduler heals its alarm at most once in five seconds, so what is written just after is looked for once more. */
const HEALED_AGAIN = 5_500;
/** How long after a start that failed the next is tried, in milliseconds: soon enough for a storage that was away a
 *  moment, and seldom enough that a program put together wrongly does nothing else but start. */
const TRIED_AGAIN = 10_000;

/** Where an error was thrown, at most eight steps of it. The message stands at the head of the stack and may hold lines
 *  that look like steps, so it is cut off whole, and where it can't be found there nothing is told. */
function framesOf({ stack = "", message }: Error): readonly string[] {
  const at = stack.indexOf(message);
  const after = at < 0 ? "" : stack.slice(at + message.length);
  return after
    .split("\n")
    .filter((line) => /^\s+at /u.test(line))
    .slice(0, 8);
}

/** Logs what happened, by codes, names and numbers; and of an error where it was thrown, its message left out, since a
 *  message may quote what a member wrote. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
function log(event: string, facts: Readonly<Record<string, unknown>>, error?: unknown): void {
  const thrown = error instanceof Error ? { error: error.name, at: framesOf(error) } : { error: typeof error, at: [] };
  const at = error === undefined ? {} : thrown;
  console[error === undefined ? "log" : "error"](JSON.stringify({ event, ...facts, ...at }));
}

/** The object of a program of one release. */
const storeOf = (release: Release): MainProgram["Store"] =>
  class Store implements StoreObject {
    readonly #state: State;
    readonly #env: Installed;
    /** What was started; `null` where it could not be, which every request is then told. */
    #instance: Instance | null = null;
    /** The start going on, and when the last one ended. */
    #starting: Promise<void> | null = null;
    #tried = 0;
    /** Whether the scheduler took up its work, which it does once the copy is somebody's (`Instance.works`). */
    #scheduled = false;
    /** The later healing going on, and whether a request has ended since its present wait began. */
    #healing: Promise<void> | null = null;
    #healAgain = false;

    constructor(state: never, env: Installed) {
      this.#state = state;
      this.#env = env;
      void this.#start();
    }

    /** Starts every package, no request being served meanwhile. It never rejects: a start that fails is logged. */
    #start(): Promise<void> {
      this.#starting ??= this.#state.blockConcurrencyWhile(async () => {
        const began = Date.now();
        try {
          const instance = await compose(this.#state.storage, this.#env, release);
          if (!restorationUnderway(instance.restoring)) instance.install();
          await instance.admitWhole();
          await this.#schedule(instance);
          this.#instance = instance;
          log("started", { build: release.build, milliseconds: Date.now() - began });
        } catch (error) {
          // The one message logged: `kept` makes it of codes and packages' names alone.
          const code = error instanceof Error && error.message.startsWith("app/plane: ") ? error.message : null;
          log("not_started", { build: release.build, code }, error);
        }
        this.#tried = Date.now();
        this.#starting = null;
      });
      return this.#starting;
    }

    /** What was started. Where an earlier start failed it is tried again, since what stopped it may have passed, as a
     *  storage that did not answer has, and an object that is asked often is never made anew. */
    async #started(): Promise<Instance | null> {
      if (this.#instance === null && (this.#starting !== null || Date.now() - this.#tried >= TRIED_AGAIN))
        await this.#start();
      return this.#instance;
    }

    /** Has the scheduler reconcile its alarm, the first time the copy is somebody's. */
    // canon:446hnh — At a start the instance reconciles the alarm from durable state
    async #schedule({ works, scheduler }: Instance): Promise<void> {
      if (this.#scheduled || !works()) return;
      await start(scheduler);
      this.#scheduled = true;
    }

    /** Heals the alarm once a request has ended, and once more when it may be healed again. */
    // canon:8v5qqb — The watchdog, and healing the alarm on a request
    async #heal(instance: Instance): Promise<void> {
      if (!instance.works()) return;
      try {
        await this.#schedule(instance);
        await heal(instance.scheduler);
      } finally {
        this.#healAgain = true;
        this.#healing ??= this.#healLater(instance);
        this.#state.waitUntil(this.#healing);
      }
    }

    /** Heals after a wait, and after another for as long as requests ended during the last: the scheduler may have
     *  healed for one of them so lately that it does nothing at the end of this wait. */
    async #healLater(instance: Instance): Promise<void> {
      while (this.#healAgain) {
        this.#healAgain = false;
        await new Promise((resolve) => setTimeout(resolve, HEALED_AGAIN));
        try {
          if (instance.works()) await heal(instance.scheduler);
        } catch (error) {
          log("not_healed", {}, error);
        }
      }
      this.#healing = null;
    }

    async fetch(request: Request): Promise<Response> {
      const instance = await this.#started();
      if (instance === null) return refused("not_started");
      const waits = (goingOn: Promise<unknown>) => this.#state.waitUntil(goingOn);
      let said: Response;
      try {
        instance.begins();
        if (request.url === WATCH) {
          const { rearmed } = instance.works() ? await watch(instance.scheduler) : { rearmed: false };
          if (rearmed) log("alarm_rearmed", {});
          return new Response(null, { status: 204 });
        }
        said = request.url.startsWith(DESK)
          ? await answerDesk(instance.desk, request)
          : await answer(instance, release, request, waits);
      } catch (error) {
        log("request_failed", { path: pathLogged(request) }, error);
        said = refused("failed");
      }
      // Whatever was asked is done by now, or as much of it as will be, so a clock that could not be healed changes
      // nothing of the answer.
      await this.#heal(instance).catch((error: unknown) => log("not_healed", {}, error));
      return said;
    }

    // canon:06a5jy — Firing
    async alarm(): Promise<void> {
      const instance = await this.#started();
      // Thrown, so that the platform fires the alarm again: one that returned would be taken as run.
      if (instance === null) throw new Error("app/plane: the alarm fired in a program that could not start");
      if (!instance.works()) return;
      instance.begins();
      const { threw, held, inFlight, admission, budgetSpent } = await fire(instance.scheduler);
      if (threw.length > 0 || held.length > 0 || admission !== null)
        log("firing", { threw, held, inFlight, admission, budgetSpent });
    }
  };

/** Which of the program's own addresses a request was for, and of any other nothing: an address may name a case, a
 *  person or a document. */
const pathLogged = (request: Request): string => {
  if (request.url.startsWith(DESK)) return "desk";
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

/** What every one of the interface's files carries: a page runs and is styled by this address's own files alone, which it
 *  names and never holds in itself; it stands in no other site's page; and it is reached only over HTTPS from then on. What
 *  a page shows of a file it was given is drawn in place from this address, or from what the page holds itself
 *  (`blob:`). Where it may send a form is `formsOf`'s. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
const PAGE_GUARDS = {
  "content-security-policy": [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; "),
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cross-origin-opener-policy": "same-origin",
} as const;

/** Where a page may send a form: to the keyholder alone, by which a member gives a key that this program never sees; and
 *  to this address, since the keyholder sends the browser back here, and some browsers hold that to the same rule. Nowhere
 *  where the installation names no keyholder. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function formsOf({ KEYHOLDER, KEYHOLDER_ADDRESS: given = "" }: Installed): string {
  return KEYHOLDER !== undefined && ONE_HOST.test(given) && URL.parse(given)?.origin === given
    ? `'self' ${given}`
    : "'none'";
}
/** An address of one host and nothing after it. An address may hold `*`, which a policy reads as any host, and `;`, which
 *  begins another rule there, so its being its own origin doesn't suffice. */
const ONE_HOST = /^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/;

/** One of the interface's files, as the platform holds it, with what a browser is to hold it to. */
function guarded(file: Response, path: string, env: Installed): Response {
  const said = new Response(file.body, file);
  for (const [name, value] of Object.entries(PAGE_GUARDS)) said.headers.set(name, value);
  said.headers.set("content-security-policy", `${PAGE_GUARDS["content-security-policy"]}; form-action ${formsOf(env)}`);
  // The browser tool hands its copy over through the window that opened this page, a link the guard would cut. The
  // interface leaves this page by loading the next one whole, which cuts it then (`ui/shell`).
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  if (path === GIVE_PATH) said.headers.set("cross-origin-opener-policy", "unsafe-none");
  return said;
}

export const mainProgram = (release: Release): MainProgram => ({
  Store: storeOf(release),
  worker: {
    async fetch(request, env) {
      // Pages are the interface's files, which ask this program for what they show.
      const asked = new URL(request.url);
      if (env.ASSETS !== undefined && !isObjects(asked))
        return guarded(await env.ASSETS.fetch(request), asked.pathname, env);
      const worded = (said: Response) => inWords(release.fileRefusedWords, request, said);
      const object = objectOf(env);
      if (object === null) return worded(refused("not_started"));
      const headers = new Headers(request.headers);
      for (const name of Object.values(FROM)) headers.delete(name);
      const { country } = (request as { readonly cf?: { readonly country?: unknown } }).cf ?? {};
      const source = request.headers.get("cf-connecting-ip");
      if (source !== null) headers.set(FROM.source, source);
      if (typeof country === "string") headers.set(FROM.country, country);
      try {
        return await worded(await object.fetch(new Request(request, { headers })));
      } catch (error) {
        log("object_unreached", { path: pathLogged(request) }, error);
        return worded(refused("failed"));
      }
    },
    async scheduled(_controller, env) {
      const answered = await objectOf(env)?.fetch(new Request(WATCH));
      // Thrown, so that the platform's own list of its schedule's runs keeps the failure.
      if (answered?.status !== 204) throw new Error("app/plane: the watchdog had no answer");
    },
  },
  [agentConfiguration.deskEntrypoint]: {
    async fetch(request, env) {
      const object = objectOf(env);
      if (object === null) return refused("not_started");
      try {
        return await object.fetch(new Request(new URL(new URL(request.url).pathname, DESK), request));
      } catch (error) {
        // The worker asks again, with the same ids.
        log("object_unreached", { path: "desk" }, error);
        return refused("failed");
      }
    },
  },
});
