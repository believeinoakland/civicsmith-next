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
  NoAnswer,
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
  StillOpen,
  TicketOver,
  Unanswered,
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

/** An answer to a visit: whether bytes follow, in frames of kind `part` and then one of kind `end`. */
export type VisitAnswered =
  | (Omit<Fetched, "body"> & { readonly body: boolean })
  | (Omit<RenderedPage, "document"> & { readonly document: boolean })
  | NotVisited;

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

// ---- every frame there is ----

/** The bytes of a body, in as many frames as it takes; that it is whole; that it broke off; that it passed the
 *  visit's bound; and, back to its sender, how many of them were taken. */
type OfBodies = { readonly t: "part" | "end" | "broken" | "too-large" } | { readonly t: "ack"; readonly bytes: number };

/** What a line is answered with. */
export type Answer =
  | SendAnswered
  | SendRefused
  | VisitAnswered
  | Unanswered
  | Refused<TicketOver>
  | { readonly ok: true; readonly joining: string };

/** Between the main program and whichever is ruled: what is about to leave, and the ruling; what a host answered; the
 *  answer to what was asked, or to a line itself; a load, behind the frames of its bytes, and that it was taken; how a
 *  joining ended; and, from the Worker to the container alone, that the caller has left. */
type OfOversight =
  | { readonly t: "oversee"; readonly ticket: string }
  | { readonly t: "rule"; readonly n: number; readonly leaving: Leaving }
  | { readonly t: "ruling"; readonly n: unknown; readonly ruling: Ruling }
  | { readonly t: "answered"; readonly host: string; readonly status: number; readonly retryAfter: string | null }
  | { readonly t: "answer"; readonly answer: Answer }
  | { readonly t: "load"; readonly load: Omit<Load, "bytes">; readonly bytes: boolean }
  | { readonly t: "taken" | "stop" }
  | { readonly t: "ended"; readonly result: SignInResult | Refused<StillOpen> };

/** What the container says that goes no further than the Worker: that it is up; a place sealed anew, as the frame's
 *  bytes, with the number of that sealing; that the site asked for a sign-in at the place of this visit; and how a
 *  sign-in ended. Where the member signed in, the place sealed is the frame's bytes, and a name and password they saved
 *  come before it in a frame of their own, sealed by themselves so that they can be destroyed alone. */
type OfPlaces =
  | { readonly t: "healthy" | "asked-again" | "saved" }
  | { readonly t: "kept"; readonly turn: number }
  | { readonly t: "signed-in"; readonly way: Way }
  | { readonly t: "not-signed-in"; readonly why: SignInEnd };

/** Between the Worker and the container of a sign-in, each page by its joining's number: that it joined; what it sent
 *  or is to be sent, as the frame's bytes; that it is gone, or is to be let go; that someone is there to rule, or is
 *  not; that what was saved at the place was destroyed; that the sign-in is over; and that its page was shown so. */
type OfSignIns =
  | { readonly t: "page-joined" | "page" | "page-left" | "page-close"; readonly n: number }
  | { readonly t: "ruled" | "unruled" | "forget-saved" | "finished" }
  | { readonly t: "over"; readonly result: SignInResult };

/** The fields of any frame. */
export type Said = Job | VisitAsked | OfBodies | OfOversight | OfPlaces | OfSignIns;

export type SendRefused = Refused<PrivateAddress | Unreachable | NoAnswer>;

/** The headers a request of the caller's may not carry beside the browser's own: what tells of a browser, a cookie or a
 *  sign-in, and what the connection itself sets. */
export const mayNotCarry = ({ name }: Header): boolean =>
  /^(?:user-agent|cookie2?|authorization|proxy-.*|sec-.*|host|connection|content-length|transfer-encoding|te|trailer|upgrade|keep-alive|expect|dnt|x-requested-with)$/.test(
    name,
  );
