// The other end of a member's page: what is shown to it and what it did, sealed to that page alone.

import type { SignInShown } from "../contract.ts";
import { agreed, type Pair, type Private, pairFrom } from "./agree.ts";
import type { Bytes, Fields } from "./codec.ts";

/** One connection of a page. `heard` takes each of its messages, in order; `show` sends it something, once the two have
 *  agreed; `ready` is told that they have. */
export class ViewHost {
  readonly #out: (bytes: Bytes) => void;
  readonly #did: (act: Fields) => void;
  readonly #ready: () => void;
  readonly #pair: Promise<Pair>;
  #private: Private | null = null;
  #order: Promise<void> = Promise.resolve();
  broken = false;

  constructor(
    random: Uint8Array,
    on: { readonly out: (bytes: Bytes) => void; readonly did: (act: Fields) => void; readonly ready: () => void },
  ) {
    this.#pair = pairFrom(random);
    this.#pair.catch(() => {});
    this.#out = on.out;
    this.#did = on.did;
    this.#ready = on.ready;
  }

  heard(bytes: Uint8Array): void {
    this.#order = this.#order.then(async () => {
      if (this.broken) return;
      try {
        if (this.#private === null) {
          const pair = await this.#pair;
          this.#private = await agreed(pair, bytes, "program");
          this.#out(pair.shown);
          return this.#ready();
        }
        const frame = await this.#private.open(bytes);
        if (frame === null) this.broken = true;
        else this.#did(frame.head);
      } catch {
        this.broken = true;
      }
    });
  }

  /** Says that the connection still stands. */
  still(): void {
    if (this.#private !== null && !this.broken)
      void this.#private.seal({ still: true }).then((bytes) => this.#out(bytes));
  }

  /** Sends what to show. Before the two have agreed nothing is sent: `ready` asks for it then. */
  async show(shown: SignInShown): Promise<void> {
    if (this.#private === null || this.broken) return;
    const { picture, ...rest } = shown.shows === "page" ? shown : { ...shown, picture: null };
    const sealed = await (picture === null
      ? this.#private.seal(rest)
      : this.#private.seal({ ...rest, picture: { width: picture.width, height: picture.height } }, picture.jpeg));
    this.#out(sealed);
  }
}
