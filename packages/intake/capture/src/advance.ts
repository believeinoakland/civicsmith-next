// The work of a request, step by step: the document fetched, rendered where it must be, filed, and a page's parts. Each
// step ends in a commit that says what comes next, so that a run stopped anywhere is taken up from the last one.

import type { FormatKey } from "@civicsmith/found-formats";
import { asksPassword } from "@civicsmith/found-html-capture";
import { armAttestations, forgetDocument } from "@civicsmith/intake-attestations";
import {
  type BrowserFault,
  type Explained,
  type FetchRefusal,
  type FromArchive,
  fetchAddress,
  type NextStep,
  type Observed,
  type Order,
  type OrderCode,
  openVisit,
  type RenderLoad,
  renderPage,
  type SignIn,
  type SourcePlace,
  type Through,
  type Validators,
  type Visit,
} from "@civicsmith/intake-fetch";
import type { Id, Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Fetch as FetchMade, Observation } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook, type LookAuthority, type LookGiven } from "@civicsmith/slice-looks";
import type {
  AlreadyHeld,
  CaptureRequest,
  Completeness,
  InformationId,
  NotCaptured,
  NotCapturedReason,
  Purpose,
  StandingOrder,
  Transport,
  Weighing,
} from "../contract.ts";
import { arrivalsAt, keyOf, versionsOf } from "./address.ts";
import { arrive, askFor, type Filing, fileArrival } from "./filing.ts";
import { forRequest, keep, nameFiles, type Piece, readHeld, TERM_MS, unname } from "./keep.ts";
import { isShell, LARGEST, PAGE_READ_MAX, pageText, shownBy } from "./kinds.ts";
import { noteChanged } from "./numbers.ts";
import { must } from "./outcome.ts";
import {
  giveUpParts,
  isLoadOf,
  isPlanned,
  type Loaded,
  notePage,
  type PartsWork,
  remake,
  startParts,
  takeParts,
} from "./parts.ts";
import { actOf, endRequest, judged, keepThrough, noteThrough, orderFor, requestRow } from "./requests.ts";
import { documentRow, limitedTo } from "./sight.ts";
import { browserAgain, type CaptureState, idOf, runIn } from "./state.ts";
import { ARRIVAL, DOCUMENT, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { type Over, overCode, type Partly, type Taken, takeIn } from "./take.ts";
import { json, jsonOrNull, textOrNull, written } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** How long a request whose source failed waits before it is asked again: an hour, then a day. */
const AGAIN_AFTER: readonly number[] = [HOUR, DAY];
/** How many times the team's browser may stop at a request's own work, with nothing got further, before it is asked for
 *  that no more. */
const STOPS_MAX = 3;
/** How long one run reads a file whose source can't be asked for the rest of it. */
const WHOLE_MS = 10 * MINUTE;

/** What was found at an address: the file, and everything its filing says of how it came. */
type Found = {
  readonly taken: Taken;
  readonly name: { readonly text: string; readonly fromAddress: boolean } | null;
  readonly mediaType: string | null;
  readonly through: Through;
  readonly made: FetchMade;
  readonly transport: Transport;
  readonly servedBy: string;
  /** Whether any of it came over an unprotected connection, and the place it was fetched signed in at. */
  readonly unprotected: boolean;
  readonly place: SourcePlace | null;
  readonly validators: Validators;
  readonly visit: Visit;
  /** How a rendering ended, what it was made with, and what the page loaded; and what the source sent for it. */
  readonly rendered: Rendering | null;
};

type Rendering = {
  readonly ended: NonNullable<Completeness["rendered"]>;
  readonly hostAlone: boolean;
  readonly otherOrigins: readonly string[];
  readonly made: FetchMade;
  readonly engine: JsonValue;
  readonly loads: readonly Loaded[];
  readonly served: NonNullable<PartsWork["served"]>;
};

/** What is left of a request; `stops`, how many times the team's browser stopped at it. */
export type Work =
  | {
      readonly stage: "fetch";
      /** What came of a file broken off, the tag its rest is asked for by, and whether any of it came unprotected. */
      readonly body?: { readonly partly: Partly; readonly etag: string; readonly unprotected: boolean };
      /** Whether the source gave no way to be asked for the rest, so that the file is read to its end in one run. */
      readonly whole?: true;
      readonly stops?: number;
    }
  | { readonly stage: "render"; readonly found: Found; readonly stops?: number }
  | { readonly stage: "file"; readonly found: Found }
  | PartsWork;

/** How far one call takes a request: until when, how signed in, and whether it is the very call that names the
 *  address, or one whose caller is answered. */
export type Going = {
  readonly until: number;
  readonly signIn: SignIn | null;
  readonly thereAndThen: boolean;
  readonly inCall: boolean;
};

type Step = {
  readonly state: CaptureState;
  readonly ctx: CallContext;
  readonly row: Row;
  readonly mark: string;
  readonly going: Going;
  readonly order: Order;
};

/** The step was done, and what is left goes on now; or nothing more is to be done in this call. */
type Next = "on" | "stop";

const requestOf = ({ row }: Step): string => String(row.request);
/** What the files a request's work puts and names are kept for. */
const holderOf = (step: Step): string => forRequest(requestOf(step));

/** Works a claimed request as far as the time allows. The answer is an order's refusal where the fetch may not be made
 *  at all, which is the asker's to be told and is no attempt. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function advance(
  state: CaptureState,
  ctx: CallContext,
  request: string,
  mark: string,
  going: Going,
): Promise<OrderCode | null> {
  let isNoted = going.signIn === null;
  for (;;) {
    const row = requestRow(state, request);
    if (row === null || row.mark !== mark || row.work === null) return null;
    const step: Step = { state, ctx, row, mark, going, order: orderFor(row, going.signIn, going.thereAndThen) };
    const work = json<Work>(row.work);
    // Which parts a page has is read from its file, and so before anything is asked of its source, login or none.
    if (work.stage === "parts" && work.plan === null && documentRow(state, work.document) !== null) {
      const ready = await startParts(state, work);
      if (ready === "files_unavailable") {
        wait(step, work, state.now() + MINUTE);
        return null;
      }
      keepWork(step, ready);
      continue;
    }
    // What came signed in asks the source nothing more but with a login: only what is held already goes on.
    // canon:drdgpk — Supply your own source login so a refused capture can succeed
    const asks = work.stage === "parts" ? isPlanned(state, work) : work.stage !== "file";
    if (Number(row.signed) === 1 && going.signIn === null && asks) {
      wait(step, work, null, { outstanding: Number(row.outstanding) });
      return null;
    }
    // An order that is let out keeps its sign-in before anything is asked through it, so that a stop leaves it kept.
    // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
    if (!isNoted && going.signIn !== null && asks && judged(state, ctx, step.order).ok) {
      isNoted = true;
      noteThrough(state, ctx, row, going.signIn.place);
      continue;
    }
    const next = await worked(step, work);
    if (next === "stop") return null;
    if (next !== "on") return next;
  }
}

function worked(step: Step, work: Work): Promise<Next | OrderCode> {
  switch (work.stage) {
    case "fetch":
      return fetched(step, work);
    case "render":
      return rendered(step, work);
    case "file":
      return filed(step, work.found);
    default:
      return parted(step, work as PartsWork);
  }
}

// ---- leaving a request as it stands ----

/** Writes what is left of a request, where the claim still stands; the claim is kept unless it is told when to go on. */
function leave(
  { state, row, mark }: Step,
  tx: Transaction,
  work: Work | null,
  then: {
    readonly due?: number | null;
    readonly state?: string;
    readonly until?: number | null;
    readonly tries?: number;
    readonly outstanding?: number;
    readonly browser?: BrowserSaid;
  },
): boolean {
  const due = then.due === undefined ? state.now() + TERM_MS : then.due;
  const kept = then.due === undefined;
  return (
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET work = ${work === null ? null : written(work)}, due = ${due}, mark = ${kept ? mark : null}, state = ${then.state ?? String(row.state)}, until_ms = ${then.until ?? null}, tries = ${then.tries ?? Number(row.tries)}, outstanding = ${then.outstanding ?? Number(row.outstanding)}, browser_said = ${then.browser ?? null} WHERE request = ${String(row.request)} AND mark = ${mark} RETURNING request`,
    ).length > 0
  );
}

/** Leaves the work for a later run: at once, or once the instant given has come. What must be asked signed in waits
 *  for whoever may give the login. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function wait(
  step: Step,
  work: Work,
  until: number | null,
  more: { readonly tries?: number; readonly outstanding?: number; readonly browser?: BrowserSaid } = {},
): "stop" {
  const { state, row, going } = step;
  const asks = work.stage !== "file";
  const login = Number(row.signed) === 1 && asks;
  state.write(null, (tx) => {
    const ours = leave(step, tx, work, {
      ...more,
      due: login ? null : (until ?? state.now()),
      until,
      state: row.document !== null && !login ? "captured" : login ? "needs_login" : "waiting",
    });
    // A request that was stopped, or taken up by another run, meanwhile is not this call's to name files for.
    if (!ours) return;
    nameFiles(tx, holderOf(step), filesOf(work));
    if (login)
      runIn(
        tx,
        sql`UPDATE ${REQUEST} SET stood_at = ${state.instant()}, answered = ${going.inCall ? 1 : 0} WHERE request = ${requestOf(step)} AND state = 'needs_login'`,
      );
    // While its parts wait for a member, the page is made of what is held of it.
    if (login && row.document !== null) deriveSoon(state, tx, String(row.document));
  });
  return "stop";
}

/** What the team's browser said where it could not carry a request. */
type BrowserSaid = NonNullable<CaptureRequest["browser"]>;

/** Has what is made of a document looked at again at the consumer's next run. */
export const deriveSoon = (state: CaptureState, tx: Transaction, document: string): void =>
  void runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${document}`);

/** The files a request's work holds that no document names yet. */
export function filesOf(work: Work): readonly Piece[] {
  if (work.stage === "fetch") return work.body?.partly.parts ?? [];
  const loaded = (loads: readonly Loaded[]) => loads.flatMap(({ held }) => (held === null ? [] : [held]));
  const whole = ({ capture, bytes, parts }: Piece & { readonly parts: readonly Piece[] }) =>
    parts.length > 0 ? parts : [{ capture, bytes }];
  if (work.stage === "parts") return [...loaded(work.loads), ...(work.served === null ? [] : whole(work.served))];
  const { taken, rendered } = work.found;
  return [...whole(taken), ...(rendered === null ? [] : [...whole(rendered.served), ...loaded(rendered.loads)])];
}

// ---- the document ----

async function fetched(step: Step, work: Extract<Work, { readonly stage: "fetch" }>): Promise<Next | OrderCode> {
  const { state, ctx, row, going, order } = step;
  const held = going.signIn === null && row.page === "as_served" ? validatorsFor(state, order.address) : null;
  const resumed = work.body ?? null;
  const answer = await fetchAddress(state.given.fetching, ctx, order, {
    routes: "any",
    // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
    ...(row.archives === null ? {} : { archive: row.archives as StandingOrder["archives"] }),
    mostBytes: LARGEST,
    answerWithinMs: going.signIn === null ? Math.min(30_000, Math.max(3_000, going.until - state.now())) : 30_000,
    unlessChanged: resumed === null ? (held?.validators ?? null) : null,
    from: resumed === null ? null : { offset: resumed.partly.bytes, etag: resumed.etag },
  });
  if (!answer.ok) return refusedFetch(step, work, answer);
  if (answer.value.answer === "unchanged") {
    if (held === null) throw new TypeError("capture: a source said unchanged of nothing asked about");
    const format = await formatHeld(step, held.document);
    if (format === "files_unavailable") return unavailable(step, work);
    if (!takes(row, format)) return notTaken(step, format, answer.value.observed.status);
    return saidUnchanged(step, held.document, answer.value);
  }
  const served = answer.value;
  const { body, observed } = served;
  const from = resumed !== null && body.begins === resumed.partly.bytes ? resumed.partly : null;
  const unprotected = observed.unprotected || (from !== null && resumed?.unprotected === true);
  let lost: "broke" | "over" | null = null;
  let stopped: BrowserFault | null = null;
  const took = await takeIn(
    state,
    async () => {
      const next = await body.next();
      if (next.ok) return next.value;
      lost = next.code === "body_too_large" ? "over" : "broke";
      if (next.code === "browser_down") stopped = next.fault;
      return "interrupted";
    },
    {
      holder: holderOf(step),
      mediaType: observed.mediaType,
      stated: observed.statedBytes,
      until:
        going.signIn !== null
          ? null
          : work.whole === true
            ? state.now() + WHOLE_MS
            : Math.max(going.until, state.now() + 1),
      from,
      address: order.address,
    },
  );
  if (lost === "over") return overLimit(step, { over: "archive", limit: LARGEST }, observed.statedBytes);
  if (took === "files_unavailable") {
    await body.stop();
    return unavailable(step, work);
  }
  if ("over" in took) {
    await body.stop();
    return overLimit(step, took, observed.statedBytes);
  }
  if ("partly" in took) {
    await body.stop();
    const { etag } = served.validators;
    // Only a strong tag lets the source be asked for the rest; without one the file is begun again, with more time.
    const strong = etag !== null && !etag.startsWith("W/") && took.partly.bytes > 0;
    const left: Extract<Work, { readonly stage: "fetch" }> = strong
      ? { stage: "fetch", body: { partly: took.partly, etag, unprotected } }
      : { stage: "fetch", whole: true };
    const tries = Number(row.tries);
    if (stopped !== null) {
      const further = strong && took.partly.bytes > (from?.bytes ?? 0);
      return noBrowser(step, { ...left, stops: further ? 0 : (work.stops ?? 0) }, stopped);
    }
    if (took.why === "interrupted" && !(strong && tries < AGAIN_AFTER.length))
      return again(step, left, { reason: "unreachable", status: observed.status });
    if (work.whole === true && took.why === "time")
      return again(step, left, { reason: "no_answer", status: observed.status });
    return wait(step, left, null, took.why === "interrupted" ? { tries: tries + 1 } : {});
  }
  if (!takes(row, took.format)) return notTaken(step, took.format, observed.status);
  // What a source serves signed in was judged so by fetch, which knows the member's browser.
  const led =
    served.through.route === "archive"
      ? [order.address, served.through.original]
      : [observed.requested, observed.servedFrom];
  if (going.signIn === null && took.text !== null && isElsewhere(led[0], led[1]) && asksPassword(took.text))
    return signInAsked(step, served.through.route, observed, observed.servedFrom);
  const found: Found = {
    taken: took.took,
    name: nameOf(observed),
    mediaType: observed.mediaType,
    through: served.through,
    made: served.made,
    transport: transportOf(served.through, observed),
    servedBy: observed.servedBy,
    unprotected,
    place: served.made.signedInAs === null ? null : (order.signIn?.place ?? null),
    validators: served.validators,
    visit: served.visit,
    rendered: null,
  };
  const render = found.taken.page !== null && (row.page === "as_seen" || found.taken.page.shell);
  if (!render) return filed(step, found);
  keepWork(step, { stage: "render", found, stops: work.stops ?? 0 });
  return "on";
}

/** The address of an archive's copy, and in it the address of what it is a copy of. */
const COPY = /^https?:\/\/web\.archive\.org\/web\/\d{1,14}(?:[a-z]{2}_)?\/(.+)$/is;

/** Whether a redirect led from an address to another page than the one asked for: one that only changes the scheme, its
 *  own port, a leading "www", a slash or an index page's name, or adds a query, leads to the same, and an archive's copy
 *  is the page it is a copy of. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
function isElsewhere(asked: string | undefined, served: string | undefined): boolean {
  const page = (address: string | undefined): string => {
    const own = COPY.exec(address ?? "")?.[1] ?? address ?? "";
    const [, host = "", path = ""] = /^(?:[a-z]+:\/\/)?(?:www\.)?([^/?#]*)([^?#]*)/i.exec(own) ?? [];
    return `${host.toLowerCase().replace(/:(?:80|443)$/, "")}${path.replace(/\/(?:index\.[a-z]+)?$/i, "")}`;
  };
  return page(asked) !== page(served);
}

/** Ends a request whose source answered with a page that asks for a sign-in in the document's place, saying where that
 *  page is if it is another than the one asked for: it may be the document, moved, with a sign-in box on it. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
const signInAsked = (
  step: Step,
  route: Through["route"],
  { status, unprotected }: Pick<Observed, "status" | "unprotected">,
  target: string | null,
): "stop" =>
  ended(step, {
    ...NOTHING,
    why: "source_refused",
    reason: "login",
    status,
    target,
    unprotected,
    tried: [{ route, outcome: "source_refused", at: step.state.instant() }],
    next: [{ step: "sign_in" }, { step: "own_browser" }, { step: "upload" }, { step: "records_request" }],
  });

/** Whether the act that asked takes a file of the format found: any, where it names none. */
// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
const takes = (row: Row, format: FormatKey | null): boolean => {
  const taken = jsonOrNull<readonly FormatKey[]>(row.formats);
  return taken === null || (format !== null && taken.includes(format));
};

/** The format of the copy held that the source says is unchanged, asked only where the act takes some alone. */
async function formatHeld({ state, row }: Step, document: string): Promise<FormatKey | null | "files_unavailable"> {
  if (row.formats === null) return null;
  const held = documentRow(state, document);
  if (held === null) return null;
  const capture = String(held.capture) as Sha256Hex;
  const read = async (offset: number, length: number) =>
    (await readHeld(state, capture, offset, length)) ?? new Uint8Array(0);
  const shown = await shownBy({ size: Number(held.bytes), read }, textOrNull(held.media_type), Number(held.bytes));
  return shown === "unreadable" ? "files_unavailable" : shown.format;
}

/** Ends a look that found a file of a format the act does not take: the file is let go, and nothing is filed. */
const notTaken = (step: Step, format: FormatKey | null, status: number): "stop" =>
  ended(step, { ...NOTHING, why: "format_not_taken", format, status });

/** Keeps the work as it stands, still claimed. */
function keepWork(step: Step, work: Work): void {
  step.state.write(null, (tx) => {
    if (leave(step, tx, work, {})) nameFiles(tx, holderOf(step), filesOf(work));
  });
}

/** The name a source gave a file, or else the last of the path it was served from. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
function nameOf({ headers, servedFrom }: Observed): Found["name"] {
  const stated = headers.find(({ name }) => name === "content-disposition")?.value ?? "";
  const extended = /filename\*\s*=\s*[^']*'[^']*'([^;]+)/i.exec(stated)?.[1];
  const quoted = /filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(stated);
  const given = unescaped(extended ?? "") || (quoted?.[1] ?? quoted?.[2] ?? "").trim();
  if (given !== "") return { text: given.slice(0, 500), fromAddress: false };
  const path = /^[a-z]+:\/\/[^/?#]*([^?#]*)/i.exec(servedFrom)?.[1] ?? "";
  const last = unescaped(path.split("/").filter(Boolean).at(-1) ?? "");
  return last === "" ? null : { text: last.slice(0, 500), fromAddress: true };
}

function unescaped(text: string): string {
  try {
    return decodeURIComponent(text.trim());
  } catch {
    return text.trim();
  }
}

// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
const transportOf = (through: Through, observed: Observed): Transport => ({
  through,
  sent: observed.sent,
  presented: observed.presented,
  redirects: observed.redirects,
  servedFrom: observed.servedFrom,
  status: observed.status,
  headers: observed.headers,
  at: observed.at,
});

/** What the source gave with the newest copy held of an address, so that an unchanged one is not sent again. A copy
 *  got signed in, one rendered, and one whose address was cut back say nothing of what the source serves anyone; and one
 *  that came unprotected is asked for whole, since the source may offer better by now. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function validatorsFor(
  state: CaptureState,
  address: string,
): { readonly document: string; readonly validators: Validators } | null {
  const arrivals = arrivalsAt(state, keyOf(address));
  const [newest] = versionsOf(arrivals.filter((row) => row.served_by === "publisher"));
  if (newest === undefined || limitedTo(state, newest.document) !== null) return null;
  const row = state.row(
    sql`SELECT a.etag, a.last_modified, d.page FROM ${ARRIVAL} a JOIN ${DOCUMENT} d ON d.document = a.document WHERE a.document = ${newest.document} AND a.address_key = ${keyOf(address)} AND a.served_by = 'publisher' AND a.signed_in = 0 AND a.unprotected = 0 AND a.confirmed = 'same_bytes' AND (a.etag IS NOT NULL OR a.last_modified IS NOT NULL) ORDER BY a.turn DESC LIMIT 1`,
  );
  if (row === null || jsonOrNull<{ rendered: unknown }>(row.page)?.rendered) return null;
  return {
    document: newest.document,
    validators: { etag: textOrNull(row.etag), lastModified: textOrNull(row.last_modified) },
  };
}

// ---- a page rendered ----

/** What of a browser's kinds of load a part's kind names. */
const LOADED_AS: Readonly<Record<string, Loaded["kind"]>> = {
  stylesheet: "stylesheet",
  image: "image",
  media: "media",
  font: "font",
  script: "script",
};

// canon:v4374t — A shell is recognized and not captured as evidence
// canon:61jach — A rendered capture's completeness is stated apart from its grade
async function rendered(step: Step, work: Extract<Work, { readonly stage: "render" }>): Promise<Next | OrderCode> {
  const { state, ctx, order, going } = step;
  const { found } = work;
  const { taken } = found;
  const shell = taken.page?.shell === true;
  const loads: Loaded[] = [];
  let unkept = false;
  const take = async (load: RenderLoad): Promise<void> => {
    if (load.kind.toLowerCase() === "document" && isLoadOf(load, order.address)) return;
    const kind = LOADED_AS[load.kind.toLowerCase()] ?? "other";
    let held: Piece | null = null;
    if (load.outcome === "completed" && load.bytes !== null && load.bytes.length > 0) {
      const capture = await keep(state, load.bytes, holderOf(step));
      if (capture === "files_unavailable") unkept = true;
      else held = { capture, bytes: load.bytes.length };
    }
    const { address, addressSha256 } = load;
    loads.push({ address, addressSha256, kind, outcome: load.outcome, status: load.status, held, at: state.instant() });
  };
  const page = await renderPage(state.given.fetching, ctx, order, found.visit, take);
  if (!page.ok) {
    switch (page.code) {
      case "visit_over": {
        const visit = await openVisit(state.given.fetching, ctx, order, found.visit);
        if (!visit.ok) return refusedVisit(step, work, visit);
        keepWork(step, { ...work, found: { ...found, visit: visit.value } });
        return "on";
      }
      case "host_held":
        return wait(step, work, Date.parse(page.until));
      case "render_empty":
      case "private_address":
        return unrendered(step, found, shell, page.code);
      case "source_refused":
      case "source_failed":
        return unrendered(step, found, shell, page.reason);
      case "redirect_refused":
        return unrendered(step, found, shell, page.why as NotCapturedReason);
      default:
        return refusedVisit(step, work, page as FetchRefusal);
    }
  }
  if (unkept) return unavailable(step, work);
  const { document } = page.value;
  const { servedFrom, asksPassword: asked } = page.value;
  const elsewhere = isElsewhere(order.address, servedFrom);
  const unprotected = found.unprotected || page.value.unprotected;
  if (going.signIn === null && asked && (shell || elsewhere))
    return signInAsked(
      step,
      found.through.route,
      { status: found.transport.status, unprotected },
      elsewhere ? servedFrom : null,
    );
  const text = document.length <= PAGE_READ_MAX ? pageText(document, "utf-8") : null;
  if (text === null || isShell(text, order.address)) return unrendered(step, found, shell, "render_empty");
  const capture = await keep(state, document, holderOf(step));
  if (capture === "files_unavailable") return unavailable(step, work);
  const { ended, hostAlone, otherOrigins, made, engine, viewport, locale, timeZone, at } = page.value;
  const whole: Found = {
    ...found,
    taken: {
      capture,
      bytes: document.length,
      parts: [],
      sized: "text",
      archive: null,
      page: { charset: "utf-8", shell: false },
    },
    mediaType: "text/html; charset=utf-8",
    unprotected,
    rendered: {
      ended,
      hostAlone: hostAlone === true,
      otherOrigins,
      made,
      engine: { engine, viewport, locale, timeZone, at },
      loads,
      served: { capture: taken.capture, bytes: taken.bytes, mediaType: found.mediaType, parts: taken.parts },
    },
  };
  return filed(step, whole);
}

/** Ends a rendering that gave no page. A shell is then not captured; a page that is none is filed as it was served,
 *  and says that it was not rendered. */
// canon:v4374t — A shell is recognized and not captured as evidence
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
function unrendered(
  step: Step,
  found: Found,
  shell: boolean,
  reason: NotCapturedReason,
): Promise<Next | OrderCode> | Next {
  if (!shell) return filed(step, found);
  return ended(step, { ...NOTHING, why: "application_shell", reason, status: found.transport.status });
}

// ---- filing what was found ----

/** Files what was found, with the look that found it, in one commit. A run's is filed in a call of the system's own,
 *  since the assistant captures nothing. */
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function filed(step: Step, given: Found): Promise<Next> {
  const { state, ctx, row, going } = step;
  if (ctx.class === "assistant") return wait(step, { stage: "file", found: given }, null);
  // What a member's own call fetched and another call files was finished under their request, which so directs it.
  const own = given.made.directedBy.directed === "none" && ctx.class !== "interface";
  const found = own ? { ...given, made: { ...given.made, directedBy: actOf(row) } } : given;
  const { taken, through, made, transport } = found;
  const member = made.onBehalfOf;
  const archived = through.route === "archive" ? through : null;
  const signedIn = made.signedInAs !== null;
  const address = String(row.address);
  const filing: Filing = {
    taken,
    name: found.name,
    mediaType: found.mediaType,
    note: null,
    address,
    served: archived === null ? { by: "publisher", at: null } : { by: "archive", at: archived.archivedAt },
    observed: () => observationOf(address, found, archived),
    route: through.route,
    came: "fetched",
    parent: null,
    signedIn,
    place: found.place,
    unprotected: found.unprotected,
    member,
    evidence: "document",
    // canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
    // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
    letter:
      archived === null
        ? { letter: fetchedLetter(found.unprotected), by: null, rests: "fetched" }
        : { letter: "C", by: null, rests: "archived" },
    weighing: weighingOf(row, member),
    purpose: purposeOf(row),
    asker: member,
    limitedTo: null,
    archiveSave: String(row.archive_save) as Filing["archiveSave"],
    fetched: true,
    transport,
    validators: found.validators,
    rendered:
      found.rendered === null
        ? null
        : ({ ended: found.rendered.ended, with: found.rendered.engine } as unknown as JsonValue),
    redacted: null,
  };
  // What a member only states was published there was never looked at.
  const earlier = versionsOf(arrivalsAt(state, keyOf(address))).filter(
    ({ by }) => by === "publisher" || by === "archive",
  );
  const done = state.write(ctx.caller, (tx) => {
    const [ours] = runIn(
      tx,
      sql`SELECT request FROM ${REQUEST} WHERE request = ${requestOf(step)} AND mark = ${step.mark}`,
    );
    if (ours === undefined) return null;
    const files = must(fileArrival(state, tx, ctx, filing), "the filing of what was fetched");
    const { document, held, at } = files;
    if (signedIn) keepThrough(state, tx, document, row);
    const parts = taken.page === null ? null : partsLeft(tx, document, found, member, at);
    // How many there are is known once the page is read for them.
    if (parts !== null) notePage(tx, document, { coming: 1 });
    const before = earlier.filter((version) => version.document !== document);
    look(step, tx, {
      state: "present",
      document,
      result: { kind: "capture", capture: taken.capture },
      // A source that went back to an earlier text has changed, though the text is held.
      change:
        held !== null && earlier[0]?.document === document ? "unchanged" : before.length > 0 ? "changed" : "first",
      status: transport.status,
      unprotected: found.unprotected,
    });
    unname(tx, holderOf(step));
    endRequest(state, tx, requestOf(step), "captured", {
      document,
      outcome: { how: held === null ? "captured" : "already_held", confirmed: held } satisfies Filed,
      inCall: going.inCall,
    });
    if (parts !== null) nameFiles(tx, holderOf(step), filesOf(parts));
    leave(
      { ...step, row: { ...row, state: "captured" } },
      tx,
      parts,
      parts === null ? { due: null } : { outstanding: 1 },
    );
    return { document, more: parts !== null };
  });
  if (done === null) return "stop";
  await armAttestations(state.given.attesting);
  return done.more ? "on" : "stop";
}

/** The letter of a copy fetched from its source: what came unprotected earns no more than an archive's copy. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
const fetchedLetter = (unprotected: boolean): "B" | "C" => (unprotected ? "C" : "B");

/** What a request's filing came to, as its row keeps it. */
export type Filed = { readonly how: "captured" | "already_held"; readonly confirmed: AlreadyHeld["confirmed"] | null };

/** The parts of a page still to be taken up, where no earlier arrival of it took them. */
function partsLeft(tx: Transaction, document: string, found: Found, member: Actor, at: Instant): PartsWork | null {
  const [taken] = runIn(
    tx,
    sql`SELECT document FROM ${PAGE_PLAN} WHERE document = ${document} UNION ALL SELECT document FROM ${PART} WHERE document = ${document} LIMIT 1`,
  );
  if (taken !== undefined) return null;
  const { rendered, through, transport } = found;
  return {
    stage: "parts",
    document,
    capture: found.taken.capture,
    bytes: found.taken.bytes,
    charset: found.taken.page?.charset ?? null,
    base: through.route === "archive" ? through.original : transport.servedFrom,
    visit: found.visit,
    arrival: { by: member, at },
    archived: through.route === "archive",
    loads: rendered?.loads ?? [],
    served: rendered?.served ?? null,
    plan: null,
    waited: 0,
  };
}

const purposeOf = (row: Row): Purpose => ({
  question: textOrNull<Id<string>>(row.question),
  project: textOrNull<Id<string>>(row.project),
});

function weighingOf(row: Row, member: Actor): (Weighing & { readonly by: Actor | null }) | null {
  const given = jsonOrNull<Weighing>(row.weighing);
  return given === null ? null : { ...given, by: member };
}

// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
function observationOf(address: string, found: Found, archived: FromArchive | null): Observation {
  const locator = { locator: "address", address } as const;
  const { rendered, servedBy } = found;
  if (archived !== null)
    return {
      route: "archive",
      locator,
      fetch: found.made,
      archive: archived.archive,
      archivedAt: archived.archivedAt,
    };
  return {
    route: "direct",
    locator,
    fetch: rendered?.made ?? found.made,
    servedBy,
    hostAlone: rendered?.hostAlone ?? true,
    otherOrigins: rendered?.otherOrigins ?? [],
  };
}

/** Records that the source said what it holds is unchanged: an observation of the copy held. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
async function saidUnchanged(
  step: Step,
  document: string,
  {
    observed,
    made,
  }: Extract<Awaited<ReturnType<typeof fetchAddress>>, { readonly ok: true }>["value"] & {
    readonly answer: "unchanged";
  },
): Promise<Next> {
  const { state, ctx, row, going } = step;
  const held = state.row(sql`SELECT capture FROM ${DOCUMENT} WHERE document = ${document}`);
  if (held === null) {
    // The copy went while the source was asked about it: it is asked again for the whole.
    keepWork(step, { stage: "fetch" });
    return "on";
  }
  const through: Through = { route: "publisher" };
  state.write(ctx.caller, (tx) => {
    if (!leave({ ...step, row: { ...row, state: "captured" } }, tx, null, { due: null })) return;
    const at = state.instant();
    arrive(
      tx,
      document,
      {
        address: String(row.address),
        served: { by: "publisher", at: null },
        route: through.route,
        came: "fetched",
        note: null,
        parent: null,
        signedIn: made.signedInAs !== null,
        place: null,
        unprotected: observed.unprotected,
        letter: { letter: fetchedLetter(observed.unprotected), by: null, rests: "fetched" },
        transport: transportOf(through, observed),
        validators: null,
        member: made.onBehalfOf,
      },
      at,
      "said_unchanged",
      false,
    );
    askFor(tx, document, purposeOf(row), made.onBehalfOf, at);
    noteChanged(tx, document);
    deriveSoon(state, tx, document);
    look(step, tx, {
      state: "present",
      document: idOf<"INFO">(document),
      result: { kind: "capture", capture: String(held.capture) as Sha256Hex },
      change: "unchanged",
      status: observed.status,
      unprotected: observed.unprotected,
    });
    endRequest(state, tx, requestOf(step), "captured", {
      document,
      outcome: { how: "already_held", confirmed: "said_unchanged" } satisfies Filed,
      inCall: going.inCall,
    });
  });
  return "stop";
}

// ---- what brought nothing ----

const NOTHING = {
  outcome: "not_captured",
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
} as const;

/** Ends a request that brought nothing in, with the look that says so. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
function ended(step: Step, refusal: NotCaptured, looked: Partial<Looked> = {}): "stop" {
  const { state, row, mark, going } = step;
  // The look is recorded by the call that asked, which for a run's own login is the assistant's.
  state.write(step.ctx.caller, (tx) => {
    const [ours] = runIn(
      tx,
      sql`SELECT request FROM ${REQUEST} WHERE request = ${String(row.request)} AND mark = ${mark}`,
    );
    if (ours === undefined) return;
    look(step, tx, { ...lookedOf(refusal), ...looked });
    unname(tx, holderOf(step));
    endRequest(state, tx, requestOf(step), "refused", { refusal, inCall: going.inCall });
  });
  return "stop";
}

/** Whether a request waits its turn and not the answer of a call: another try can then be made by itself. */
const isLater = ({ going }: Step): boolean => !going.inCall;

/** Asks a source that failed again an hour later and then a day later; after that the request reads refused. */
function again(
  step: Step,
  work: Work,
  failed: { readonly reason: NotCapturedReason; readonly status: number | null } & Partial<Explained>,
): "stop" {
  const tries = Number(step.row.tries);
  const after = AGAIN_AFTER[tries];
  const refusal: NotCaptured = {
    ...NOTHING,
    why: "source_failed",
    reason: failed.reason,
    status: failed.status,
    tried: failed.tried ?? [],
    next: failed.next ?? [],
  };
  if (!isLater(step) || after === undefined || Number(step.row.signed) === 1) return ended(step, refusal);
  step.state.write(step.ctx.caller, (tx) => look(step, tx, lookedOf(refusal)));
  return wait(step, work, step.state.now() + after, { tries: tries + 1 });
}

/** The team's own files could not be reached: nothing was kept. A call is told so; a later run tries again. */
function unavailable(step: Step, work: Work): "stop" {
  if (isLater(step)) return wait(step, work, step.state.now() + MINUTE);
  const { state, row, going } = step;
  state.write(null, (tx) => {
    unname(tx, holderOf(step));
    if (row.mark === step.mark)
      endRequest(state, tx, requestOf(step), "refused", {
        refusal: { ...NOTHING, why: "files_unavailable" },
        inCall: going.inCall,
      });
  });
  return "stop";
}

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
const overLimit = (step: Step, over: Over, statedBytes: number | null): "stop" =>
  ended(
    step,
    { ...NOTHING, why: overCode(over), statedBytes, limitBytes: over.limit },
    { bound: { bound: overCode(over), limit: over.limit } },
  );

/** The work that asks for the document, and what a step answers. */
type Asking = Extract<Work, { readonly stage: "fetch" | "render" }>;
type Answer = Next | OrderCode;

/** Waits for a browser that is down. One that stopped at this request's own work as often as it is let do so is waited
 *  for no more, since the page or the file may be what stops it: a page then goes the way of one that cannot be
 *  rendered, and a file ends its request with that reason, which says nothing of its source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:v4374t — A shell is recognized and not captured as evidence
function noBrowser(step: Step, work: Asking, fault: BrowserFault): Answer | Promise<Answer> {
  const stops = (work.stops ?? 0) + (fault === "stopped" ? 1 : 0);
  if (stops < STOPS_MAX)
    return wait(step, { ...work, stops }, browserAgain(step.state, fault, stops), { browser: "browser_down" });
  if (work.stage === "render")
    return unrendered(step, work.found, work.found.taken.page?.shell === true, "browser_stopped");
  const next = [{ step: "own_browser" }, { step: "upload" }, { step: "records_request" }] as const;
  return ended(step, { ...NOTHING, why: "browser_stopped", next });
}

/** Says what a refused fetch comes to: what could not be sent at all is answered as it is, what is held back by our
 *  own pace waits where nobody is waiting for the answer, and what the source said ends the request. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
function refusedFetch(step: Step, work: Asking, refused: FetchRefusal & Explained): Answer | Promise<Answer> {
  const { tried, next } = refused;
  const base = { ...NOTHING, tried, next: next as readonly NextStep[] };
  switch (refused.code) {
    case "browser_down":
      return noBrowser(step, work, refused.fault);
    case "browser_full":
      return wait(step, work, Date.parse(refused.until), { browser: refused.code });
    case "sign_in_asked":
      // The source was asked and let nobody in: the request waits for its member to sign in anew.
      step.state.write(step.ctx.caller, (tx) =>
        look(step, tx, lookedOf({ ...base, why: "source_refused", reason: "login" })),
      );
      return wait(step, work, null);
    case "private_address":
      return ended(step, { ...base, why: refused.code });
    case "body_too_large":
      return overLimit(step, { over: "archive", limit: refused.limitBytes }, refused.statedBytes);
    case "drive_not_a_document":
    case "drive_shell":
      return ended(step, { ...base, why: refused.code });
    case "host_held": {
      if (isLater(step)) return wait(step, work, Date.parse(refused.until));
      return ended(step, { ...base, why: "host_held", reason: refused.why, until: refused.until });
    }
    case "source_refused":
      return ended(step, {
        ...base,
        why: "source_refused",
        reason: refused.reason,
        status: refused.status,
        until: refused.until,
        unprotected: refused.unprotected,
      });
    case "source_failed":
      return again(step, work, { reason: refused.reason, status: refused.status, tried, next });
    case "redirect_refused":
      return ended(step, {
        ...base,
        why: "redirect_refused",
        reason: refused.why as NotCapturedReason,
        target: refused.target,
      });
    default:
      return refusedOrder(step, work, refused.code as OrderCode);
  }
}

/** Says what an order that is not let out comes to. A pause of unattended fetching and a member who has left are waited
 *  out; the rest is told. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function refusedOrder(step: Step, work: Work, code: OrderCode): Next | OrderCode {
  const { state, row, going } = step;
  if (isLater(step) && code === "unattended_paused") return wait(step, work, state.now() + HOUR);
  if (isLater(step) && code === "member_gone" && row.asker !== "run") {
    state.write(null, (tx) => {
      leave(step, tx, work, { due: state.now() + DAY, state: row.document === null ? "paused" : "captured" });
      if (row.document !== null) deriveSoon(state, tx, String(row.document));
    });
    return "stop";
  }
  // The call that asked is answered so, and its request stands as it did before.
  if (going.inCall && (row.document === null || going.signIn !== null)) return code;
  if (row.document !== null) {
    // The page is held; what is left of it can be asked for no more, and says so.
    state.write(null, (tx) => {
      if (!leave(step, tx, null, { due: null, outstanding: 0 })) return;
      if (work.stage === "parts") giveUpParts(state, tx, work, code);
      unname(tx, holderOf(step));
    });
    return "stop";
  }
  state.write(null, (tx) => {
    unname(tx, holderOf(step));
    endRequest(state, tx, requestOf(step), "refused", { refusal: code, inCall: going.inCall });
  });
  return "stop";
}

/** Says what a visit that is not opened comes to: the page is fetched again where it is not held yet. */
function refusedVisit(
  step: Step,
  work: Extract<Work, { readonly stage: "render" }>,
  refused: FetchRefusal | { readonly ok: false; readonly code: "visit_over" },
): Answer | Promise<Answer> {
  if (refused.code === "host_held") return wait(step, work, Date.parse(refused.until));
  if (refused.code === "visit_over") {
    keepWork(step, { stage: "fetch", stops: work.stops ?? 0 });
    return "on";
  }
  return refusedFetch(step, work, { ...refused, tried: [], next: [] } as FetchRefusal & Explained);
}

// ---- looks ----

type Looked = {
  readonly state: LookGiven["state"];
  readonly document: InformationId | null;
  readonly result: LookGiven["result"];
  readonly change: LookGiven["change"];
  readonly status: number | null;
  /** Whether what was answered came unprotected, `null` where that is not known. */
  readonly unprotected: boolean | null;
  readonly governed: boolean;
  readonly condition: LookGiven["condition"];
  readonly bound: { readonly bound: string; readonly limit: number } | null;
};

/** What a capture that brought nothing in says of its look. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
function lookedOf({ why, reason, status, unprotected }: NotCaptured): Partial<Looked> {
  if (why === "source_refused" && reason === "not_found") return { state: "looked_absent", status, unprotected };
  const base = { state: "looked_indeterminate", status, unprotected } as const;
  if (why === "host_held") return { ...base, governed: true };
  if (why === "application_shell") return { ...base, condition: "application_shell" };
  if (why === "source_failed" || why === "source_refused") return { ...base, condition: "source_unreachable" };
  return { ...base, condition: why as unknown as LookGiven["condition"] };
}

/** Records the look a capture was, in the commit of what it found: under the act that asked for it, or as a capture
 *  asked for there and then, which names the document or else the project the member was working in. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
function look(step: Step, tx: Transaction, looked: Partial<Looked>): void {
  const { state, ctx, row } = step;
  const { document = null, status = null, unprotected = null } = looked;
  const act = jsonOrNull<LookAuthority>(row.look);
  const project = textOrNull<Id<string>>(row.project);
  const authority: LookAuthority =
    row.asker === "run"
      ? { kind: "run", act: idOf(row.run) }
      : act !== null
        ? act
        : Number(row.begun) === 1 && step.going.inCall
          ? document === null
            ? { kind: "capture", document: null, project }
            : { kind: "capture", document }
          : { kind: "request", act: idOf(row.request) };
  const given: LookGiven = {
    at: state.instant(),
    level: "documents",
    authority: authority as LookGiven["authority"],
    subject: { kind: "address", address: keyOf(String(row.address)) },
    state: looked.state ?? "looked_indeterminate",
    governed: looked.governed ?? false,
    condition: looked.condition ?? null,
    bound: (looked.bound ?? null) as LookGiven["bound"],
    result: looked.result ?? null,
    change: looked.change ?? null,
    detail:
      status === null
        ? null
        : ({ code: "answered", values: { status, unprotected } } as unknown as LookGiven["detail"]),
  };
  must(appendLook(state.given.looks, tx, ctx, given), "a look");
}

// ---- a page's parts ----

/** Keeps with a page the sign-in its parts are about to be asked for through, before its source is asked for one: a call
 *  that stops as it asks leaves it kept. A page removed meanwhile forgets it at once. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function keepPartsPlace({ state, row }: Step, document: string): Promise<void> {
  const isGone = state.write(null, (tx) => {
    keepThrough(state, tx, document, row);
    if (documentRow(state, document) !== null) return false;
    forgetDocument(state.given.attesting, tx, document as Id<string>);
    return true;
  });
  if (isGone) await armAttestations(state.given.attesting);
}

async function parted(step: Step, work: PartsWork): Promise<Next | OrderCode> {
  const { state, ctx, order, going } = step;
  const alive = state.row(sql`SELECT document FROM ${DOCUMENT} WHERE document = ${work.document}`);
  if (alive === null) {
    state.write(null, (tx) => {
      unname(tx, holderOf(step));
      leave(step, tx, null, { due: null, outstanding: 0 });
    });
    return "stop";
  }
  const asking = () => keepPartsPlace(step, work.document);
  const end = await takeParts(state, ctx, order, work, going.until, { holder: holderOf(step), asking });
  const { work: left, outstanding, wait: later, browser, refused } = end;
  if (refused !== undefined) {
    // What came before the refusal stays taken up.
    const now = { ...step, row: { ...step.row, outstanding } };
    keepWork(now, left);
    return refusedOrder(now, left, refused);
  }
  if (outstanding > 0) return wait(step, left, later, { outstanding, ...(browser === undefined ? {} : { browser }) });
  state.write(null, (tx) => {
    if (!leave(step, tx, null, { due: null, outstanding: 0, state: "captured" })) return;
    unname(tx, holderOf(step));
    remake(state, tx, work.document);
  });
  return "stop";
}
