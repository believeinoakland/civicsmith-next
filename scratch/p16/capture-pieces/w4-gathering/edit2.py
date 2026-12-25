exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-gathering/edit1.py').read().split("sub('src/requests.ts'")[0])
sub('src/attempt.ts',[
("if (value.asksPassword && (shell ? !isNamedAgain(state, r) : !isAsked)) {","if (value.asksPassword && !(isAsked && (!shell || isNamedAgain(state, r)))) {"),
])
# ---- working
sub('src/working.ts',[
("""export function take(state: State, tx: Transaction, r: Request, isShort: boolean): Request {
  r.stops += 1;
  r.doing = doingOf(r.held);
  come(state, tx, r, "working", state.from(CLAIM[isShort ? "short" : "long"]));
  return r;
}""","""export function take(state: State, tx: Transaction, r: Request, isShort: boolean): Request {
  r.stops += 1;
  r.doing = doingOf(heldFor(r));
  const claim = CLAIM[isShort ? "short" : "long"];
  const until = state.from(claim);
  // The claim says whose call is at it, so one taken from another call is never the same.
  come(state, tx, r, "working", until === r.until ? state.from(claim + 1) : until);
  return r;
}"""),
("""    const filed = await fileCame(state, call, taken, came);
""","""    const filed = await fileCame(state, call, taken, came, tried.visit);
"""),
("""        : { came: "stopped", said: nothing(filed.code), held };""","""        : { came: "stopped", said: stoppedHere(filed.code), held };"""),
("""    if (r !== null) pageLeft(state, tx, r, left);
""","""    if (r !== null) pageLeft(state, tx, call.ctx, r, left);
"""),
("""/** Leaves a request whose document is in: `captured`, or to its asker where what is left needs a sign-in, `left` saying
 *  why the last call that was signed in brought in no more. */
function pageLeft(state: State, tx: Transaction, r: Request, left: Left | null): void {
  r.stops = 0;
  come(state, tx, r, "captured", null);
  if (left?.left === "waits") r.browser = left.browser;
""","""/** Leaves a request whose document is in: `captured`, or to its asker where what is left needs a sign-in, `left` saying
 *  why the last call that was signed in brought in no more, `null` where that was cut off or none was. */
function pageLeft(state: State, tx: Transaction, ctx: CallContext, r: Request, left: Left | null): void {
  r.stops = 0;
  come(state, tx, r, "captured", null);
  if (left?.left === "waits") r.browser = left.browser;
  if (isLeftForLogin(tx, r)) r.toldByItem = isUntold(r, ctx);
"""),
("""left.left === "waits") pageLeft(state, tx, now, left);""","""left.left === "waits") pageLeft(state, tx, call.ctx, now, left);"""),
("""  const { came, source, visit } = tried;
  if (source !== null) noteAsked(state, r, source);
  if (visit !== undefined) r.visit = visit;
""","""  const { came, source, visit, isAnswered } = tried;
  if (source !== null) noteAsked(state, r, source);
  // What an attempt found that asked nobody is of the file it went on from.
  const at = source === null ? (heldFor(r)?.source.observed.at ?? state.instant()) : attemptedAt(state, source);
  if (visit !== undefined) r.visit = visit;
  if (isAnswered === true) Object.assign(r, { failures: 0, stops: Math.min(r.stops, 1) });
"""),
("""      if (isLast(r, came.came, came.held)) return refused(state, tx, ctx, r, came.said);
""","""      if (isLast(r, came.came, came.held)) return refused(state, tx, ctx, r, came.said, at);
"""),
("""    case "nothing":
      return refused(state, tx, ctx, r, came.said);
""","""    case "nothing":
      return refused(state, tx, ctx, r, came.said, at);
"""),
("""/** Ends a request that brought nothing in: for what came of the last attempt; or for the code its order is refused with,
 *  when the attempts before it came to no end. */
function refused(state: State, tx: Transaction, ctx: CallContext, r: Request, why: C.NotCaptured | OrderCode): void {
  lookEnded(state, tx, ctx, r, typeof why === "string" ? null : why);
""","""/** Ends a request that brought nothing in: for what came of the last attempt, made at `at`; or for the code its order is
 *  refused with, when the attempts before it came to no end. */
function refused(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  r: Request,
  ...[why, at]: [C.NotCaptured, Instant] | [OrderCode]
): void {
  lookEnded(state, tx, ctx, r, at === undefined ? null : { said: why, at });
"""),
("""export function pause(state: State, tx: Transaction, r: Request): void {
  if (r.state === "working") noteAsked(state, r, cutOff(r));
""","""export function pause(state: State, tx: Transaction, r: Request): void {
  if (r.state === "working") noteCutOff(state, r);
"""),
("""/** The first instant at which a run's request runs out, and those that have. */
""","""/** The first instant at which a run's request runs out, and those that have. One whose file came whole was answered, and
 *  is filed first. */
"""),
("""AND NOT (state = 'captured' AND
        document NOT IN""","""AND NOT (state = 'waiting' AND coalesce(json_extract(file, '$.held'), '') = 'ready')
        AND NOT (state = 'captured' AND document NOT IN"""),
("""/** A call that says nothing more of what it did since it took the request up: it may have asked the source. */
const cutOff = ({ since }: Request): SourceAsked => ({ asked: "perhaps", host: "", at: since });
/** Ends a request before it brought in what it was to. */
export function end(state: State, tx: Transaction, ctx: CallContext, r: Request, to: "expired" | "withdrawn"): void {
  if (r.state === "working") noteAsked(state, r, cutOff(r));
  lookEnded(state, tx, ctx, r, null);
""","""/** What a call may have asked the source that says nothing more of what it did since it took the request up; `null` where
 *  all it had to do asks the source nothing: filing a file, or rendering a page that an archive served in its place. */
function cutOff(r: Request): SourceAsked | null {
  const held = heldFor(r);
  if (held?.held === "ready" || (held?.held === "page" && isInPlace(r, held.source))) return null;
  return { asked: "perhaps", host: "", at: r.since };
}
/** Takes note that the call at a request is at it no more, though it said nothing. */
export function noteCutOff(state: State, r: Request): void {
  const source = cutOff(r);
  if (source !== null) noteAsked(state, r, source);
}
/** Ends a request before it brought in what it was to; `ctx` is `null` where the end is no act of whoever calls. */
export function end(
  state: State,
  tx: Transaction,
  ctx: CallContext | null,
  r: Request,
  to: "expired" | "withdrawn",
): void {
  if (r.state === "working") noteCutOff(state, r);
  lookEnded(state, tx, ctx, r, null);
  if (to === "expired" && r.document !== null && r.state === "captured")
    r.browser = browserOf(rowsIn(tx), r.document);
"""),
("""  if (r.state === "working") {
    const came: Came = { came: "stopped", said: nothing("capture_stopped"), held: r.held };
""","""  if (r.state === "working" && r.document === null) {
    const came: Came = { came: "stopped", said: stoppedHere("capture_stopped"), held: heldFor(r) };
"""),
("""  if (r.state === "paused") {
    const judged""","""  if (r.state === "paused") {
    // Where its document is in and its act is over, what is to come of the page is given up as the page's turn comes.
    const judged"""),
("""    if (judged.ok) come(state, tx, r, "waiting", state.instant());
    else if (judged.code === "member_gone" || judged.code === "unattended_paused") pause(state, tx, r);
    else refused(state, tx, ctx, r, judged.code);
""","""    if (!judged.ok && (judged.code === "member_gone" || judged.code === "unattended_paused")) pause(state, tx, r);
    else if (judged.ok || r.document !== null) come(state, tx, r, "waiting", state.instant());
    else refused(state, tx, ctx, r, judged.code);
"""),
("""    // Another member took it over once its document was in: what is to come of its page is all that is left.
    pageLeft(state, tx, r, null);
""","""    // What is to come of its page is all that is left: another took it over, its act goes on, or a call was cut off.
    pageLeft(state, tx, ctx, r, null);
"""),
("""import { attempt, type Call, fetchedWhole, isLast, isSigned, orderOf }""","""import { attempt, type Call, fetchedWhole, isInPlace, isLast, isSigned, orderOf }"""),
("""import { fileCame, leaveForLogin, mine }""","""import { fileCame, isLeftForLogin, leaveForLogin, mine }"""),
("""import { type Attempted, type Came, nothing } from "./nothing.ts";
import { wholeness } from "./pages.ts";
import { come, type Held, hold, noteAsked,""","""import { type Attempted, type Came, stoppedHere } from "./nothing.ts";
import { browserOf, wholeness } from "./pages.ts";
import { attemptedAt, come, type Held, heldFor, hold, noteAsked,"""),
])
sub('src/requests.ts',[
("""  if (source.asked !== "no") {
    r.mayHaveAsked = true;
    r.attempted = source.at;
  } else if (!r.mayHaveAsked) r.attempted = state.instant();
}
""","""  if (source.asked !== "no") r.mayHaveAsked = true;
  else if (r.mayHaveAsked) return;
  r.attempted = attemptedAt(state, source);
}
/** When an attempt was made that has just come to its end. */
export const attemptedAt = (state: State, source: SourceAsked): Instant =>
  source.asked === "no" ? state.instant() : source.at;
"""),
])
sub('src/attempt.ts',[
("""/** What a source refuses with that shows""","""/** Whether an archive served a file in the place of the source that was asked. */
export const isInPlace = (r: Request, { through, observed }: Source): boolean =>
  through.route === "archive" && hostOf(r.address) !== observed.servedBy;
/** What a source refuses with that shows"""),
])
# ---- looked
sub('src/looked.ts',[
("""      const wasThere = servedBefore(state, r.address).length > 0;
""","""      const wasThere = servedBefore(state, r.address).length > 0 || broughtBefore(state, r) !== null;
"""),
("""/** What the log is given of a look at""","""/** The document that the last request of the same address brought in before this one, `null` for none. By that alone is
 *  it known what came of an archive's address, since such a copy is filed under the address of the page it is of. */
function broughtBefore(state: State, r: Request): string | null {
  const [last] = state.rows(
    sql`SELECT document FROM ${REQUEST} WHERE address = ${r.address} AND request <> ${r.request} AND document IS NOT NULL ORDER BY n DESC LIMIT 1`,
  );
  return last === undefined ? null : String(last.document);
}
/** The document that an address was last seen to have before a file that now came from there, `null` for none. */
export function seenBefore(state: State, r: Request, source: Pick<Source, "through" | "observed">): string | null {
  const own = ownAddress(r, source);
  const servings = servedBefore(state, own);
  if (own === r.address) return servings[0]?.document ?? null;
  const { through } = source;
  // The same archive's copy of the same instant is one copy, whoever asked for it.
  const isIt = ({ by, at }: (typeof servings)[number]) =>
    by === "archive" && through.route === "archive" && at === through.archivedAt;
  return broughtBefore(state, r) ?? servings.find(isIt)?.document ?? null;
}

/** What the log is given of a look at"""),
("""/** Records that a capture brought a document in, or found it held. */
""","""/** Records that a capture brought a document in, or found it held: `at` is when the source was asked for it, and
 *  `before` the document the address had until then. */
"""),
("""  filed: Captured | AlreadyHeld,
  before: ReturnType<typeof servedBefore>,
): void {
  const [last] = before;
  const change = last === undefined ? "first" : last.document === filed.document ? "unchanged" : "changed";
""","""  filed: Captured | AlreadyHeld,
  at: Instant,
  before: string | null,
): void {
  const change = before === null ? "first" : before === filed.document ? "unchanged" : "changed";
"""),
("""at: state.instant(), state: "present", result, change };""","""at, state: "present", result, change };"""),
("""/** Records what came of the last attempt of a request that ended with nothing in: `said`, or `null` where it came to no
 *  end before the request did. A request of which nothing was tried leaves none. */
""","""/** Records what came of the last attempt of a request that ended with nothing in: what it `said`, and when it was made;
 *  or `null` where it came to no end before the request did, and then the last that may have asked the source is told
 *  of. A request of which nothing was tried leaves none. */
"""),
("""  r: Request,
  said: C.NotCaptured | null,
): void {
  if (r.attempted === null || r.document !== null) return;
  const found = said === null ? unfinished(r.attempted) : lookOf(state, r, said, r.attempted);
""","""  r: Request,
  came: { readonly said: C.NotCaptured; readonly at: Instant } | null,
): void {
  if (r.attempted === null || r.document !== null) return;
  const { refusal } = r;
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  const isHeldBack =
    !r.mayHaveAsked && r.browser === null && typeof refusal === "object" && refusal?.why === "host_held";
  const ended = came ?? (isHeldBack ? { said: refusal, at: r.attempted } : null);
  const found = ended === null ? unfinished(r.attempted) : lookOf(state, r, ended.said, ended.at);
"""),
("""import { type Request, requestsOf, write } from""","""import { type Request, requestsOf, type Source, write } from"""),
("""import type * as C from "../contract.ts";
import type { Work }""","""import type * as C from "../contract.ts";
import { ownAddress } from "./attempt.ts";
import type { Work }"""),
])
# ---- filed
sub('src/filed.ts',[
("""import { lookFiled, servedBefore } from""","""import { lookFiled, seenBefore } from"""),
("""/** Files what came, whole or as unchanged; the request comes to `captured` in that transaction. */
""","""/** Files what came, whole or as unchanged; the request comes to `captured` in that transaction. `visit` is the leave the
 *  page was served with, where this very call was, by which its parts are asked for. */
"""),
("""  came: Extract<Came, { readonly came: "ready" | "unchanged" }>,
): Promise<Filed> {
  const { ctx } = call;
  const before = servedBefore(state, taken.address);
  const first = (tx: Transaction) => (mine(tx, taken) === null ? refuse("gone") : accept(true as const));
""","""  came: Extract<Came, { readonly came: "ready" | "unchanged" }>,
  visit: Visit | undefined,
): Promise<Filed> {
  const { ctx } = call;
  const source: Source =
    came.came === "ready" ? came.held.source : { through: { route: "publisher" }, ...came.source };
  const at = (came.came === "ready" ? came.held.shown?.at : undefined) ?? source.observed.at;
  let before: string | null = null;
  const first = (tx: Transaction) => {
    if (mine(tx, taken) === null) return refuse("gone");
    before = seenBefore(state, taken, source);
    return accept(true as const);
  };
"""),
("""    lookFiled(state, tx, ctx, r, filed, before);
""","""    lookFiled(state, tx, ctx, r, filed, at, before);
"""),
("""    r.arrival = filed.arrival;
""","""    r.arrival = filed.arrival;
    if (visit !== undefined) r.visit = visit;
"""),
("""    const source: Source = { through: { route: "publisher" }, ...came.source };
    const filing""","""    const filing"""),
("""/** Leaves a request whose document is in to its asker, where what is to come of its page must be fetched signed in. */
""","""/** Whether what is to come of a request's page must be fetched signed in. */
export const isLeftForLogin = (tx: Transaction, { place, document }: Request): boolean =>
  place !== null && document !== null && (wholeness(rowsIn(tx), document)?.outstanding ?? 0) > 0;
/** Leaves a request whose document is in to its asker, where that is so. */
"""),
("""  if (r.place === null || r.document === null) return;
  if ((wholeness(rowsIn(tx), r.document)?.outstanding ?? 0) > 0) come(state, tx, r, "needs_login", until);
""","""  if (isLeftForLogin(tx, r)) come(state, tx, r, "needs_login", until);
"""),
("""import type { Instant, Outcome } from "@civicsmith/kernel-grammar";""","""import type { Visit } from "@civicsmith/intake-fetch";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";"""),
])
# ---- told
sub('src/told.ts',[
("""  const count = r.document === null ? null : outstandingOf(state.rows, r.document);
  const isTold = r.document !== null && (ctx === null || sees(state, ctx, r.document));
""","""  // canon:m3nb22 — A count is a disclosure
  const isTold = r.document !== null && isSeen(state, ctx, r.document);
  const count = isTold && r.document !== null ? outstandingOf(state.rows, r.document) : null;
  // What the browser said of its page's parts is the page's, whichever request asked.
  const isPages = at === "captured" && count !== null && r.document !== null;
"""),
("""    browser: r.browser,
""","""    browser: isPages && count.parts > 0 ? browserOf(state.rows, String(r.document)) : r.browser,
"""),
("""/** A request as it is told: to a call,""","""const isSeen = (state: State, ctx: CallContext | null, document: string): boolean =>
  ctx === null || sees(state, ctx, document);
/** A request as it is told: to a call,"""),
("""  const told = (r: Request): C.CaptureRequest | null => {
""","""  const told = (r: Request): C.CaptureRequest | null => {
    // That something of a document is outstanding is told to nobody who may not see it.
    if (which === "open" && r.state === "captured" && !isSeen(state, ctx, r.document ?? "")) return null;
"""),
("""import { outstandingOf } from "./pages.ts";""","""import { browserOf, outstandingOf } from "./pages.ts";"""),
("""function runsSeen(""","""export function runsSeen("""),
])
# ---- pages
sub('src/pages.ts',[
("""  const begun = [base ?? NOWHERE, NOWHERE]
    .map((at) => beginCapture({ html, base: at }, NO_REQUEST))
    .find((one) => one.ok);
  if (begun?.ok !== true) throw new TypeError("gathering: a page that was scanned could not be planned");
  const plan = JSON.stringify(planJson(begun.plan));
  const records = namedBy(state, begun.plan, html, file.capture);
""","""  const begun = planFor(html, base);
  const plan = JSON.stringify(planJson(begun));
  const records = namedBy(state, begun, html, file.capture);
"""),
("""// ---- writing what a page names ----
""","""/** The plan of a page that can be read, with nothing asked for yet. */
export function planFor(html: string, base: string | null): CapturePlan {
  const begun = [base ?? NOWHERE, NOWHERE]
    .map((at) => beginCapture({ html, base: at }, NO_REQUEST))
    .find((one) => one.ok);
  if (begun?.ok !== true) throw new TypeError("gathering: a page that was scanned could not be planned");
  return begun.plan;
}

// ---- writing what a page names ----
"""),
("""/** What is kept of a page's plan;""","""/** What stands in the place of a plan that would name an address that was cut back: the plan is made anew from the page's
 *  own bytes by each call that needs it, and what it asks for that is settled already, the rows of the parts say. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const AGAIN = "again";
/** Has a page's plan kept no more, where anything is still to be asked for. */
export function keepPlanNoMore(tx: Transaction, document: string): void {
  if ((planOf(rowsIn(tx), document) ?? "") !== "") keepPlan(tx, document, AGAIN);
}
/** Whether an address that a page names was cut back. */
export const isNamedCut = (rows: Rows, document: string): boolean =>
  rows(sql`SELECT 1 FROM ${PART} WHERE document = ${document} AND substr(norm, 1, 4) = 'cut:' LIMIT 1`).length > 0;

/** What is kept of a page's plan;"""),
("""/** How many parts of a page, and files of an archive, are still to come:""","""/** What the browser said, where the parts of a page wait for that. */
export const browserOf = (rows: Rows, document: string): BrowserDown | BrowserFull | null =>
  orNull(
    rows(sql`SELECT browser FROM ${BEGUN} WHERE document = ${document} AND work = 'wait'`)[0]?.browser,
  ) as ReturnType<typeof browserOf>;

/** How many parts of a page, and files of an archive, are still to come:"""),
("""import { fenceOf, type RenderLoad, type SourcePlace }""","""import { type BrowserDown, type BrowserFull, fenceOf, type RenderLoad, type SourcePlace }"""),
])
sub('src/reading.ts',[
("""  keepPlan(tx, document, found.page === "read" && comingOf(rowsIn(tx), document) > 0 ? found.plan : "");
""","""  const isToCome = found.page === "read" && comingOf(rowsIn(tx), document) > 0;
  keepPlan(tx, document, !isToCome ? "" : isNamedCut(rowsIn(tx), document) ? AGAIN : found.plan);
"""),
("import { comingOf, keepPlan, type PageRead,","import { AGAIN, comingOf, isNamedCut, keepPlan, type PageRead,"),
])
# ---- bringing
sub('src/bringing.ts',[
("""  const read = readPlan(JSON.parse(claimed.value.plan));
  if (!read.ok) throw new TypeError(`gathering: a page's plan can't be read back (${read.code})`);
  const round = new Round(state, call, r, document, until, claimed.value.page, read.plan);
""","""  const round = new Round(state, call, r, document, until, claimed.value.page, claimed.value.plan);
"""),
("""  readonly #plan: CapturePlan;
  #visit""","""  readonly #kept: string;
  #plan!: CapturePlan;
  #visit"""),
("""    page: Row,
    plan: CapturePlan,
  ) {""","""    page: Row,
    kept: string,
  ) {"""),
("""    this.#plan = plan;
    this.#visit = r.visit;""","""    this.#kept = kept;
    this.#visit = r.visit;"""),
("""    this.#html = markup.value;
""","""    this.#html = markup.value;
    this.#plan = this.#kept === AGAIN ? planFor(this.#html, orNull(this.#page.base)) : planBack(JSON.parse(this.#kept));
"""),
("""    if (row.capture !== null || row.why !== null) return this.#known(step, row);
    const earlier = this.#earlier(step);
    if (earlier !== null) {
      const bytes = await this.#bytesOf(step, earlier.file);
""","""    if (isSettled(row)) return this.#known(step, row);
    /** The part's row, where it was settled meanwhile: its address may have been cut back. */
    const settled = (): Row | null => {
      const now = this.#rowOf(step);
      return now !== undefined && isSettled(now) ? now : null;
    };
    const earlier = this.#earlier(step);
    if (earlier !== null) {
      const bytes = await this.#bytesOf(step, earlier.file);
      const over = settled();
      if (over !== null) return this.#known(step, over);
"""),
("""    const got = await this.#ask();
    if ("why" in got)""","""    const got = await this.#ask();
    let over = settled();
    if (over !== null) return this.#known(step, over);
    if ("why" in got)"""),
("""    const kept = await keptFiles(state.given.fileHold).keep(once(bytes), null);
    if (!kept.ok && kept.code""","""    const kept = await keptFiles(state.given.fileHold).keep(once(bytes), null);
    over = settled();
    if (over !== null) return this.#known(step, over);
    if (!kept.ok && kept.code"""),
("""  #keepPlan(tx: Transaction): void {
    keepPlan(""","""  #keepPlan(tx: Transaction): void {
    // Of a page that names an address cut back, none is kept, though it was cut back while this call was at it.
    if (planOf(rowsIn(tx), this.#document) === AGAIN) return;
    keepPlan("""),
("""    const copy = readPlan(JSON.parse(JSON.stringify(planJson(this.#plan))));
    if (!copy.ok) throw new TypeError("gathering: a plan can't be read back");
    must(resumeCapture(copy.plan, NO_REQUEST) as never, "a copy of a plan");
""","""    const copy = planBack(JSON.parse(JSON.stringify(planJson(this.#plan))));
    must(resumeCapture(copy, NO_REQUEST) as never, "a copy of a plan");
"""),
("namedBy(this.#state, copy.plan, this.#html","namedBy(this.#state, copy, this.#html"),
("""    const isWritten = this.#write((tx) => {
      settleToCome(tx, this.#document, (norm) => {
        const why = whys.get(norm) ?? null;
        if (why === null) throw""","""    const isWritten = this.#write((tx) => {
      const isAgain = planOf(rowsIn(tx), this.#document) === AGAIN;
      settleToCome(tx, this.#document, (norm) => {
        const why = whys.get(norm) ?? null;
        // The page named it by an address of its own that was cut back since, and names it so no more.
        if (why === null && isAgain) return "address_cut_back";
        if (why === null) throw"""),
("""    noteBrowser(tx, this.#document, null);
    if (coming""","""    noteBrowser(tx, this.#document, null);
    if (coming""") if False else ("""type Refusal =
""","""const isSettled = ({ capture, why }: Row): boolean => capture !== null || why !== null;
/** A plan read back from what is kept of it. */
function planBack(kept: unknown): CapturePlan {
  const read = readPlan(kept);
  if (!read.ok) throw new TypeError(`gathering: a page's plan can't be read back (${read.code})`);
  return read.plan;
}
type Refusal =
"""),
("""/** Keeps what the browser said, with each request whose page waits for that. */
function noteBrowser(tx: Transaction, document: string, browser: Request["browser"]): void {
  const waiting = sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND state = 'captured' AND browser IS NOT ${browser}`;
  for (const r of requestsOf(runIn(tx, waiting))) write(tx, Object.assign(r, { browser }));
}
""","""/** Keeps what the browser said with the wait of the page's parts, which is every request's that brings them in. */
const noteBrowser = (tx: Transaction, document: string, browser: Request["browser"]): void =>
  void runIn(tx, sql`UPDATE ${BEGUN} SET browser = ${browser} WHERE document = ${document} AND work = 'wait'`);
"""),
("""  addParts,
  comingOf,""","""  AGAIN,
  addParts,
  comingOf,"""),
("""  type PartFile,
  planOf,""","""  type PartFile,
  planFor,
  planOf,"""),
])
# ---- forgetting
sub('src/forgetting.ts',[
("""  const isTheirs = (r: Request): boolean =>
    r.wasSigned || (r.by === "member" && (r.member === ctx.caller || r.firstMember === ctx.caller));
""","""  const memberOf = runsSeen(state, ctx);
  /** Whether a request may be that member's: whose act another package keeps can't be told here, nor whose run is one
   *  that the call may not see. */
  const isTheirs = ({ wasSigned, by, member, firstMember, run }: Request): boolean => {
    if (wasSigned || by === "act") return true;
    if (by === "member") return member === ctx.caller || firstMember === ctx.caller;
    const their = run === null ? null : memberOf(run);
    return their === null || their === ctx.caller;
  };
"""),
("""    if (r.document === null && isOpen(r)) end(state, tx, ctx, r, "withdrawn");
""","""    if (r.document === null && isOpen(r)) end(state, tx, r.by === "member" ? ctx : null, r, "withdrawn");
"""),
("""      if (isIt(page?.base)) runIn(tx, sql`UPDATE ${PAGE} SET base = ${kept} WHERE document = ${document}`);
    }
""","""      if (!isIt(page?.base)) continue;
      const base = baseElsewhere(tx, document) ?? kept;
      runIn(tx, sql`UPDATE ${PAGE} SET base = ${base} WHERE document = ${document}`);
      keepPlanNoMore(tx, document);
    }
"""),
("""/** Cuts back the address of each part,""","""/** The address that a page's own are relative to where another request still brings in what is to come of it: the one it
 *  has by that. */
function baseElsewhere(tx: Transaction, document: string): string | null {
  const [r] = requestsOf(
    runIn(
      tx,
      sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND address_cut = 0 AND state NOT IN ('refused', 'expired', 'withdrawn') ORDER BY n LIMIT 1`,
    ),
  );
  if (r === undefined) return null;
  return r.served === null || r.served.route === "archive" ? r.address : r.served.from;
}

/** Cuts back the address of each part,"""),
("""        WHERE document = ${document} AND n = ${Number(n)}`,
    );
    if (!isToCome) continue;""","""        WHERE document = ${document} AND n = ${Number(n)}`,
    );
    if (isNamed) keepPlanNoMore(tx, document);
    if (!isToCome) continue;"""),
("""import { cutNorm, type ServedWith, settleToCome } from "./pages.ts";""","""import { cutNorm, keepPlanNoMore, type ServedWith, settleToCome } from "./pages.ts";"""),
("""import { end } from "./working.ts";""","""import { runsSeen } from "./told.ts";
import { end } from "./working.ts";"""),
])
