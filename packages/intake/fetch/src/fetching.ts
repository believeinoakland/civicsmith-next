// One fetch of a public address by whatever route reaches it: the publisher or its Drive file, the publisher's other
// public routes, and, once the fallback is due, a web archive. What came of each route is recorded before it is
// answered, and a refusal goes with what was tried and what could be done next.
import { readDriveAddress } from "@civicsmith/intake-addresses";
import type { Accepted, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  Explained,
  FetchBounds,
  Fetching,
  FetchRefusal,
  FromDrive,
  Header,
  NextStep,
  Order,
  OtherRoutes,
  OtherRoutesRegistered,
  PublicAddress,
  SaysAsked,
  Served,
  Through,
  Tried,
  Unchanged,
} from "../contract.ts";
import { heldOwn, hostOf } from "./address.ts";
import { type CopyServed, fetchCopy, newestCopy } from "./archive.ts";
import { type Came, cameOf, keyOf, reachabilityOf, recordAttempt } from "./attempts.ts";
import type { Arriving, BodyEnd } from "./body.ts";
import { dropBody } from "./body.ts";
import { keepBrowserOf } from "./browsers.ts";
import { servesDrive } from "./drive.ts";
import { bodyOf, failed, mediaTypeOf, type Reached, reach, reachSignedIn, refusalOf } from "./exchange.ts";
import { headerOf } from "./headers.ts";
import { copyAt, rawCopy } from "./memento.ts";
import { covers, madeOf, names, type Ready, readied } from "./order.ts";
import { accept, refuse } from "./outcome.ts";
import { nextAsking } from "./pace.ts";
import { textOf } from "./platform.ts";
import { Sends, says, standsIn } from "./sends.ts";
import { FetchState } from "./state.ts";
import { beginVisit, type Copied, servedAs } from "./visits.ts";

/** The most of a publisher's other routes that one fetch tries. */
const OTHER_ROUTES_MOST = 5;

export function registerOtherRoutes(fetching: Fetching, routes: OtherRoutes): Outcome<true, OtherRoutesRegistered> {
  const { slots } = FetchState.of(fetching);
  if (slots.routes !== null) return refuse("other_routes_registered");
  slots.routes = routes;
  return accept(true);
}

/** What one route brought: bytes; that nothing has changed; a refusal; or, of an archive, that it holds nothing. */
type Brought =
  | { readonly served: Omit<Served, "answer" | "visit">; readonly copied: Copied | null }
  | { readonly unchanged: Omit<Unchanged, "answer"> }
  | FetchRefusal
  | "nothing_held";

/** One route of a fetch: which, and what asks it, told what becomes of a body its reader is still taking. */
type Route = {
  readonly route: Through["route"];
  readonly ask: (told: (end: BodyEnd) => void) => Promise<Brought>;
};

const strong = (etag: string): boolean => /^"[^"]*"$/.test(etag);

/** The headers that ask whether the copy held has changed, or for the rest of a body broken off. */
function conditions({ unlessChanged, from }: FetchBounds): {
  readonly headers: readonly Header[];
  readonly resumes: boolean;
} {
  if (from !== null && from.offset > 0 && strong(from.etag))
    return {
      headers: [
        { name: "range", value: `bytes=${from.offset}-` },
        { name: "if-range", value: from.etag },
      ],
      resumes: true,
    };
  const headers: Header[] = [];
  if (unlessChanged?.etag) headers.push({ name: "if-none-match", value: unlessChanged.etag });
  if (unlessChanged?.lastModified) headers.push({ name: "if-modified-since", value: unlessChanged.lastModified });
  return { headers, resumes: false };
}

const servedCopy = (ready: Ready, { through, observed, reached, body }: CopyServed): Brought => ({
  served: {
    through,
    observed,
    made: madeOf(ready, observed.servedFrom, null),
    body,
    validators: reached.validators,
  },
  copied: through,
});

/** Asks an address of the publisher's: the document's own, its Drive file, or another public route to it. */
async function askPublisher(
  state: FetchState,
  sends: Sends,
  ready: Ready,
  bounds: FetchBounds,
  told: (end: BodyEnd) => void,
  asked: {
    readonly address: PublicAddress;
    readonly through: Exclude<Through, { readonly route: "archive" }>;
    readonly judge?: (reached: Reached, body: Arriving) => Promise<FetchRefusal | null>;
  },
): Promise<Brought> {
  const { through, address } = asked;
  // What is asked only of the copy held, and the sign-in, belong to the address the order names.
  const other = through.route === "other_route";
  const { headers, resumes } = other ? { headers: [], resumes: false } : conditions(bounds);
  const request = {
    address,
    presenting: ready.presenting,
    headers,
    answerWithinMs: bounds.answerWithinMs,
    pacing: { spends: "documents" },
    leads: (led: PublicAddress) => (through.route === "drive" && servesDrive(led)) || covers(ready, led, "by_redirect"),
  } as const;
  const reached = await (other || ready.session === null
    ? reach(state, sends, { ...request, secureOnly: through.route === "drive" })
    : reachSignedIn(state, sends, request, ready.session, bounds.mostBytes));
  if ("ok" in reached) return reached;
  const { answer, observed, session } = reached;
  if (resumes && answer.status === 416) {
    // It has no more of the document than was taken up, or another document: neither is a refusal of it.
    // canon:jdn93k — A refusal by a source is recorded as a refusal
    await dropBody(answer.body);
    return askPublisher(state, sends, ready, { ...bounds, from: null, unlessChanged: null }, told, asked);
  }
  const made = madeOf(ready, observed.servedFrom, session);
  if (answer.status === 304 && headers.length > 0 && !resumes) {
    await dropBody(answer.body);
    return { unchanged: { observed, made } };
  }
  const refusal = refusalOf({ ...observed, until: reached.until }, session !== null);
  if (refusal !== null) {
    await dropBody(answer.body);
    return refusal;
  }
  let begins = 0;
  if (answer.status === 206) {
    const start = /^\s*bytes (\d+)-/.exec(headerOf(answer.headers, "content-range") ?? "")?.[1];
    // A part nobody asked for, or another than was asked for, is no document and continues none.
    if (!resumes || start === undefined || Number(start) !== bounds.from?.offset) {
      await dropBody(answer.body);
      return failed("source_error", answer.status);
    }
    begins = Number(start);
  }
  const body = await bodyOf(reached, { begins, limitBytes: bounds.mostBytes }, told);
  if ("ok" in body) return body;
  const judged = (await asked.judge?.(reached, body)) ?? null;
  if (judged !== null) {
    await body.stop();
    return judged;
  }
  return { served: { through, observed, made, body, validators: reached.validators }, copied: null };
}

type DriveFormat = FromDrive["format"];

const HTML_TYPES: readonly (string | null)[] = ["text/html", "application/xhtml+xml"];

/** Whether Drive answered with its own page in place of the document: a page where an export was asked for; and of a
 *  file as uploaded, a page not sent as a file, since an uploaded page is sent as one. */
// canon:dy96k0 — A Drive shell, the page and not the export, is refused by name
async function driveShell(format: DriveFormat, reached: Reached, body: Arriving) {
  const { headers } = reached.answer;
  if (format === null && /^\s*attachment\b/i.test(headerOf(headers, "content-disposition") ?? "")) return null;
  const first = await body.peek();
  const begins = first.ok && first.value !== null ? textOf(first.value.subarray(0, 1024)) : "";
  const page = HTML_TYPES.includes(mediaTypeOf(headers)) || /^\ufeff?\s*<(?:!doctype\s+html|html)\b/i.test(begins);
  return page ? refuse("drive_shell") : null;
}

/** The route that reaches the document at its own address, or `null` for one on Drive that is no document. */
function ownRoute(state: FetchState, sends: Sends, ready: Ready, bounds: FetchBounds): Route | null {
  const { address } = ready.order;
  const copy = copyAt(address);
  // An archived copy's own address: the copy is asked for as it was taken in, and answered as the archive's.
  if (copy !== null)
    return {
      route: "archive",
      ask: async (told) => {
        const found = await fetchCopy(state, sends, {
          address: rawCopy(copy),
          of: copy.original,
          judged: ready,
          mostBytes: bounds.mostBytes,
          answerWithinMs: bounds.answerWithinMs,
          told,
        });
        return typeof found === "string" || "ok" in found ? found : servedCopy(ready, found);
      },
    };
  const drive = readDriveAddress(address);
  if (drive === null || drive.shape === "published")
    return {
      route: "publisher",
      ask: (told) => askPublisher(state, sends, ready, bounds, told, { address, through: { route: "publisher" } }),
    };
  const drives = (asked: PublicAddress, format: DriveFormat): Route => ({
    route: "drive",
    ask: (told) =>
      askPublisher(state, sends, ready, bounds, told, {
        address: asked,
        through: { route: "drive", address: asked, format },
        judge: (reached, body) => driveShell(format, reached, body),
      }),
  });
  // canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
  if ("export" in drive) return drives(drive.export, drive.format);
  return "download" in drive ? drives(drive.download, null) : null;
}

/** The publisher's other public routes to the record, as far as the act covers them. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
function otherRoutes(state: FetchState, sends: Sends, ready: Ready, bounds: FetchBounds): readonly Route[] {
  const own = ready.order.address;
  let known: readonly PublicAddress[];
  try {
    known = state.slots.routes?.(own) ?? [];
  } catch {
    known = [];
  }
  const seen = new Set([keyOf(own)]);
  return known
    .filter((address) => {
      const key = keyOf(address);
      if (seen.has(key) || heldOwn(state, hostOf(address)) || !names(ready, address)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, OTHER_ROUTES_MOST)
    .map((address) => ({
      route: "other_route",
      ask: (told) =>
        askPublisher(state, sends, ready, bounds, told, { address, through: { route: "other_route", address } }),
    }));
}

const archiveRoute = (state: FetchState, sends: Sends, ready: Ready, bounds: FetchBounds): Route => ({
  route: "archive",
  ask: async (told) => {
    const found = await newestCopy(state, sends, ready, bounds, told);
    return typeof found === "string" || "ok" in found ? found : servedCopy(ready, found);
  },
});

// ---- what a refusal leaves to do ----

/** The steps that could still bring the document, the one that asks least of the member first. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export function stepsAfter(state: FetchState, refusal: FetchRefusal, address: PublicAddress): readonly NextStep[] {
  const ask = (...steps: readonly Exclude<NextStep["step"], "wait">[]): readonly NextStep[] =>
    steps.map((step) => ({ step }));
  switch (refusal.code) {
    case "host_held":
    case "browser_full":
      return [{ step: "wait", until: refusal.until }, ...ask("own_browser", "upload")];
    case "browser_down":
      return ask("own_browser", "upload");
    case "source_refused": {
      const { reason, until, takesLogin } = refusal;
      const wait: readonly NextStep[] = until === null ? [] : [{ step: "wait", until }];
      const signIn = takesLogin ? ask("sign_in") : [];
      if (reason === "not_found") return ask("upload", "records_request");
      return [...wait, ...signIn, ...ask("own_browser", "upload", "records_request")];
    }
    case "source_failed":
      return [
        { step: "wait", until: nextAsking(state, hostOf(address)) },
        ...ask("own_browser", "upload", "records_request"),
      ];
    case "redirect_refused":
      return refusal.why === "own_host" ? [] : ask("own_browser", "upload", "records_request");
    case "drive_shell":
    case "private_address":
      return ask("own_browser", "upload", "records_request");
    case "drive_not_a_document":
      return ask("own_browser", "upload");
    case "login_absent":
    case "login_other_host":
    case "not_remembered":
    case "secret_other":
    case "opening_over":
    case "sign_in_asked":
    case "login_not_directed":
    case "charge_members_act":
    case "charge_unshown":
      return ask("sign_in", "own_browser", "upload");
    default:
      return [];
  }
}

/** Whether the refusal of the document's own address leaves it to be looked for by another route. */
const goesOn = (refusal: FetchRefusal): boolean =>
  refusal.code !== "body_too_large" && refusal.code !== "browser_down" && refusal.code !== "browser_full";

const BODY_ENDS: Readonly<Record<BodyEnd, Came>> = {
  body_interrupted: { outcome: "failed", reason: "unreachable", movedTo: null },
  body_too_large: { outcome: "not_taken", reason: "body_too_large", movedTo: null },
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  browser_down: { outcome: "held", reason: "browser_down", movedTo: null },
};

const NOTHING_HELD: Came = { outcome: "refused", reason: "not_found", movedTo: null };

function cameOfBrought(brought: Brought): Came | null {
  if (brought === "nothing_held") return NOTHING_HELD;
  if ("ok" in brought) return cameOf(brought);
  const { observed } = "served" in brought ? brought.served : brought.unchanged;
  const movedTo = observed.redirects.length === 0 ? null : observed.servedFrom;
  return { outcome: "served" in brought ? "served" : "unchanged", reason: null, movedTo };
}

// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:6hst3j — The team captures directly from the publisher wherever it can; a web archive is a backup
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
async function fetched(
  fetching: Fetching,
  sends: Sends,
  ctx: CallContext,
  order: Order,
  bounds: FetchBounds,
): Promise<Accepted<Served | Unchanged> | (FetchRefusal & Explained)> {
  const state = FetchState.of(fetching);
  const { address } = order;
  const tried: Tried[] = [];
  const explained = (refusal: FetchRefusal): FetchRefusal & Explained => ({
    ...refusal,
    tried,
    next: stepsAfter(state, refusal, address),
  });
  const made = await readied(state, ctx, order);
  if (!made.ok) return explained(made);
  const ready = made.value;
  const own = ownRoute(state, sends, ready, bounds);
  if (own === null) {
    await ready.session?.end();
    return explained(refuse("drive_not_a_document"));
  }
  keepBrowserOf(state, ctx);

  // Whether a body still to be read holds the place open, which ends then.
  let lent = false;
  // A fetch made signed in says nothing of the public's way in, so nothing of it is recorded.
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  const record = (route: Through["route"], came: Came | null): void => {
    if (order.signIn === null && came !== null) recordAttempt(state, address, route, came);
  };
  const attempt = async ({ route, ask }: Route): Promise<Accepted<Served | Unchanged> | FetchRefusal | null> => {
    const brought = await ask((end) => record(route, BODY_ENDS[end]));
    record(route, cameOfBrought(brought));
    if (brought !== "nothing_held" && !("ok" in brought)) {
      if ("unchanged" in brought) return accept({ answer: "unchanged", ...brought.unchanged });
      const { served, copied } = brought;
      lent = served.made.signedInAs !== null;
      return accept({
        answer: "served",
        ...served,
        visit: beginVisit(state, ready, servedAs(served.observed), copied),
      });
    }
    tried.push({
      route,
      outcome: brought === "nothing_held" ? brought : brought.code,
      at: state.instant(),
    });
    return brought === "nothing_held" ? null : brought;
  };

  const tryRoutes = async (): Promise<Accepted<Served | Unchanged> | (FetchRefusal & Explained)> => {
    const first = await attempt(own);
    if (first?.ok === true) return first;
    const refusal: FetchRefusal =
      first ??
      refuse("source_refused", {
        reason: "not_found",
        status: 404,
        signedIn: false,
        takesLogin: false,
        until: null,
        unprotected: false,
      });
    if (bounds.routes === "publisher" || own.route === "archive" || !goesOn(refusal)) return explained(refusal);
    for (const route of otherRoutes(state, sends, ready, bounds)) {
      const came = await attempt(route);
      if (came?.ok === true) return came;
      if (came?.code === "browser_down" || came?.code === "browser_full") return explained(refusal);
    }
    const { archive } = bounds;
    // An act that counts its own failures is told that the document is gone, which no copy may hide from it.
    // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
    if (archive === "may" && refusal.code === "source_refused" && refusal.reason === "not_found")
      return explained(refusal);
    if (archive === undefined ? reachabilityOf(fetching, address)?.fallbackDue === true : archive === "may") {
      const came = await attempt(archiveRoute(state, sends, ready, bounds));
      if (came?.ok === true) return came;
    }
    return explained(refusal);
  };
  try {
    return await tryRoutes();
  } finally {
    if (!lent) await ready.session?.end();
  }
}

export async function fetchAddress(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  bounds: FetchBounds,
): Promise<(Accepted<Served | Unchanged> | (FetchRefusal & Explained)) & SaysAsked> {
  const sends = new Sends(FetchState.of(fetching), standsIn(order));
  return says(await fetched(fetching, sends, ctx, order, bounds), sends.source);
}
