// How two programs of the browser speak: frames of a few fields and, where there are any, bytes. The client and the
// Worker carry them in the messages of a WebSocket, the Worker and the container over a plain TCP connection.

import { type Bytes, type Fields, isFields, joined, parsed, textOf, utf8 } from "./codec.ts";
import type { Said } from "./wire.ts";

/** One frame: its fields, of which `t` names what it is, and its bytes. */
export type Frame = { readonly head: Fields; readonly bytes: Bytes | null };

/** A connection that carries frames both ways. `next` gives the next frame, `null` once the other side has ended, and
 *  is called by one reader at a time; `send` settles when there is room for more, and fails for no one: what is sent
 *  on a connection that has ended is lost. `pass` sends a frame on as it came. */
export type Line = {
  readonly send: (head: Said, bytes?: Uint8Array | null) => Promise<void>;
  readonly pass: (frame: Frame) => Promise<void>;
  readonly next: () => Promise<Frame | null>;
  readonly close: () => void;
};

/** The length of the fields, then the fields as JSON, then the bytes. `b` in the fields says that bytes follow, so that
 *  none and an empty run of them differ. */
export function encoded(head: object, bytes: Uint8Array | null = null): Bytes {
  const fields = utf8(JSON.stringify(bytes === null ? head : { ...head, b: 1 }));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, fields.length);
  return joined(bytes === null ? [size, fields] : [size, fields, bytes]);
}

export function decoded(frame: Uint8Array): Frame | null {
  if (frame.length < 4) return null;
  const size = new DataView(frame.buffer, frame.byteOffset, 4).getUint32(0);
  const head = parsed(textOf(frame.subarray(4, 4 + size)));
  if (frame.length < 4 + size || !isFields(head)) return null;
  return { head, bytes: head.b === 1 ? frame.slice(4 + size) : null };
}

/** Gathers what has arrived for a reader that takes it one at a time. */
export class Inbox {
  readonly #held: Frame[] = [];
  #waiting: ((frame: Frame | null) => void) | null = null;
  #ended = false;

  put(frame: Frame): void {
    if (this.#ended) return;
    const waiting = this.#waiting;
    this.#waiting = null;
    if (waiting === null) this.#held.push(frame);
    else waiting(frame);
  }

  end(): void {
    this.#ended = true;
    this.#waiting?.(null);
    this.#waiting = null;
  }

  next(): Promise<Frame | null> {
    const held = this.#held.shift();
    if (held !== undefined) return Promise.resolve(held);
    if (this.#ended) return Promise.resolve(null);
    return new Promise((resolve) => {
      this.#waiting = resolve;
    });
  }
}

/** A WebSocket, as far as a line needs one. */
export type SocketLike = {
  binaryType: string;
  send(data: Uint8Array | string): void;
  close(): void;
  addEventListener(kind: "message", listener: (event: { readonly data: unknown }) => void): void;
  addEventListener(kind: "close" | "error", listener: () => void): void;
};

export function socketLine(socket: SocketLike): Line {
  const inbox = new Inbox();
  // Newer runtimes give a message's bytes as a Blob unless told otherwise.
  socket.binaryType = "arraybuffer";
  socket.addEventListener("message", ({ data }) => {
    const frame = data instanceof ArrayBuffer ? decoded(new Uint8Array(data)) : null;
    if (frame !== null) return inbox.put(frame);
    inbox.end();
    socket.close();
  });
  socket.addEventListener("close", () => inbox.end());
  socket.addEventListener("error", () => inbox.end());
  const send = async (head: object, bytes: Uint8Array | null = null): Promise<void> => {
    try {
      socket.send(encoded(head, bytes));
    } catch {
      // The other side has closed. What it sent before is still to be read, and its closing ends the line.
    }
  };
  return {
    send,
    pass: ({ head, bytes }) => send(head, bytes),
    next: () => inbox.next(),
    close() {
      inbox.end();
      try {
        socket.close();
      } catch {}
    },
  };
}

/** A line over a pair of byte streams, each frame behind its own length. It reads no further than it is asked to, so
 *  that a reader who is slow slows the other side. */
export function streamLine(streams: {
  readonly readable: ReadableStream<Uint8Array>;
  readonly writable: WritableStream<Uint8Array>;
}): Line {
  const reader = streams.readable.getReader();
  const writer = streams.writable.getWriter();
  writer.closed.catch(() => {});
  reader.closed.catch(() => {});
  let held: Uint8Array[] = [];
  let size = 0;
  let closed = false;
  const take = (length: number): Uint8Array => {
    const all = joined(held);
    held = [all.subarray(length)];
    size -= length;
    return all.subarray(0, length);
  };
  const fill = async (length: number): Promise<boolean> => {
    while (size < length) {
      const { done, value } = await reader.read();
      if (done) return false;
      held.push(value);
      size += value.length;
    }
    return true;
  };
  const send = async (head: object, bytes: Uint8Array | null = null): Promise<void> => {
    if (closed) return;
    const frame = encoded(head, bytes);
    const length = new Uint8Array(4);
    new DataView(length.buffer).setUint32(0, frame.length);
    await writer.write(joined([length, frame])).catch(() => {});
  };
  return {
    send,
    pass: ({ head, bytes }) => send(head, bytes),
    async next() {
      try {
        if (!(await fill(4))) return null;
        const head = take(4);
        const length = new DataView(head.buffer, head.byteOffset, 4).getUint32(0);
        return (await fill(length)) ? decoded(take(length)) : null;
      } catch {
        return null;
      }
    },
    close() {
      if (closed) return;
      closed = true;
      // What was sent goes out first: letting go of the reading side may end the connection at once.
      void writer
        .close()
        .catch(() => {})
        .then(() => reader.cancel())
        .catch(() => {});
    },
  };
}

// ---- bytes in many frames ----

/** The most one frame carries of a body, and the most of it that may be on its way unread. */
export const PIECE = 64 * 1024;
const WINDOW = 1024 * 1024;

/** What the sender of a body may still send before the reader has taken some of it. A reader who stops thus holds the
 *  source's own connection, and nothing piles up between. */
export class Room {
  #left = WINDOW;
  #waiting: (() => void)[] = [];

  async take(length: number): Promise<void> {
    while (this.#left <= 0) await new Promise<void>((resolve) => this.#waiting.push(resolve));
    this.#left -= length;
  }

  give(length: number): void {
    this.#left += length;
    for (const resolve of this.#waiting.splice(0)) resolve();
  }
}

/** Sends bytes as frames of kind `part`, each once there is room for it. */
export async function sendParts(line: Line, room: Room, bytes: Uint8Array): Promise<void> {
  for (let at = 0; at < bytes.length; at += PIECE) {
    const piece = bytes.subarray(at, at + PIECE);
    await room.take(piece.length);
    await line.send({ t: "part" }, piece);
  }
}
