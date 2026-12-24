// Taking up a page's parts: from what its rendering loaded, from an earlier capture of the same host, and else from the
// source. Each part lands by a transaction of its own, with the plan as it then stands, so that a call that is cut off
// loses at most the one it was at. The plan is the page's, and calls for several of its requests may be at it at once:
// one of them at a time has the claim of the next part, as the table in `part-life.ts` says, and the others rest.
import {
  type CapturePlan,
  captureLimits,
  type FetchOutcome,
  type FetchStep,
  type KnownAsset,
  nextFetch,
  reuseDecision,
  settleFetch,
} from "@civicsmith/found-html-capture";
import {
  type Body,
  type FetchRefusal,
  fenceOf,
  fetchAddress,
  fetchPart,
  judgeOrder,
  keepDocumentPlace,
  type Order,
  type OrderCode,
  openVisit,
  type Visit,
} from "@civicsmith/intake-fetch";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { servedAs } from "./derive.ts";
import { keepGradesFrom } from "./grade.ts";
import { giveUp, intended, isHeld, type Kept, letGo, putWhole, readBytes } from "./keep.ts";
import { LARGEST_FILE } from "./kinds.ts";
import { ENDED_IN_USE, type Given, isLast } from "./life.ts";
import { markupOf } from "./pages.ts";
import type { PartGiven, PartLine, PartSettled } from "./part-life.ts";
import {
  endPlan,
  hostOf,
  isAtPart,
  isOpen,
  knownAs,
  type Loads,
  leavePart,
  loaded,
  loadsFor,
  loadsOf,
  loadsOfPage,
  NEW_PART,
  partHappened,
  partOfCall,
  partRows,
  partsNamed,
  planHeld,
  planOf,
  planText,
  takePart,
  unread,
  whyOf,
  writeParts,
  writePlan,
} from "./plan.ts";
import { rowOf } from "./rows.ts";
import { bringing, happened } from "./settle.ts";
import { cameBy, docRow, limitsOf } from "./sight.ts";
import { runMember } from "./slots.ts";
import type { State } from "./state.ts";
import { type ArrivalRow, DOCUMENT, type NewPart, PART, type PartRow, type RequestRow } from "./tables.ts";
import { accept } from "./values.ts";

/** What a working of a page's parts came to. `done`: this request brings in no more of them. `later`: more are to come, at the next working, or from the instant a
 *  hold ends, with what the browser said where it is that which is waited for. `refused`: fetch refused the order
 *  itself, and nothing was settled: whether that ends the parts, waits, or needs a login is the machine's to say, and
 *  it closes the plan where it ends. */
export type PartsWorked =
  | { readonly parts: "done" }
  | { readonly parts: "later"; readonly until: Instant | null; readonly browser: C.GoingOn["browser"] }
  | { readonly parts: "needs_login" }
  | { readonly parts: "refused"; readonly code: OrderCode };
type How = {
  readonly order: Order;
  readonly until: number;
  readonly still: () => RequestRow | null;
  /** Told once a source answered or may have been asked, or a part was settled: the order was then not refused before
   *  anybody was asked. */
  readonly answered: () => void;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** The most parts asked of sources in one working, since a call may make only so many requests. */
const MOST_ASKED = 25;
/** The most taken up in one working in any way. */
const MOST_TAKEN = 100;
const ANSWER_MS = 20_000;
/** How often a page's visit is opened anew for one part. */
const VISITS_MOST = 3;

const DONE = { parts: "done" } as const;
const later = (until: Instant | null, browser: C.GoingOn["browser"] = null): PartsWorked => ({
  parts: "later",
  until,
  browser,
});

const ORDERS: Readonly<Record<OrderCode, true>> = {
  fetch_not_callers: true,
  act_not_in_force: true,
  address_not_covered: true,
  unattended_paused: true,
  member_gone: true,
  browser_unread: true,
  own_host: true,
  login_absent: true,
  login_other_host: true,
  not_remembered: true,
  secret_other: true,
  opening_over: true,
  charge_unshown: true,
  login_not_directed: true,
  charge_members_act: true,
};
const ofTheOrder = (code: string): code is OrderCode => Object.hasOwn(ORDERS, code);

/** Takes up parts of a request's page, a bounded number, settling each. The caller has the request's claim, and the
 *  order (`orderOf`), the same for every part, which carries the sign-in where there is one. `still` answers the
 *  request's row as it stands, or `null` once the claim is another's or the request is over: it is asked in each
 *  transaction before anything is written, and `null` writes nothing but that the call is at no part any more, and
 *  answers `done`, which the caller then ignores. The visit is `row.visit`; a new one is written there by whoever opens
 *  it, in the same way. A host or a browser that holds a part back settles nothing. With the last part, whichever call
 *  settles it, the page's requests have all brought in what they were to. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function workParts(state: State, ctx: CallContext, row: RequestRow, how: How): Promise<PartsWorked> {
  const { document, claim_mark: mark } = row;
  const page = document === null ? null : docRow(state, document);
  const held = document === null ? null : planHeld(state, document);
  if (document === null || mark === null || held?.open !== true || page?.capture == null) return DONE;
  const judged = judgeOrder(state.given.fetching, ctx, how.order);
  if (!judged.ok) return { parts: "refused", code: judged.code };
  const markup = await markupOf(state, { digest: page.capture, bytes: page.bytes ?? 0 }, servedAs(state, page).charset);
  if (!markup.ok) return later(state.later(10 * MINUTE));
  const html = markup.value ?? "";
  const loads = loadsOf(state, loadsFor(row));
  const work = new Work({
    state,
    ctx,
    document,
    mark,
    how,
    loads,
    html,
    plan: held.plan,
    page: cameBy(state, document, row.request),
  });
  return work.run();
}

/** What a part's file is, and what is told to the plan of it. */
type Found = { readonly outcome: FetchOutcome; readonly part: Omit<NewPart, FixedPart>; readonly kept?: Kept };
type FixedPart = "document" | "seq" | "address" | "address_norm" | "kind";
/** A part that is settled, by this call or by another meanwhile, or what stands in the way. */
type Taken = "settled" | PartsWorked;
/** `anew`: what stood in for it, or what came, is gone. */
type Sought = Taken | "anew";

class Work {
  private readonly on: {
    readonly state: State;
    readonly ctx: CallContext;
    readonly document: C.InformationId;
    /** By which its claim of a part is told: that of the request it is at. */
    readonly mark: string;
    readonly how: How;
    readonly loads: Loads;
    /** The page the plan was begun with. */
    readonly html: string;
    /** The arrival of the request that is worked, which the parts come with. */
    readonly page: ArrivalRow | null;
  };
  /** Each visit is good for some minutes, so more than one new one for a part is a defect of what gave it. */
  private visits = 0;
  private plan: CapturePlan;
  /** The text the plan was read from, or written as: `null` before it was compared at all. */
  private text: string | null = null;
  constructor({ plan, ...on }: Work["on"] & { readonly plan: CapturePlan }) {
    this.on = on;
    this.plan = plan;
  }

  /** The request's row, while it is this call's and parts of its page may come; else nothing more is written. */
  private standing(): RequestRow | null {
    const { state, document, how } = this.on;
    const row = how.still();
    return row !== null && row.document === document && isOpen(state, document) ? row : null;
  }
  /** Writes in one transaction, or not at all where the page, its plan or the claim has gone. */
  private land(work: (tx: Transaction, row: RequestRow) => void): boolean {
    const { state, ctx } = this.on;
    let mine = false;
    state.transact(ctx, (tx) => {
      const row = this.standing();
      mine = row !== null;
      if (row !== null) work(tx, row);
      return accept(true);
    });
    return mine;
  }
  /** The part the plan asks for now, `null` for none. The plan is read again where another call has settled any of it. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  private next(): FetchStep | null {
    const { state, document } = this.on;
    const text = planText(state, document);
    if (text !== null && text !== this.text) {
      this.plan = planOf(text) ?? this.plan;
      this.text = text;
    }
    return nextFetch(this.plan, { fence: fenceOf(state.given.fetching), at: state.instant() });
  }
  /** Takes the claim of the next part, for as long as the call itself is claimed. `on`: this call is at it. `settled`: it
   *  is, or another part is the next. `over`: this call has nothing more to do. Else until when another call may be at
   *  it. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  private take(step: FetchStep): "on" | "settled" | "over" | { readonly until: Instant | null } {
    const { state, ctx, document, mark } = this.on;
    let taken: "on" | "settled" | { readonly until: Instant | null } = "settled";
    const mine = this.land((tx, row) => {
      if (this.next()?.url !== step.url) return;
      // It is seldom needed, and all that the page loaded is read for it.
      let ended: ReturnType<typeof unread> | null = null;
      const end = () => {
        const lost = { ...this.notHeld(step, "fetch_failed", null), why: "fetch_failed" } as const;
        ended ??= unread(state, document, step, loadsOf(state, loadsOfPage(document)), lost, state.instant());
        return ended;
      };
      const { line, until } = takePart(tx, state, document, step.url, {
        claim_mark: mark,
        claim_until: row.claim_until,
        get settles() {
          return end().settles;
        },
      });
      if (line.to === "held" || line.to === "not_held") {
        const { settles, outcome } = end();
        const lowers = this.isFirstUnprotected(settles.part);
        settleFetch(this.plan, outcome);
        this.settled(tx, row, step);
        if (lowers) keepGradesFrom(tx, state, ctx, document);
      } else taken = line.to === "same" ? { until } : "on";
    });
    return mine ? taken : "over";
  }
  /** Writes what is so of a part, as `land` does, but only while this call is at it: else it is `settled`, or another's to
   *  settle. */
  private landOf(step: FetchStep, work: (tx: Transaction, row: RequestRow) => void): "landed" | "settled" | "over" {
    const { state, document, mark } = this.on;
    let isAt = false;
    const mine = this.land((tx, row) => {
      isAt = this.next()?.url === step.url && isAtPart(state, document, step.url, mark);
      if (isAt) work(tx, row);
    });
    return !mine ? "over" : isAt ? "landed" : "settled";
  }
  /** Has an event happen to the part this call is at. */
  private partHappens<E extends keyof PartGiven>(tx: Transaction, event: E, given: PartGiven[E]): PartLine {
    const { state, mark } = this.on;
    const at = partOfCall(state, mark);
    if (at === null) throw new TypeError("capture: this call is at no part");
    return partHappened(tx, state, at, event, given);
  }
  /** Has an event happen to the request; `false` where nothing is written any more. */
  private happens<E extends keyof Given>(event: E, given: Given[E]): boolean {
    const { state, ctx } = this.on;
    return this.land((tx, row) => void happened({ tx, state, ctx }, row, event, given));
  }

  async run(): Promise<PartsWorked> {
    const { state, document, how } = this.on;
    if (!this.keepPlace()) return { parts: "refused", code: "member_gone" };
    let asked = 0;
    for (let taken = 0; ; taken += 1) {
      const row = this.standing();
      if (row === null) return DONE;
      const step = this.next();
      if (step === null) {
        this.land((tx) => this.ends(tx));
        return DONE;
      }
      if (asked >= MOST_ASKED || taken >= MOST_TAKEN || state.now() >= how.until) return later(null);
      const at = this.take(step);
      if (at === "over") return DONE;
      if (at === "settled") continue;
      if (at !== "on") return later(at.until);
      const found = await this.withoutAsking(step);
      if (found === "anew") asked += 1;
      const done = found === "anew" ? await this.ask(step) : found;
      if (done === "settled") continue;
      // What stood in the way was no answer about the part.
      this.leaves("let_go");
      return done;
    }
  }
  /** Has this call leave the part it is at, though its request may have ended, or be another call's by now: else nobody
   *  could take that up until the claim runs out. */
  private leaves(event: "let_go" | "put_down"): void {
    const { state, ctx, mark } = this.on;
    state.transact(ctx, (tx) => accept(leavePart(tx, state, mark, event)));
  }

  /** Before anything is asked signed in, the place is kept with the document, so that its expunging forgets that too,
   *  whatever comes of the asking. */
  private keepPlace(): boolean {
    const { state, ctx, document, how } = this.on;
    const { signIn } = how.order;
    if (signIn === null) return true;
    let known = true;
    this.land((tx, row) => {
      const member = row.member ?? (row.run === null ? null : runMember(state, ctx, row.run));
      known = member !== null;
      if (member !== null) keepDocumentPlace(state.given.fetching, tx, document, { member, place: signIn.place });
    });
    return known;
  }

  // ---- settling ----

  private named() {
    const { state, html } = this.on;
    return partsNamed(this.plan, html, state.instant());
  }

  /** Settles the step as held, under bytes that are held as the row is written; `null` where they no longer are. */
  private keep(step: FetchStep, { outcome, part, kept }: Found): Sought {
    const { state, ctx, document } = this.on;
    const { capture = null } = part;
    let gone = false;
    const landed = this.landOf(step, (tx, row) => {
      // What an earlier copy held may have been removed since it was found, and what was just put, cleared.
      if (capture === null || !isHeld(state, capture)) {
        gone = true;
        return;
      }
      // Of bytes that are held already the plan has nothing to keep.
      const keep = settleFetch(this.plan, outcome).keep || outcome.outcome === "reused";
      const { kind } = step.reference;
      const { url: address } = step;
      if (keep) this.partHappens(tx, "kept", { settles: { address, part: { ...part, kind, why: null } } });
      else this.partHappens(tx, "lost", { settles: { address, part: { ...NEW_PART, kind, why: "too_large" } } });
      if (kept !== undefined) {
        intended(tx, [kept.digest]);
        if (!keep) letGo(tx, state, [kept.digest]);
      }
      const lowers = keep && this.isFirstUnprotected(part);
      this.settled(tx, row, step);
      if (lowers) keepGradesFrom(tx, state, ctx, document);
    });
    if (kept !== undefined && (gone || landed !== "landed")) giveUp(state, kept);
    if (gone) return "anew";
    return landed === "over" ? DONE : "settled";
  }
  /** Whether a part just written is the page's first that came unprotected: the page is worth no more than the least of
   *  it, and neither is a part of it that is a document by itself. */
  private isFirstUnprotected({ unprotected, capture }: Pick<NewPart, "unprotected" | "capture">): boolean {
    const { state, document } = this.on;
    if (!unprotected || capture == null) return false;
    return partRows(state, document).filter((one) => one.unprotected && one.capture !== null).length === 1;
  }
  /** Settles the step by what any rendering of the page loaded, whosever request that was of; and as not held where none
   *  did. */
  // canon:mqs8ht — A failed supporting file is recorded as failed
  private async lose(step: FetchStep, reason: string | null, status: number | null = null): Promise<Taken> {
    const { state, document } = this.on;
    const load = loadsOf(state, loadsOfPage(document)).of(step.url);
    if (load?.capture != null) {
      const found = await this.known(step, load.capture, load.bytes, knownAs(load), loaded(state, document, load));
      if (found !== "anew") return found;
    }
    const landed = this.landOf(step, (tx, row) => {
      const part = this.notHeld(step, reason, status);
      this.failed(reason, status);
      this.partHappens(tx, "lost", { settles: { address: step.url, part } });
      this.settled(tx, row, step);
    });
    return landed === "over" ? DONE : "settled";
  }
  /** What is written of a part that isn't held; a `reason` of `null` is the source's refusal. */
  private notHeld({ reference: { kind } }: FetchStep, reason: string | null, status: number | null): PartSettled {
    const { state, how } = this.on;
    const why = whyOf(reason ?? "source_refused");
    return { ...NEW_PART, kind, why, status, signed_in: how.order.signIn !== null, fetched_at: state.instant() };
  }
  private failed(reason: string | null, status: number | null): void {
    const fetchedAt = this.on.state.instant();
    settleFetch(this.plan, { outcome: "failed", status, ...(reason === null ? {} : { reason }), fetchedAt });
  }
  /** What goes with a part that is settled, in its commit: the plan, and, with the last, the end of all. */
  private settled(tx: Transaction, row: RequestRow, step: FetchStep): void {
    const { state, ctx, document, how } = this.on;
    how.answered();
    // A stylesheet names parts of its own, and takes from what is left of the page's bounds.
    if (step.reference.kind === "stylesheet") writeParts(tx, state, document, this.named());
    this.text = writePlan(tx, document, this.plan, true);
    happened({ tx, state, ctx }, row, "part_settled", {});
    if (this.next() === null) this.ends(tx);
  }
  /** Ends the plan, of which nothing is left to come, and what each of the page's requests did for it. */
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  private ends(tx: Transaction): void {
    const { state, ctx, document } = this.on;
    endPlan(tx, state, document, this.plan, this.named(), loadsOf(state, loadsOfPage(document)));
    for (const one of bringing(state, document)) happened({ tx, state, ctx }, one, "parts_done", {});
  }

  // ---- what needs no source ----

  private async withoutAsking(step: FetchStep): Promise<Sought> {
    const { state, document, loads } = this.on;
    const load = loads.of(step.url);
    if (load?.capture != null) {
      const found = await this.known(step, load.capture, load.bytes, knownAs(load), loaded(state, document, load));
      if (found !== "anew") return found;
    }
    const before = this.earlier(step);
    if (before === null) return "anew";
    const { row, known } = before;
    // How it came goes with the bytes.
    const { capture, bytes, media_type, status, fetched_at, fetched_by, unprotected, signed_in } = row;
    const part = { capture, bytes, media_type, status, fetched_at, fetched_by, unprotected, signed_in, reused: true };
    const came_with = this.on.page?.at ?? null;
    return this.known(step, row.capture, bytes, known, { ...part, came_with });
  }
  /** Settles the step by a file that is held already. Only a stylesheet is read, since it names parts itself. */
  private async known(
    step: FetchStep,
    capture: Sha256Hex | null,
    size: number | null,
    known: KnownAsset,
    part: Found["part"],
  ): Promise<Sought> {
    if (capture === null) return "anew";
    let bytes: Uint8Array | null = null;
    if (step.reference.kind === "stylesheet" && size !== null && size <= captureLimits.partBytes) {
      const read = await readBytes(this.on.state, capture, 0, size);
      // Its file may be lost for good, for all that the store says: then the source is asked.
      if (!read.ok)
        return (read.code === "files_unavailable" ? this.again(step, "store_away", 10 * MINUTE) : null) ?? "anew";
      bytes = read.value;
    }
    return this.keep(step, { outcome: { outcome: "reused", known, ...(bytes === null ? {} : { bytes }) }, part });
  }

  /** What the page's host served lately for other pages at this address, where that may stand in. It is never used for
   *  or from what was signed in to, for an archive's page, whose parts are of its own time, or where it came
   *  unprotected: the page would be worth less than its own fetch made it. */
  private earlier(step: FetchStep): { readonly row: PartRow; readonly known: KnownAsset } | null {
    const { state, document, how, page } = this.on;
    const norm = normOf(step.url);
    if (norm === null || how.order.signIn !== null || page?.signed_in !== false || page.route !== "publisher")
      return null;
    const from = page.transport?.servedFrom ?? page.address;
    if (from === null || hostOf(from) !== hostOf(step.url)) return null;
    const rows = state
      .rows(
        sql`SELECT p.* FROM ${PART} AS p JOIN ${DOCUMENT} AS d ON d.document = p.document
            WHERE p.address_norm = ${norm} AND p.capture IS NOT NULL AND p.fetched_by IS NOT NULL
              AND p.signed_in = 0 AND p.unprotected = 0 AND d.limited = 0 AND p.document <> ${document}
            ORDER BY p.fetched_at DESC LIMIT 50`,
      )
      .map((row) => rowOf(PART, row))
      .filter((one) => one.fetched_by?.through.route === "publisher" && one.fetched_at !== null);
    const [row] = rows;
    if (row?.capture == null || row.fetched_at === null || !isHeld(state, row.capture)) return null;
    if (limitsOf(state, row.document) !== null) return null;
    const documents = new Set(rows.filter((one) => one.capture === row.capture).map((one) => one.document)).size;
    const known = { ...knownAs(row), documents, lastFetched: row.fetched_at, lastFetchedBy: null };
    return reuseDecision(step.reference, known, { now: state.now() }).reuse ? { row, known } : null;
  }

  // ---- asking ----

  /** Asks for the part this call is at. It leaves the part as long as the page itself is asked for, or visited, whose
   *  failures are not the part's. */
  private async ask(step: FetchStep): Promise<Taken> {
    const { state, ctx, how } = this.on;
    this.visits = 0;
    const bounds = { mostBytes: captureLimits.partBytes, answerWithinMs: ANSWER_MS };
    for (;;) {
      const visit = this.standing()?.visit ?? null;
      if (visit === null) {
        const anew = await this.withPage(step, () => this.visitAnew());
        if (anew !== null) return anew;
        continue;
      }
      const served = await fetchPart(state.given.fetching, ctx, how.order, visit, this.plan, bounds);
      if (served.ok) {
        how.answered();
        return this.serve(step, served.value);
      }
      const { code } = served;
      if (code === "visit_over") {
        const over = await this.withPage(step, () => this.reopen(visit));
        if (over !== null) return over;
        continue;
      }
      // Its own part was taken from the same plan, so this can't be, but where the fence has changed meanwhile.
      if (code === "no_part_left") return later(null);
      if (code === "address_malformed" || code === "address_not_https" || code === "address_not_public")
        return this.lose(step, code);
      if (code === ENDED_IN_USE) how.answered();
      return this.refused(step, served as FetchRefusal);
    }
  }

  private async serve(
    step: FetchStep,
    { through, observed, made, body }: Extract<Awaited<ReturnType<typeof fetchPart>>, { ok: true }>["value"],
  ): Promise<Taken> {
    const { state } = this.on;
    const read = await wholeOf(body);
    if (!read.ok)
      return read.code === "browser_down"
        ? this.refused(step, read)
        : this.lose(step, read.code === "body_too_large" ? "too_large" : read.code, observed.status);
    const bytes = read.value;
    const kept = await putWhole(state, bytes);
    if (!kept.ok) return this.again(step, "store_away", 10 * MINUTE) ?? this.lose(step, kept.code);
    const { digest } = kept.value;
    const { status, mediaType, at, unprotected } = observed;
    const type = mediaType === null ? {} : { contentType: mediaType };
    const done = this.keep(step, {
      outcome: { outcome: "fetched", bytes, sha256: digest, status, ...type, fetchedAt: at },
      kept: kept.value,
      part: {
        capture: digest,
        bytes: bytes.length,
        media_type: mediaType,
        status,
        reused: false,
        unprotected,
        signed_in: made.signedInAs !== null,
        fetched_at: at,
        fetched_by: { through, observed, made },
        came_with: this.on.page?.at ?? null,
      },
    });
    // It was cleared before its row could name it.
    return done === "anew"
      ? (this.again(step, "store_away", 10 * MINUTE) ?? this.lose(step, "files_unavailable"))
      : done;
  }

  /** What stands in the way of asking at all, and says nothing of the part; `null` for what is an answer about it. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  private waits(refused: FetchRefusal): PartsWorked | null {
    const { state, how } = this.on;
    switch (refused.code) {
      case "host_held":
        return later(refused.until);
      case "browser_full":
        return later(refused.until, "browser_full");
      case "browser_down": {
        const { fault } = refused;
        if (fault === "stopped") return null;
        const lasts = fault === "absent" || fault === "not_installed" || fault === "other_build";
        return later(state.later(lasts ? HOUR : 10 * MINUTE), "browser_down");
      }
      case "sign_in_asked":
        return how.order.signIn === null ? null : { parts: "needs_login" };
      default:
        return ofTheOrder(refused.code) ? { parts: "refused", code: refused.code } : null;
    }
  }
  private async refused(step: FetchStep, refused: FetchRefusal): Promise<Taken> {
    const waits = this.waits(refused);
    if (waits !== null) return waits;
    switch (refused.code) {
      // It stopped at this very part, which is asked for so three times in all.
      case "browser_down":
        return this.again(step, "browser_stopped", 10 * MINUTE, "browser_down") ?? this.lose(step, refused.code);
      case "source_refused":
        return this.lose(step, null, refused.status);
      case "sign_in_asked":
        return this.lose(step, null);
      case "source_failed":
        return this.lose(step, refused.code, refused.status);
      case "body_too_large":
        return this.lose(step, "too_large");
      default:
        return this.lose(step, refused.code);
    }
  }
  /** Counts what went wrong with a part, and puts the rest off; `null` the last time, when the call is at it still. */
  private again(
    step: FetchStep,
    event: "browser_stopped" | "store_away",
    milliseconds: number,
    browser: C.GoingOn["browser"] = null,
  ): Taken | null {
    const { state } = this.on;
    let last = false;
    const landed = this.landOf(step, (tx) => {
      last = this.partHappens(tx, event, {}).to === "same";
    });
    if (landed !== "landed") return landed === "over" ? DONE : "settled";
    return last ? null : later(state.later(milliseconds), browser);
  }

  // ---- the visit ----

  /** Has the page asked for or visited while this call is at no part, and then takes the part up again; `null` where
   *  both were done. */
  private async withPage(step: FetchStep, asks: () => Promise<Taken | null>): Promise<Taken | null> {
    this.leaves("put_down");
    const stands = await asks();
    if (stands !== null) return stands;
    const at = this.take(step);
    if (at === "on") return null;
    return at === "settled" ? at : at === "over" ? DONE : later(at.until);
  }

  /** Takes the visit up again; `null` where that was done. */
  private async reopen(visit: Visit): Promise<Taken | null> {
    const { state, ctx, how } = this.on;
    this.visits += 1;
    if (this.visits > VISITS_MOST) throw new TypeError("capture: a page's visit is over as soon as it is opened");
    const opened = await openVisit(state.given.fetching, ctx, how.order, visit);
    if (opened.ok) return this.happens("page_reopened", { visit: opened.value }) ? null : DONE;
    if (opened.code === "visit_over") return this.visitAnew();
    return this.pageRefused(opened);
  }
  /** Asks for the page itself again, for a visit alone: the one there was is of a member who left, or is no longer
   *  known. Where it can't be asked for any more, neither can its parts by this request, which is done. Its parts are then as the source serves them now; those of an archive's copy must be of the same copy. */
  private async visitAnew(): Promise<Taken | null> {
    const { state, ctx, how, page } = this.on;
    const archives = this.standing()?.archives ?? null;
    const asked = await fetchAddress(state.given.fetching, ctx, how.order, {
      routes: "any",
      ...(archives === null ? {} : { archive: archives }),
      mostBytes: LARGEST_FILE,
      answerWithinMs: ANSWER_MS,
      unlessChanged: null,
      from: null,
    });
    if (!asked.ok) {
      if (asked.code === ENDED_IN_USE) how.answered();
      return this.pageRefused(asked);
    }
    if (asked.value.answer !== "served") return DONE;
    const { through, visit, body } = asked.value;
    await body.stop();
    how.answered();
    const was = page?.transport?.through ?? null;
    const same =
      was === null || through.route !== "archive" || was.route !== "archive"
        ? through.route === was?.route
        : through.archive === was.archive && through.archivedAt === was.archivedAt;
    if (!same) return DONE;
    // The page came, so what went wrong as it was asked for before is not added to.
    return this.happens("page_came", { visit }) ? null : DONE;
  }
  private pageRefused(refused: FetchRefusal): Taken {
    const waits = this.waits(refused);
    if (waits !== null) return waits;
    if (refused.code !== "source_failed" && refused.code !== "browser_down") return DONE;
    const row = this.standing();
    if (row === null || !this.happens("page_failed", {}) || isLast(row, "page")) return DONE;
    return later(this.on.state.later(HOUR), refused.code === "browser_down" ? refused.code : null);
  }
}

/** Reads a body to its end; what is left of one that isn't read so is stopped. */
async function wholeOf(
  body: Body,
): Promise<Outcome<Uint8Array, never> | Extract<Awaited<ReturnType<Body["next"]>>, { readonly ok: false }>> {
  const pieces: Uint8Array[] = [];
  let ended = false;
  try {
    for (;;) {
      const next = await body.next();
      if (!next.ok) return next;
      if (next.value === null) break;
      pieces.push(next.value);
    }
    ended = true;
  } finally {
    if (!ended) await body.stop();
  }
  const whole = new Uint8Array(pieces.reduce((size, one) => size + one.length, 0));
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  return accept(whole);
}
