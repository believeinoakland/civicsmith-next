// The acts by which an address is captured: named by a member now or for later, asked for by the assistant's run, or
// ordered by another package's act; and those by which a request is gone on with, stopped or taken over.
import { keepBrowser, type OrderCode, readPublicAddress, type SignIn } from "@civicsmith/intake-fetch";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  CaptureOutcome,
  CaptureRequest,
  CaptureRequestId,
  Capturing,
  PageAs,
  Purpose,
  PurposeUnknown,
  RequestStanding,
  RequestUnknown,
  RunMissing,
  StandingOrder,
  Weighing,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { advance, deriveSoon, filesOf, type Work } from "./advance.ts";
import { CAPTURE_REQUEST_ID } from "./ids.ts";
import { forRequest, nameFiles, TERM_MS, unname } from "./keep.ts";
import { accept, refuse } from "./outcome.ts";
import { outcomeOf } from "./outcomes.ts";
import { giveUpParts } from "./parts.ts";
import {
  type Asked,
  endRequest,
  isMembersOwn,
  isOpen,
  isPaused,
  judged,
  makeRequest,
  orderFor,
  requestRow,
  requestTold,
  seenRequest,
} from "./requests.ts";
import { mustBePresent, runMember, seesPurpose } from "./sight.ts";
import { CaptureState, runIn } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { json, jsonOrNull, written } from "./values.ts";

const DAY = 86_400_000;
/** How long an answer waits for a capture before it goes on by itself. */
const ANSWER_MS = 8_000;
/** How long a call goes on with what must be asked signed in: as long as a call may run. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
const SIGNED_MS = 10 * 60_000;

type Address = "address_malformed" | "address_not_https" | "address_not_public";

type Named = {
  readonly address: string;
  readonly page: PageAs;
  readonly weighing: Weighing;
  readonly purpose: Purpose;
  readonly archiveSave: string;
};

const told = (state: CaptureState, ctx: CallContext, request: string): CaptureRequest =>
  requestTold(state, ctx, requestRow(state, request) as Row);

/** Captures an address there and then, as the member's own act. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export async function captureNow(
  state: CaptureState,
  ctx: CallContext,
  given: Named & { readonly signIn: SignIn | null },
): Promise<Outcome<CaptureOutcome, Address | PurposeUnknown | OrderCode>> {
  const address = readPublicAddress(given.address);
  if (!address.ok) return address;
  if (!seesPurpose(state, ctx, given.purpose)) return refuse("purpose_unknown");
  const { signIn } = given;
  const mark = state.drawn();
  const asked: Asked = {
    ...given,
    address: address.value,
    by: "member",
    member: ctx.caller,
    begun: true,
    signed: signIn !== null,
    look: null,
  };
  const request = state.write(ctx.caller, (tx) => makeRequest(state, tx, asked, mark));
  // A call the platform ends leaves its work to the alarm, once its claim has expired.
  await state.arm();
  const until = state.now() + (signIn === null ? ANSWER_MS : SIGNED_MS);
  const refused = await advance(state, ctx, request, mark, { until, signIn, thereAndThen: true, inCall: true });
  if (refused !== null && !staysHeld(state, request)) {
    unmake(state, request);
    return refuse(refused);
  }
  return accept(outcomeOf(state, ctx, request));
}

/** Takes back a request nothing was sent for. */
const unmake = (state: CaptureState, request: string): void =>
  state.write(null, (tx) => {
    unname(tx, forRequest(request));
    runIn(tx, sql`DELETE FROM ${REQUEST} WHERE request = ${request}`);
  });

/** Whether a call that was refused had brought its document in first: a page filed before its parts were refused stays,
 *  and what is left of its request waits for a login that is let out. */
function staysHeld(state: CaptureState, request: string): boolean {
  const document = requestRow(state, request)?.document ?? null;
  if (document === null) return false;
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET state = 'needs_login', due = NULL, mark = NULL, until_ms = NULL, browser_said = NULL, stood_at = ${state.instant()}, answered = 1 WHERE request = ${request} AND work IS NOT NULL`,
    );
    deriveSoon(state, tx, String(document));
  });
  return true;
}

// canon:y550ez — Add
export async function askLater(
  state: CaptureState,
  ctx: CallContext,
  given: Named,
): Promise<Outcome<CaptureRequest, Address | PurposeUnknown | OrderCode>> {
  const address = readPublicAddress(given.address);
  if (!address.ok) return address;
  if (!seesPurpose(state, ctx, given.purpose)) return refuse("purpose_unknown");
  keepBrowser(state.given.fetching, ctx);
  const asked: Asked = {
    ...given,
    address: address.value,
    by: "member",
    member: ctx.caller,
    begun: false,
    signed: false,
    look: null,
  };
  const made = makeJudged(state, ctx, asked);
  if (!made.ok) return made;
  return accept(told(state, ctx, made.value));
}

/** Makes a request in one commit with the judgment of its order, so that one that could never be fetched leaves
 *  nothing. */
const makeJudged = (state: CaptureState, ctx: CallContext, asked: Asked): Outcome<CaptureRequestId, OrderCode> =>
  state.commit(ctx.caller, (tx) => {
    const request = makeRequest(state, tx, asked, null);
    const may = judged(state, ctx, orderFor(requestRow(state, request) as Row, null, false));
    return may.ok ? accept(request) : may;
  });

/** Records a run's request, or finds the one it made of the address already; with a login its member told it to use,
 *  the source is asked in this very call. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function askForRun(
  state: CaptureState,
  ctx: CallContext,
  given: { readonly address: string; readonly page: PageAs; readonly signIn: SignIn | null },
): Promise<Outcome<CaptureRequest, RunMissing | Address | OrderCode>> {
  if (ctx.run === null) return refuse("run_missing");
  const address = readPublicAddress(given.address);
  if (!address.ok) return address;
  const run = String(ctx.run.id);
  const { signIn } = given;
  const held = state.row(
    sql`SELECT * FROM ${REQUEST} WHERE run = ${run} AND address_key = ${keyOf(address.value)} AND address_cut = 0 AND state NOT IN ('withdrawn', 'expired') ORDER BY seq DESC LIMIT 1`,
  );
  let request = held === null ? null : String(held.request);
  if (request === null) {
    const { context } = ctx.run;
    const asked: Asked = {
      address: address.value,
      page: given.page,
      weighing: null,
      purpose: {
        question: context.kind === "question" ? context.item : null,
        project: context.kind === "project" ? context.item : null,
      },
      archiveSave: "team_setting",
      begun: false,
      signed: signIn !== null,
      look: null,
      by: "run",
      run,
      member: runMember(state, ctx, run),
    };
    const made = makeJudged(state, ctx, asked);
    if (!made.ok) return made;
    request = made.value;
  }
  // One whose document is held whole, or whose bytes only wait to be filed, asks the source nothing more; and the parts
  // of a page that came publicly go on publicly, so that nothing the source serves a login alone reads as public.
  const left = jsonOrNull<Work>(requestRow(state, request)?.work);
  const done =
    held !== null && (held.state === "captured" ? left === null || Number(held.signed) === 0 : left?.stage === "file");
  if (signIn !== null && !done) {
    const refused = await goOnSigned(state, ctx, request, signIn);
    if (refused !== null) {
      if (held === null) unmake(state, request);
      return refuse(refused);
    }
  }
  return accept(told(state, ctx, request));
}

/** Goes on with a request in this call, signed in. Where the order is refused the request stands as it did, but for the
 *  document and the parts that came first, and for the sign-ins its source was asked through by then. */
async function goOnSigned(
  state: CaptureState,
  ctx: CallContext,
  request: string,
  signIn: SignIn,
): Promise<OrderCode | null> {
  const before = requestRow(state, request) as Row;
  const mark = state.drawn();
  state.write(ctx.caller, (tx) => reopen(state, request, tx, { signed: true, mark, work: leftFor(before, signIn) }));
  await state.arm();
  const going = { until: state.now() + SIGNED_MS, signIn, thereAndThen: false, inCall: true };
  const refused = await advance(state, ctx, request, mark, going);
  if (refused === null || (before.document === null && staysHeld(state, request))) return null;
  const work = before.document === null ? before.work : requestRow(state, request)?.work;
  state.write(null, (tx) => {
    nameFiles(tx, forRequest(request), work === null || work === undefined ? [] : filesOf(json<Work>(work)));
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET state = ${before.state ?? null}, work = ${work ?? null}, expires = ${before.expires ?? null}, signed = ${before.signed ?? null}, refusal = ${before.refusal ?? null}, tries = ${before.tries ?? null}, due = ${before.due ?? null}, mark = ${before.mark ?? null}, answered = ${before.answered ?? null}, stood_at = ${before.stood_at ?? null}, browser_said = ${before.browser_said ?? null} WHERE request = ${request}`,
    );
  });
  return refused;
}

/** What is left of a request that goes on signed in: where its document came publicly, or from another place, it is
 *  asked for anew, so that one capture is never part public and part signed in. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
function leftFor(row: Row, { place }: SignIn): Work | null {
  const work = jsonOrNull<Work>(row.work);
  if (work?.stage === "fetch" && Number(row.signed) === 0) return { stage: "fetch" };
  if (work?.stage !== "render") return work;
  const from = work.found.place;
  return from?.site === place.site && from.whose === place.whose ? work : { stage: "fetch" };
}

/** Puts a request to work again: from where it stood, or from the start where it brought nothing. How it ended before
 *  is told until it ends again (`endRequest`), and a run's that brought nothing expires a day on once more. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
function reopen(
  state: CaptureState,
  request: string,
  tx: Parameters<typeof runIn>[0],
  how: { readonly signed: boolean; readonly mark: string | null; readonly work: Work | null },
): void {
  const due = how.mark === null ? state.now() : state.now() + TERM_MS;
  runIn(
    tx,
    sql`UPDATE ${REQUEST} SET state = CASE WHEN document IS NULL THEN 'waiting' ELSE 'captured' END, work = ${written(how.work ?? { stage: "fetch" })}, signed = ${how.signed ? 1 : 0}, refusal = NULL, until_ms = NULL, browser_said = NULL, tries = 0, due = ${due}, mark = ${how.mark}, answered = 0, stood_at = NULL, expires = CASE WHEN asker = 'run' AND document IS NULL THEN coalesce(expires, ${state.now() + DAY}) ELSE expires END WHERE request = ${request}`,
  );
}

type RetryCode = RequestUnknown | RequestStanding | OrderCode;

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function retry(
  state: CaptureState,
  ctx: CallContext,
  request: string,
  signIn: SignIn | null,
): Promise<Outcome<CaptureRequest, RetryCode>> {
  const seen = seenRequest(state, ctx, request);
  if (!seen.ok) return seen;
  const row = seen.value;
  const waits = row.state === "needs_login";
  if (!isMembersOwn(state, ctx, row) || Number(row.address_cut) === 1) return refuse("request_standing");
  if (!waits && row.state !== "refused") return refuse("request_standing");
  if (waits && signIn === null) return refuse("request_standing");
  if (signIn !== null) {
    const refused = await goOnSigned(state, ctx, request, signIn);
    if (refused !== null) return refuse(refused);
  } else {
    keepBrowser(state.given.fetching, ctx);
    const again = state.commit(ctx.caller, (tx): Outcome<true, OrderCode> => {
      reopen(state, request, tx, { signed: false, mark: null, work: jsonOrNull<Work>(row.work) });
      const may = judged(state, ctx, orderFor(requestRow(state, request) as Row, null, false));
      return may.ok ? accept(true) : may;
    });
    if (!again.ok) return again;
  }
  return accept(told(state, ctx, request));
}

/** Stops what a request has not done. What it captured stays, and says what is missing. */
// canon:nnapet — The store is accretive
export function withdraw(
  state: CaptureState,
  ctx: CallContext,
  request: string,
): Outcome<CaptureRequest, RequestUnknown | RequestStanding> {
  const seen = seenRequest(state, ctx, request);
  if (!seen.ok) return seen;
  const row = seen.value;
  const theirs =
    isMembersOwn(state, ctx, row) || (row.asker === "run" && runMember(state, ctx, String(row.run)) === ctx.caller);
  if (!theirs || !isOpen(state, row) || (row.state === "captured" && row.work === null))
    return refuse("request_standing");
  const work = jsonOrNull<Work>(row.work);
  state.write(ctx.caller, (tx) => {
    if (work?.stage === "parts") giveUpParts(state, tx, work, "withdrawn");
    unname(tx, forRequest(request));
    endRequest(state, tx, request, "withdrawn", { inCall: true });
  });
  return accept(told(state, ctx, request));
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeOver(
  state: CaptureState,
  ctx: CallContext,
  request: string,
): Promise<Outcome<CaptureRequest, RequestUnknown | RequestStanding | OrderCode>> {
  const seen = seenRequest(state, ctx, request);
  if (!seen.ok) return seen;
  if (seen.value.asker !== "member" || !isPaused(state, seen.value)) return refuse("request_standing");
  keepBrowser(state.given.fetching, ctx);
  const taken = state.commit(ctx.caller, (tx): Outcome<true, OrderCode> => {
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET member = ${ctx.caller}, begun = 0, state = CASE WHEN state = 'paused' THEN 'waiting' ELSE state END, due = CASE WHEN signed = 1 THEN NULL ELSE ${state.now()} END, mark = NULL, until_ms = NULL, browser_said = NULL WHERE request = ${request}`,
    );
    const may = judged(state, ctx, orderFor(requestRow(state, request) as Row, null, false));
    return may.ok ? accept(true) : may;
  });
  if (!taken.ok) return taken;
  return accept(told(state, ctx, request));
}

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export async function captureUnder(
  capturing: Capturing,
  ctx: CallContext,
  order: StandingOrder,
): Promise<Outcome<CaptureOutcome, Address | OrderCode>> {
  mustBePresent(ctx);
  const state = CaptureState.of(capturing);
  const address = readPublicAddress(order.address);
  if (!address.ok) return address;
  const { directedBy } = order;
  if (directedBy.kind === "request" && parseId(CAPTURE_REQUEST_ID, directedBy.act).ok)
    return refuse("act_not_in_force");
  const may = judged(state, ctx, { address: address.value, directedBy, signIn: null });
  if (!may.ok) return may;
  const mark = state.drawn();
  const asked: Asked = {
    address: address.value,
    page: order.page,
    weighing: order.weighing,
    purpose: order.purpose,
    archiveSave: order.archiveSave,
    begun: false,
    signed: false,
    look: order.look,
    takes: { formats: order.formats, archives: order.archives },
    by: "act",
    act: directedBy,
  };
  const request = state.write(ctx.caller, (tx) => makeRequest(state, tx, asked, mark));
  // A call the platform ends leaves its work to the alarm, once its claim has expired.
  await state.arm();
  const until = state.now() + ANSWER_MS;
  await advance(state, ctx, request, mark, { until, signIn: null, thereAndThen: false, inCall: false });
  await state.arm();
  const row = requestRow(state, request);
  const refusal = jsonOrNull<unknown>(row?.refusal ?? null);
  // What could not be sent at all is the order's own refusal, and leaves no request.
  if (typeof refusal === "string") {
    unmake(state, request);
    return refuse(refusal as OrderCode);
  }
  return accept(outcomeOf(state, ctx, request));
}
