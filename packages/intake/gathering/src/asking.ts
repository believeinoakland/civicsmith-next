// Asking for captures: an address there and then or for later, by a member, an assistant's run or an act that another
// package keeps; and what its asker does of a request that stands.
import { armCapture, judgeFiling, type Purpose } from "@civicsmith/intake-capture";
import { letFilesGo } from "@civicsmith/intake-captured-files";
import {
  type AddressCode,
  judgeOrder,
  keepBrowser,
  type OrderCode,
  type PublicAddress,
  readPublicAddress,
  type SignIn,
} from "@civicsmith/intake-fetch";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expunge, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Call, orderOf } from "./attempt.ts";
import { type AnswerOf, type ArgsOf, CAPTURE_REQUEST_ID } from "./declare.ts";
import { PLAIN } from "./filing.ts";
import { lookEnded } from "./looked.ts";
import { nothing } from "./nothing.ts";
import { giveUpParts, wholeness } from "./pages.ts";
import {
  type Asked,
  afresh,
  come,
  heldFor,
  hold,
  hostOf,
  isOpen,
  isSame,
  newRequest,
  type Request,
  requestOf,
  requestsOf,
  work,
  write,
} from "./requests.ts";
import { actRefused, rowsIn, State, sessionRefused } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { pausedFor, tell, theirs } from "./told.ts";
import { accept, only, refuse } from "./values.ts";
import { end, noteCutOff, take, type Worked, workAt } from "./working.ts";

const DAY = 24 * 60 * 60_000;
/** How long an answer waits for what it asked: seconds where the rest can go on by itself; and where it can't, being
 *  asked for signed in, for as long as a call may well run. */
const WAITS = { short: 10_000, long: 10 * 60_000 } as const;

const NO_ACT = { member: null, run: null, act: null, look: null, formats: null, archives: null, place: null } as const;
const NO_PURPOSE = PLAIN.purpose;

/** Whether an address carries a user name or a password within another address in it, however often that is escaped. In
 *  its query an address ends where its parameter does. */
const carriesLogin = (address: string): boolean =>
  address
    .split(/[?#]/)
    .flatMap((part, at) => (at === 0 ? part : part.split("&")))
    .some(holdsLogin);
function holdsLogin(piece: string): boolean {
  let text = piece;
  for (;;) {
    if (/[a-z][a-z0-9+.-]*:\/\/[^/?#\s]*@/i.test(text)) return true;
    const plain = text.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) => {
      try {
        return decodeURIComponent(escaped);
      } catch {
        return " ";
      }
    });
    if (plain === text) return false;
    text = plain;
  }
}
/** An address from outside as one that may be asked for. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
function addressOf(given: string): Outcome<PublicAddress, AddressCode> {
  const address = readPublicAddress(given);
  return address.ok && carriesLogin(address.value) ? refuse("address_not_public") : address;
}

/** Judges an address and what its capture is for as the filing of it will be, in the member's own call. */
function filingRefused(state: State, ctx: CallContext, address: PublicAddress, purpose: Purpose) {
  const fetch = {
    retrievedFrom: address,
    onBehalfOf: ctx.caller,
    directedBy: { directed: "none" },
    signedInAs: null,
  } as const;
  const locator = { locator: "address", address } as const;
  const servedBy = hostOf(address);
  const observed = { route: "direct", locator, fetch, servedBy, hostAlone: true, otherOrigins: [] } as const;
  const judged = judgeFiling(state.given.captureHold, ctx, { ...PLAIN, observed, purpose });
  if (judged.ok) return null;
  // Of all that is stated here, only the address can be what no receipt could state.
  if (judged.code === "observation_malformed") return "address_not_public";
  return only(judged, ["purpose_unknown"], "what is to be captured").code;
}

/** What a member asks for as their own act. */
const byMember = (
  ctx: CallContext,
  args: Omit<ArgsOf<typeof C.askForCapture>, "address">,
  address: PublicAddress,
): Asked => ({
  ...NO_ACT,
  address,
  by: "member",
  member: ctx.caller,
  page: args.page,
  weighing: args.weighing,
  purpose: args.purpose,
  archiveSave: args.archiveSave,
  expires: null,
});

// ---- there and then ----

/** Works at a request in this very call, and answers how it stands after. Where nothing was asked, as the order can't be
 *  carried out, it is put back to what it was before: to `before`, or to no request at all. */
async function here(
  state: State,
  ctx: CallContext,
  how: { readonly signIn: SignIn | null; readonly isNamed: boolean },
  takeUp: (tx: Transaction) => Outcome<{ readonly r: Request; readonly before: Request | null }, string>,
) {
  const isShort = how.signIn === null;
  const taken = state.transact(ctx, (tx) => {
    const up = takeUp(tx);
    if (!up.ok) return up;
    const { r, before } = up.value;
    take(state, tx, r, isShort);
    return accept({ r: { ...r, held: heldFor(r) }, before });
  });
  if (!taken.ok) return taken;
  const { r, before } = taken.value;
  const call: Call = { ctx, ...how, stop: state.now() + WAITS[isShort ? "short" : "long"], isShort };
  const worked = await workAt(state, call, r);
  if (worked.isUnasked) state.transact(ctx, (tx) => accept(undo(state, tx, r, before)));
  await armCapture(state.given.capturing);
  return accept({ worked, r: requestOf(state.rows, r.request) });
}
function undo(state: State, tx: Transaction, taken: Request, before: Request | null): void {
  const now = requestOf(rowsIn(tx), taken.request);
  if (now === null || now.state !== "working" || now.until !== taken.until) return;
  if (before !== null) return write(tx, { ...before, looks: now.looks });
  rowsIn(tx)(sql`DELETE FROM ${REQUEST} WHERE request = ${taken.request}`);
}

/** How a capture came out, as the act that asked for it is answered. */
function outcomeOf({ filed, refused }: Worked, r: Request | null): Outcome<C.CaptureOutcome, OrderCode> {
  if (filed !== null) return accept(filed);
  if (r?.state === "refused" && r.refusal !== null)
    return typeof r.refusal === "string" ? refuse(r.refusal) : accept(r.refusal);
  if (r === null || !isOpen(r)) {
    if (refused !== null) return refuse(refused);
    // Its asker withdrew it in another call, or it was removed, while this one was at it.
    return accept(nothing("capture_unfinished"));
  }
  const { request, state, until, browser, doing } = r;
  const isLater = state === "paused" || (state === "waiting" && until !== null && until > r.since);
  const at = state === "needs_login" ? state : isLater ? "waiting" : doing;
  const waits = isLater || state === "needs_login" ? until : null;
  return accept({ outcome: "going_on", request, doing: at, until: waits, browser });
}

// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export async function captureRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.captureAddress>,
): Promise<AnswerOf<typeof C.captureAddress>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const address = addressOf(args.address);
  if (!address.ok) return address;
  const unfit = filingRefused(state, ctx, address.value, args.purpose);
  if (unfit !== null) return refuse(unfit);
  const { signIn } = args;
  const order = { address: address.value, directedBy: { directed: "none" }, signIn } as const;
  const judged = judgeOrder(state.given.fetching, ctx, order);
  if (!judged.ok) return judged;
  const done = await here(state, ctx, { signIn, isNamed: true }, (tx) => {
    const place = signIn?.place ?? null;
    return accept({ r: newRequest(state, tx, { ...byMember(ctx, args, address.value), place }), before: null });
  });
  if (!done.ok) throw new TypeError("gathering: a new request was refused");
  return outcomeOf(done.value.worked, done.value.r);
}

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const captureUnder: typeof C.captureUnder = async (handle, ctx, order) => {
  const state = State.of(handle);
  const { directedBy } = order;
  if (directedBy.kind === "request" && parseId(CAPTURE_REQUEST_ID, directedBy.act).ok)
    throw new TypeError("gathering: a standing order is under a request of this package's own");
  const address = addressOf(order.address);
  if (!address.ok) return address;
  const { fetching } = state.given;
  const judged = judgeOrder(fetching, ctx, { address: address.value, directedBy, signIn: null });
  if (!judged.ok) return judged;
  const { look, page, weighing, purpose, archiveSave, formats, archives } = order;
  const asked = { look, page, weighing, purpose, archiveSave, formats, archives, act: directedBy } as const;
  // One of the act's that is on its way already, or waits its turn, is not asked for a second time.
  const [standing] = requestsOf(
    state.rows(
      sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'act' AND act = ${directedBy.act} AND act_kind = ${directedBy.kind} AND address = ${address.value} AND state IN ('waiting', 'working', 'paused') ORDER BY n DESC LIMIT 1`,
    ),
  );
  if (standing !== undefined && standing.state !== "paused")
    return outcomeOf({ filed: null, refused: null, isUnasked: false }, standing);
  const done = await here(state, ctx, { signIn: null, isNamed: false }, (tx) => {
    const paused = standing === undefined ? null : requestOf(rowsIn(tx), standing.request);
    if (paused?.state === "paused" && paused.document === null) {
      const before = { ...paused };
      come(state, tx, paused, "waiting", state.instant());
      return accept({ r: paused, before });
    }
    const r = newRequest(state, tx, { ...NO_ACT, ...asked, address: address.value, by: "act", expires: null });
    return accept({ r, before: null });
  });
  if (!done.ok) throw new TypeError("gathering: a new request was refused");
  return outcomeOf(done.value.worked, done.value.r);
};

// ---- for later ----

/** Writes a request that waits its turn, where its order would be carried out now. */
const ask = (state: State, ctx: CallContext, asked: Asked): Outcome<Request, OrderCode> =>
  state.transact(ctx, (tx) => {
    const r = newRequest(state, tx, asked);
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn: null, isNamed: false }));
    return judged.ok ? accept(r) : judged;
  });

// canon:q719ej — Standing intent
export async function askRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.askForCapture>,
): Promise<AnswerOf<typeof C.askForCapture>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const address = addressOf(args.address);
  if (!address.ok) return address;
  const unfit = filingRefused(state, ctx, address.value, args.purpose);
  if (unfit !== null) return refuse(unfit);
  keepBrowser(state.given.fetching, ctx);
  const made = ask(state, ctx, byMember(ctx, args, address.value));
  if (!made.ok) return made;
  await armCapture(state.given.capturing);
  return accept(tell(state, ctx, made.value));
}

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
export async function requestRun(
  state: State,
  ctx: CallContext,
  { address: given, page, signIn }: ArgsOf<typeof C.requestCapture>,
): Promise<AnswerOf<typeof C.requestCapture>> {
  const run = ctx.run?.id ?? null;
  if (run === null) return refuse("run_missing");
  const address = addressOf(given);
  if (!address.ok) return address;
  const [held] = requestsOf(state.rows(sql`SELECT * FROM ${REQUEST} WHERE run = ${run} ORDER BY n DESC`)).filter((r) =>
    isSame(r.address, address.value),
  );
  const asked: Asked = {
    ...NO_ACT,
    address: address.value,
    by: "run",
    run,
    page,
    weighing: null,
    purpose: NO_PURPOSE,
    archiveSave: "team_setting",
    // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
    expires: state.from(DAY),
  };
  if (held !== undefined && (signIn === null || !takesLogin(held))) return accept(tell(state, ctx, held));
  if (signIn === null) {
    const made = ask(state, ctx, asked);
    if (!made.ok) return made;
    await armCapture(state.given.capturing);
    return accept(tell(state, ctx, made.value));
  }
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  const done = await here(state, ctx, { signIn, isNamed: false }, (tx) => {
    const now = held === undefined ? null : requestOf(rowsIn(tx), held.request);
    const before = now === null ? null : { ...now };
    const r = now ?? newRequest(state, tx, asked);
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn, isNamed: false }));
    if (!judged.ok) return judged;
    // The system's own call at it is at it no more.
    if (r.state === "working") noteCutOff(state, r);
    // What was coming publicly is asked for anew, and let go once the source was asked.
    if (r.place === null) Object.assign(r, { held: r.held === null ? null : { ...r.held, isOver: true }, visit: null });
    goOnWith(r, signIn);
    // Its run waits for it again, for a day from now, and is told again as it ends.
    if (r.state === "refused") r.expires = asked.expires;
    if (r.document === null) r.ended = null;
    return accept({ r, before });
  });
  if (!done.ok) return done as Outcome<never, OrderCode>;
  const { worked, r } = done.value;
  if (worked.isUnasked && worked.refused !== null) return refuse(worked.refused);
  return r === null ? refuse("act_not_in_force") : accept(tell(state, ctx, r));
}
/** Whether a request of a run goes on by a login: one that is still to bring its document in, or that waits for one.
 *  What a signed-in call brought, and the system is about to file, needs none; nor does what such a call is still at. */
const takesLogin = (r: Request): boolean =>
  r.state === "needs_login" ||
  r.state === "refused" ||
  (r.state === "waiting" && r.document === null && r.held?.held !== "ready") ||
  (r.state === "working" && r.document === null && r.place === null);

const goOnWith = (r: Request, signIn: SignIn | null): void => {
  afresh(r);
  r.place = signIn?.place ?? null;
};
/** Lets go what a request holds, and the leave its page was served with. */
function drop(state: State, tx: Transaction, r: Request): void {
  hold(state, tx, r, null);
  r.visit = null;
}

// ---- what is done of a request that stands ----

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function retryRun(
  state: State,
  ctx: CallContext,
  { request, signIn }: ArgsOf<typeof C.retryCaptureRequest>,
): Promise<AnswerOf<typeof C.retryCaptureRequest>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  /** The request, taken up again, where this act fits it. */
  const again = (tx: Transaction) => {
    const r = requestOf(rowsIn(tx), request);
    if (r?.by !== "member" || r.member !== ctx.caller) return refuse("request_unknown");
    const isFit = r.state === "refused" || (r.state === "needs_login" && signIn !== null);
    if (!isFit || r.isCut) return refuse("request_standing");
    const before = { ...r };
    if (signIn === null) drop(state, tx, r);
    goOnWith(r, signIn);
    come(state, tx, r, "waiting", state.instant());
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn, isNamed: false }));
    return judged.ok ? accept({ r, before }) : judged;
  };
  if (signIn === null) {
    keepBrowser(state.given.fetching, ctx);
    const waiting = state.transact(ctx, again);
    if (!waiting.ok) return waiting;
    await armCapture(state.given.capturing);
    return accept(tell(state, ctx, waiting.value.r));
  }
  const done = await here(state, ctx, { signIn, isNamed: false }, again);
  if (!done.ok) return done as Outcome<never, "request_unknown" | "request_standing" | OrderCode>;
  const { worked, r } = done.value;
  if (worked.isUnasked && worked.refused !== null) return refuse(worked.refused);
  return r === null ? refuse("request_unknown") : accept(tell(state, ctx, r));
}

/** Whether something of a request is still to be done that its asker can stop: an archive's files are cut whatever
 *  becomes of it. */
const isUndone = (tx: Transaction, r: Request): boolean =>
  isOpen(r) ||
  (r.state === "captured" && r.document !== null && (wholeness(rowsIn(tx), r.document)?.outstanding ?? 0) > 0);

// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export async function withdrawRun(
  state: State,
  ctx: CallContext,
  { request }: ArgsOf<typeof C.withdrawCaptureRequest>,
): Promise<AnswerOf<typeof C.withdrawCaptureRequest>> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const done = state.transact(ctx, (tx) => {
    const r = theirs(state, rowsIn(tx), ctx, request);
    if (r === null) return refuse("request_unknown");
    if (!isUndone(tx, r)) return refuse("request_standing");
    end(state, tx, ctx, r, "withdrawn");
    return accept(r);
  });
  if (!done.ok) return done;
  await armCapture(state.given.capturing);
  return accept(tell(state, ctx, done.value));
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeOverRun(
  state: State,
  ctx: CallContext,
  { request }: ArgsOf<typeof C.takeOverCaptureRequest>,
): Promise<AnswerOf<typeof C.takeOverCaptureRequest>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx) => {
    const r = pausedFor(state, rowsIn(tx), ctx, request);
    if (r === null)
      return refuse(theirs(state, rowsIn(tx), ctx, request) === null ? "request_unknown" : "request_standing");
    if (!isUndone(tx, r)) return refuse("request_standing");
    // What was tried last was tried for the member who left, by a call that may be at it still.
    if (r.state === "working") noteCutOff(state, r);
    lookEnded(state, tx, ctx, r, null);
    drop(state, tx, r);
    afresh(r);
    r.firstMember ??= r.member;
    r.member = ctx.caller;
    // A sign-in is nobody's but its own member's. Where the document is in, what is left of its page needs one still.
    if (r.document === null) r.place = null;
    come(state, tx, r, "waiting", state.instant());
    const judged = judgeOrder(state.given.fetching, ctx, orderOf(r, { signIn: null, isNamed: false }));
    return judged.ok ? accept(r) : judged;
  });
  if (!done.ok) return done;
  await armCapture(state.given.capturing);
  return accept(tell(state, ctx, done.value));
}

// ---- for the packages that keep acts ----

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetRequestsUnder: typeof C.forgetRequestsUnder = (handle, open, { kind, act }, ground, by, held) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const rows = rowsIn(tx);
  const found = rows(
    sql`SELECT request, document FROM ${REQUEST} WHERE asked_by = 'act' AND act = ${act} AND act_kind = ${kind} ORDER BY n`,
  );
  for (const { request, document } of found) {
    // The first is refused before anything is written, and what one is refused for, all are.
    const left = expunge(tx, REQUEST, { request: String(request) }, ground, by, held);
    if (!left.ok)
      return only(left, ["ground_incomplete", "hold_in_place", "hold_unknown"], "the expunging of a request");
    letFilesGo(state.given.fileHold, tx, { work: work({ request: request as C.CaptureRequestId }) }, null);
    if (document !== null) giveUpParts(tx, String(document));
  }
  return accept(found.length);
};
