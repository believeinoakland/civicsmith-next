// The internet as the cases know it: what each address answers, and every request that reached it. An address nothing
// answers for cannot be reached.
import type { Header, IncomingAnswer, Network, OutgoingRequest, Unanswered } from "@civicsmith/intake-fetch";
import type { TestClock } from "./time.ts";

/** What an address answers: its status, its headers by name, and its body, in the pieces given. */
export type Page = {
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string | Uint8Array | readonly (string | Uint8Array)[] | null;
  /** The body breaks off after the last piece. */
  readonly breaks?: true;
};

export type Sent = OutgoingRequest & { readonly at: number; readonly withinMs: number };

type Answers = Page | Unanswered["unanswered"] | ((request: Sent) => Page | Unanswered["unanswered"]);

const bytes = (piece: string | Uint8Array): Uint8Array =>
  typeof piece === "string" ? new TextEncoder().encode(piece) : piece;

export type Internet = {
  readonly network: Network;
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
      const sent = { ...request, at: clock.now(), withinMs };
      const found = pages.find(({ address }) =>
        typeof address === "string" ? address === request.address : address.test(request.address),
      );
      const answers = typeof found?.answers === "function" ? found.answers(sent) : (found?.answers ?? "unreachable");
      if (answers !== "requests_spent") net.sent.push(sent);
      await net.waits;
      if (typeof answers === "string") return { unanswered: answers };
      const { status = 200, headers = {}, body = null, breaks } = answers;
      const pieces = body === null ? null : Array.isArray(body) ? body : [body as string | Uint8Array];
      return {
        status,
        headers: Object.entries(headers).map(([name, value]) => ({ name, value })),
        body: pieces === null ? null : arriving(pieces.map(bytes), breaks === true, () => void net.dropped++),
      } satisfies IncomingAnswer;
    },
  };
  return net;
}

function arriving(pieces: readonly Uint8Array[], breaks: boolean, dropped: () => void): AsyncIterable<Uint8Array> {
  return {
    [Symbol.asyncIterator]: () => {
      let next = 0;
      return {
        next: async () => {
          const value = pieces[next++];
          if (value !== undefined) return { done: false, value };
          if (breaks) throw new Error("the connection was lost");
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
