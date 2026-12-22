// The contract of `fleet/browser`: the team's own browser, which runs in containers in the team's hosting account. It
// sends a plain request out with no browser; opens an address as a browser does, for a document's bytes, a page's part
// or the page as rendered; and lets a member sign in to a source on the source's own page, remembering them there as a
// person's browser does. The main program decides everything a fetch may do, one request at a time, as each is about to
// leave; what is remembered of a sign-in is opened by this program alone, with a secret the member holds.
//
// Two clients are here: `browser`, over the binding the main program holds, and `signInView`, for the page a member
// signs in through. Neither brings in the program or its image, whose build is its own. Every refusal is a returned
// code, and nothing here carries a sentence a person reads. An instant is ISO 8601 text, in UTC.

// ---- what a member is told first ----

/** What a member is told before anything of a sign-in is first kept for them. */
export type BrowserNotice =
  /** The browser's program is software Civicsmith wrote. */
  | "written-by-civicsmith"
  /** Whoever controls the team's hosting account could replace it with a program that reads sign-ins. */
  | "replaceable-by-hosting-account";

/** Every such notice, in the order told. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export declare const browserNotices: readonly BrowserNotice[];

// ---- names ----

declare const named: unique symbol;
/** A text that names one kind of thing, so that none can be passed for another. A caller takes one from its own store
 *  or from an answer by a type assertion; the browser checks each as it enters. */
type Named<Kind extends string> = string & { readonly [named]: Kind };

/** The name the main program gives the browser kept for one member: 1 to 128 letters, digits, `-` or `_`, drawn at
 *  random, so that it says nothing of who the member is. A member who leaves and comes back is given another. */
export type OwnerName = Named<"owner">;

/** A source's host, in lower case, with no port and no closing dot. */
export type SiteName = Named<"site">;

/** Whose account a member signs in to: their own, or one of the team's. Each member signs in to the team's for
 *  themselves. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type Whose = "own" | "team";

/** One place of a member's browser: the site, and whose account. Each place is a compartment. What any host set while
 *  it was in use, a sign-in service the site sends its visitors to among them, is kept in that place and sent from no
 *  other, so forgetting a place leaves nothing of it. */
export type Place = { readonly site: SiteName; readonly whose: Whose };

/** A header, by name (lower case) and value. */
export type Header = { readonly name: string; readonly value: string };

// ---- how a request presents itself ----

/** What a member's own browser presents, as the main program read it from that member's session: its identification,
 *  `null` where it presents none, and those of the headers `sec-ch-ua`, `sec-ch-ua-mobile` and `sec-ch-ua-platform` it
 *  sent with it, none where it sent none. Another hint is refused as `request-unknown`. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type Presenting = { readonly identification: string | null; readonly hints: readonly Header[] };

/** Takes what a member's browser presented at one time and at another, and returns whether the second is the same
 *  browser at a later version: the two identifications are alike once the numbers in them are set aside, and the first
 *  number that differs is higher. It knows no browser by name, so it never takes a phone's for a laptop's. Pure. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export declare const laterVersion: (before: Presenting, now: Presenting) => boolean;

// ---- the browser not answering ----

/** A refusal: its code, and nothing done. */
export type Refused<Code extends string> = { readonly ok: false; readonly code: Code };

/** The names of what an installation sets for the browser. */
export type SettingName = "OUTLETS" | "PAGES" | "MEMBERS" | "SEALING_KEY";

/** Why no answer came to what was asked. Each is a fact about the team's copy and never about a source, so none counts
 *  as a source refusing or failing. A container asleep is no refusal: the call wakes it and waits. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type Unanswered =
  /** This copy has no browser: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "browser-absent" }
  /** The call failed before an answer came (`status` null), or the platform answered in the browser's place, with that
   *  status. Asking again may succeed; a source may have been asked. */
  | { readonly ok: false; readonly code: "browser-unreachable"; readonly status: number | null }
  /** The container did not start within `browserLimits.startMs`. No source was asked. */
  | { readonly ok: false; readonly code: "browser-not-started" }
  /** The container stopped while it worked: the platform ended it, or it ran out of memory. A source may have been
   *  asked. Of a place in use, what the site set since it was last sealed is lost. */
  | { readonly ok: false; readonly code: "browser-stopped" }
  /** As much is under way as `browserLimits` allows at once. No source was asked. `until` is when to ask again. */
  | { readonly ok: false; readonly code: "browser-full"; readonly until: string }
  /** What answered is not an answer of this contract: a browser of another build, most likely. */
  | { readonly ok: false; readonly code: "answer-unreadable" }
  /** The browser knows no such request, or does not take it in this form: `field` names the first part found wrong,
   *  `null` for the request as a whole. Nothing was sent. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  | {
      readonly ok: false;
      readonly code: "request-unknown";
      readonly field: string | null;
      readonly build: string | null;
    }
  /** The browser was installed without this setting, or with one it cannot use. */
  | { readonly ok: false; readonly code: "not-installed"; readonly setting: SettingName };

// ---- what stops a request on its way out ----

/** The host's name leads to an address that is not on the public internet. The container resolves each name itself,
 *  judges every address it gives, connects to the very address it judged, and does so again for each connection, so a
 *  name that changes its answer gains nothing. A part refused so is `blocked`; a document is refused whole. */
// canon:f79d4s — Fetches are of public hosts over https only
export type PrivateAddress = "private-address";
/** The host could not be reached, its certificate did not hold, or the connection failed before an answer began. */
export type Unreachable = "unreachable";
/** No answer began within the time allowed, counted from when the request left and never from when a container woke. */
export type NoAnswer = "no-answer";

// ---- a plain request, with no browser ----

/** One request, as it goes out: its address, `https`, or `http` where the caller asks a timestamp authority; its
 *  method; every header it carries; its body, `null` for none; and how long to wait for an answer to begin. */
export type PlainRequest = {
  readonly address: string;
  readonly method: "GET" | "POST";
  readonly headers: readonly Header[];
  readonly body: Uint8Array | null;
  readonly answerWithinMs: number;
};

/** What a source answered: its status; its headers, in the order received; its body as it arrives, any compression the
 *  transfer used undone, `null` for none; and when the request left. A body that breaks off ends in an error, never
 *  short. */
export type PlainAnswer = {
  readonly ok: true;
  readonly status: number;
  readonly headers: readonly Header[];
  readonly body: ReadableStream<Uint8Array> | null;
  readonly at: string;
};

// ---- the main program's say over each request ----

/** A request about to leave: its address; what it is for, the `document` itself or a `part` the document loads; how it
 *  came about, `asked` by the caller, by a `redirect` of a source's, or by the `page`'s own code or markup; and the kind
 *  the browser gave it. Where a signed-in document is led on, by a redirect or by itself, the address is given without its
 *  query and `queryWithheld` is `true`, since a source may put the sign-in's own key there. */
export type Leaving = {
  readonly address: string;
  readonly queryWithheld: boolean;
  readonly for: "document" | "part";
  readonly by: "asked" | "redirect" | "page";
  readonly kind: string;
};

/** What the main program answers: let it go, to another address where `to` names one (as an archive's copy in place of
 *  the publisher's part); or stop it. `to` is not taken in a place, whose requests go only where they were going. */
export type Ruling = { readonly go: true; readonly to: string | null } | { readonly go: false };

/** One thing a page loaded: its address, the kind the browser gave it, what became of it, its status, and its bytes
 *  where the browser gave them within the bounds. `blocked` is one that was not let out. */
export type Load = {
  readonly address: string;
  readonly kind: string;
  readonly outcome: "completed" | "failed" | "blocked" | "still-open";
  readonly status: number | null;
  readonly bytes: Uint8Array | null;
};

/** What the main program gives with each visit and each sign-in.
 *
 *  `rule` is asked of every request before it leaves, redirects and parts included. One not ruled on within
 *  `browserLimits.rulingMs`, or whose ruling throws, is stopped. What a page could send without being held so (a socket,
 *  a call to another browser, a page fetched ahead, a report sent once it has gone) it is kept from.
 *
 *  `answered` is told what each host answered, as it answers, so that a host that refuses is left alone from then on.
 *  The status and its `retry-after` are all it is told. */
// canon:y0zxhv — How a fetch is admitted
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export type Oversight = {
  readonly rule: (leaving: Leaving) => Promise<Ruling>;
  readonly answered: (host: string, status: number, retryAfter: string | null) => void;
};

// ---- a visit ----

/** What makes a visit signed in: an opening of the member's browser, and the place. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
export type SignedInAt = { readonly opening: Opening } & Place;

/** What is visited, and how. `document`: the bytes the source serves at the address. `part`: the same for something the
 *  page at `page` loads, asked for as that page would ask. `rendered`: the page as a visitor's browser shows it.
 *
 *  `presenting` is what the member's browser presents now; a place presents as `Remembered.presents` says. `headers` are
 *  sent with the first request beside the browser's own, for asking only what has changed or the rest of a body; one
 *  that tells of a browser, a cookie or a sign-in is refused as `request-unknown`. `mostBytes` bounds the document, and
 *  `loads` what is given of a rendered page's parts; `locale` and `window` are the page's language and size, each `null`
 *  for the browser's own. */
export type Visit = {
  readonly address: string;
  readonly as: SignedInAt | null;
  readonly presenting: Presenting;
  readonly headers: readonly Header[];
  readonly mostBytes: number;
  readonly answerWithinMs: number;
} & (
  | { readonly what: "document" }
  | { readonly what: "part"; readonly page: string }
  | {
      readonly what: "rendered";
      readonly locale: string | null;
      readonly window: { readonly width: number; readonly height: number } | null;
      readonly loads: { readonly count: number; readonly eachBytes: number; readonly allBytes: number };
      /** Takes each load as it ends, one at a time, none after the visit is answered. One that throws ends the visit,
       *  and what it threw is thrown on. */
      readonly take: (load: Load) => Promise<void>;
    }
);

/** What was observed of a document's answer: the headers sent, but for the identification, its hints, cookies and any
 *  sign-in; each redirect followed; the address that answered; its status and headers, in the order received, but for
 *  any that sets a cookie or repeats a sign-in; and when the first request left. In a place, an address the document was
 *  led to is given without its query, and no header that holds an address is given. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type Observed = {
  readonly sent: readonly Header[];
  readonly redirects: readonly { readonly from: string; readonly to: string; readonly status: number }[];
  readonly servedFrom: string;
  readonly status: number;
  readonly headers: readonly Header[];
  readonly at: string;
};

/** A document or a part, whatever its status, a refusal of the source's among them. A body that breaks off, or passes
 *  `mostBytes` on the way, ends in an error, never short. */
export type Fetched = {
  readonly ok: true;
  readonly what: "document" | "part";
  readonly observed: Observed;
  readonly body: ReadableStream<Uint8Array> | null;
};

/** How the wait for a page ended: nothing was in flight; nothing but requests held open by design was; or the time
 *  allowed ran out, and the page may not be whole. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export type RenderEnded = "settled" | "settled-with-open-requests" | "timed-out";

/** A page as rendered: what was observed of the document it began as or moved to; the document after rendering, as UTF-8
 *  bytes, `null` where the source refused; how the wait ended; whether it asks for a password, which is seen from its
 *  fields and never from its words; the engine's own name and version; the window, language and time zone it was shown in,
 *  each `null` where the browser did not say; and every origin that supplied its data or ran its code, `null` where the
 *  browser could not say. */
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
export type RenderedPage = {
  readonly ok: true;
  readonly what: "rendered";
  readonly observed: Observed;
  readonly document: Uint8Array | null;
  readonly ended: RenderEnded;
  readonly asksPassword: boolean;
  readonly engine: string;
  readonly window: { readonly width: number; readonly height: number } | null;
  readonly locale: string | null;
  readonly timeZone: string | null;
  readonly origins: readonly string[] | null;
};

/** The document's own request was stopped by the main program, at the start or where it was led; the main program knows
 *  why, having said so. */
export type Stopped = "stopped";
/** The site asks the member to sign in again: it answered 401, or led the document to a page that asks for a password.
 *  Nothing is filled in and nothing tried: the member signs in, with what they saved filled in for them. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SignInAsked = "sign-in-asked";
/** Nothing is remembered at that place. */
export type NotRemembered = "not-remembered";
/** The opening ended: its time ran out, it was closed, or the member's browser was forgotten. */
export type OpeningOver = "opening-over";
/** The document is larger than `mostBytes`, as stated or as it arrived before the answer was given. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type TooLarge = { readonly ok: false; readonly code: "too-large"; readonly statedBytes: number | null };

/** Why a visit brought nothing. */
export type NotVisited =
  | Refused<Stopped | SignInAsked | NotRemembered | OpeningOver | PrivateAddress | Unreachable | NoAnswer>
  | TooLarge
  | Unanswered;

// ---- a member's browser, sealed and opened ----

/** A secret of the member's own, 32 random-looking bytes or more as base64url text: made in their own browser from
 *  their Civicsmith password, the same on each of their devices, and held there alone while they are signed in. The main
 *  program passes it on in the member's own call and keeps it nowhere: not in its record, a log, a queue or a run.
 *
 *  What is remembered for a member is sealed under a key of its own, and that key under one made from this secret and
 *  the browser's sealing key together. Neither opens it alone, so with the member away nothing in the team's account
 *  can. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type MemberSecret = Named<"member-secret">;

/** Leave to use what is remembered for one member, for `browserLimits.openingMs`, for that member's calls and those of
 *  an assistant they direct. Only a call that carries the member's secret makes or renews one. It holds nothing that
 *  opens anything without this program, which destroys its own half when the opening ends. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type Opening = Named<"opening">;

/** What is held was sealed with another secret of this member's: their password was changed, or set anew, since.
 *  `changeSecret` with the earlier one mends it; without that nothing opens it again, and the member forgets it and
 *  signs in afresh. */
export type SecretOther = "secret-other";

/** How a member is known to a site: by what it set when they signed in on its `page`; by a name and password it asks
 *  for in the browser's own sign-in `box`; or by a `key` in a header. What a site set goes where a browser would send
 *  it, the site's other hosts included; a box's answer and a key go to the place's one host alone. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
export type Way = "page" | "box" | "key";

/** What is remembered at one place, and never any part of a sign-in: the way; when it was made and last used; whether
 *  the site has asked for a sign-in since; whether a name and password are saved; and what it presents to the site.
 *
 *  That is what the member's browser presented when they last signed in there, so the site meets the same browser
 *  returning, whichever device they are on; it follows that browser to a later version (`laterVersion`), and changes to
 *  another only when they sign in there again from it. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type Remembered = Place & {
  readonly way: Way;
  readonly since: string;
  readonly used: string;
  readonly asksAgain: boolean;
  readonly saved: boolean;
  readonly presents: Presenting;
};

/** What of a member's browser was destroyed: how many places. It is asked for nothing it does not hold, so the same act
 *  again answers none. The site is told nothing: what it keeps of the sign-in, the member ends there. A destroyed
 *  place stays, still sealed, in the platform's own recovery copies of the storage for up to 30 days. */
export type Forgotten = { readonly ok: true; readonly places: number };

// ---- signing in ----

/** What stands for one sign-in begun: it joins one page of the member's to it, once, and opens nothing. */
export type SignInTicket = Named<"sign-in-ticket">;

/** A sign-in to begin: whose browser and the member's secret; the place; the page to sign in on, on the site or on
 *  whatever host the site signs its visitors in at, or `null` to give a key; what the member's browser presents; the
 *  size of the window it is shown in; and the notices the member was told, now or before. */
export type SignInBegin = Place & {
  readonly owner: OwnerName;
  readonly secret: MemberSecret;
  readonly page: string | null;
  readonly presenting: Presenting;
  readonly window: { readonly width: number; readonly height: number };
  readonly told: readonly BrowserNotice[];
};

/** The member was not told every one of `browserNotices`. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type NoticesUntold = "notices-untold";

/** No sign-in waits under the ticket: it was joined, lapsed, or another took its place. */
export type TicketOver = "ticket-over";

/** Why a sign-in ended with nothing new kept. What was remembered before stands. */
export type SignInEnd =
  /** The member left it, or their connection was lost for over a minute. */
  | "left"
  /** It was open longer than `browserLimits.signInMs`. */
  | "lapsed"
  /** The site set nothing by which it could know the member again. */
  | "nothing-set"
  /** The site set more than `browserLimits.placeBytes`. */
  | "set-too-much"
  /** The member's browser was forgotten or closed meanwhile. */
  | OpeningOver
  /** The container stopped. */
  | "browser-stopped";

/** How a sign-in ended: what is now remembered, or why nothing new is. */
export type SignInResult = { readonly ok: true; readonly remembered: Remembered } | Refused<SignInEnd>;

// ---- the page a member signs in through ----

/** One thing the site's page asks for, for Civicsmith's own page to draw as a field a phone's keyboard and a screen
 *  reader can use: its mark, good until the page shown changes; its kind; the site's own words for it; the choices of a
 *  choice, each in the site's words; whether something is in it; and whether what the member saved can be filled in. A
 *  `password`'s or `code`'s contents are never told. */
export type SiteField = {
  readonly field: string;
  readonly kind: "name" | "password" | "code" | "text" | "choice" | "tick" | "button";
  readonly label: string;
  readonly choices: readonly string[];
  readonly filled: boolean;
  readonly saved: boolean;
};

/** Something the site asks for that this browser can't give. The sign-in stays open, and the member looks on the site's
 *  page for another way. */
export type CannotGive =
  /** A passkey or a security key, which answers only on the member's own device, to the browser they hold it in. */
  | "passkey"
  /** Another program on the member's device. */
  | "other-app";

/** What the member is shown. */
export type SignInShown =
  /** The container is starting. */
  | { readonly shows: "starting" }
  /** The site's page: the whole address it is at, so that the member can tell whose page it is; the fields it asks for;
   *  and its picture, a JPEG, with its size, which shows what is no field (a puzzle, a code to scan). It is sent anew as
   *  the page changes. */
  | {
      readonly shows: "page";
      readonly address: string;
      readonly fields: readonly SiteField[];
      readonly picture: { readonly jpeg: Uint8Array; readonly width: number; readonly height: number };
    }
  /** A name and password are asked for in the browser's own box, by that host; or a key is, with the name of the header
   *  the source reads it from. */
  | { readonly shows: "box"; readonly host: string; readonly saved: boolean }
  | { readonly shows: "key"; readonly host: string }
  | { readonly shows: "cannot"; readonly why: CannotGive }
  /** A page or part of it was not opened: the main program stopped it, or its host is not public or can't be reached. */
  | { readonly shows: "not-opened"; readonly why: Stopped | PrivateAddress | Unreachable | NoAnswer }
  /** The sign-in is over. */
  | { readonly shows: "over"; readonly result: SignInResult };

/** What the member does. Each is their own hand's: the program answers no question of a site's, solves no puzzle and
 *  presses nothing by itself. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type SignInAct =
  /** Fill a field, choose in it (by the choice's own words), tick or untick it, or press it. */
  | { readonly act: "fill"; readonly field: string; readonly text: string }
  | { readonly act: "choose"; readonly field: string; readonly choice: string }
  | { readonly act: "tick"; readonly field: string; readonly on: boolean }
  | { readonly act: "press"; readonly field: string }
  /** Fill in the name and password saved at this place. They go only into a page of the very host they were saved on, and
   *  the member then presses. */
  | { readonly act: "fill-saved" }
  /** Act on the picture, in its own points: press at one, drag from one to another, or scroll there by so many. */
  | { readonly act: "point"; readonly x: number; readonly y: number }
  | {
      readonly act: "drag";
      readonly from: { readonly x: number; readonly y: number };
      readonly to: { readonly x: number; readonly y: number };
    }
  | { readonly act: "scroll"; readonly x: number; readonly y: number; readonly by: number }
  /** Type where the page's cursor is. */
  | { readonly act: "type"; readonly text: string }
  | { readonly act: "back" }
  /** Open a link the site sent the member to sign in by, which they paste. */
  | { readonly act: "open-link"; readonly address: string }
  /** Answer the browser's own box, or give a key. */
  | { readonly act: "answer-box"; readonly name: string; readonly password: string }
  | { readonly act: "give-key"; readonly header: string; readonly key: string }
  /** Say that they are signed in, and whether to save the name and password they gave, so that they can be filled in
   *  when the site asks again. For a box or a key, what they gave is what is remembered. */
  | { readonly act: "done"; readonly savePassword: boolean }
  | { readonly act: "leave" };

/** A connection of the member's page, as every browser gives a `WebSocket` that was opened with the ticket. */
export type ViewSocket = {
  binaryType: string;
  send(data: Uint8Array | string): void;
  close(): void;
  addEventListener(kind: "message", listener: (event: { readonly data: unknown }) => void): void;
  addEventListener(kind: "open" | "close" | "error", listener: () => void): void;
};

/** A sign-in, as the member's page holds it. `shown` gives what to show, in order, and ends after `over`. `act` sends
 *  what the member did; an act on a field no longer there does nothing, and what is shown next says how things stand. */
export type SignInView = {
  readonly shown: AsyncIterable<SignInShown>;
  readonly act: (act: SignInAct) => void;
};

/** Takes the connection the member's page opened to the main program, and returns the sign-in. The page and the
 *  container first agree a key for this one sign-in, and all that follows, both ways, is sealed under it: the main
 *  program passes on what it cannot read, so no password, code, key or picture is in the open there. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export declare const signInView: (socket: ViewSocket) => SignInView;

// ---- the client the main program uses ----

/** The main program's service binding to the browser. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type BrowserBinding = { fetch(request: Request): Promise<Response> };

/** What a running browser says of itself, waking no container: its build, `null` where it was given none; its engine's
 *  name and version, as its image was built with; and its limits. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type BrowserVersion = {
  readonly ok: true;
  readonly build: string | null;
  readonly engine: string;
  readonly limits: BrowserLimits;
};

/** The browser, called. Every method answers a value, and none throws but where `take` does. Nothing answered holds any
 *  part of a sign-in, a saved password or a key, or anything one could be worked out from.
 *
 *  Nothing is added to a request that names the team, the hosting provider or an automated reader. A browser's requests
 *  carry the engine's own headers but for its identification and its hints, in whose place `Presenting` stands, and the
 *  page's code reads the same there; what else tells one engine from another is neither hidden nor made up. */
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export type Browser = {
  /** Which build answers. */
  readonly version: () => Promise<BrowserVersion | Unanswered>;

  /** Sends one request with no browser, and answers what came back. It follows no redirect, keeps nothing, and carries
   *  the headers given and no other but those HTTP itself needs (`host`, `connection`, the body's length and the
   *  compressions taken). The pace, and where a redirect may lead, are the caller's to judge before it asks. */
  readonly send: (
    request: PlainRequest,
  ) => Promise<PlainAnswer | Refused<PrivateAddress | Unreachable | NoAnswer> | Unanswered>;

  /** Opens an address in a browser: a member's own, in the place named; or, with none, a fresh one that remembers
   *  nothing, before or after. Redirects are followed, each once ruled on. In a place, what the site sets is
   *  remembered for the next visit, and every page and part of the visit is that member's signed-in act. */
  readonly visit: (visit: Visit, oversight: Oversight) => Promise<Fetched | RenderedPage | NotVisited>;

  /** Opens what is remembered for a member, or renews the opening given, answering an opening and when it ends. */
  readonly open: (request: {
    readonly owner: OwnerName;
    readonly secret: MemberSecret;
    readonly renews: Opening | null;
  }) => Promise<
    { readonly ok: true; readonly opening: Opening; readonly until: string } | Refused<SecretOther> | Unanswered
  >;

  /** Ends every opening of a member's, and any visit or sign-in under way, as when they sign out of Civicsmith. */
  readonly close: (owner: OwnerName) => Promise<{ readonly ok: true } | Unanswered>;

  /** Begins a sign-in, only ever in the member's own call, answering a ticket for their page and when it lapses
   *  unjoined. One begun earlier in the same place ends. A place remembered already is opened as it stands, so the site
   *  meets the browser it knows. */
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  readonly beginSignIn: (
    request: SignInBegin,
  ) => Promise<
    | { readonly ok: true; readonly ticket: SignInTicket; readonly until: string }
    | Refused<NoticesUntold | SecretOther>
    | Unanswered
  >;

  /** Joins the member's page to a sign-in: takes the page's own request for a connection, and gives the `response` to
   *  answer it with unchanged. The main program first makes sure that the request is in the session of the member who
   *  began. `ended` settles when the sign-in is over, and never rejects; the caller has its runtime wait for it, since
   *  `oversight` is asked until then. */
  readonly joinSignIn: (
    request: Request,
    ticket: SignInTicket,
    oversight: Oversight,
  ) => Promise<
    | { readonly ok: true; readonly response: Response; readonly ended: Promise<SignInResult> }
    | Refused<TicketOver>
    | Unanswered
  >;

  /** What is remembered for a member, for that member alone to be shown. It opens nothing. */
  readonly remembered: (
    owner: OwnerName,
  ) => Promise<{ readonly ok: true; readonly places: readonly Remembered[] } | Unanswered>;

  /** Seals a member's key again under a new secret, when they change their password knowing the old one. Nothing
   *  remembered is lost. Openings go on. Done again with the same two, it answers alike. */
  readonly changeSecret: (request: {
    readonly owner: OwnerName;
    readonly from: MemberSecret;
    readonly to: MemberSecret;
  }) => Promise<{ readonly ok: true } | Refused<SecretOther> | Unanswered>;

  /** Destroys the name and password saved at a place, leaving the sign-in. For a box or a key, whose sign-in they are,
   *  it is `forgetPlace`. */
  readonly forgetSaved: (request: { readonly owner: OwnerName } & Place) => Promise<Forgotten | Unanswered>;

  /** Destroys what is remembered at a place, its saved name and password included, and ends what is under way there. It
   *  takes no secret, so it can be done for a member who is away: when a document captured through that place is
   *  expunged, or the team's account there is given up. */
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  readonly forgetPlace: (request: { readonly owner: OwnerName } & Place) => Promise<Forgotten | Unanswered>;

  /** Destroys a member's whole browser, its key first, and all that is under way in it, as when they leave the team or
   *  can no longer open it. It takes no secret. */
  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  readonly forgetMember: (owner: OwnerName) => Promise<Forgotten | Unanswered>;
};

/** The browser behind `binding`. A copy with none has no binding: every method then answers `browser-absent`. */
export declare const browser: (binding: BrowserBinding | null | undefined) => Browser;

// ---- the limits ----

/** The most the browser does at once, and how long things last. */
export type BrowserLimits = {
  /** Plain requests under way in the whole copy. */
  readonly sendsAtOnce: number;
  /** Pages open in no one's browser, in the whole copy. */
  readonly pagesAtOnce: number;
  /** Members' browsers awake at once, and pages open in each. */
  readonly membersAtOnce: number;
  readonly pagesEach: number;
  /** How long a container has to start, and how long it stays awake once nobody uses it. */
  readonly startMs: number;
  readonly idleMs: number;
  /** How long a page has to come to rest once it is reached. */
  readonly restMs: number;
  /** How long a request waits for its ruling. */
  readonly rulingMs: number;
  /** How long an opening lasts, unless renewed; and a sign-in, from its beginning. */
  readonly openingMs: number;
  readonly signInMs: number;
  /** The most kept at one place: cookies and what the site's pages stored. No page, picture, file or list of addresses
   *  visited is kept. */
  readonly placeBytes: number;
};

/** This build's limits: 32 plain requests; 10 pages in no one's browser; 10 members' browsers, 3 pages in each; 30
 *  seconds to start and 120 idle; 15 seconds to rest and 5 for a ruling; 15 minutes for an opening and 20 for a sign-in;
 *  10 MiB at a place. A browser already installed may be another build: its own are what `version` says. */
export declare const browserLimits: BrowserLimits;

// ---- what an installation gives the browser ----

/** What an installation of the browser sets. It has no public address and no schedule.
 *
 *  `sealingKey` names its one secret, 32 random characters or more, bound to this program alone. With it changed or
 *  lost, no member's browser opens and each signs in to every site again.
 *
 *  `outlets`, `pages` and `members` bind the classes of its containers: those that send plain requests, those that open
 *  pages in no one's browser, and one for each member, so that no two members' sign-ins are ever in one machine. All
 *  run the one image. Each is started with the internet open and with none of the platform's interception of outgoing
 *  requests, which would send them on through a program that names the team. `invocationLogs` is off. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type BrowserConfiguration = {
  readonly outlets: "OUTLETS";
  readonly outletClass: string;
  readonly pages: "PAGES";
  readonly pageClass: string;
  readonly members: "MEMBERS";
  readonly memberClass: string;
  readonly sealingKey: "SEALING_KEY";
  readonly version: "VERSION";
  readonly invocationLogs: false;
};

/** The browser's configuration, for the programs that bundle and install it. It names no copy's resource. */
export declare const browserConfiguration: BrowserConfiguration;
