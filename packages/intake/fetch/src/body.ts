// A body as it arrives: handed on a piece at a time, never held whole, and refused once and for all when it breaks off
// or passes its bound.
import type { BodyEnd as EndedEarly } from "@civicsmith/fleet-browser";
import type { Refused } from "@civicsmith/kernel-grammar";
import type {
  Body,
  BodyInterrupted,
  BodyTooLarge,
  BrowserDown,
  BrowserFault,
  IncomingAnswer,
  OverLimit,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

type Ended = Awaited<ReturnType<Body["next"]>>;

/** What happened to a body its reader was still taking: it broke off, passed its bound, or came no further because the
 *  team's browser stopped. */
export type BodyEnd = BodyInterrupted | BodyTooLarge | BrowserDown;

type Stopped = Refused<BrowserDown, { readonly fault: BrowserFault }>;

/** Whether a body ended early for this cause, by what its reading threw. */
const endedBy = (why: unknown, cause: EndedEarly): boolean => why instanceof Error && why.cause === cause;

export class Arriving implements Body {
  readonly begins: number;
  readonly #pieces: AsyncIterator<Uint8Array> | null;
  readonly #limit: number;
  readonly #told: (end: BodyEnd) => void;
  readonly #over: () => Promise<void>;
  #arrived: number;
  #ahead: Uint8Array | null = null;
  #ended: Ended | null = null;

  constructor(
    source: IncomingAnswer["body"],
    bound: { readonly begins: number; readonly limitBytes: number },
    told: (end: BodyEnd) => void = () => {},
    /** Called once no more is read of it, by whatever way, before that is answered. */
    over: () => Promise<void> = async () => {},
  ) {
    this.#pieces = source === null ? null : source[Symbol.asyncIterator]();
    this.begins = bound.begins;
    this.#arrived = bound.begins;
    this.#limit = bound.limitBytes;
    this.#told = told;
    this.#over = over;
  }

  /** Reads ahead to the first piece that holds a byte, which `next` then answers: the piece, or `null` for a body that
   *  holds none, or why it ended. */
  async peek(): Promise<Ended> {
    const first = await this.next(false);
    if (first.ok) this.#ahead = first.value;
    return first;
  }

  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  async next(tell = true): Promise<Ended> {
    if (this.#ahead !== null) {
      const piece = this.#ahead;
      this.#ahead = null;
      return accept(piece);
    }
    if (this.#ended !== null) return this.#ended;
    let piece: Uint8Array | null = null;
    try {
      while (piece === null) {
        const read = this.#pieces === null ? null : await this.#pieces.next();
        if (read === null || read.done === true) return await this.#end(accept(null));
        if (read.value.length > 0) piece = read.value;
      }
    } catch (why) {
      if (endedBy(why, "too-large")) return await this.#tooLarge(tell);
      // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
      const stopped = endedBy(why, "browser-stopped");
      if (tell) this.#told(stopped ? "browser_down" : "body_interrupted");
      return await this.#end(
        stopped ? refuse("browser_down", { fault: "stopped" }) : refuse("body_interrupted" satisfies BodyInterrupted),
      );
    }
    this.#arrived += piece.length;
    if (this.#arrived <= this.#limit) return accept(piece);
    await this.#drop();
    return await this.#tooLarge(tell);
  }

  #tooLarge(tell: boolean): Promise<Ended> {
    if (tell) this.#told("body_too_large");
    // A size the source stated was within the bound, or the body would have been refused by it, so it has been passed.
    const over: OverLimit = { statedBytes: null, limitBytes: this.#limit };
    return this.#end(refuse("body_too_large" satisfies BodyTooLarge, over));
  }

  async stop(): Promise<void> {
    this.#ahead = null;
    if (this.#ended !== null) return;
    await this.#drop();
    await this.#end(accept(null));
  }

  async #end(ended: Ended): Promise<Ended> {
    this.#ended = ended;
    await this.#over();
    return ended;
  }

  // The source may be gone already, and what it says of that changes nothing.
  async #drop(): Promise<void> {
    try {
      await this.#pieces?.return?.();
    } catch {}
  }
}

/** Reads a body whole within a bound, for an answer this package reads itself; `null` where it broke off or is over, or
 *  that the browser stopped. */
export async function whole(source: IncomingAnswer["body"], limitBytes: number): Promise<Uint8Array | Stopped | null> {
  const body = new Arriving(source, { begins: 0, limitBytes });
  const pieces: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const read = await body.next();
    if (!read.ok) return read.code === "browser_down" ? read : null;
    if (read.value === null) break;
    pieces.push(read.value);
    size += read.value.length;
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    bytes.set(piece, at);
    at += piece.length;
  }
  return bytes;
}

/** Drops an answer's body unread. */
export const dropBody = (source: IncomingAnswer["body"]): Promise<void> =>
  new Arriving(source, { begins: 0, limitBytes: 0 }).stop();
