// What an attempt at an address came to, as the one value that the end of it is written from; and why a fetch or a
// rendering brought nothing, in this package's terms.
import { CAPTURE_LIMITS, type InformationId, type SizedKind } from "@civicsmith/intake-capture";
import type {
  BrowserDown,
  BrowserFull,
  Explained,
  FetchRefusal,
  OrderCode,
  RenderEmpty,
  SaysAsked,
  Visit,
  VisitOver,
} from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import type { Held, Source } from "./requests.ts";
import type { State } from "./state.ts";

export type Came =
  /** The file, whole, to be filed. */
  | { readonly came: "ready"; readonly held: Extract<Held, { readonly held: "ready" }> }
  /** The source said that what is held is unchanged. */
  | {
      readonly came: "unchanged";
      readonly document: InformationId;
      readonly source: Pick<Source, "observed" | "made">;
    }
  /** There is more to do, at once, in another call: `isFurther` where this one got further by what it holds. */
  | {
      readonly came: "more";
      readonly doing: "fetching" | "keeping" | "rendering";
      readonly held: Held | null;
      readonly isFurther: boolean;
    }
  /** A host is held, or the browser can't be had: neither is counted. */
  | {
      readonly came: "waits";
      readonly until: Instant;
      readonly browser: BrowserDown | BrowserFull | null;
      readonly said: C.NotCaptured | null;
      readonly held: Held | null;
    }
  /** The source failed; or the team's own copy or browser stopped. Each is counted, and tried again. */
  | { readonly came: "failed" | "stopped"; readonly said: C.NotCaptured; readonly held: Held | null }
  /** Nothing is to be had. */
  | { readonly came: "nothing"; readonly said: C.NotCaptured }
  /** The order isn't to be carried out, or no further. */
  | { readonly came: "order"; readonly code: OrderCode };

export const nothing = (why: C.NotCaptured["why"], more: Partial<C.NotCaptured> = {}): C.NotCaptured => ({
  outcome: "not_captured",
  why,
  reason: null,
  status: null,
  until: null,
  statedBytes: null,
  limitBytes: null,
  format: null,
  target: null,
  unprotected: null,
  tried: [],
  next: [],
  ...more,
});
/** What is left to a member whom neither a wait nor a sign-in would help. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export const BY_HAND = [{ step: "own_browser" }, { step: "upload" }, { step: "records_request" }] as const;
/** Nothing, for a stop of the team's own copy: the member may bring the document in by another way. */
export const stoppedHere = (why: "capture_stopped" | "files_unavailable"): C.NotCaptured =>
  nothing(why, { next: BY_HAND });
/** The route by which a file came that is not kept, with what came of that as fetch would say it. */
export const triedBy = (
  { through, observed }: Pick<Source, "through" | "observed">,
  outcome: C.NotCaptured["tried"][number]["outcome"],
): C.NotCaptured["tried"] => [{ route: through.route, outcome, at: observed.at }];
/** A file over its kind's limit. A size it stated that less had come of than did is none. */
export const overLimit = (
  code: C.NotCaptured["why"],
  source: Source,
  came: number,
  statedBytes: number | null,
): C.NotCaptured =>
  nothing(code, {
    // However it is brought, it is held to the same limit, so no step is offered, as fetch offers none.
    tried: triedBy(source, "body_too_large"),
    statedBytes: statedBytes !== null && statedBytes >= came ? statedBytes : null,
    limitBytes: CAPTURE_LIMITS[code.replace("over_limit_", "") as SizedKind],
  });
/** The kind that may be largest: a file larger than its limit is over that of every kind. */
export const LARGEST = (["pdf", "text", "sheet", "image", "archive", "other"] satisfies readonly SizedKind[]).reduce(
  (most, kind) => (CAPTURE_LIMITS[kind] > CAPTURE_LIMITS[most] ? kind : most),
);

/** How long a browser that is down is left before it is asked again. */
export const BROWSER_WAITS = 15 * 60_000;

/** What a browser that carried nothing comes to: a wait, but where it stopped at the very work. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const browserDown = (state: State, fault: string, held: Held | null, tried: C.NotCaptured["tried"]): Came =>
  fault === "stopped"
    ? { came: "stopped", said: nothing("browser_stopped", { tried, next: BY_HAND }), held }
    : { came: "waits", until: state.from(BROWSER_WAITS), browser: "browser_down", said: null, held };

/** Why a fetch or a rendering brought nothing. `held` is what the request goes on from. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export function refusedBy(
  state: State,
  refused: (FetchRefusal | { readonly ok: false; readonly code: RenderEmpty | VisitOver }) & Partial<Explained>,
  held: Held | null,
): Came {
  const { tried = [], next = [] } = refused;
  const ends = (why: C.NotCaptured["why"], more: Partial<C.NotCaptured> = {}): Came => ({
    came: "nothing",
    said: nothing(why, { tried, next, ...more }),
  });
  switch (refused.code) {
    case "host_held": {
      const { until, why } = refused;
      const said = nothing("host_held", { reason: why, until, tried, next });
      return { came: "waits", until, browser: null, said, held };
    }
    case "browser_down":
      return browserDown(state, refused.fault, held, tried);
    case "browser_full":
      return { came: "waits", until: refused.until, browser: "browser_full", said: null, held };
    case "source_refused": {
      const { reason, status, until, unprotected } = refused;
      return ends("source_refused", { reason, status, until, unprotected });
    }
    case "sign_in_asked":
      // An address signed in to is asked over https alone.
      return ends("source_refused", { reason: "login", unprotected: false });
    case "source_failed": {
      const { reason, status } = refused;
      return { came: "failed", said: nothing("source_failed", { reason, status, tried, next }), held };
    }
    case "redirect_refused":
      return ends("redirect_refused", { reason: refused.why, target: refused.target });
    case "body_too_large": {
      const { statedBytes, limitBytes } = refused;
      return ends(`over_limit_${LARGEST}`, { statedBytes, limitBytes });
    }
    case "render_empty":
      return ends("application_shell", { reason: "render_empty" });
    case "private_address":
    case "drive_not_a_document":
    case "drive_shell":
      return ends(refused.code);
    case "visit_over":
      return { came: "more", doing: "fetching", held: null, isFurther: false };
    default:
      return { came: "order", code: refused.code };
  }
}

/** What an attempt says beside what it came to: whether the source was asked, `null` where nobody was. */
export type Attempted = {
  readonly came: Came;
  readonly source: SaysAsked["source"] | null;
  /** The leave its page was served with, where one was fetched here. */
  readonly visit?: Visit;
  /** Whether the source gave the file whole in this attempt: what was counted before it is none again. */
  readonly isAnswered?: boolean;
};
