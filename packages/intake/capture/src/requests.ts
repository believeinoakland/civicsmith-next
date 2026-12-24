// Requests to capture an address: their rows, what each authorizes, how each is told, and how they end.
import {
  judgeOrder,
  type Mandate,
  type Order,
  type OrderCode,
  type PublicAddress,
  type SignIn,
  type SourcePlace,
} from "@civicsmith/intake-fetch";
import { keepDocumentPlace, type SignedInThrough } from "@civicsmith/intake-member-sign-ins";
import { type Id, type Instant, instantAt, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { DirectingAct } from "@civicsmith/kernel-provenance";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AskedBy,
  CaptureFeedPosition,
  CapturePage,
  CaptureRequest,
  CaptureRequestId,
  Capturing,
  NamedRequestReaders,
  NamedRequestsRegistered,
  NotCaptured,
  PageAs,
  PositionMalformed,
  Purpose,
  RequestState,
  RequestUnknown,
  RunReader,
  RunReaderRegistered,
  StandingOrder,
  Weighing,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { CAPTURE_REQUEST_ID } from "./ids.ts";
import { TERM_MS } from "./keep.ts";
import { nextNumber } from "./numbers.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ownSession, purposeTold, runMember, seenId, seesPurpose } from "./sight.ts";
import { CaptureState, idOf, runIn } from "./state.ts";
import { ARCHIVE, ENTRY, REQUEST, REQUEST_ENDED } from "./tables.ts";
import { jsonOrNull, numberOrNull, pageOf, textOrNull, written } from "./values.ts";

const DAY = 86_400_000;

/** A request as it is made. */
export type Asked = {
  readonly address: PublicAddress;
  readonly page: PageAs;
  readonly weighing: Weighing | null;
  readonly purpose: Purpose;
  readonly archiveSave: string;
  /** Whether its member's own call begins it, so that it only finishes what they asked for there. */
  readonly begun: boolean;
  readonly signed: boolean;
  readonly look: { readonly kind: string; readonly act: string } | null;
  /** What another package's act says of the formats it takes and of archives. */
  readonly takes?: Pick<StandingOrder, "formats" | "archives">;
} & (
  | { readonly by: "member"; readonly member: Actor }
  | { readonly by: "run"; readonly run: string; readonly member: Actor | null }
  | { readonly by: "act"; readonly act: DirectingAct }
);

export const requestRow = (state: CaptureState, request: string): Row | null =>
  state.row(sql`SELECT * FROM ${REQUEST} WHERE request = ${request}`);

/** Makes a request's row, worked by the caller until its claim ends, or due at once where it carries no mark. */
export function makeRequest(state: CaptureState, tx: Transaction, asked: Asked, mark: string | null): CaptureRequestId {
  const now = state.now();
  const id = must(
    allocateId(tx, CAPTURE_REQUEST_ID, new Date(now).getUTCFullYear(), null),
    "a request's id",
  ) as CaptureRequestId;
  const { question, project } = asked.purpose;
  const member = asked.by === "act" ? null : asked.member;
  const act = asked.by === "act" ? asked.act : null;
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  const expires = asked.by === "run" ? now + DAY : null;
  runIn(
    tx,
    sql`INSERT INTO ${REQUEST} (seq, request, address, address_key, asker, member, first_member, run, act_kind, act, look, page, weighing, question, project, archive_save, asked, begun, signed, state, work, expires, due, mark, formats, archives) VALUES (${nextNumber(tx, REQUEST)}, ${id}, ${asked.address}, ${keyOf(asked.address)}, ${asked.by}, ${member}, ${member}, ${asked.by === "run" ? asked.run : null}, ${act?.kind ?? null}, ${act?.act ?? null}, ${asked.look === null ? null : written(asked.look)}, ${asked.page}, ${asked.weighing === null ? null : written(asked.weighing)}, ${question}, ${project}, ${asked.archiveSave}, ${state.instant()}, ${asked.begun ? 1 : 0}, ${asked.signed ? 1 : 0}, 'waiting', ${written({ stage: "fetch" })}, ${expires}, ${mark === null ? now : now + TERM_MS}, ${mark}, ${asked.takes?.formats ? written(asked.takes.formats) : null}, ${asked.takes?.archives ?? null})`,
  );
  return id;
}

/** Claims a request for one piece of work: the claim ends by itself, after longer than any call may run. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function claimRequest(state: CaptureState, request: string): string | null {
  const mark = state.drawn();
  const now = state.now();
  const claimed = state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET due = ${now + TERM_MS}, mark = ${mark} WHERE request = ${request} AND due <= ${now} AND work IS NOT NULL RETURNING request`,
    ),
  );
  return claimed.length > 0 ? mark : null;
}

// ---- what a request authorizes ----

/** The act that directs a request's fetches: the run or another package's act, else the request itself. */
export const actOf = (row: Row): DirectingAct =>
  row.asker === "run"
    ? { directed: "act", kind: "run", act: idOf(row.run) }
    : row.asker === "act"
      ? { directed: "act", kind: String(row.act_kind) as DirectingAct["kind"], act: idOf(row.act) }
      : { directed: "act", kind: "request", act: idOf(row.request) };

/** The order a request is fetched under. In the call in which a member names the address no act directs it. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export const orderFor = (row: Row, signIn: SignIn | null, thereAndThen: boolean): Order => ({
  address: String(row.address) as PublicAddress,
  directedBy: thereAndThen ? { directed: "none" } : actOf(row),
  signIn,
});

const isOwn = (act: string): boolean => parseId(CAPTURE_REQUEST_ID, act).ok;

/** What an act of the kind `request` authorizes: this package's own by their row, any other by the package that keeps
 *  named requests. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const mandateReader =
  (state: CaptureState) =>
  (ctx: CallContext, act: Id<string>): Mandate | null => {
    if (!isOwn(act)) return state.slots.named?.mandate(ctx, act) ?? null;
    const row = requestRow(state, act);
    if (row === null || row.asker !== "member" || Number(row.address_cut) === 1) return null;
    // One that brought its document in still stands for what is asked about that document's address.
    if (row.work === null && row.state !== "captured") return null;
    const member = String(row.member) as Actor;
    if (ctx.class === "interface" && ctx.caller !== member) return null;
    const key = String(row.address_key);
    return {
      member,
      covers: (address, reached) => reached === "by_redirect" || keyOf(address) === key,
      finishes: Number(row.begun) === 1 || row.document !== null,
      directsLogin: () => false,
    };
  };

/** Whether the call may see an act of the kind `request`. */
export const actReader =
  (state: CaptureState) =>
  (ctx: CallContext, act: Id<string>): boolean => {
    if (!isOwn(act)) return state.slots.named?.seen(ctx, act) === true;
    const row = requestRow(state, act);
    return row !== null && (isUnattended(ctx) || seesRequest(state, ctx, row));
  };

const isUnattended = (ctx: CallContext): boolean => ctx.class === "scheduler" || ctx.class === "operator";

export function registerNamedRequests(
  capturing: Capturing,
  readers: NamedRequestReaders,
): Outcome<true, NamedRequestsRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.named !== null) return refuse("named_requests_registered");
  slots.named = readers;
  return accept(true);
}

export function registerRunReader(capturing: Capturing, reader: RunReader): Outcome<true, RunReaderRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.runs !== null) return refuse("run_reader_registered");
  slots.runs = reader;
  return accept(true);
}

// ---- how a request is told ----

const OPEN: readonly string[] = ["waiting", "working", "needs_login", "paused"];

/** How many parts and files of what a request brought are still to come: those of its page, and those of an archive
 *  still being opened. */
function outstandingOf(state: CaptureState, row: Row): number {
  const parts = Number(row.outstanding);
  if (row.document === null) return parts;
  const document = String(row.document);
  const archive = state.row(sql`SELECT state FROM ${ARCHIVE} WHERE document = ${document}`);
  if (archive?.state === "waiting") return parts + 1;
  if (archive?.state !== "cutting") return parts;
  const files = state.row(
    sql`SELECT count(*) AS files FROM ${ENTRY} WHERE document = ${document} AND state = 'waiting'`,
  );
  return parts + Number(files?.files);
}

/** Whether anything of a request is still to come. */
export const isOpen = (state: CaptureState, row: Row): boolean =>
  OPEN.includes(String(row.state)) ||
  (row.state === "captured" && (row.work !== null || outstandingOf(state, row) > 0));

/** Whether a request stands still once its member has left: something is still to be asked of its source. */
const wouldPause = (row: Row): boolean => OPEN.includes(String(row.state)) || row.work !== null;

/** Whether a member's request stands still because they left the team, asked at each use: one written down as paused
 *  goes on once its member is back. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function isPaused(state: CaptureState, row: Row): boolean {
  if (!wouldPause(row)) return false;
  if (row.asker !== "member") return row.state === "paused";
  const active = state.given.activeMember(String(row.member) as Actor);
  return active === false || (active === null && row.state === "paused");
}

/** The members' requests written down as standing still whose member is back. Nothing says when a member comes back, so
 *  it is looked at with whatever else is due. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const resumable = (state: CaptureState): readonly string[] =>
  state
    .rows(sql`SELECT request, member FROM ${REQUEST} WHERE asker = 'member' AND state = 'paused'`)
    .filter(({ member }) => state.given.activeMember(String(member) as Actor) === true)
    .map(({ request }) => String(request));

/** Whether the call may see either half of what a request was for, or it was for nothing. */
const seesEither = (state: CaptureState, ctx: CallContext, row: Row): boolean => {
  const [question, project] = [textOrNull<Id<string>>(row.question), textOrNull<Id<string>>(row.project)];
  if (question === null && project === null) return true;
  return (
    (question !== null && seesPurpose(state, ctx, { question, project: null })) ||
    (project !== null && seesPurpose(state, ctx, { question: null, project }))
  );
};

/** Whether the call may see a request: a member their own, one of a run they may see, and another's paused; the
 *  assistant its own run's. One another package's act asked is that package's to show. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function seesRequest(state: CaptureState, ctx: CallContext, row: Row): boolean {
  if (row.asker === "act") return false;
  if (ctx.class === "assistant") return row.asker === "run" && ctx.run !== null && row.run === ctx.run.id;
  if (ctx.class !== "interface") return false;
  if (row.asker === "run") return runMember(state, ctx, String(row.run)) !== null;
  return row.member === ctx.caller || (isPaused(state, row) && seesEither(state, ctx, row));
}

const askedBy = (row: Row): AskedBy =>
  row.asker === "member"
    ? { by: "member", member: String(row.member) as Actor }
    : row.asker === "run"
      ? { by: "run", run: String(row.run) as RunId }
      : { by: "act", act: actOf(row) };

/** Where a request stands now: claimed work is being worked, for as long as its claim lasts. */
function stateOf(state: CaptureState, row: Row): RequestState {
  if (isPaused(state, row)) return "paused";
  const held = row.state === "paused" ? "waiting" : (String(row.state) as RequestState);
  return held === "waiting" && row.mark !== null && Number(row.due) > state.now() ? "working" : held;
}

export type Refusal = NotCaptured | OrderCode;

/** A request as the call is told it; `null` for the call where the internal reads tell all of it. */
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
export function requestTold(state: CaptureState, ctx: CallContext | null, row: Row): CaptureRequest {
  const purpose: Purpose =
    ctx === null
      ? { question: textOrNull<Id<string>>(row.question), project: textOrNull<Id<string>>(row.project) }
      : purposeTold(state, ctx, row);
  const stands = stateOf(state, row);
  // A captured one waits where its parts do; an expired one says what it was still waiting for as its day ended.
  const partsWait = stands === "captured" && row.work !== null && row.mark === null;
  const tells = partsWait || stands === "waiting" || stands === "needs_login" || stands === "expired";
  const browser = tells ? textOrNull(row.browser_said) : null;
  const waits = stands === "waiting" || (partsWait && browser !== null);
  const until = waits ? numberOrNull(row.until_ms) : null;
  const document = textOrNull(row.document);
  return {
    request: idOf<"CREQ">(row.request),
    address: String(row.address),
    askedBy: askedBy(row),
    asked: String(row.asked) as Instant,
    page: String(row.page) as PageAs,
    purpose,
    state: stands,
    browser,
    until: until === null || until <= state.now() ? null : instantAt(until, "millisecond"),
    document: document === null || ctx === null ? textOrNull(document) : seenId(state, ctx, document),
    outstanding: outstandingOf(state, row),
    refusal: jsonOrNull<Refusal>(row.refusal),
    expires: row.expires === null ? null : instantAt(Number(row.expires), "millisecond"),
  } as CaptureRequest;
}

/** A request the call may see, by its id from outside. */
export function seenRequest(state: CaptureState, ctx: CallContext, request: string): Outcome<Row, RequestUnknown> {
  const row = requestRow(state, request);
  return row !== null && seesRequest(state, ctx, row) ? accept(row) : refuse("request_unknown");
}

/** Where a page of requests begins, newest first: before the one last told, which is one the read may tell. */
// canon:m3nb22 — A count is a disclosure
function before(state: CaptureState, after: string | null, tells: (row: Row) => boolean): number | null {
  if (after === null) return Number.MAX_SAFE_INTEGER;
  const row = requestRow(state, after);
  return row === null || !tells(row) ? null : Number(row.seq);
}

function told(
  state: CaptureState,
  ctx: CallContext | null,
  rows: readonly Row[],
  limit: number,
  keeps: (row: Row) => boolean,
): CapturePage<CaptureRequest> {
  return pageOf(
    rows,
    limit,
    (row) => (keeps(row) ? requestTold(state, ctx, row) : null),
    (row) => String(row.request),
  );
}

export function listRequests(
  state: CaptureState,
  ctx: CallContext,
  which: "open" | "refused" | "all",
  after: string | null,
  limit: number,
): Outcome<CapturePage<CaptureRequest>, PositionMalformed> {
  const from = before(state, after, (row) => seesRequest(state, ctx, row));
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    ctx.class === "assistant"
      ? sql`SELECT * FROM ${REQUEST} WHERE run = ${ctx.run?.id ?? ""} AND seq < ${from} ORDER BY seq DESC`
      : sql`SELECT * FROM ${REQUEST} WHERE asker <> 'act' AND seq < ${from} ORDER BY seq DESC`,
  );
  const wanted = (row: Row): boolean =>
    which === "all" || (which === "open" ? isOpen(state, row) : row.state === "refused" || row.state === "expired");
  return accept(told(state, ctx, rows, limit, (row) => wanted(row) && seesRequest(state, ctx, row)));
}

export function requestsUnder(
  capturing: Capturing,
  act: DirectingAct,
  after: string | null,
  limit: number,
): Outcome<CapturePage<CaptureRequest>, PositionMalformed> {
  const state = CaptureState.of(capturing);
  const from = before(state, after, (row) => row.act_kind === act.kind && row.act === act.act);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${REQUEST} WHERE act_kind = ${act.kind} AND act = ${act.act} AND seq < ${from} ORDER BY seq DESC`,
  );
  return accept(told(state, null, rows, limit, () => true));
}

export function requestsToPause(
  capturing: Capturing,
  ctx: CallContext,
  member: Actor,
  after: string | null,
  limit: number,
): Outcome<CapturePage<CaptureRequest>, PositionMalformed> {
  const state = CaptureState.of(capturing);
  const tells = (row: Row): boolean => row.member === member && wouldPause(row) && seesEither(state, ctx, row);
  const from = before(state, after, tells);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${REQUEST} WHERE asker = 'member' AND member = ${member} AND seq < ${from} ORDER BY seq DESC`,
  );
  return accept(told(state, ctx, rows, limit, tells));
}

/** The feed of ended requests of runs and of other packages' acts. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export function requestsEnded(capturing: Capturing, after: CaptureFeedPosition | null, limit: number) {
  const state = CaptureState.of(capturing);
  const most = Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1000) : 1;
  const rows = state.rows(
    sql`SELECT e.position, r.* FROM ${REQUEST_ENDED} e JOIN ${REQUEST} r ON r.request = e.request WHERE r.asker <> 'member' AND e.position > ${after ?? 0} ORDER BY e.position LIMIT ${most}`,
  );
  const ended = rows.map((row) => ({
    position: Number(row.position) as CaptureFeedPosition,
    askedBy: askedBy(row) as Exclude<AskedBy, { readonly by: "member" }>,
    request: idOf<"CREQ">(row.request),
    state: String(row.ended) as RequestState,
    document: textOrNull<string>(row.document) as CaptureRequest["document"],
  }));
  return { ended, next: ended.at(-1)?.position ?? after };
}

// ---- how a request ends ----

/** Says where a request ends, once, in the order requests end. A captured one ends when its document is filed, though
 *  its parts may still be coming; one that had brought nothing and was tried again ends again, later than whatever ended
 *  since. */
export function endRequest(
  state: CaptureState,
  tx: Transaction,
  request: string,
  ends: Exclude<RequestState, "waiting" | "working" | "needs_login" | "paused">,
  how: {
    readonly document?: string;
    readonly outcome?: unknown;
    readonly refusal?: Refusal;
    readonly inCall: boolean;
  },
): void {
  const { document = null, outcome = null, refusal = null, inCall } = how;
  runIn(
    tx,
    sql`DELETE FROM ${REQUEST_ENDED} WHERE request IN (SELECT request FROM ${REQUEST} WHERE request = ${request} AND document IS NULL)`,
  );
  const [told] = runIn(tx, sql`SELECT position FROM ${REQUEST_ENDED} WHERE request = ${request}`);
  if (told === undefined)
    runIn(
      tx,
      sql`INSERT INTO ${REQUEST_ENDED} (position, request) VALUES (${nextNumber(tx, REQUEST_ENDED)}, ${request})`,
    );
  runIn(
    tx,
    sql`UPDATE ${REQUEST} SET state = ${ends}, document = coalesce(${document}, document), outcome = coalesce(${outcome === null ? null : written(outcome)}, outcome), refusal = ${refusal === null ? null : written(refusal)}, until_ms = NULL, browser_said = CASE WHEN ${ends} = 'expired' THEN browser_said END, expires = NULL, ended = CASE WHEN document IS NULL THEN ${ends} ELSE coalesce(ended, ${ends}) END, stood_at = ${state.instant()}, answered = max(answered, ${inCall ? 1 : 0}) WHERE request = ${request}`,
  );
  if (ends !== "captured") {
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET work = NULL, outstanding = 0, due = NULL, mark = NULL WHERE request = ${request}`,
    );
  }
}

/** Whether a request's order would be let out now, judged as it is asked for. */
export const judged = (
  state: CaptureState,
  ctx: CallContext,
  order: Order,
): Outcome<true, ReturnType<typeof judgeOrder> extends Outcome<true, infer C> ? C : never> =>
  judgeOrder(state.given.fetching, ctx, order);

type SignedIn = Exclude<SignedInThrough, { readonly document: unknown }>;

/** Every sign-in a request's source was asked through, whichever of them brought the document: the source may have kept
 *  its words in the member's browser at each. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
const throughOf = (row: Row): readonly SignedIn[] => jsonOrNull<readonly SignedIn[]>(row.through) ?? [];

/** Adds the sign-in a request is about to be asked through to those its row keeps. */
export function noteThrough(state: CaptureState, ctx: CallContext, row: Row, { site, whose }: SourcePlace): void {
  const member = row.asker === "run" ? runMember(state, ctx, String(row.run)) : ctx.caller;
  const known = throughOf(row);
  // A run whose member cannot be told is let out by no order.
  if (member === null) return;
  if (known.some((one) => one.member === member && one.place.site === site && one.place.whose === whose)) return;
  const through: readonly SignedIn[] = [...known, { member, place: { site, whose } }];
  state.write(null, (tx) =>
    runIn(tx, sql`UPDATE ${REQUEST} SET through = ${written(through)} WHERE request = ${String(row.request)}`),
  );
}

/** Has a document forget, once it is removed, every sign-in its request was asked through. */
export function keepThrough(state: CaptureState, tx: Transaction, document: string, row: Row): void {
  for (const one of throughOf(row)) keepDocumentPlace(state.given.fetching, tx, document as Id<string>, one);
}

export const isMembersOwn = (state: CaptureState, ctx: CallContext, row: Row): boolean =>
  ownSession(state, ctx) && row.asker === "member" && row.member === ctx.caller;
