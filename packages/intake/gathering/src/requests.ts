// A request to capture an address: its row as a value, and how it is written and moved on. Its states are the table in
// the head of `state.ts`; `come` alone changes one.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import type { AlreadyHeld, ArrivalId, CopyServed, InformationId, Purpose, Weighing } from "@civicsmith/intake-capture";
import { type FileBegun, type FileKept, letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
import type {
  ArchiveSaveChoice,
  BrowserDown,
  BrowserFull,
  PublicAddress,
  Rendered,
  Served,
  SourceAsked,
  SourcePlace,
  Visit,
} from "@civicsmith/intake-fetch";
import { composeId, type Instant } from "@civicsmith/kernel-grammar";
import type { RunId } from "@civicsmith/kernel-ops";
import type { DirectingAct } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { UnderAct } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { CAPTURE_REQUEST_ID } from "./declare.ts";
import type { Reason } from "./later.ts";
import type { LookOwed } from "./looked.ts";
import { giveUpParts, type RenderKept } from "./pages.ts";
import { nextNumber, type Rows, rowsIn, runIn, type State } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { must } from "./values.ts";

/** Where a file came from, as fetch says it. */
export type Source = Pick<Served, "through" | "observed" | "made">;
/** A page as the browser showed it, with its files kept; and of an archive's, when that archive took what was shown,
 *  which is another copy than the one first served where the page moved itself, `null` for a page its publisher served. */
export type Shown = Pick<
  Rendered,
  "servedFrom" | "hostAlone" | "otherOrigins" | "unprotected" | "archivedAt" | "made" | "at"
> & {
  readonly file: FileKept;
  readonly kept: RenderKept;
};
/** What a request holds that is not filed yet. `isOver` marks what came otherwise than the call at the request now asks
 *  for it: that call goes on from nothing, and it is let go as that call ends, or is held as before where nothing was
 *  asked. */
export type Held =
  /** The first parts of a file; all of them where only its whole is still to be made. */
  (
    | {
        readonly held: "parts";
        readonly source: Source;
        readonly begun: FileBegun;
        readonly parts: number;
        readonly bytes: number;
        readonly etag: string | null;
        readonly all: boolean;
      }
    /** A page as it was served, to be rendered. */
    | { readonly held: "page"; readonly source: Source; readonly file: FileKept }
    /** What is to be filed: as it was served, or as it was rendered. */
    | { readonly held: "ready"; readonly source: Source; readonly file: FileKept; readonly shown: Shown | null }
  ) & { readonly isOver?: true };

export type Request = {
  readonly request: C.CaptureRequestId;
  readonly n: number;
  readonly address: PublicAddress;
  readonly isCut: boolean;
  readonly by: C.AskedBy["by"];
  readonly asked: Instant;
  readonly run: RunId | null;
  readonly act: DirectingAct | null;
  readonly look: UnderAct | null;
  readonly page: C.PageAs;
  readonly weighing: Weighing | null;
  readonly purpose: Purpose;
  readonly archiveSave: ArchiveSaveChoice;
  readonly formats: readonly string[] | null;
  archives: C.StandingOrder["archives"] | null;
  /** Whom it presents as, a member's alone; and who asked first, where it was taken over. */
  member: Actor | null;
  firstMember: Actor | null;
  place: SourcePlace | null;
  state: C.RequestState;
  since: Instant;
  until: Instant | null;
  doing: Exclude<C.GoingOn["doing"], "waiting" | "needs_login">;
  browser: BrowserDown | BrowserFull | null;
  failures: number;
  stops: number;
  mayHaveAsked: boolean;
  attempted: Instant | null;
  held: Held | null;
  visit: Visit | null;
  document: InformationId | null;
  confirmed: AlreadyHeld["confirmed"] | null;
  served: CopyServed | null;
  refusal: C.CaptureRequest["refusal"];
  /** When a run's runs out; `null` for any other. */
  expires: Instant | null;
  ended: number | null;
  looks: readonly LookOwed[];
  toldByItem: boolean;
  /** The arrival of its document that it made. */
  arrival: ArrivalId | null;
  /** Whether it was ever signed in, though its place is another now or none. */
  readonly wasSigned: boolean;
  /** Why its member brings the document in, until that is handed on. */
  reason: Reason | null;
};

const parsed = <T>(value: unknown): T | null => (value === null ? null : JSON.parse(String(value)));
const json = (value: unknown): string | null => (value === null ? null : JSON.stringify(value));

function requestFrom(row: Row): Request {
  const act = { directed: "act", kind: row.act_kind, act: row.act } as unknown as DirectingAct;
  return {
    request: row.request,
    n: Number(row.n),
    address: row.address,
    isCut: Number(row.address_cut) === 1,
    by: row.asked_by,
    asked: row.asked_at,
    run: row.run,
    act: row.act === null ? null : act,
    look: row.look_act === null ? null : { kind: row.look_kind, act: row.look_act },
    page: row.page,
    weighing: row.classification === null ? null : { classification: row.classification, criticality: row.criticality },
    purpose: { question: row.question, project: row.project },
    archiveSave: row.archive_save,
    formats: parsed(row.formats),
    archives: row.archives,
    expires: row.expires,
    member: row.member,
    firstMember: row.first_member,
    place: row.place_site === null ? null : { site: row.place_site, whose: row.place_whose },
    state: row.state,
    since: row.since,
    until: row.until,
    doing: row.doing,
    browser: row.browser,
    failures: Number(row.failures),
    stops: Number(row.stops),
    mayHaveAsked: Number(row.may_have_asked) === 1,
    attempted: row.attempted,
    held: parsed(row.file),
    visit: row.visit,
    document: row.document,
    confirmed: row.confirmed,
    served: parsed(row.served),
    refusal: parsed(row.refusal),
    ended: row.ended === null ? null : Number(row.ended),
    looks: parsed(row.looks) ?? [],
    toldByItem: Number(row.told_by_item) === 1,
    arrival: row.arrival,
    wasSigned: Number(row.was_signed) === 1,
    reason: row.reason === null ? null : { words: row.reason, by: row.reason_by, at: row.reason_at },
  } as unknown as Request;
}
/** The requests a statement over their table finds. */
export const requestsOf = (found: readonly Row[]): Request[] => found.map(requestFrom);
export function requestOf(rows: Rows, request: string): Request | null {
  const [one] = requestsOf(rows(sql`SELECT * FROM ${REQUEST} WHERE request = ${request}`));
  return one ?? null;
}

/** What a request is asked with; the rest of it is as every request begins. */
export type Asked = Pick<
  Request,
  | "address"
  | "by"
  | "member"
  | "run"
  | "act"
  | "look"
  | "page"
  | "weighing"
  | "purpose"
  | "archiveSave"
  | "formats"
  | "archives"
  | "place"
  | "expires"
  | "reason"
>;
/** Writes a new request, waiting its turn from now on. */
export function newRequest(state: State, tx: Transaction, asked: Asked): Request {
  const now = state.instant();
  // canon:dcw5xt — An id carries no count and is never issued again
  const request = must(composeId(CAPTURE_REQUEST_ID, Number(now.slice(0, 4)), state.drawn(8), null), "a request's id");
  const { address, by, member, run, act, look, page, weighing, purpose, archiveSave, formats, archives, expires } =
    asked;
  const { reason } = asked;
  runIn(
    tx,
    sql`INSERT INTO ${REQUEST} (request, n, address, asked_by, member, run, act_kind, act, look_kind, look_act, asked_at, page,
        classification, criticality, question, project, archive_save, formats, archives, state, since, until, doing, expires, reason, reason_by, reason_at)
      VALUES (${request}, ${nextNumber(tx, "requests")}, ${address}, ${by}, ${member}, ${run}, ${act?.kind ?? null}, ${act?.act ?? null},
        ${look?.kind ?? null}, ${look?.act ?? null}, ${now}, ${page}, ${weighing?.classification ?? null}, ${weighing?.criticality ?? null},
        ${purpose.question}, ${purpose.project}, ${archiveSave}, ${json(formats)}, ${archives}, 'waiting', ${now}, ${now}, 'fetching', ${expires},
        ${reason?.words ?? null}, ${reason?.by ?? null}, ${reason?.at ?? null})`,
  );
  const made = requestOf(rowsIn(tx), request);
  if (made === null) throw new TypeError("gathering: a request that was written is not held");
  made.place = asked.place;
  return made;
}
/** Writes all of a request that may change. */
export function write(tx: Transaction, r: Request): void {
  runIn(
    tx,
    sql`UPDATE ${REQUEST} SET archives = ${r.archives}, member = ${r.member}, first_member = ${r.firstMember}, place_site = ${r.place?.site ?? null},
      place_whose = ${r.place?.whose ?? null}, state = ${r.state}, since = ${r.since}, until = ${r.until}, doing = ${r.doing},
      browser = ${r.browser}, failures = ${r.failures}, stops = ${r.stops}, may_have_asked = ${r.mayHaveAsked ? 1 : 0},
      attempted = ${r.attempted}, file = ${json(r.held)}, visit = ${r.visit}, document = ${r.document}, confirmed = ${r.confirmed},
      served = ${json(r.served)}, refusal = ${json(r.refusal)}, expires = ${r.expires}, ended = ${r.ended},
      looks = ${r.looks.length === 0 ? null : json(r.looks)}, told_by_item = ${r.toldByItem ? 1 : 0},
      arrival = ${r.arrival}, was_signed = ${r.wasSigned || r.place !== null ? 1 : 0},
      reason = ${r.reason?.words ?? null}, reason_by = ${r.reason?.by ?? null}, reason_at = ${r.reason?.at ?? null} WHERE request = ${r.request}`,
  );
}

// ---- moving on ----

/** The states in which something of a request may still be to be done, but for `captured`, whose page says that. */
export const OPEN = ["waiting", "working", "needs_login", "paused"] as const satisfies readonly C.RequestState[];
export const isOpen = (r: Request): boolean => (OPEN as readonly string[]).includes(r.state);

/** Moves a request to a state, until when it waits in it, and writes it whole. The first of its ends that it comes to
 *  gives a run's or an act's its place in the feed; what it held and brings in no longer is let go. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function come(state: State, tx: Transaction, r: Request, to: C.RequestState, until: Instant | null): void {
  if (r.state !== to) r.since = state.instant();
  r.state = to;
  r.until = until;
  const isGivenUp = to === "refused" || to === "withdrawn" || to === "expired";
  if (isGivenUp || to === "captured") {
    // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
    if (r.by !== "member") r.ended ??= nextNumber(tx, "ended");
    hold(state, tx, r, null);
    r.visit = isGivenUp ? null : r.visit;
  }
  // What it waited for is told of one that ran out while it did, and of no other that ended.
  if (to !== "waiting" && to !== "needs_login" && to !== "expired") r.browser = null;
  write(tx, r);
  if (isGivenUp && r.document !== null) giveUpParts(tx, r.document);
}

/** What a call at a request goes on from. */
export const heldFor = ({ held }: Request): Held | null => (held?.isOver === true ? null : held);
export const work = (r: Pick<Request, "request">): string => `request:${r.request}`;
/** Puts what a request holds in place of what it held, its files named by it until they are filed. */
export function hold(state: State, tx: Transaction, r: Request, held: Held | null): void {
  const { fileHold } = state.given;
  const files = held === null || held.held === "parts" ? [] : [held.file, ...shownFiles(held)];
  for (const { capture } of files) nameFile(fileHold, tx, capture, { as: "work", work: work(r) });
  const kept = new Set(files.map(({ capture }) => capture));
  const before = r.held === null || r.held.held === "parts" ? [] : [r.held.file, ...shownFiles(r.held)];
  const gone = before.map(({ capture }) => capture).filter((capture) => !kept.has(capture));
  if (gone.length > 0) letFilesGo(fileHold, tx, { work: work(r) }, gone);
  r.held = held;
}
const shownFiles = (held: Extract<Held, { readonly file: FileKept }>) =>
  held.held === "page" || held.shown === null
    ? []
    : [held.shown.file, held.shown.kept.served, ...held.shown.kept.loads.flatMap(({ file }) => file ?? [])];

/** Takes note of whether an attempt may have asked the source. One that asked it nothing is kept only where none before
 *  it may have. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function noteAsked(state: State, r: Request, source: SourceAsked): void {
  // A host's hold was the finding of the attempt before, and says nothing of this one.
  if (typeof r.refusal === "object" && r.refusal?.why === "host_held") r.refusal = null;
  if (source.asked !== "no") r.mayHaveAsked = true;
  else if (r.mayHaveAsked) return;
  r.attempted = attemptedAt(state, source);
}
/** When an attempt was made that has just come to its end. */
export const attemptedAt = (state: State, source: SourceAsked): Instant =>
  source.asked === "no" ? state.instant() : source.at;
/** Puts a request back to how it stands before anything was tried of it, as an act takes it up. */
export function afresh(r: Request): void {
  Object.assign(r, { failures: 0, stops: 0, refusal: null, browser: null, doing: "fetching", toldByItem: false });
}

/** The host of an address that was read as a public one. */
export const hostOf = (address: string): string => /^https?:\/\/([^/:?#]*)/.exec(address)?.[1] ?? "";
/** Whether two addresses are one, whichever scheme each is written in. */
export const isSame = (one: string, other: string): boolean => bare(one) === bare(other);
const bare = (address: string): string => normalizeAddress(address.replace(/^http:/i, "https:"));
