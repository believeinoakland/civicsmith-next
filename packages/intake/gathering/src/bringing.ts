// Bringing in what is to come of a page, for every request that met it: one call at a time, by the claim that
// `begun` keeps as `parts`. What is asked next is the plan's; what came of each part is its row's, and whatever the row
// has settled already, the plan is told and nothing is asked. What is counted is the table in the head of `state.ts`.
import {
  type CapturePlan,
  captureLimits,
  type FetchStep,
  nextFetch,
  normalizeAddress,
  planJson,
  readPlan,
  resumeCapture,
  reusableKinds,
  reuseDecision,
  settleFetch,
} from "@civicsmith/found-html-capture";
import { arrivalsOf, CAPTURE_LIMITS, markDue, markUnprotected, type PartNotHeld } from "@civicsmith/intake-capture";
import { type FileKept, keptFiles } from "@civicsmith/intake-captured-files";
import {
  type BrowserDown,
  type BrowserFault,
  type BrowserFull,
  fetchAddress,
  fetchPart,
  judgeOrder,
  type OrderCode,
  openVisit,
  type PartServed,
  type Visit,
} from "@civicsmith/intake-fetch";
import { keepDocumentPlace } from "@civicsmith/intake-member-sign-ins";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { BEGINS, type Call, orderOf, servedAs, TIMES } from "./attempt.ts";
import { joined, once } from "./body.ts";
import type { Work } from "./consumers.ts";
import { pageCame } from "./filed.ts";
import { BROWSER_WAITS, LARGEST } from "./nothing.ts";
import {
  AGAIN,
  addParts,
  comingOf,
  cutNorm,
  keepPlan,
  markupOf,
  NO_REQUEST,
  namedBy,
  namePart,
  type PartFile,
  planFor,
  planOf,
  type ServedAs,
  type ServedWith,
  settleToCome,
  stepIn,
  whyOf,
} from "./pages.ts";
import { hostOf, type Request, requestOf, requestsOf, write } from "./requests.ts";
import { begin, ended, holdOff, orNull, type Rows, rowsIn, runIn, type State } from "./state.ts";
import { BEGUN, PAGE, PART, PLAN, REQUEST } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { CLAIM, FIRING, pause, WAITS } from "./working.ts";

/** Why a call brings in no more of a page. */
export type Left =
  /** Nothing is to come any more. */
  | { readonly left: "nothing" }
  /** Its time is over, or another call is at the page. */
  | { readonly left: "more" }
  /** A host is held, the browser can't be had, or the team's own copy stopped. */
  | { readonly left: "waits"; readonly until: Instant; readonly browser: BrowserDown | BrowserFull | null }
  /** The source asks for the sign-in again. */
  | { readonly left: "login" }
  /** The order isn't to be carried out, or no further; `isUnasked` where nothing was sent by then. */
  | { readonly left: "order"; readonly code: OrderCode; readonly isUnasked: boolean };
const NOTHING = { left: "nothing" } as const;
const MORE = { left: "more" } as const;

/** What asking for a part came to: what was served; why it isn't held; that our own copy or browser stopped, which is
 *  counted; or why no part is asked for now. */
type Answer =
  | { readonly part: PartServed; readonly bytes: Uint8Array }
  | { readonly why: PartNotHeld }
  | { readonly stopped: "browser_stopped" | "capture_stopped" }
  | Left;
/** How a part came to be held. */
type Held = {
  readonly file: PartFile;
  readonly served: ServedAs;
  readonly isReused: boolean;
  /** Whom its fetch presented as, `null` for one that was fetched for an earlier page. */
  readonly member: Actor | null;
};

/** Brings in what is to come of the page a request names, by the order of that request, until nothing is, the call is to
 *  end, or something stands in the way. */
export async function bringParts(state: State, call: Call, r: Request): Promise<Left> {
  const { document } = r;
  if (document === null) throw new TypeError("gathering: a request without a page has no parts");
  // A call that may last as long as the platform lets it holds the page no longer than that.
  // canon:amzw46 — A claim carries its time and expires by itself
  const until = state.from(CLAIM.long);
  const actor = actorOf(call.ctx);
  const claimed = state.transact(actor, (tx) => {
    const rows = rowsIn(tx);
    const [held] = rows(sql`SELECT until FROM ${BEGUN} WHERE document = ${document} AND work = 'parts'`);
    if (held?.until != null && String(held.until) > state.instant()) return refuse("claimed");
    const [page] = rows(sql`SELECT * FROM ${PAGE} WHERE document = ${document}`);
    const plan = planOf(rows, document);
    // In a copy put back a page has no plan until it was read again.
    if (page === undefined || plan === null) return refuse("unread");
    if (comingOf(rows, document) === 0) return refuse("nothing");
    // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
    if (begin(tx, document, "parts") > TIMES) {
      giveUp(state, tx, document, "capture_stopped");
      return accept(null);
    }
    runIn(tx, sql`UPDATE ${BEGUN} SET until = ${until} WHERE document = ${document} AND work = 'parts'`);
    return accept({ page, plan });
  });
  if (!claimed.ok) return claimed.code === "nothing" ? NOTHING : MORE;
  if (claimed.value === null) return NOTHING;
  const round = new Round(state, call, r, document, until, claimed.value.page, claimed.value.plan);
  const left = await round.run();
  state.transact(actor, (tx) => {
    if (round.isMine(tx)) ended(tx, document, "parts");
    return accept(true);
  });
  return left;
}
/** Whom what a call brings in is written as: what an assistant's call fetched, the system records. */
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
const actorOf = (ctx: CallContext): CallContext | null => (ctx.class === "assistant" ? null : ctx);
/** Settles all that is to come of a page, for a reason that is the same of each. */
function giveUp(state: State, tx: Transaction, document: string, why: PartNotHeld): void {
  settleToCome(tx, document, () => why);
  pageCame(state, tx, document);
}

/** One call at one page. */
class Round {
  readonly #state: State;
  readonly #call: Call;
  readonly #r: Request;
  readonly #document: Id<string>;
  readonly #until: Instant;
  readonly #page: Row;
  readonly #kept: string;
  #plan!: CapturePlan;
  #visit: Visit | null;
  #isAsked = false;
  #html = "";

  constructor(state: State, call: Call, r: Request, document: Id<string>, until: Instant, page: Row, kept: string) {
    this.#state = state;
    this.#call = call;
    this.#r = r;
    this.#document = document;
    this.#until = until;
    this.#page = page;
    this.#kept = kept;
    this.#visit = r.visit;
  }

  /** Whether the claim is this call's still: a page may have been removed meanwhile, or the call have lasted too long. */
  isMine(tx: Transaction): boolean {
    const [held] = runIn(tx, sql`SELECT until FROM ${BEGUN} WHERE document = ${this.#document} AND work = 'parts'`);
    return held !== undefined && held.until === this.#until;
  }
  /** Writes what this call came to, while the claim is its own; `false` where it no longer is. */
  #write(work: (tx: Transaction) => void): boolean {
    return this.#state.transact(actorOf(this.#call.ctx), (tx) => {
      if (!this.isMine(tx)) return refuse("gone");
      work(tx);
      return accept(true);
    }).ok;
  }
  get #coming(): number {
    return comingOf(this.#state.rows, this.#document);
  }

  async run(): Promise<Left> {
    const state = this.#state;
    const capture = String(this.#page.capture) as Sha256Hex;
    const { bytes = 0 } = keptFiles(state.given.fileHold).known(capture) ?? {};
    const markup = await markupOf(state, { capture, bytes }, orNull(this.#page.charset));
    if (!markup.ok) {
      if (markup.code === "files_unavailable") return this.#later(null);
      // Its bytes are lost since it was read, and by them alone can what it names be followed.
      this.#write((tx) => giveUp(state, tx, this.#document, "capture_stopped"));
      return NOTHING;
    }
    this.#html = markup.value;
    this.#plan = this.#kept === AGAIN ? planFor(this.#html, orNull(this.#page.base)) : planBack(JSON.parse(this.#kept));
    must(resumeCapture(this.#plan, { platformCeiling: null, alreadySpent: 0 }) as never, "a plan taken up again");
    while (this.#coming > 0) {
      if (state.now() >= this.#call.stop) return MORE;
      const step = nextFetch(this.#plan, stepIn(state));
      const left = step === null ? this.#rest() : await this.#take(step);
      if (left !== null) return left;
    }
    return NOTHING;
  }

  /** Left for a quarter of an hour, as whenever our own browser or files can't be had. */
  #later(browser: BrowserDown | null): Extract<Left, { readonly left: "waits" }> {
    return { left: "waits", until: this.#state.from(BROWSER_WAITS), browser };
  }
  /** The row of a part the plan asks for. An address is one part. */
  #rowOf(step: FetchStep): Row | undefined {
    const norm = normalizeAddress(step.url);
    return this.#state.rows(
      sql`SELECT * FROM ${PART} WHERE document = ${this.#document} AND kind <> 'served_page' AND norm IN (${norm}, ${cutNorm(norm)}) ORDER BY n LIMIT 1`,
    )[0];
  }

  /** Settles one part; answers why the call stops at it, or `null` to go on. */
  async #take(step: FetchStep): Promise<Left | null> {
    const state = this.#state;
    const document = this.#document;
    const row = this.#rowOf(step);
    if (row === undefined) {
      const { url: address, reference } = step;
      const part = { place: Number.MAX_SAFE_INTEGER, address, kind: reference.kind, why: null, file: null };
      return this.#write((tx) => addParts(state, tx, document, [part])) ? null : MORE;
    }
    if (isSettled(row)) return this.#known(step, row);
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
      if (bytes !== "unavailable") {
        settleFetch(this.#plan, { outcome: "reused", known: { ...earlier.known }, ...(bytes && { bytes }) });
        return this.#hold(step, row, earlier);
      }
    }
    const work = `part:${row.n}`;
    let times = 0;
    const isTaken = this.#write((tx) => {
      // A part was come to: how often a call was cut off is that part's count from here on.
      holdOff(tx, document, "parts", this.#until);
      times = begin(tx, document, work);
    });
    if (!isTaken) return MORE;
    // Its third taking up was cut off, with no word of why.
    if (times > TIMES) return this.#lack(row, "capture_stopped");
    const got = await this.#ask();
    let over = settled();
    if (over !== null) return this.#known(step, over);
    if ("why" in got) return this.#lack(row, got.why);
    if ("stopped" in got) {
      if (times >= TIMES) return this.#lack(row, got.stopped);
      return this.#later(null);
    }
    if ("left" in got) {
      this.#write((tx) => ended(tx, document, work));
      return got;
    }
    const { part, bytes } = got;
    const kept = await keptFiles(state.given.fileHold).keep(once(bytes), null);
    over = settled();
    if (over !== null) return this.#known(step, over);
    if (!kept.ok && kept.code === "files_unavailable") {
      if (times >= TIMES) return this.#lack(row, "capture_stopped");
      return this.#later(null);
    }
    if (!kept.ok) return this.#lack(row, "too_large");
    const { observed } = part;
    const { status, mediaType } = observed;
    const keep = settleFetch(this.#plan, {
      outcome: "fetched",
      bytes,
      sha256: kept.value.capture,
      status,
      ...(mediaType !== null && { contentType: mediaType }),
      fetchedAt: observed.at,
    });
    if (!keep.keep) return this.#lack(row, "too_large", true);
    const file = { ...fileOf(kept.value), mediaType };
    return this.#hold(step, row, {
      file,
      served: servedAs(part, this.#call.signIn?.place ?? null),
      isReused: false,
      member: part.made.onBehalfOf,
    });
  }

  /** Tells the plan what a part's row has settled already, so that nothing is asked for it. */
  async #known(step: FetchStep, row: Row): Promise<Left | null> {
    if (row.capture === null) {
      this.#fail(String(row.why));
      return null;
    }
    const file = { capture: String(row.capture) as Sha256Hex, bytes: Number(row.bytes), mediaType: null };
    const bytes = await this.#bytesOf(step, file);
    if (bytes === "unavailable") return this.#later(null);
    settleFetch(this.#plan, {
      outcome: "reused",
      known: { sha256: file.capture, size: file.bytes },
      ...(bytes && { bytes }),
    });
    const found = this.#namedIn(step);
    if (found === null) return null;
    return this.#write((tx) => {
      addParts(this.#state, tx, this.#document, found(Number(row.place)));
      this.#keepPlan(tx);
    })
      ? null
      : MORE;
  }
  /** A stylesheet's own bytes, to be read for what it names; `null` for any other part, and for bytes that are lost. */
  async #bytesOf(step: FetchStep, { capture, bytes }: PartFile): Promise<Uint8Array | null | "unavailable"> {
    if (step.reference.kind !== "stylesheet") return null;
    const read = await keptFiles(this.#state.given.fileHold).read(capture, 0, bytes);
    if (read.ok) return read.value;
    return read.code === "files_unavailable" ? "unavailable" : null;
  }
  #fail(reason: string): void {
    settleFetch(this.#plan, { outcome: "failed", reason, fetchedAt: this.#state.instant() });
  }

  /** Writes that a part is not held, and why. */
  // canon:mqs8ht — A failed supporting file is recorded as failed
  #lack(row: Row, why: PartNotHeld, isSettled = false): Left | null {
    if (!isSettled) this.#fail(why);
    const isWritten = this.#write((tx) => {
      runIn(tx, sql`UPDATE ${PART} SET why = ${why} WHERE document = ${this.#document} AND n = ${Number(row.n)}`);
      this.#settled(tx, row);
    });
    return isWritten ? null : MORE;
  }
  /** Writes a part as held, with what it names in its turn. */
  #hold(step: FetchStep, row: Row, { file, served, isReused, member }: Held): Left | null {
    const state = this.#state;
    const document = this.#document;
    const { captureHold, signIns } = state.given;
    const found = this.#namedIn(step);
    const isWritten = this.#write((tx) => {
      const as: ServedWith = { ...served, arrival: this.#arrivalFor(served) };
      runIn(
        tx,
        sql`UPDATE ${PART} SET capture = ${file.capture}, bytes = ${file.bytes}, media_type = ${file.mediaType}, reused = ${isReused ? 1 : 0},
          served = ${JSON.stringify(as)} WHERE document = ${document} AND n = ${Number(row.n)}`,
      );
      namePart(state, tx, document, file);
      if (found !== null) addParts(state, tx, document, found(Number(row.place)));
      if (served.unprotected) markUnprotected(captureHold, tx, document);
      const { signIn } = this.#call;
      // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
      if (signIn !== null && member !== null) keepDocumentPlace(signIns, tx, document, { member, place: signIn.place });
      markDue(captureHold, tx, document);
      this.#settled(tx, row);
    });
    return isWritten ? null : MORE;
  }
  /** The arrival of the page that a part was served with: its request's own; but where that one was signed in and the
   *  part was not, or the other way round, the page's last that came as the part did. */
  #arrivalFor({ place }: ServedAs): string {
    const all = arrivalsOf(this.#state.given.capturing, this.#document).filter(({ came }) => came === "fetched");
    const alike = all.filter(({ signedIn }) => signedIn === (place !== null));
    const own = (one: { readonly arrival: string }) => one.arrival === this.#r.arrival;
    const found = alike.find(own) ?? alike.at(-1) ?? all.find(own);
    if (found === undefined) throw new TypeError("gathering: a page whose parts are fetched was never fetched itself");
    return found.arrival;
  }
  /** What goes with each part settled: its count is over, the plan is kept as it stands, and who waited is told. */
  #settled(tx: Transaction, row: Row): void {
    ended(tx, this.#document, `part:${row.n}`);
    noteBrowser(tx, this.#document, null);
    if (comingOf(rowsIn(tx), this.#document) > 0) return this.#keepPlan(tx);
    settleToCome(tx, this.#document, () => "deferred");
    keepPlan(tx, this.#document, "");
    pageCame(this.#state, tx, this.#document);
  }
  #keepPlan(tx: Transaction): void {
    // Of a page that names an address cut back, none is kept, though it was cut back while this call was at it.
    if (planOf(rowsIn(tx), this.#document) === AGAIN) return;
    keepPlan(tx, this.#document, JSON.stringify(planJson(this.#plan)));
  }

  /** What a stylesheet just read names that the page had not: `null` where it was none. */
  #namedIn(step: FetchStep) {
    if (step.reference.kind !== "stylesheet") return null;
    // Asked of a copy of the plan, since to name everything it takes up everything.
    const copy = planBack(JSON.parse(JSON.stringify(planJson(this.#plan))));
    must(resumeCapture(copy, NO_REQUEST) as never, "a copy of a plan");
    const held = new Set(
      this.#state
        .rows(sql`SELECT norm FROM ${PART} WHERE document = ${this.#document}`)
        .map(({ norm }) => String(norm)),
    );
    const records = namedBy(this.#state, copy, this.#html, String(this.#page.capture)).filter(
      ({ addressNorm }) => !held.has(addressNorm) && !held.has(cutNorm(addressNorm)),
    );
    const named = new Map(records.map((record) => [record.addressNorm, record]));
    return (place: number) =>
      [...named.values()].map((one) => ({ place, address: one.url, kind: one.kind, why: whyOf(one), file: null }));
  }

  /** Settles what the plan asks for no more, as past one of its bounds. */
  #rest(): Left {
    const records = namedBy(this.#state, this.#plan, this.#html, String(this.#page.capture));
    const whys = new Map(records.map((record) => [record.addressNorm, whyOf(record)]));
    const isWritten = this.#write((tx) => {
      const isAgain = planOf(rowsIn(tx), this.#document) === AGAIN;
      settleToCome(tx, this.#document, (norm) => {
        const why = whys.get(norm) ?? null;
        // The page named it by an address of its own that was cut back since, and names it so no more.
        if (why === null && isAgain) return "address_cut_back";
        if (why === null) throw new TypeError("gathering: a plan asks for nothing, and says nothing of a part to come");
        return why;
      });
      pageCame(this.#state, tx, this.#document);
    });
    return isWritten ? NOTHING : MORE;
  }

  // ---- asking the source ----

  /** Asks for the part the plan is at. The leave its page was served with is opened anew where it is over, and where it
   *  is known no more the page is asked for again, for a new one. */
  // canon:y0zxhv — How a fetch is admitted
  async #ask(): Promise<Answer> {
    const { fetching } = this.#state.given;
    const { ctx, isShort } = this.#call;
    const bounds = { mostBytes: captureLimits.partBytes, answerWithinMs: BEGINS[isShort ? "short" : "long"] };
    for (let opened = 0; opened < 3; opened += 1) {
      if (this.#visit !== null) {
        const got = await fetchPart(fetching, ctx, this.#order, this.#visit, this.#plan, bounds);
        this.#isAsked ||= got.source.asked !== "no" || got.source.archive;
        if (got.ok) return this.#read(got.value);
        if (got.code !== "visit_over") return this.#refused(got);
      }
      const left = opened === 0 && this.#visit !== null ? await this.#open(this.#visit) : await this.#fetchAnew();
      if (left !== null) return left;
    }
    throw new TypeError("gathering: a page's leave is over as soon as it is given");
  }
  get #order() {
    return orderOf(this.#r, this.#call);
  }
  async #open(visit: Visit): Promise<Answer | null> {
    const opened = await openVisit(this.#state.given.fetching, this.#call.ctx, this.#order, visit);
    if (opened.ok) return this.#keepLeave(opened.value);
    if (opened.code !== "visit_over") return this.#refused(opened);
    this.#visit = null;
    return this.#fetchAnew();
  }
  /** Keeps the leave a page was given, for a later call too. */
  #keepLeave(visit: Visit): null {
    this.#visit = visit;
    this.#write((tx) => {
      const now = requestOf(rowsIn(tx), this.#r.request);
      if (now !== null) write(tx, Object.assign(now, { visit }));
    });
    return null;
  }
  /** Asks for the page again, for the leave it is served with: what it says now is let go unread. */
  async #fetchAnew(): Promise<Answer | null> {
    const state = this.#state;
    const document = this.#document;
    const isArchived = this.#r.served?.route === "archive";
    const got = await fetchAddress(state.given.fetching, this.#call.ctx, this.#order, {
      routes: isArchived ? "any" : "publisher",
      mostBytes: CAPTURE_LIMITS[LARGEST],
      answerWithinMs: BEGINS.long,
      unlessChanged: null,
      from: null,
    });
    this.#isAsked ||= got.source.asked !== "no" || got.source.archive;
    if (got.ok) {
      if (got.value.answer !== "served") throw new TypeError("gathering: a source wasn't asked what changed");
      await got.value.body.stop();
      // A page that an archive kept has that archive's parts: those its publisher serves today are another page's.
      // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
      if (isArchived !== (got.value.through.route === "archive"))
        return this.#write((tx) => giveUp(state, tx, document, "fetch_failed")) ? NOTHING : MORE;
      this.#write((tx) => ended(tx, document, "visit"));
      return this.#keepLeave(got.value.visit);
    }
    const answer = this.#refused(got);
    if (!("why" in answer)) return answer;
    // Its member may sign in again, and go on.
    if (this.#call.signIn !== null) return { left: "login" };
    let times = 0;
    if (got.code === "source_failed") this.#write((tx) => void (times = begin(tx, document, "visit")));
    // A page that can't be had for now is asked for again as a request's is, before its parts are given up.
    if (times > 0 && times < TIMES)
      return { left: "waits", until: state.from(times < 2 ? WAITS[0] : WAITS[1]), browser: null };
    return this.#write((tx) => giveUp(state, tx, document, answer.why)) ? NOTHING : MORE;
  }

  /** Reads a part whole. */
  async #read(part: PartServed): Promise<Answer> {
    const pieces: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const next = await part.body.next();
      if (!next.ok) return this.#refused(next);
      if (next.value === null) return { part, bytes: joined(pieces, size) };
      pieces.push(next.value);
      size += next.value.length;
    }
  }

  /** What a refusal says of the part, or of the call. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  #refused(refused: Refusal): Answer {
    switch (refused.code) {
      case "host_held":
        return { left: "waits", until: refused.until as Instant, browser: null };
      case "browser_full":
        return { left: "waits", until: refused.until as Instant, browser: "browser_full" };
      case "browser_down":
        if (refused.fault === "stopped") return { stopped: "browser_stopped" };
        return this.#later("browser_down");
      case "sign_in_asked":
        return { left: "login" };
      case "source_refused":
        return { why: "source_refused" };
      case "body_too_large":
        return { why: "too_large" };
      case "private_address":
      case "address_malformed":
      case "address_not_https":
      case "address_not_public":
        return { why: "refused_locator" };
      case "source_failed":
      case "body_interrupted":
      case "redirect_refused":
      case "drive_not_a_document":
      case "drive_shell":
        return { why: "fetch_failed" };
      case "no_part_left":
      case "visit_over":
        throw new TypeError(`gathering: a part that the plan asks for was refused (${refused.code})`);
      default:
        return { left: "order", code: refused.code, isUnasked: !this.#isAsked };
    }
  }

  // ---- what an earlier page had ----

  /** The copy that an earlier page's capture kept of a part, where it may stand in for one fetched now. */
  #earlier(step: FetchStep): (Held & { readonly known: { readonly sha256: string; readonly size: number } }) | null {
    const { kind } = step.reference;
    // What was shown to somebody signed in, and what an archive kept of another day, stand in for nothing.
    if (this.#call.signIn !== null || this.#r.served?.route === "archive") return null;
    if (!reusableKinds.includes(kind) || hostOf(step.url) !== hostOf(this.#r.address)) return null;
    const found = this.#state
      .rows(
        sql`SELECT document, capture, bytes, media_type, served FROM ${PART} WHERE norm = ${normalizeAddress(step.url)} AND capture IS NOT NULL
          AND reused = 0 AND json_extract(served, '$.place') IS NULL AND json_extract(served, '$.transport') IS NOT NULL
          AND json_extract(served, '$.archivedAt') IS NULL ORDER BY json_extract(served, '$.servedAt') DESC LIMIT 100`,
      )
      .map((row) => ({ row, served: JSON.parse(String(row.served)) as ServedAs }));
    const [last] = found;
    if (last === undefined) return null;
    const change = found.findIndex(({ row }) => row.capture !== last.row.capture);
    const same = change < 0 ? found : found.slice(0, change);
    const known = {
      sha256: String(last.row.capture),
      size: Number(last.row.bytes),
      documents: new Set(same.map(({ row }) => row.document)).size,
      lastFetched: last.served.servedAt,
      stableSince: (same.at(-1) ?? last).served.servedAt,
    };
    if (!reuseDecision({ kind }, known, { now: this.#state.now() }).reuse) return null;
    const file = {
      capture: known.sha256 as Sha256Hex,
      bytes: known.size,
      mediaType: orNull(last.row.media_type),
    };
    return { file, served: last.served, isReused: true, member: null, known };
  }
}
const isSettled = ({ capture, why }: Row): boolean => capture !== null || why !== null;
/** A plan read back from what is kept of it. */
function planBack(kept: unknown): CapturePlan {
  const read = readPlan(kept);
  if (!read.ok) throw new TypeError(`gathering: a page's plan can't be read back (${read.code})`);
  return read.plan;
}
type Refusal =
  | { readonly code: "host_held" | "browser_full"; readonly until: string }
  | { readonly code: "browser_down"; readonly fault: BrowserFault }
  | {
      readonly code:
        | "sign_in_asked"
        | "source_refused"
        | "body_too_large"
        | "private_address"
        | "address_malformed"
        | "address_not_https"
        | "address_not_public"
        | "source_failed"
        | "body_interrupted"
        | "redirect_refused"
        | "drive_not_a_document"
        | "drive_shell"
        | "no_part_left"
        | "visit_over"
        | OrderCode;
    };
const fileOf = ({ capture, bytes }: FileKept) => ({ capture, bytes });

/** Keeps what the browser said with the wait of the page's parts, which is every request's that brings them in. */
const noteBrowser = (tx: Transaction, document: string, browser: Request["browser"]): void =>
  void runIn(tx, sql`UPDATE ${BEGUN} SET browser = ${browser} WHERE document = ${document} AND work = 'wait'`);

// ---- what is due ----

/** The requests that may bring a page's parts in with no sign-in, the first first. */
const bringing = (rows: Rows, document: string): Request[] =>
  requestsOf(
    rows(
      sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND state = 'captured' AND place_site IS NULL AND address_cut = 0 ORDER BY n`,
    ),
  );
/** The page that has waited longest for its parts, and when its turn is: as the request that captured it did, or as
 *  what stood in the way is over, or another call's claim. */
function next(rows: Rows): { readonly document: string; readonly at: number } | null {
  const [first] = rows(
    sql`SELECT document, max(since, coalesce(claimed, ''), coalesce(waits, '')) AS at FROM (
        SELECT r.document AS document, min(r.since) AS since,
          (SELECT until FROM ${BEGUN} b WHERE b.document = r.document AND b.work = 'parts') AS claimed,
          (SELECT until FROM ${BEGUN} b WHERE b.document = r.document AND b.work = 'wait') AS waits
        FROM (SELECT DISTINCT document FROM ${PART} WHERE capture IS NULL AND why IS NULL) p JOIN ${REQUEST} r ON r.document = p.document
        WHERE r.state = 'captured' AND r.place_site IS NULL AND r.address_cut = 0 AND EXISTS (SELECT 1 FROM ${PLAN} l WHERE l.document = r.document) GROUP BY r.document
      ) ORDER BY at, document LIMIT 1`,
  );
  return first === undefined ? null : { document: String(first.document), at: Date.parse(String(first.at)) };
}

/** Brings in the parts of the pages whose turn has come. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const partsToCome: Work = {
  wake: (state) => next(state.rows)?.at ?? null,
  run: async (state, ctx) => {
    const stop = state.now() + FIRING;
    let isAny = false;
    while (!isAny || state.now() < stop) {
      const turn = next(state.rows);
      if (turn === null || turn.at > state.now()) break;
      isAny = true;
      await bringPage(state, { ctx, signIn: null, stop, isShort: false, isNamed: false }, turn.document);
    }
    return isAny;
  },
};
/** One page's turn: by the first of its requests whose order is still to be carried out. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
async function bringPage(state: State, call: Call, document: string): Promise<void> {
  const { ctx } = call;
  let wait: number | null = null;
  const over: string[] = [];
  for (const r of bringing(state.rows, document)) {
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, call));
    const left: Left = judged.ok
      ? await bringParts(state, call, r)
      : { left: "order", code: judged.code, isUnasked: true };
    if (left.left === "waits") return void state.transact(ctx, (tx) => accept(waitUntil(tx, document, left)));
    if (left.left === "nothing" || left.left === "more") return;
    if (left.left === "login") over.push(r.request);
    else if (left.code === "unattended_paused") wait = WAITS[0];
    else if (left.code !== "member_gone") over.push(r.request);
    else if (r.by === "act")
      state.transact(ctx, (tx) => {
        const now = requestOf(rowsIn(tx), r.request);
        if (now?.state === "captured") pause(state, tx, now);
        return accept(true);
      });
    // A member's own is paused as `working.ts` finds that they left; whether they did may not be known now.
    else wait = WAITS[0];
  }
  state.transact(ctx, (tx) => {
    // Another call may have brought in what was to come meanwhile, or the page be gone.
    if (comingOf(rowsIn(tx), document) === 0) return accept(true);
    const others = runIn(
      tx,
      sql`SELECT 1 FROM ${REQUEST} WHERE document = ${document} AND address_cut = 0 AND state NOT IN ('refused', 'expired', 'withdrawn')
        AND request NOT IN (SELECT value FROM json_each(${JSON.stringify(over)})) LIMIT 1`,
    );
    if (others.length === 0) giveUp(state, tx, document, "deferred");
    else waitUntil(tx, document, { until: state.from(wait ?? WAITS[1]), browser: null });
    return accept(true);
  });
}
function waitUntil(
  tx: Transaction,
  document: string,
  { until, browser }: Pick<Extract<Left, { readonly left: "waits" }>, "until" | "browser">,
): void {
  holdOff(tx, document, "wait", until);
  noteBrowser(tx, document, browser);
}
