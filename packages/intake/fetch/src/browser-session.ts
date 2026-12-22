// One session of the runtime's browser: acquired over its binding, spoken to in the browser's own debugging protocol,
// and closed on every path, since one left open spends the team's allowance for as long as the platform keeps it.
import { platform, textOf } from "./platform.ts";

/** What the runtime's browser binding answers, as far as a session needs. */
interface Answer {
  readonly status: number;
  readonly webSocket?: Socket | null;
  json(): Promise<unknown>;
}

interface Socket {
  accept(): void;
  send(text: string): void;
  close(): void;
  addEventListener(kind: "message", listener: (event: { readonly data: unknown }) => void): void;
  addEventListener(kind: "close", listener: () => void): void;
}

type Binding = {
  fetch(
    address: string,
    init?: { readonly method?: "POST"; readonly headers?: Readonly<Record<string, string>> },
  ): Promise<Answer>;
};

export const isBinding = (value: unknown): value is Binding =>
  typeof value === "object" && value !== null && typeof (value as Partial<Binding>).fetch === "function";

/** Fields of a message, each checked where it is read. */
export type Fields = { readonly [name: string]: unknown };

export const fieldsOf = (value: unknown): Fields =>
  typeof value === "object" && value !== null ? (value as Fields) : {};
export const textIn = (fields: Fields, name: string): string | null => {
  const value = fields[name];
  return typeof value === "string" ? value : null;
};

/** Something the browser reported, and the target it reported it of. */
export type BrowserEvent = { readonly method: string; readonly params: Fields; readonly target: string | null };

/** The browser gave no session: none is to be had now, or it does not give one at all. */
export class NoSession extends Error {
  readonly forNow: boolean;
  constructor(forNow: boolean) {
    super("the browser gave no session");
    this.forNow = forNow;
  }
}

/** The browser refused a command, did not answer it in time, or went away. */
export class BrowserFault extends Error {
  constructor(what: string) {
    super(`the browser ${what}`);
  }
}

// The host is never resolved: the binding answers whatever the address names.
const ENDPOINT = "https://browser.invalid/v1/devtools/browser";

type Waiting = { readonly settle: (result: Fields) => void; readonly fail: (why: Error) => void };

export class BrowserSession {
  readonly #socket: Socket;
  readonly #waiting = new Map<number, Waiting>();
  #next = 1;
  #closed = false;
  heard: (event: BrowserEvent) => void = () => {};

  private constructor(socket: Socket) {
    this.#socket = socket;
    socket.addEventListener("message", ({ data }) => this.#message(data));
    socket.addEventListener("close", () => this.#end());
  }

  /** Opens a session within so many milliseconds. One that opens later is closed. */
  static async open(binding: Binding, withinMs: number): Promise<BrowserSession> {
    const opening = BrowserSession.#acquire(binding);
    let timer: unknown;
    const late = new Promise<never>((_, fail) => {
      timer = platform().setTimeout(() => fail(new NoSession(true)), withinMs);
    });
    try {
      return await Promise.race([opening, late]);
    } catch (why) {
      void opening.then(
        (session) => session.close(),
        () => {},
      );
      throw why instanceof NoSession ? why : new NoSession(true);
    } finally {
      platform().clearTimeout(timer);
    }
  }

  static async #acquire(binding: Binding): Promise<BrowserSession> {
    const acquired = await binding.fetch(ENDPOINT, { method: "POST" });
    if (acquired.status !== 200) throw new NoSession(acquired.status === 429 || acquired.status >= 500);
    const session = textIn(fieldsOf(await acquired.json()), "sessionId");
    if (session === null || session === "") throw new NoSession(false);
    const upgraded = await binding.fetch(`${ENDPOINT}/${session}`, { headers: { Upgrade: "websocket" } });
    if (!upgraded.webSocket) throw new NoSession(upgraded.status === 429 || upgraded.status >= 500);
    upgraded.webSocket.accept();
    return new BrowserSession(upgraded.webSocket);
  }

  /** Sends one command, to a target where one is named, and answers its result; it fails where the browser refuses it or
   *  does not answer in time. */
  send(method: string, params: Fields, target: string | null, withinMs: number): Promise<Fields> {
    if (this.#closed) return Promise.reject(new BrowserFault("ended its session"));
    const id = this.#next++;
    return new Promise((resolve, reject) => {
      const timer = platform().setTimeout(() => {
        this.#waiting.delete(id);
        reject(new BrowserFault(`did not answer ${method}`));
      }, withinMs);
      const done = () => {
        this.#waiting.delete(id);
        platform().clearTimeout(timer);
      };
      this.#waiting.set(id, {
        settle: (result) => {
          done();
          resolve(result);
        },
        fail: (why) => {
          done();
          reject(why);
        },
      });
      try {
        this.#socket.send(JSON.stringify({ id, method, params, ...(target === null ? {} : { sessionId: target }) }));
      } catch {
        this.#waiting.get(id)?.fail(new BrowserFault("ended its session"));
      }
    });
  }

  /** Ends the browser, which its socket's close alone would leave running for a while. */
  async close(): Promise<void> {
    try {
      await this.send("Browser.close", {}, null, 5000);
    } catch {}
    try {
      this.#socket.close();
    } catch {}
    this.#end();
  }

  #message(data: unknown): void {
    let message: Fields;
    try {
      message = fieldsOf(JSON.parse(typeof data === "string" ? data : textOf(new Uint8Array(data as ArrayBuffer))));
    } catch {
      return;
    }
    if (typeof message.id === "number") {
      const waiting = this.#waiting.get(message.id);
      if (message.error === undefined) waiting?.settle(fieldsOf(message.result));
      else waiting?.fail(new BrowserFault("refused a command"));
      return;
    }
    const method = textIn(message, "method");
    if (method !== null) this.heard({ method, params: fieldsOf(message.params), target: textIn(message, "sessionId") });
  }

  #end(): void {
    this.#closed = true;
    for (const { fail } of [...this.#waiting.values()]) fail(new BrowserFault("ended its session"));
  }
}
