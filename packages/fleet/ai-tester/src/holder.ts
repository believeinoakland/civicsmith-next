// One test, as the Worker holds it: what its container last said, kept in the object's own storage, since the container
// keeps nothing and may be lost. The set's secret goes through to the container and is never stored; the AI's key never
// comes here, and the keyholder is told when it is needed no more.

import type { TestCalls, TestName } from "@civicsmith/fleet-keyholder";
import { ANSWERED_BY, type Given, NOTHING_SPENT, PATHS, type Said, STATE, TESTER } from "./wire.ts";

/** The hosts of a test: the AI's, and that of Civicsmith's service, `null` where the tester was given none. */
export type Hosts = { readonly ai: string; readonly service: string | null };
/** The way out of a container: `null` where there is none. With `key`, the calls to the AI go by the keyholder, under the
 *  name of that test. */
export type WayOut = { readonly hosts: Hosts; readonly key: string | null } | null;

/** The container, as the class that runs it reaches it. */
export type Machine = {
  readonly running: () => boolean;
  /** Lets the container reach these hosts and no other, from before it starts. They are kept until others are given. */
  readonly allow: (way: WayOut) => Promise<void>;
  /** Asks the container's program, starting the container where it does not run. */
  readonly ask: (
    path: string,
    init: { readonly method?: string; readonly body?: string; readonly signal: AbortSignal },
  ) => Promise<Response>;
  readonly destroy: () => Promise<void>;
};

export type HolderDeps = {
  readonly storage: Pick<DurableObjectStorage, "get" | "put" | "delete">;
  readonly machine: Machine;
  readonly keys: Pick<TestCalls, "goesOn" | "end">;
  readonly now: () => number;
  /** A signal that comes once that many milliseconds have passed. */
  readonly limit: (ms: number) => AbortSignal;
  /** Has `tend` called that many seconds from now. */
  readonly tendIn: (seconds: number) => Promise<void>;
};

/** What is kept of a test: when its container last answered, and what it said, the text of a `Said`, in as many pieces
 *  as it takes. */
type Kept = { readonly over: boolean; readonly heard: number; readonly pieces: number };
const KEPT = "kept";
/** The name under which the keyholder has the test's key, kept while it may have one. */
const KEYED = "keyed";
const piece = (n: number): string => `said:${n}`;
/** One value holds two million bytes at most, and a character may take two. */
const PIECE = 900_000;
/** How long a container that runs may go without answering before it is given up. */
const SILENT_MS = 15 * 60_000;
/** How long one asking of the container may take, its start with it, which the container's own class gives half as long. */
const ANSWER_MS = 60_000;
const KEEP_SECONDS = 30 * 24 * 60 * 60;
/** Longer than any test runs. */
const OVER_SECONDS = 25 * 60 * 60;

const FAILED_AS = (because: "stopped" | "tester_lost", said: Said): Said => ({
  state: "failed",
  because,
  spent: said.state === "running" ? said.spent : NOTHING_SPENT,
  disclosure: said.state === "running" ? said.disclosure : null,
});
const START: Said = { state: "running", partsDone: [], spent: NOTHING_SPENT, disclosure: null };

/** What the container's program answered, read whole. `state` is `null` where it was no answer of ours. */
type Heard = { readonly isOurs: boolean; readonly ok: boolean; readonly state: string | null; readonly text: string };
type Asked = { readonly path: string; readonly init?: { readonly method: string; readonly body: string } };

export class Holder {
  readonly #deps: HolderDeps;
  /** The container is being brought up, and has no test yet. */
  #isStarting = false;
  #handing: Promise<boolean> = Promise.resolve(false);

  constructor(deps: HolderDeps) {
    this.#deps = deps;
  }

  async #keep(text: string, over: boolean): Promise<void> {
    const pieces = Math.ceil(text.length / PIECE);
    const kept: Kept = { over, heard: this.#deps.now(), pieces };
    const all: Record<string, unknown> = { [KEPT]: kept };
    for (let n = 0; n < pieces; n++) all[piece(n)] = text.slice(n * PIECE, (n + 1) * PIECE);
    await this.#deps.storage.put(all);
  }

  async #said({ pieces }: Kept): Promise<string> {
    const texts = [];
    for (let n = 0; n < pieces; n++) texts.push((await this.#deps.storage.get<string>(piece(n))) ?? "");
    return texts.join("");
  }

  readonly #kept = async (): Promise<Kept | null> => (await this.#deps.storage.get<Kept>(KEPT)) ?? null;

  /** Has the keyholder destroy the test's key. Where it can't be told, it does so by itself, having heard nothing. */
  async #dropKey(): Promise<void> {
    const keyed = await this.#deps.storage.get<TestName>(KEYED);
    if (keyed !== undefined && (await this.#deps.keys.end(keyed)).ok) await this.#deps.storage.delete([KEYED]);
  }

  async #end(text: string): Promise<void> {
    await this.#keep(text, true);
    await this.#deps.machine.destroy();
    await this.#dropKey();
    await this.#deps.tendIn(KEEP_SECONDS);
  }

  /** Asks the container's program. It throws where that did not answer in time: a container may take what it is asked and
   *  never answer. */
  #hear({ path, init }: Asked): Promise<Heard> {
    const signal = this.#deps.limit(ANSWER_MS);
    const late = new Promise<never>((_, reject) => {
      signal.addEventListener("abort", () => reject(new Error("ai-tester: the container did not answer in time")));
    });
    const hearing = async (): Promise<Heard> => {
      const answer = await this.#deps.machine.ask(path, { ...init, signal });
      const isOurs = answer.headers.get(ANSWERED_BY) === TESTER;
      return { isOurs, ok: answer.ok, state: isOurs ? answer.headers.get(STATE) : null, text: await answer.text() };
    };
    return Promise.race([hearing(), late]);
  }

  /** Starts the test, and answers whether it was, or that it was `over` before this start. One stopped before it began was
   *  started all the same. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  async start(given: Given, hosts: Hosts): Promise<"started" | "over" | "not_started"> {
    const { machine, tendIn } = this.#deps;
    const before = await this.#kept();
    if (before !== null) return before.over ? "over" : "started";
    this.#isStarting = true;
    let isHanded = false;
    try {
      // Written as one, so that a test is never kept with nothing to end it.
      const key = given.asked.withKey ? given.asked.test : null;
      await Promise.all([
        this.#keep(JSON.stringify(START), false),
        tendIn(OVER_SECONDS),
        ...(key === null ? [] : [this.#deps.storage.put({ [KEYED]: key })]),
      ]);
      await machine.allow({ hosts, key });
      // The container is up before it is given the test, which one that was stopped meanwhile never gets.
      const up = await this.#hear({ path: PATHS.read });
      if (up.isOurs && (await this.#kept())?.over === false) {
        this.#handing = this.#hand(given);
        this.#isStarting = false;
        isHanded = await this.#handing;
      }
    } catch {
      // Answered below, as a container that did not come up.
    } finally {
      this.#isStarting = false;
    }
    const isStopped = (await this.#kept())?.over === true;
    if (isHanded && !isStopped) return "started";
    await machine.destroy();
    if (isStopped) return "started";
    await this.#dropKey();
    await this.#forget();
    return "not_started";
  }

  /** Hands the container its test, and answers `false` only where it did not take it: where its answer was lost it may
   *  have, which the next look tells. */
  async #hand(given: Given): Promise<boolean> {
    try {
      const init = { method: "POST", body: JSON.stringify(given) };
      const { ok, isOurs } = await this.#hear({ path: PATHS.start, init });
      return ok || !isOurs;
    } catch {
      return true;
    }
  }

  /** Asks the container how far it is and keeps what it says. Answers whether the test still runs. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  look(): Promise<boolean> {
    return this.#ask({ path: PATHS.read });
  }

  async #ask(asked: Asked): Promise<boolean> {
    if (this.#isStarting) return true;
    await this.#handing;
    const kept = await this.#kept();
    if (kept === null || kept.over) return false;
    const { machine, now } = this.#deps;
    // Asking one that does not run would start another, with no test in it.
    if (machine.running()) {
      try {
        const { state, text } = await this.#hear(asked);
        // Another look, or a stop, may have ended it meanwhile.
        if ((await this.#kept())?.over !== false) return false;
        if (state === "running") {
          await this.#keep(text, false);
          // A test may go long without a call, as while its AI is busy.
          const keyed = await this.#deps.storage.get<TestName>(KEYED);
          if (keyed !== undefined) await this.#deps.keys.goesOn(keyed);
          return true;
        }
        if (state === "found" || state === "failed") {
          await this.#end(text);
          return false;
        }
        if (state === null && now() - kept.heard < SILENT_MS) return true;
      } catch {
        if (machine.running() && now() - kept.heard < SILENT_MS) return true;
      }
    }
    await this.#give("tester_lost");
    return false;
  }

  async #give(because: "stopped" | "tester_lost"): Promise<void> {
    const kept = await this.#kept();
    if (kept === null || kept.over) return;
    await this.#end(JSON.stringify(FAILED_AS(because, JSON.parse(await this.#said(kept)) as Said)));
  }

  /** What the test last said, once it was asked again, as the text of a `Said`. */
  async read(): Promise<string> {
    await this.look();
    const kept = await this.#kept();
    return kept === null ? JSON.stringify({ state: "none" } satisfies Said) : this.#said(kept);
  }

  async stop(): Promise<void> {
    // The container ends the test itself, since it alone can say what that spent. One that does not answer is given up.
    const isOn = await this.#ask({ path: PATHS.stop, init: { method: "POST", body: "" } });
    if (isOn) await this.#give("stopped");
  }

  /** Ends a test whose container was lost with nobody asking, and forgets one kept for as long as it is to be. */
  async tend(): Promise<void> {
    const kept = await this.#kept();
    if (kept === null) return;
    const { now, tendIn } = this.#deps;
    if (!kept.over) {
      if (await this.look()) await tendIn(OVER_SECONDS);
      return;
    }
    const left = Math.ceil((kept.heard - now()) / 1000) + KEEP_SECONDS;
    if (left > 0) await tendIn(left);
    else await this.#forget();
  }

  async #forget(): Promise<void> {
    const kept = await this.#kept();
    if (kept === null) return;
    await this.#deps.machine.allow(null);
    await this.#deps.storage.delete([KEPT, KEYED, ...Array.from({ length: kept.pieces }, (_, n) => piece(n))]);
  }
}
