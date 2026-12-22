// One test, as the Worker holds it: what its container last said, kept in the object's own storage, since the container
// keeps nothing and may be lost. The key and the set's secret go through to the container and are never stored.

import { ANSWERED_BY, type Given, NOTHING_SPENT, PATHS, type Said, STATE, TESTER } from "./wire.ts";

/** The container, as the class that runs it reaches it. */
export type Machine = {
  readonly running: () => boolean;
  /** Lets the container reach these hosts and no other, from before it starts. */
  readonly allow: (hosts: readonly string[]) => Promise<void>;
  /** Asks the container's program, starting the container where it does not run. */
  readonly ask: (path: string, init?: { readonly method: string; readonly body: string }) => Promise<Response>;
  readonly destroy: () => Promise<void>;
};

export type HolderDeps = {
  readonly storage: Pick<DurableObjectStorage, "get" | "put" | "delete">;
  readonly machine: Machine;
  readonly now: () => number;
  /** Has `forget` called that many seconds from now. */
  readonly forgetIn: (seconds: number) => Promise<void>;
};

/** What is kept of a test: when its container last answered, and what it said, the text of a `Said`, in as many pieces
 *  as it takes. */
type Kept = { readonly over: boolean; readonly heard: number; readonly pieces: number };
const KEPT = "kept";
const piece = (n: number): string => `said:${n}`;
/** One value holds two million bytes at most, and a character may take two. */
const PIECE = 900_000;
/** How long a container that runs may go without answering before it is given up. */
const SILENT_MS = 15 * 60_000;
const KEEP_SECONDS = 30 * 24 * 60 * 60;

const FAILED_AS = (because: "stopped" | "tester_lost", said: Said): Said => ({
  state: "failed",
  because,
  spent: said.state === "running" ? said.spent : NOTHING_SPENT,
});
const START: Said = { state: "running", partsDone: [], spent: NOTHING_SPENT };

export class Holder {
  readonly #deps: HolderDeps;
  #starting = false;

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

  async #end(text: string): Promise<void> {
    await this.#keep(text, true);
    await this.#deps.machine.destroy();
    await this.#deps.forgetIn(KEEP_SECONDS);
  }

  /** Starts the test, and answers whether it was. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  async start(given: Given, hosts: readonly string[]): Promise<boolean> {
    const { machine } = this.#deps;
    if ((await this.#kept()) !== null) return true;
    this.#starting = true;
    try {
      await this.#keep(JSON.stringify(START), false);
      await machine.allow(hosts);
      const answer = await machine.ask(PATHS.start, { method: "POST", body: JSON.stringify(given) });
      await answer.body?.cancel();
      if (answer.headers.get(ANSWERED_BY) === TESTER && answer.ok) return true;
    } catch {
      // Answered below, as a container that did not take the test.
    } finally {
      this.#starting = false;
    }
    await this.forget();
    await machine.destroy();
    return false;
  }

  /** Asks the container how far it is and keeps what it says. Answers whether the test still runs. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async look(): Promise<boolean> {
    if (this.#starting) return true;
    const kept = await this.#kept();
    if (kept === null || kept.over) return false;
    const { machine, now } = this.#deps;
    // Asking one that does not run would start another, with no test in it.
    if (machine.running()) {
      try {
        const answer = await machine.ask(PATHS.read);
        const state = answer.headers.get(ANSWERED_BY) === TESTER ? answer.headers.get(STATE) : null;
        const text = await answer.text();
        // Another look, or a stop, may have ended it meanwhile.
        if ((await this.#kept())?.over !== false) return false;
        if (state === "running") {
          await this.#keep(text, false);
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
    // What it spent is asked first, since nobody can say it afterwards.
    if (await this.look()) await this.#give("stopped");
  }

  async forget(): Promise<void> {
    const kept = await this.#kept();
    if (kept === null) return;
    await this.#deps.storage.delete([KEPT, ...Array.from({ length: kept.pieces }, (_, n) => piece(n))]);
  }
}
