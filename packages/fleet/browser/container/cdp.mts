// The engine, spoken to in its own debugging protocol over two pipes, so that no port of it is open to anything a page
// could reach.

import type { Readable, Writable } from "node:stream";
import type { Given } from "./given.mts";

/** Fields of a message, each checked where it is read. */
export type Fields = { readonly [name: string]: unknown };

export const fieldsOf = (value: unknown): Fields =>
  typeof value === "object" && value !== null ? (value as Fields) : {};
export const textIn = (fields: Fields, name: string): string | null => {
  const value = fields[name];
  return typeof value === "string" ? value : null;
};
export const listIn = (fields: Fields, name: string): readonly Fields[] => {
  const value = fields[name];
  return Array.isArray(value) ? value.map(fieldsOf) : [];
};

/** The engine refused a command, did not answer it in time, or ended. */
export class EngineFault extends Error {
  readonly ended: boolean;
  constructor(what: string, ended = false) {
    super(`the engine ${what}`);
    this.ended = ended;
  }
}

export type EngineEvent = { readonly method: string; readonly params: Fields; readonly session: string | null };

type Waiting = {
  readonly settle: (result: Fields) => void;
  readonly fail: (why: Error) => void;
  /** Takes its time off the clock. */
  readonly inTime: () => void;
};

/** How long a command may take, where its caller sets no time of its own. */
const COMMAND_MS = 10_000;

export class Cdp {
  readonly #to: Writable;
  readonly #given: Given;
  readonly #waiting = new Map<number, Waiting>();
  #next = 1;
  #held: Buffer[] = [];
  #ended = false;
  /** What each event is told to, by the session it is of, and all others. */
  readonly #listeners = new Map<string | null, (event: EngineEvent) => void>();

  constructor(to: Writable, from: Readable, given: Given) {
    this.#to = to;
    this.#given = given;
    from.on("data", (chunk: Buffer) => this.#read(chunk));
    from.on("close", () => this.end());
    from.on("error", () => this.end());
    to.on("error", () => this.end());
  }

  /** Tells the events of one session, or with `null` of the engine itself, to a listener. */
  listen(session: string | null, listener: (event: EngineEvent) => void): void {
    this.#listeners.set(session, listener);
  }

  forget(session: string): void {
    this.#listeners.delete(session);
  }

  /** Sends one command, to a session where one is named, and answers its result. It fails where the engine refuses it,
   *  does not answer in time or has ended. */
  send(method: string, params: Fields = {}, session: string | null = null, withinMs = COMMAND_MS): Promise<Fields> {
    if (this.#ended) return Promise.reject(new EngineFault("ended", true));
    const id = this.#next++;
    return new Promise((settle, fail) => {
      const inTime = this.#given.after(withinMs, () => {
        this.#waiting.delete(id);
        fail(new EngineFault(`did not answer ${method}`));
      });
      this.#waiting.set(id, { settle, fail, inTime });
      this.#to.write(
        `${JSON.stringify({ id, method, params, ...(session === null ? {} : { sessionId: session }) })}\0`,
      );
    });
  }

  end(): void {
    this.#ended = true;
    for (const { fail, inTime } of [...this.#waiting.values()]) {
      inTime();
      fail(new EngineFault("ended", true));
    }
    this.#waiting.clear();
  }

  #read(chunk: Buffer): void {
    let from = 0;
    for (let at = chunk.indexOf(0); at !== -1; at = chunk.indexOf(0, from)) {
      this.#held.push(chunk.subarray(from, at));
      const text = Buffer.concat(this.#held).toString("utf8");
      this.#held = [];
      from = at + 1;
      this.#message(fieldsOf(JSON.parse(text)));
    }
    if (from < chunk.length) this.#held.push(chunk.subarray(from));
  }

  #message(message: Fields): void {
    if (typeof message.id === "number") {
      const waiting = this.#waiting.get(message.id);
      this.#waiting.delete(message.id);
      if (waiting === undefined) return;
      waiting.inTime();
      if (message.error === undefined) waiting.settle(fieldsOf(message.result));
      else waiting.fail(new EngineFault(`refused a command`));
      return;
    }
    const method = textIn(message, "method");
    const session = textIn(message, "sessionId");
    if (method === null) return;
    const listener = this.#listeners.get(session);
    listener?.({ method, params: fieldsOf(message.params), session });
  }
}
