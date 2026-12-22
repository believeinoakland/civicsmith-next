// The main program's say over each request, asked for over the line a visit or a sign-in is overseen by.

import type { Leaving, Ruling } from "../contract.ts";
import { type Fields, fieldsOf } from "../src/codec.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import type { Line } from "../src/line.ts";
import type { Given } from "./given.mts";
import type { Asked } from "./page.mts";

/** What is under way: a visit in no one's browser, one in a member's place, or a sign-in. */
export type Under = "no-place" | "place" | "sign-in";

/** What the main program is told of an address: with a place in use, only as much as cannot hold a sign-in's key,
 *  unless it gave the address itself. */
export function givenOf(
  { address, by, for: what }: Asked,
  under: Under,
  own: string | null = null,
): Pick<Leaving, "address" | "given"> {
  if (own !== null && address === own) return { address, given: "whole" };
  if (under === "no-place" || by === "asked") return { address, given: "whole" };
  if (under === "sign-in" || what === "part") return { address: `${new URL(address).origin}/`, given: "origin" };
  return { address: withoutQuery(address), given: "no-query" };
}

export function withoutQuery(address: string): string {
  if (!URL.canParse(address)) return address.split(/[?#]/)[0] ?? "";
  const url = new URL(address);
  url.search = "";
  url.hash = "";
  return url.href;
}

const STOP: Ruling = { go: false };

export class Overseer {
  readonly #under: Under;
  readonly #given: Given;
  /** The address the main program gave, as the engine reports it. */
  readonly #own: string | null;
  readonly #waiting = new Map<
    number,
    { readonly asked: Asked; readonly settle: (ruling: Ruling) => void; time: number | null }
  >();
  #line: Line | null;
  #next = 1;
  #times = 0;

  constructor(line: Line | null, under: Under, given: Given, own: string | null = null) {
    this.#line = line;
    this.#given = given;
    this.#own = own;
    this.#under = under;
  }

  /** Asks for a ruling. With nobody there to rule, the request waits until there is; from then on, no longer than a
   *  ruling may take. */
  // canon:y0zxhv — How a fetch is admitted
  rule(asked: Asked): Promise<Ruling> {
    const n = this.#next++;
    return new Promise((settle) => {
      this.#waiting.set(n, { asked, settle, time: null });
      this.#ask(n);
    });
  }

  answered(host: string, status: number, retryAfter: string | null): void {
    void this.#line?.send({ t: "answered", host, status, retryAfter });
  }

  /** Takes a ruling. */
  heard(head: Fields): void {
    const { n, ruling } = head;
    const { go, to } = fieldsOf(ruling);
    this.#settle(
      Number(n),
      go === true ? { go: true, to: typeof to === "string" && this.#under === "no-place" ? to : null } : STOP,
    );
  }

  /** Has another line rule from now on, asked of all that waits; or, with `null`, nobody. */
  handTo(line: Line | null): void {
    this.#line = line;
    for (const [n, waiting] of this.#waiting) {
      waiting.time = null;
      this.#ask(n);
    }
  }

  #settle(n: number, ruling: Ruling): void {
    const waiting = this.#waiting.get(n);
    this.#waiting.delete(n);
    waiting?.settle(ruling);
  }

  #ask(n: number): void {
    const waiting = this.#waiting.get(n);
    if (waiting === undefined || this.#line === null) return;
    const { asked } = waiting;
    const time = ++this.#times;
    waiting.time = time;
    void this.#line.send({ t: "rule", n, leaving: { ...asked, ...givenOf(asked, this.#under, this.#own) } });
    this.#given.after(limits.rulingMs, () => {
      // One asked again of another has its time anew.
      if (this.#waiting.get(n)?.time === time) this.#settle(n, STOP);
    });
  }
}
