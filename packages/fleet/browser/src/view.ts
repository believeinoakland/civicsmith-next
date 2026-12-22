// A sign-in as the member's page holds it: the connection it is shown over, made again whenever it is lost, and what is
// shown and done on it.

import type { SignInAct, SignInPage, SignInShown, SignInView, signInView, ViewSocket } from "../contract.ts";
import { agreed, pairFrom } from "./agree.ts";
import type { Fields } from "./codec.ts";
import { browserLimitsImpl as limits } from "./limits.ts";
import type { Frame } from "./line.ts";

/** How long to wait before the next connection is tried: the first at once, since the page is likeliest back by then. */
const WAITS = [250, 1000, 2000, 5000];
/** The other side says something at least this often. A connection silent for three such spells is taken for lost: a phone
 *  that changes networks is not told that it was. */
export const STILL_MS = 10_000;

const LAST: readonly SignInShown["shows"][] = ["over", "elsewhere", "lost"];

function shownOf({ head, bytes }: Frame): SignInShown {
  const { b: _b, ...shown } = head as Fields;
  if (shown.shows !== "page") return shown as SignInShown;
  return { ...shown, picture: { ...(shown.picture as object), jpeg: bytes ?? new Uint8Array() } } as SignInShown;
}

/** What is to be shown, in order, for one reader. Of what it has not taken yet, a page shown makes way for the next. */
class Shown implements AsyncIterableIterator<SignInShown> {
  #held: SignInShown[] = [];
  #waiting: ((result: IteratorResult<SignInShown>) => void) | null = null;
  over = false;

  put(shown: SignInShown): void {
    if (this.over) return;
    this.over = LAST.includes(shown.shows);
    const waiting = this.#waiting;
    this.#waiting = null;
    if (waiting !== null) return waiting({ done: false, value: shown });
    if (this.#held.at(-1)?.shows === "page" && shown.shows === "page") this.#held.pop();
    this.#held.push(shown);
  }

  next(): Promise<IteratorResult<SignInShown>> {
    const value = this.#held.shift();
    if (value !== undefined) return Promise.resolve({ done: false, value });
    if (this.over) return Promise.resolve({ done: true, value: undefined });
    return new Promise((resolve) => {
      this.#waiting = resolve;
    });
  }

  [Symbol.asyncIterator](): this {
    return this;
  }
}

/** One connection: agrees the key, then shows what comes, until it ends. Answers whether it was agreed, or that it took
 *  too long to be. */
async function connection(
  page: SignInPage,
  shown: Shown,
  acting: (act: ((act: SignInAct) => void) | null) => void,
): Promise<"agreed" | "refused" | "late"> {
  const random = new Uint8Array(32);
  page.randomness.fill(random);
  const pair = await pairFrom(random);
  const socket: ViewSocket = page.connect();
  socket.binaryType = "arraybuffer";
  return new Promise((resolve) => {
    let seen = false;
    let silent = 0;
    let ended = false;
    let sealed: Awaited<ReturnType<typeof agreed>> | null = null;
    let order: Promise<void> = Promise.resolve();
    const end = (): void => {
      if (ended) return;
      ended = true;
      acting(null);
      // What came before the end is shown before it.
      void order.finally(() => resolve(seen ? "agreed" : silent > 0 ? "late" : "refused"));
      try {
        socket.close();
      } catch {}
    };
    const hello = (): void => {
      try {
        socket.send(pair.shown);
      } catch {
        end();
      }
    };
    socket.addEventListener("open", hello);
    socket.addEventListener("close", end);
    socket.addEventListener("error", end);
    void (async () => {
      while (!ended) {
        await page.wait(STILL_MS);
        if (++silent > (seen ? 2 : 0)) end();
      }
    })();
    socket.addEventListener("message", ({ data }) => {
      if (!(data instanceof ArrayBuffer)) return end();
      const bytes = new Uint8Array(data);
      silent = 0;
      order = order
        .then(async () => {
          if (sealed === null) {
            const made = await agreed(pair, bytes, "page");
            sealed = made;
            seen = true;
            acting(
              (act) =>
                void made
                  .seal(act)
                  .then((frame) => socket.send(frame))
                  .catch(end),
            );
            return;
          }
          const frame = await sealed.open(bytes);
          if (frame === null) return end();
          if (typeof frame.head.shows === "string") shown.put(shownOf(frame));
          if (shown.over) end();
        })
        .catch(end);
    });
  });
}

export const signInViewImpl: typeof signInView = (page): SignInView => {
  const shown = new Shown();
  let send = null as ((act: SignInAct) => void) | null;
  const keep = async (): Promise<void> => {
    shown.put({ shows: "starting" });
    let away = 0;
    for (let tries = 0; !shown.over; tries++) {
      const was = await connection(page, shown, (act) => {
        send = act;
      }).catch(() => "refused" as const);
      if (shown.over) return;
      if (was === "agreed") [tries, away] = [0, 0];
      if (was === "late") away += STILL_MS;
      if (tries === 0) shown.put({ shows: "rejoining" });
      const wait = WAITS[Math.min(tries, WAITS.length - 1)] ?? 0;
      await page.wait(wait);
      away += wait;
      if (away >= limits.awayMs) shown.put({ shows: "lost" });
    }
  };
  void keep();
  return { shown, act: (act) => send?.(act) };
};
