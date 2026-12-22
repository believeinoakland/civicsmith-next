// What the browser's programs say to one another: the paths of the Worker, and the frames each carries.
//
//   client   -> Worker     `send`, `visit`, `oversee`: a line each. All else is one request and one answer in JSON.
//   Worker   -> container  one line for each of the above, begun with a `job`; what follows is passed on as it is, but
//                          for what a place is sealed in, which goes no further than the Worker.
//   page     -> container  through both programs, as frames of kind `page` that only its two ends can read.

import type {
  Fetched,
  Header,
  Leaving,
  Load,
  NotVisited,
  Place,
  PlainAnswer,
  PlainRequest,
  Presenting,
  PrivateAddress,
  Refused,
  RenderedPage,
  Ruling,
  SignInEnd,
  SignInResult,
  Unreachable,
  Visit,
  Way,
} from "../contract.ts";

export const PATHS = {
  version: "/v1/version",
  open: "/v1/open",
  close: "/v1/close",
  begin: "/v1/begin-sign-in",
  remembered: "/v1/remembered",
  changeSecret: "/v1/change-secret",
  forgetSaved: "/v1/forget-saved",
  forgetPlace: "/v1/forget-place",
  forgetMember: "/v1/forget-member",
  send: "/v1/send",
  visit: "/v1/visit",
  oversee: "/v1/oversee",
  page: "/v1/page",
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The headers that say whose browser a line is to, and which joining a page's connection is of. */
export const OWNER = "browser-owner";
export const JOINING = "browser-joining";

/** The port the container's program listens on, for the Worker alone. */
export const PORT = 8080;

// ---- a plain request ----

export type SendAsked = { readonly t: "send"; readonly request: Omit<PlainRequest, "body">; readonly body: boolean };
export type SendAnswered = Omit<PlainAnswer, "body"> & { readonly body: boolean };

// ---- a visit ----

export type VisitPlain = Omit<Visit, "as"> &
  (
    | { readonly what: "document" }
    | { readonly what: "part"; readonly page: string }
    | {
        readonly what: "rendered";
        readonly locale: string | null;
        readonly window: { readonly width: number; readonly height: number } | null;
        readonly loads: { readonly count: number; readonly eachBytes: number; readonly allBytes: number };
      }
  );

export type VisitAsked = { readonly t: "visit"; readonly visit: VisitPlain; readonly opening: string | null };

/** What the browser says while a visit or a sign-in is under way. */
export type Overseen =
  | { readonly t: "rule"; readonly n: number; readonly leaving: Leaving }
  | { readonly t: "answered"; readonly host: string; readonly status: number; readonly retryAfter: string | null };

/** What the main program answers. */
export type Oversees =
  | { readonly t: "ruling"; readonly n: number; readonly ruling: Ruling }
  | { readonly t: "ack"; readonly bytes: number }
  | { readonly t: "taken" };

/** An answer to a visit: whether bytes follow, in frames of kind `part` and then one of kind `end`. */
export type VisitAnswered =
  | (Omit<Fetched, "body"> & { readonly body: boolean })
  | (Omit<RenderedPage, "document"> & { readonly document: boolean })
  | NotVisited;

/** A load, behind the frames of its bytes. */
export type LoadSaid = { readonly t: "load"; readonly load: Omit<Load, "bytes">; readonly bytes: boolean };

// ---- what the Worker asks of the container ----

/** A place as the container is given it: its name in the member's browser; the key it is sealed under, in base64url;
 *  and which sealing it is, so that an older one never replaces a newer. Its sealed bytes are the frame's. */
export type PlaceGiven = Place & { readonly id: string; readonly key: string; readonly turn: number };

export type Job =
  | { readonly t: "health" }
  | SendAsked
  | { readonly t: "visit"; readonly visit: VisitPlain; readonly place: PlaceGiven | null }
  | {
      readonly t: "sign-in";
      readonly id: string;
      readonly page: string | null;
      readonly presenting: Presenting;
      readonly window: { readonly width: number; readonly height: number };
      readonly place: PlaceGiven;
      /** The name the place is sealed under if the member signs in: another each time, so that what a visit begun
       *  before seals after it never takes its place. */
      readonly as: string;
    }
  /** Takes a sign-in up again, where the Worker lost its line to it. */
  | { readonly t: "resume"; readonly id: string };

/** What the container says that goes no further than the Worker. `kept` has the place sealed as its bytes. */
export type Within =
  | { readonly t: "healthy" }
  | { readonly t: "kept"; readonly turn: number }
  /** The site asked for a sign-in at the place of this visit. */
  | { readonly t: "asked-again" }
  /** The member signed in: the place sealed anew is the frame's bytes. A name and password they saved come before it,
   *  sealed by themselves in a frame of kind `saved`, so that they can be destroyed alone. */
  | { readonly t: "signed-in"; readonly way: Way }
  | { readonly t: "not-signed-in"; readonly why: SignInEnd };

/** What the Worker says of a sign-in to the container, beside a ruling: that a page joined, by its number; what it sent;
 *  that it is gone; that a program that rules is there, or is not; and that the sign-in is over. */
export type SignInSteered =
  | { readonly t: "page-joined" | "page" | "page-left"; readonly n: number }
  | { readonly t: "ruled" | "unruled" }
  /** The name and password saved at the place, sealed, as the frame's bytes; or that they were destroyed. */
  | { readonly t: "saved" | "forget-saved" }
  | { readonly t: "over"; readonly result: SignInResult };

/** What the container says of a sign-in beside its end: what to send a page, that a page is to be let go, and that the
 *  page was shown the end. */
export type SignInShows = { readonly t: "page" | "page-close"; readonly n: number } | { readonly t: "finished" };

/** What the Worker says to a caller who joins, on the line it is overseen by. */
export type JoinSaid =
  | { readonly t: "joined"; readonly joining: string }
  | { readonly t: "ended"; readonly result: SignInResult | Refused<"still-open"> };

export type SendRefused = Refused<PrivateAddress | Unreachable | "no-answer">;

/** The headers a request of the caller's may not carry beside the browser's own: what tells of a browser, a cookie or a
 *  sign-in, and what the connection itself sets. */
export const mayNotCarry = ({ name }: Header): boolean =>
  /^(?:user-agent|cookie2?|authorization|proxy-.*|sec-.*|host|connection|content-length|transfer-encoding|te|trailer|upgrade|keep-alive|expect|dnt|x-requested-with)$/.test(
    name,
  );
