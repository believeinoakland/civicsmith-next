// One call's work at the address of a request: asking for it, taking the file in, and seeing whether it is what was
// asked for, a page's rendering included. It changes nothing of the request, and answers what it came to: `working.ts`
// writes that.
import { decodeText } from "@civicsmith/found-formats-container";
import { asksPassword, normalizeAddress } from "@civicsmith/found-html-capture";
import { askedUnchanged, CAPTURE_LIMITS, type InformationId } from "@civicsmith/intake-capture";
import { type FileKept, keptFiles } from "@civicsmith/intake-captured-files";
import {
  type FetchBounds,
  fetchAddress,
  namesAddress,
  type Order,
  openVisit,
  type PublicAddress,
  type Rendered,
  type RenderLoad,
  readPublicAddress,
  renderPage,
  type SignIn,
  type Visit,
} from "@civicsmith/intake-fetch";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DirectingActKind } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { fromOf, takeIn, whole } from "./body.ts";
import { servedBefore } from "./looked.ts";
import { type Attempted, BY_HAND, type Came, LARGEST, nothing, refusedBy, stoppedHere, triedBy } from "./nothing.ts";
import { isShell, type LoadKept, markupOf, type PartFile, type ServedAs } from "./pages.ts";
import { type Held, hostOf, isSame, type Request, type Shown, type Source } from "./requests.ts";
import type { State } from "./state.ts";
import { PAGE, REQUEST } from "./tables.ts";

/** A call that works at a request: whose it is; what signs it in; when it is to end; whether somebody waits for its
 *  answer some seconds only, when what is slow is left for later; and whether it is the very call that named the
 *  address, by which no act directs the fetch. */
export type Call = {
  readonly ctx: CallContext;
  readonly signIn: SignIn | null;
  readonly stop: number;
  readonly isShort: boolean;
  readonly isNamed: boolean;
};

/** How long the wait for an answer to begin is: in a call somebody waits on, and in any other. */
export const BEGINS = { short: 8_000, long: 60_000 } as const;
/** At how many, one after another, the source's failures or our own stops end a request. */
export const TIMES = 3;
/** Whether this failure, or this stop, is the last: one asked for signed in is not tried again by itself. A stop was
 *  counted as the call began. */
export const isLast = (r: Request, came: "failed" | "stopped", held: Held | null = r.held): boolean =>
  isSigned(r, held) || (came === "failed" ? r.failures + 1 : r.stops) >= TIMES;
/** Whether what is left of a request, with what it holds, needs a call that is signed in. What a run's call brought whole
 *  is recorded by the system; what a member's did, in a call of that member's alone. */
export const isSigned = (r: Request, held: Held | null): boolean =>
  r.place !== null && !(r.by === "run" && (held?.held === "ready" || (held?.held === "parts" && held.all)));

/** The order a request's address is fetched under. */
export function orderOf(r: Request, { signIn, isNamed }: Pick<Call, "signIn" | "isNamed">): Order {
  const own = (kind: DirectingActKind, act: string) => ({ directed: "act", kind, act: act as Id<string> }) as const;
  const directedBy = isNamed
    ? ({ directed: "none" } as const)
    : (r.act ?? (r.run === null ? own("request", r.request) : own("run", r.run)));
  return { address: r.address, directedBy, signIn };
}

export async function attempt(state: State, call: Call, r: Request): Promise<Attempted> {
  const { held } = r;
  if (held?.held === "ready") return { came: { came: "ready", held }, source: null };
  if (held?.held === "page") return judged(state, call, r, held.source, held.file, r.visit);
  if (held?.held === "parts" && held.all) {
    const made = await whole(state, held, call.stop);
    if ("came" in made) return { came: made.came, source: null };
    // Left to the next call, a page's rendering is asked for by none that only made a file whole.
    const on = isSigned(r, held) ? call : { ...call, isShort: true };
    return judged(state, on, r, held.source, made.file, r.visit);
  }
  return fetched(state, call, r, true);
}

/** The document an address may be asked by whether it has changed. */
function heldThere(state: State, { ctx, signIn }: Call, r: Request) {
  // A source says that nothing changed of what it shows whoever asks: signed in, that may be another thing.
  if (signIn !== null || r.held !== null) return null;
  const asked = askedUnchanged(state.given.captureHold, ctx, r.address, r.archiveSave);
  if (asked === null) return null;
  const servings = servedBefore(state, r.address).filter(({ document }) => document === asked.document);
  if (servings.some(({ signedIn }) => signedIn === true)) return null;
  // What a page shows in a browser may change while what its source sends stays the same.
  const [page] = state.rows(sql`SELECT rendered FROM ${PAGE} WHERE document = ${asked.document}`);
  if (page !== undefined && (page.rendered !== null || r.page === "as_seen")) return null;
  const [serving] = servings;
  return serving === undefined ? null : { ...asked, capture: serving.capture };
}

// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
async function fetched(state: State, call: Call, r: Request, mayBeUnchanged: boolean): Promise<Attempted> {
  const known = mayBeUnchanged ? heldThere(state, call, r) : null;
  const bounds: FetchBounds = {
    routes: "any",
    ...(r.archives === null ? {} : { archive: r.archives }),
    mostBytes: CAPTURE_LIMITS[LARGEST],
    answerWithinMs: BEGINS[call.isShort ? "short" : "long"],
    unlessChanged: known?.unlessChanged ?? null,
    from: fromOf(r.held),
  };
  const got = await fetchAddress(state.given.fetching, call.ctx, orderOf(r, call), bounds);
  const { source: asked } = got;
  if (!got.ok) {
    const came = refusedBy(state, got, r.held);
    // Nobody waited long enough here to say that the source gives no answer.
    const isEarly = call.isShort && got.code === "source_failed" && got.reason === "no_answer";
    return {
      came: isEarly ? { came: "more", doing: "fetching", held: r.held, isFurther: false } : came,
      source: asked,
    };
  }
  if (got.value.answer === "unchanged") {
    if (known === null) throw new TypeError("gathering: a source said that nothing changed, and wasn't asked it");
    const format = keptFiles(state.given.fileHold).known(known.capture)?.format ?? null;
    const said = notTaken(r, format);
    const { observed, made } = got.value;
    const came: Came =
      said === null
        ? { came: "unchanged", document: known.document as InformationId, source: { observed, made } }
        : { came: "nothing", said };
    return { came, source: asked };
  }
  const served = got.value;
  const taken = await takeIn(state, served, r.held, call.stop, call.isShort);
  if ("came" in taken) return { came: taken.came, source: asked };
  const { through, observed, made } = served;
  // What was counted before the source gave the file counts no more; this call is counted as begun.
  const answered = { ...r, failures: 0, stops: Math.min(r.stops, 1) };
  const came = await judged(state, call, answered, { through, observed, made }, taken.file, served.visit);
  const source = came.source?.asked === "yes" ? came.source : asked;
  return { came: came.came, visit: served.visit, source, isAnswered: true };
}
/** Asks for the whole, where what was held proves to be held no more, or to name another address. */
export const fetchedWhole = (state: State, call: Call, r: Request): Promise<Attempted> =>
  fetched(state, call, r, false);

// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
const notTaken = (r: Request, format: FileKept["format"]): C.NotCaptured | null =>
  r.formats === null || (format !== null && r.formats.includes(format))
    ? null
    : nothing("format_not_taken", { format });

/** The address a page's own are relative to: where it was served, or what an archive says that it copied. */
export const baseOf = ({ through, observed }: Source): string =>
  through.route === "archive" ? through.original : observed.servedFrom;
export const charsetOf = ({ observed }: Source): string | null => {
  const type = observed.headers.find(({ name }) => name === "content-type")?.value ?? "";
  return /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(type)?.[1] ?? null;
};
/** The document's own address: the one asked for, but where that is itself an archive's of a copy. */
export function ownAddress(r: Request, { through, observed }: Pick<Source, "through" | "observed">): PublicAddress {
  if (through.route !== "archive" || hostOf(r.address) !== observed.servedBy) return r.address;
  const original = readPublicAddress(through.original);
  return original.ok ? original.value : r.address;
}
/** Whether an archive served a file in the place of the source that was asked. */
export const isInPlace = (r: Request, { through, observed }: Source): boolean =>
  through.route === "archive" && hostOf(r.address) !== observed.servedBy;
/** What a source refuses with that shows a page asking for a password in a document's place. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
const asksLogin = (source: Source, target: string, unprotected: boolean): Came => {
  const tried = triedBy(source, "source_refused");
  const next = [{ step: "sign_in" }, ...BY_HAND] as const;
  return { came: "nothing", said: nothing("source_refused", { reason: "login", target, unprotected, tried, next }) };
};

/** Sees whether a file is what was asked for. A page that is to be shown in a browser first is rendered here, or left
 *  for a call that has the time. */
async function judged(
  state: State,
  call: Call,
  r: Request,
  source: Source,
  file: FileKept,
  visit: Visit | null,
): Promise<Attempted> {
  const said = notTaken(r, file.format);
  if (said !== null) return { came: { came: "nothing", said }, source: null };
  const asServed: Came = { came: "ready", held: { held: "ready", source, file, shown: null } };
  if (file.format !== "html") return { came: asServed, source: null };
  const markup = await markupOf(state, file, charsetOf(source));
  const page: Held = { held: "page", source, file };
  if (!markup.ok) {
    // A page that can't be read is filed as it is, and says so itself.
    if (markup.code !== "files_unavailable") return { came: asServed, source: null };
    return { came: { came: "stopped", said: stoppedHere("files_unavailable"), held: page }, source: null };
  }
  const base = baseOf(source);
  const shell = isShell(markup.value, base, charsetOf(source));
  if (!shell && !isSame(base, ownAddress(r, source)) && asksPassword(markup.value))
    return { came: asksLogin(source, base, source.observed.unprotected), source: null };
  // canon:v4374t — A shell is recognized and not captured as evidence
  if (!shell && r.page === "as_served") return { came: asServed, source: null };
  if (visit === null) return { came: { came: "more", doing: "fetching", held: null, isFurther: false }, source: null };
  if (call.isShort || (r.place !== null && call.signIn === null))
    return { came: { came: "more", doing: "rendering", held: page, isFurther: true }, source: null };
  const { came, source: asked } = await rendered(state, call, r, page, visit, shell);
  const isOver =
    came.came === "nothing" || ((came.came === "failed" || came.came === "stopped") && isLast(r, came.came));
  return { came: isOver ? unrendered(came.said, shell, asServed) : came, source: asked };
}

/** What a page that can't be rendered comes to. One that says something by itself is captured as it was served; a shell
 *  is nothing. */
function unrendered(said: C.NotCaptured, shell: boolean, asServed: Came): Came {
  const { why, reason, status, target, tried } = said;
  if (why === "files_unavailable" || (why === "source_refused" && reason === "login")) return { came: "nothing", said };
  if (!shell) return asServed;
  const because = why === "browser_stopped" ? why : reason;
  const next = BY_HAND;
  return { came: "nothing", said: nothing("application_shell", { reason: because, status, target, tried, next }) };
}

/** Whether whoever asks for this address was told of it as that of a page asking for a password, and so named it as the
 *  document itself. An act that is carried out again and again names nothing by that. */
const isNamedAgain = (state: State, r: Request): boolean =>
  state
    .rows(
      sql`SELECT json_extract(refusal, '$.target') AS target FROM ${REQUEST} WHERE request <> ${r.request} AND state = 'refused'
        AND (member = ${r.member} OR run = ${r.run}) AND json_extract(refusal, '$.reason') = 'login'`,
    )
    .some(({ target }) => target !== null && isSame(String(target), r.address));

// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
async function rendered(
  state: State,
  call: Call,
  r: Request,
  page: Extract<Held, { readonly held: "page" }>,
  visit: Visit,
  shell: boolean,
): Promise<Attempted> {
  const { fetching, fileHold } = state.given;
  const files = keptFiles(fileHold);
  const order = orderOf(r, call);
  const loads: Loaded[] = [];
  let isUnreachable = false;
  const keep = async (bytes: Uint8Array): Promise<FileKept | null> => {
    const kept = await files.keep(
      (async function* () {
        yield bytes;
      })(),
      null,
    );
    if (!kept.ok) isUnreachable ||= kept.code === "files_unavailable";
    return kept.ok ? kept.value : null;
  };
  const take = async ({ address, addressSha256, kind, outcome, bytes, archivedAt }: RenderLoad): Promise<void> => {
    if (!/^https?:/i.test(address)) return;
    const kept = outcome === "completed" && bytes !== null ? await keep(bytes) : null;
    loads.push({ address, addressSha256, kind, outcome, archivedAt, file: kept === null ? null : partOf(kept, null) });
  };
  let shown = await renderPage(fetching, call.ctx, order, visit, take);
  if (!shown.ok && shown.code === "visit_over") {
    const opened = await openVisit(fetching, call.ctx, order, visit);
    if (!opened.ok) return { came: refusedBy(state, opened, page), source: opened.source };
    loads.length = 0;
    shown = await renderPage(fetching, call.ctx, order, opened.value, take);
  }
  const { source } = shown;
  if (!shown.ok) return { came: refusedBy(state, shown, page), source };
  const { value } = shown;
  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  const isAsked = namesAddress(value.servedFrom, ownAddress(r, page.source));
  if (value.asksPassword && !(isAsked && (!shell || isNamedAgain(state, r)))) {
    // An archive's copy counts as the page it is a copy of.
    const original = readPublicAddress(baseOf(page.source));
    const isIt = original.ok && namesAddress(value.servedFrom, original.value);
    return { came: asksLogin(page.source, isIt ? original.value : value.servedFrom, value.unprotected), source };
  }
  // What the browser shows of an archive is evidence only by the instant that the archive gives it.
  if (page.source.through.route === "archive" && value.archivedAt === null)
    return { came: { came: "nothing", said: nothing("application_shell") }, source };
  const read = decodeText(value.document, { declared: "utf-8", kind: "html" });
  const text = read.ok ? read.text : "";
  if (isShell(text, value.servedFrom, "utf-8"))
    return { came: { came: "nothing", said: nothing("application_shell") }, source };
  const file = await keep(value.document);
  if (isUnreachable) return { came: { came: "stopped", said: stoppedHere("files_unavailable"), held: page }, source };
  if (file === null)
    return { came: { came: "nothing", said: nothing("application_shell", { reason: "render_empty" }) }, source };
  return {
    came: {
      came: "ready",
      held: { ...page, held: "ready", shown: shownAs(value, page, file, loads, state.instant(), r.place) },
    },
    source,
  };
}
const partOf = ({ capture, bytes }: FileKept, mediaType: string | null): PartFile => ({ capture, bytes, mediaType });
/** What the browser loaded, with when an archive took it, as fetch says it. */
type Loaded = Omit<LoadKept, "as"> & Pick<RenderLoad, "archivedAt">;
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
function shownAs(
  { servedFrom, hostAlone, otherOrigins, unprotected, archivedAt, made, at: shownAt, ended }: Rendered,
  { source, file: served }: Extract<Held, { readonly held: "page" }>,
  file: FileKept,
  loads: readonly Loaded[],
  at: Instant,
  place: Request["place"],
): Shown {
  const page = {
    ...partOf(served, source.observed.mediaType),
    address: normalizeAddress(baseOf(source)),
    as: servedAs(source, place),
  };
  // What the browser loaded is told of by its address alone. An archive's page is built of that archive's copies, each
  // taken at an instant of its own.
  const isArchived = source.through.route === "archive";
  const loaded = loads.map(({ archivedAt: taken, ...load }): LoadKept => {
    const servedBy = isArchived ? page.as.servedBy : hostOf(load.address);
    const from = {
      retrievedFrom: load.address,
      servedBy,
      servedAt: at,
      archivedAt: isArchived ? (taken ?? "not_told") : null,
    } as const;
    return { ...load, as: { ...page.as, ...from, unprotected, transport: null } };
  });
  const kept = { ended, served: page, loads: loaded };
  return { servedFrom, hostAlone, otherOrigins, unprotected, archivedAt, made, at: shownAt, file, kept };
}
/** How a file that a source, or an archive, served was served, as a page's part says it. */
export function servedAs({ through, observed, made }: Source, place: Request["place"]): ServedAs {
  const { sent, presented, redirects, servedFrom, status, headers, at } = observed;
  const isArchived = through.route === "archive";
  return {
    retrievedFrom: made.retrievedFrom,
    servedBy: isArchived ? through.archive : observed.servedBy,
    servedAt: at,
    archivedAt: isArchived ? through.archivedAt : null,
    place,
    unprotected: observed.unprotected,
    transport: { through, sent, presented, redirects, servedFrom, status, headers, at },
  };
}
