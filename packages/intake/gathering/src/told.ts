// What is told of the requests, and to whom: the lists members and the assistant read, those other packages read by
// their acts, the feed of those that ended, and what an own request authorizes.
import { CAPTURE_PAGE_MAX, type CapturePage, type Purpose } from "@civicsmith/intake-capture";
import type { MandateReader } from "@civicsmith/intake-fetch";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type FreeWords, proposalsTold } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { AnswerOf, ArgsOf } from "./declare.ts";
import { sees } from "./entries.ts";
import { browserOf, outstandingOf } from "./pages.ts";
import type { OwnRequests } from "./readers.ts";
import { isOpen, isSame, type Request, requestOf, requestsOf } from "./requests.ts";
import { orderAfter, positionAt, type Rows, State } from "./state.ts";
import { ARCHIVE, ENTRY, PAGE, PART, REQUEST } from "./tables.ts";
import { accept, limitOf } from "./values.ts";
import { leftBehind, undone } from "./working.ts";

/** Whether a call sees a project in full. */
const seesProject = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);
/** What a capture is for, each half where the call may see it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export const purposeSeen = (state: State, ctx: CallContext, { question, project }: Purpose): Purpose => ({
  question: question !== null && sees(state, ctx, question) ? question : null,
  project: project !== null && seesProject(ctx, project) ? project : null,
});

/** The member a run works for, where the call may see that run; each run is asked of once. */
export function runsSeen(state: State, ctx: CallContext) {
  const known = new Map<RunId, Actor | null>();
  return (run: RunId): Actor | null => {
    if (!known.has(run)) known.set(run, state.runs?.(ctx, run)?.member ?? null);
    return known.get(run) ?? null;
  };
}
/** A request has no words of a run's own. */
const NO_WORDS: FreeWords = { whole: [], beside: [] };
/** The member behind a run's request, where the request is there for the call: it may see the run, and nothing is kept from
 *  it that the run had read as it asked, since what address it asked for may come of that. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function askersSeen(state: State, ctx: CallContext) {
  const memberOf = runsSeen(state, ctx);
  const told = proposalsTold(state.given.work, ctx, NO_WORDS);
  return ({ run, asked }: Request): Actor | null => {
    const member = run === null ? null : memberOf(run);
    if (run === null || member === null) return null;
    return told({ by: run, machine: true, at: asked }, { proposal: null }) === null ? null : member;
  };
}
/** Whether a request stands paused: it is written so, or is one of those whose member `left`. */
const isPaused = (r: Request, left: readonly Request[]): boolean =>
  r.state === "paused" || left.some(({ request }) => request === r.request);

/** Whether a call may be told of a paused request: its member's own may, and another's where it sees either half of its
 *  purpose, or it had none. */
export function isSeenPaused(state: State, ctx: CallContext, r: Request): boolean {
  if (r.member === ctx.caller) return true;
  const { question, project } = purposeSeen(state, ctx, r.purpose);
  return (r.purpose.question === null && r.purpose.project === null) || question !== null || project !== null;
}

const isSeen = (state: State, ctx: CallContext | null, document: string): boolean =>
  ctx === null || sees(state, ctx, document);
/** A request as it is told: to a call, by its sight; or, with `null`, to a package that shows it to those who may see
 *  it. */
export function tell(
  state: State,
  ctx: CallContext | null,
  r: Request,
  paused = r.state === "paused",
): C.CaptureRequest {
  const at = paused ? "paused" : r.state;
  const isEnded = at === "refused" || at === "withdrawn" || at === "expired";
  // canon:m3nb22 — A count is a disclosure
  const isTold = r.document !== null && isSeen(state, ctx, r.document);
  const count = isTold && r.document !== null ? outstandingOf(state.rows, r.document) : null;
  // What the browser said of its page's parts is the page's, whichever request asked.
  const isPages = at === "captured" && count !== null && r.document !== null;
  const askedBy: C.AskedBy =
    r.by === "member"
      ? { by: "member", member: r.member as Actor }
      : r.by === "run"
        ? { by: "run", run: r.run as RunId }
        : { by: "act", act: r.act as NonNullable<Request["act"]> };
  return {
    request: r.request,
    address: r.address,
    askedBy,
    asked: r.asked,
    page: r.page,
    purpose: ctx === null ? r.purpose : purposeSeen(state, ctx, r.purpose),
    state: at,
    until: (at === "waiting" || at === "needs_login") && r.until !== null && r.until > r.since ? r.until : null,
    browser: isPages && count.parts > 0 ? browserOf(state.rows, String(r.document)) : r.browser,
    document: isTold ? r.document : null,
    outstanding: count === null ? 0 : count.parts + count.files,
    refusal: isEnded && r.document === null ? r.refusal : null,
    expires: r.expires,
  };
}

// ---- who may see one ----

/** What an own request is as an act: a member's, seen by them, and while it is paused by whoever is shown it. */
export const ownRequests = (state: State): OwnRequests => {
  const own = (request: Id<string>): Request | null => {
    const r = requestOf(state.rows, request);
    return r?.by === "member" ? r : null;
  };
  const seen: ActReader = (ctx, act) => {
    const r = own(act);
    if (r === null) return false;
    if (ctx.class === "scheduler" || r.member === ctx.caller) return true;
    return isPaused(r, leftBehind(state, state.rows)) && isSeenPaused(state, ctx, r);
  };
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  const mandate: MandateReader = (ctx, act) => {
    const r = own(act);
    if (r === null || r.isCut || (ctx.class !== "scheduler" && r.member !== ctx.caller)) return null;
    const isCaptured = r.state === "captured";
    const isToCome = isCaptured && r.document !== null && outstandingOf(state.rows, r.document).parts > 0;
    const mayCapture = isToCome || (isOpen(r) && r.state !== "paused");
    if (!mayCapture && !isCaptured) return null;
    return {
      member: r.member as Actor,
      // A redirect is the source's own answer at the address, and is followed as the member's browser would.
      covers: (address, reached, purpose) =>
        purpose === "capture"
          ? mayCapture && (reached === "by_redirect" || isSame(address, r.address))
          : isSame(address, r.address),
      finishes: true,
      directsLogin: () => false,
    };
  };
  return { mandate, seen };
};
/** A request a member may do something about, as its own or its run's; `null` for any other, whether it is there or not. */
export function theirs(state: State, rows: Rows, ctx: CallContext, request: string): Request | null {
  const r = requestOf(rows, request);
  if (r === null) return null;
  const member = r.by === "run" ? askersSeen(state, ctx)(r) : r.by === "member" ? r.member : null;
  return member === ctx.caller ? r : null;
}
/** A paused request that a call may be told of. */
export function pausedFor(state: State, rows: Rows, ctx: CallContext, request: string): Request | null {
  const r = requestOf(rows, request);
  return r?.by === "member" && isPaused(r, leftBehind(state, rows)) && isSeenPaused(state, ctx, r) ? r : null;
}

// ---- the lists ----

const CHUNK = 200;
/** A page of requests, newest first: of those that `found` gives before a place in their order, the ones that `told`
 *  answers. */
function paged(
  state: State,
  list: string,
  after: string | null,
  asked: number,
  found: (before: number, limit: number) => Request[],
  told: (r: Request) => C.CaptureRequest | null,
): Outcome<CapturePage<C.CaptureRequest>, "position_malformed"> {
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(asked, CAPTURE_PAGE_MAX);
  const items: C.CaptureRequest[] = [];
  let before = from.value;
  let last = before;
  for (;;) {
    const chunk = found(before, CHUNK);
    for (const r of chunk) {
      before = r.n;
      const one = told(r);
      if (one === null) continue;
      if (items.length === limit) return accept({ items, next: positionAt(state, list, last) });
      items.push(one);
      last = r.n;
    }
    if (chunk.length < CHUNK) return accept({ items, next: null });
  }
}

export async function listRun(
  state: State,
  ctx: CallContext,
  { which, after, limit }: ArgsOf<typeof C.captureRequests>,
): Promise<AnswerOf<typeof C.captureRequests>> {
  const isAssistant = ctx.class === "assistant";
  // The assistant reads its own run's alone.
  const run = isAssistant ? (ctx.run?.id ?? "") : null;
  const member = isAssistant ? null : ctx.caller;
  const left = leftBehind(state, state.rows);
  const leftNow = JSON.stringify(left.map(({ request }) => request));
  const askerOf = askersSeen(state, ctx);
  const found = (before: number, most: number) =>
    requestsOf(
      state.rows(
        sql`SELECT * FROM ${REQUEST} r WHERE n < ${before} AND
          ((${run} IS NOT NULL AND run = ${run}) OR (${member} IS NOT NULL AND (asked_by = 'run'
            OR (asked_by = 'member' AND (member = ${member} OR state = 'paused' OR request IN (SELECT value FROM json_each(${leftNow})))))))
          AND (${which} = 'all' OR (${which} = 'refused' AND state = 'refused') OR (${which} = 'open' AND (state IN ('waiting', 'working', 'needs_login', 'paused')
            OR (state = 'captured' AND (EXISTS (SELECT 1 FROM ${PART} p WHERE p.document = r.document AND p.capture IS NULL AND p.why IS NULL)
              OR EXISTS (SELECT 1 FROM ${PAGE} p WHERE p.document = r.document AND p.state = 'unread')
              OR EXISTS (SELECT 1 FROM ${ENTRY} e WHERE e.document = r.document AND e.state = 'waiting')
              OR EXISTS (SELECT 1 FROM ${ARCHIVE} a WHERE a.document = r.document AND a.state = 'waiting')))))) ORDER BY n DESC LIMIT ${most}`,
      ),
    );
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  const told = (r: Request): C.CaptureRequest | null => {
    // That something of a document is outstanding is told to nobody who may not see it.
    if (which === "open" && r.state === "captured" && !isSeen(state, ctx, r.document ?? "")) return null;
    if (r.by === "run") return isAssistant || askerOf(r) !== null ? tell(state, ctx, r) : null;
    const paused = isPaused(r, left);
    if (r.member === ctx.caller) return tell(state, ctx, r, paused);
    return paused && isSeenPaused(state, ctx, r) ? tell(state, ctx, r, true) : null;
  };
  return paged(state, `requests\n${which}\n${run ?? ctx.caller}`, after, limit, found, told);
}

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const requestsUnder: typeof C.requestsUnder = (handle, { kind, act }, after, limit) => {
  const state = State.of(handle);
  const found = (before: number, most: number) =>
    requestsOf(
      state.rows(
        sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'act' AND act = ${act} AND act_kind = ${kind} AND n < ${before} ORDER BY n DESC LIMIT ${most}`,
      ),
    );
  return paged(state, `under\n${kind}\n${act}`, after, limit, found, (r) => tell(state, null, r));
};
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const requestsToPause: typeof C.requestsToPause = (handle, ctx, member, after, limit) => {
  const state = State.of(handle);
  const all = undone(state.rows, member);
  const found = (before: number, most: number) => all.filter(({ n }) => n < before).slice(0, most);
  return paged(state, `to_pause\n${member}`, after, limit, found, (r) =>
    isSeenPaused(state, ctx, r) ? tell(state, ctx, r, true) : null,
  );
};

/** As what a request ended first: what followed `captured` is told no more. */
const endedAs = (r: Request): C.RequestState => (r.document !== null || r.served !== null ? "captured" : r.state);
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const requestsEnded: typeof C.requestsEnded = (handle, after, limit) => {
  const state = State.of(handle);
  const found = requestsOf(
    state.rows(
      sql`SELECT * FROM ${REQUEST} WHERE ended > ${after ?? 0} ORDER BY ended LIMIT ${limitOf(limit, CAPTURE_PAGE_MAX)}`,
    ),
  );
  type Ended = ReturnType<typeof C.requestsEnded>["ended"][number];
  const ended = found.map((r): Ended => {
    const { askedBy, request } = tell(state, null, r);
    const { document, confirmed, served, ended: position } = r;
    const refusal = document === null && served === null ? r.refusal : null;
    return { position, askedBy, request, state: endedAs(r), document, confirmed, served, refusal } as Ended;
  });
  return { ended, next: ended.at(-1)?.position ?? after };
};
