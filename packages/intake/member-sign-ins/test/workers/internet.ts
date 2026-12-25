// The internet as the cases know it: what each address answers, and every request that reached it. An address nothing
// answers for cannot be reached.

import type { TestClock } from "@civicsmith/clock";
import type { BodyEnd } from "@civicsmith/fleet-browser";
import type { Header, IncomingAnswer, Network, OutgoingRequest, Unanswered } from "@civicsmith/intake-fetch";

/** What an address answers: its status, its headers by name, and its body, in the pieces given. */
export type Page = {
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string | Uint8Array | readonly (string | Uint8Array)[] | null;
  /** The body ends early after the last piece: the source broke it off, it passed its bound, or the browser stopped. */
  readonly breaks?: BodyEnd;
  /** The page asks for a password in a field of its own, as the browser sees it. */
  readonly asksPassword?: true;
};

/** What a request left by: the main program's own network, or the team's browser, with no page or as one. */
export type By = "own" | "send" | "visit";
export type Sent = OutgoingRequest & { readonly at: number; readonly withinMs: number; readonly by: By };

type Answers = Page | Unanswered["unanswered"] | ((request: Sent) => Page | Unanswered["unanswered"]);

const bytes = (piece: string | Uint8Array): Uint8Array =>
  typeof piece === "string" ? new TextEncoder().encode(piece) : piece;

export type Internet = {
  /** The main program's own network, which asks the team's own hosts alone. */
  readonly network: Network;
  /** Asks an address, by the way given. */
  ask(
    request: OutgoingRequest,
    withinMs: number,
    by: By,
  ): Promise<(IncomingAnswer & Pick<Page, "asksPassword">) | Unanswered["unanswered"]>;
  readonly sent: Sent[];
  /** Has an address, or every address a pattern matches, answer so; the latest said stands. */
  on(address: string | RegExp, answers: Answers): void;
  /** The addresses asked, in order. */
  asked(): readonly string[];
  /** How many bodies were dropped before their end. */
  dropped: number;
  /** While set, no answer comes until it is settled. */
  waits: Promise<void> | null;
};

export const headerIn = (headers: readonly Header[], name: string): string | undefined =>
  headers.find((header) => header.name.toLowerCase() === name)?.value;

export function internet(clock: TestClock): Internet {
  const pages: { readonly address: string | RegExp; readonly answers: Answers }[] = [];
  const net: Internet = {
    sent: [],
    dropped: 0,
    waits: null,
    on: (address, answers) => void pages.unshift({ address, answers }),
    asked: () => net.sent.map(({ address }) => address),
    network: async (request, withinMs) => {
      const got = await net.ask(request, withinMs, "own");
      return typeof got === "string" ? { unanswered: got } : got;
    },
    ask: async (request, withinMs, by) => {
      const sent = { ...request, at: clock.now(), withinMs, by };
      const found = pages.find(({ address }) =>
        typeof address === "string" ? address === request.address : address.test(request.address),
      );
      const answers = typeof found?.answers === "function" ? found.answers(sent) : (found?.answers ?? "unreachable");
      if (answers !== "requests_spent") net.sent.push(sent);
      await net.waits;
      if (typeof answers === "string") return answers;
      const { status = 200, headers = {}, body = null, breaks, asksPassword } = answers;
      const pieces = body === null ? null : Array.isArray(body) ? body : [body as string | Uint8Array];
      return {
        status,
        headers: Object.entries(headers).map(([name, value]) => ({ name, value })),
        body: pieces === null ? null : arriving(pieces.map(bytes), breaks ?? null, () => void net.dropped++),
        ...(asksPassword === undefined ? {} : { asksPassword }),
      } satisfies IncomingAnswer & Pick<Page, "asksPassword">;
    },
  };
  return net;
}

function arriving(
  pieces: readonly Uint8Array[],
  breaks: BodyEnd | null,
  dropped: () => void,
): AsyncIterable<Uint8Array> {
  return {
    [Symbol.asyncIterator]: () => {
      let next = 0;
      return {
        next: async () => {
          const value = pieces[next++];
          if (value !== undefined) return { done: false, value };
          if (breaks !== null) throw new Error("the connection was lost", { cause: breaks });
          return { done: true, value: undefined };
        },
        return: async () => {
          dropped();
          return { done: true, value: undefined };
        },
      };
    },
  };
}
