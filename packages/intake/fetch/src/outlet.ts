// The team's own browser, as the rest of fetch asks it: each of its refusals as this package's own, and an answer's body
// as it arrives.
import type { Unanswered } from "@civicsmith/fleet-browser";
import { type Instant, instantAt, parseInstant, type Refused } from "@civicsmith/kernel-grammar";
import type { BrowserFault, BrowserRefusal, IncomingAnswer, SecretOther } from "../contract.ts";
import { refuse } from "./outcome.ts";
import type { FetchState } from "./state.ts";

const FAULTS = {
  "browser-absent": "absent",
  "browser-unreachable": "unreachable",
  "browser-not-started": "not_started",
  "browser-stopped": "stopped",
  "answer-unreadable": "other_build",
  "request-unknown": "other_build",
  "not-installed": "not_installed",
} as const satisfies Record<Exclude<Unanswered["code"], "browser-full">, BrowserFault>;

/** Whether a request may have left the browser that refused it so: not where it answers that nothing was asked or sent,
 *  and else it can't be told. */
export const mayHaveLeft = ({ code }: Pick<Unanswered, "code">): boolean => !NOTHING_LEFT.has(code);
const NOTHING_LEFT: ReadonlySet<Unanswered["code"]> = new Set<Unanswered["code"]>([
  "browser-absent",
  "browser-not-started",
  "browser-full",
  "request-unknown",
]);

/** An instant the browser states, or the present where it states none that can be read. */
export function instantOf(state: FetchState, stated: string): Instant {
  const read = parseInstant(stated);
  return read.ok ? read.value : state.instant();
}

/** How long a browser that is full without saying until when is left. */
const FULL_MS = 60_000;

/** Why the browser carried nothing. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function browserRefusal(state: FetchState, got: Unanswered): BrowserRefusal {
  if (got.code !== "browser-full") return refuse("browser_down", { fault: FAULTS[got.code] });
  const until = parseInstant(got.until);
  return refuse("browser_full", {
    until: until.ok ? until.value : instantAt(state.now() + FULL_MS, "millisecond"),
  });
}

/** The same of a request that carries a member's secret: one that is no secret in the browser's eyes opens nothing. */
export const secretRefusal = (state: FetchState, got: Unanswered): BrowserRefusal | Refused<SecretOther> =>
  got.code === "request-unknown" && (got.field === "secret" || got.field === "from" || got.field === "to")
    ? refuse("secret_other")
    : browserRefusal(state, got);

/** How long to leave a browser that could not be asked: one that lasts as it is longer than one that may be over. */
export const restOf = (refusal: BrowserRefusal, now: number): number => {
  if (refusal.code === "browser_full") return Date.parse(refusal.until);
  const lasts = refusal.fault === "absent" || refusal.fault === "not_installed" || refusal.fault === "other_build";
  return now + (lasts ? 6 * 60 : 5) * 60_000;
};

type Stream = {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(): Promise<void>;
  };
};

/** A body as it is read: dropped where its reader stops, begun or not. */
export function arriving(stream: Stream | null): IncomingAnswer["body"] {
  if (stream === null) return null;
  return {
    [Symbol.asyncIterator]: () => {
      const reader = stream.getReader();
      return {
        async next() {
          const { done, value } = await reader.read();
          return done || value === undefined ? { done: true, value: undefined } : { done: false, value };
        },
        async return() {
          await reader.cancel();
          return { done: true, value: undefined };
        },
      };
    },
  };
}
