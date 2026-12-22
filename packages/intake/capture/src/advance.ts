// The work of a request, step by step: the document fetched, rendered where it must be, filed, and a page's parts. Each
// step ends in a commit that says what comes next, so that a run stopped anywhere is taken up from the last one.
import {
  armAttestations,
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
  Captured,
  CaptureOutcome,
  Completeness,
  GoingOn,
  InformationId,
  NotCaptured,
  NotCapturedReason,
  Purpose,
  Transport,
  Weighing,
} from "../contract.ts";
import { arrivalsAt, keyOf, versionsOf } from "./address.ts";
import { arrive, askFor, type Filing, fileArrival } from "./filing.ts";
import { noteOf } from "./grade.ts";
import { keep, loosen, nameFiles, type Piece, TERM_MS, unname } from "./keep.ts";
import { isShell, LARGEST, PAGE_READ_MAX, pageText } from "./kinds.ts";
import { must } from "./outcome.ts";
import { completenessOf, type Loaded, type PartsWork, startParts, takeParts } from "./parts.ts";
import { endRequest, orderFor, type Refusal, requestRow } from "./requests.ts";
import { limitedTo, sees } from "./sight.ts";
import { type CaptureState, idOf, runIn } from "./state.ts";
import { ARRIVAL, COMPANION, DOCUMENT, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { type Over, overCode, type Partly, type Taken, takeIn } from "./take.ts";
import { json, jsonOrNull, textOrNull, written } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** How long a request whose source failed waits before it is asked again: an hour, then a day. */
const AGAIN_AFTER: readonly number[] = [HOUR, DAY];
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

/** What is left of a request. */
export type Work =
  | {
      readonly stage: "fetch";
      readonly body?: { readonly partly: Partly; readonly etag: string };
      /** Whether the source gave no way to be asked for the rest, so that the file is read to its end in one run. */
      readonly whole?: true;
    }
  | { readonly stage: "render" | "file"; readonly found: Found }
  | PartsWork;

/** How far one call takes a request: until when, with what login, and whether it is the very call that names the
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
  for (;;) {
    const row = requestRow(state, request);
    if (row === null || row.mark !== mark || row.work === null) return null;
    const step: Step = { state, ctx, row, mark, going, order: orderFor(row, going.signIn, going.thereAndThen) };
    const work = json<Work>(row.work);
    // What came signed in asks the source nothing more but with a login: only what is held already goes on.
    // canon:drdgpk — Supply your own source login so a refused capture can succeed
    if (Number(row.signed) === 1 && going.signIn === null && work.stage !== "file") {
      wait(step, work, null, { outstanding: Number(row.outstanding) });
      return null;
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
      return rendered(step, work.found);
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
  },
): boolean {
  const due = then.due === undefined ? state.now() + TERM_MS : then.due;
  const kept = then.due === undefined;
  return (
    runIn(
      tx,
      sql`UPDATE ${REQUEST} SET work = ${work === null ? null : written(work)}, due = ${due}, mark = ${kept ? mark : null}, state = ${then.state ?? String(row.state)}, until_ms = ${then.until ?? null}, tries = ${then.tries ?? Number(row.tries)}, outstanding = ${then.outstanding ?? Number(row.outstanding)} WHERE request = ${String(row.request)} AND mark = ${mark} RETURNING request`,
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
  more: { readonly tries?: number; readonly outstanding?: number } = {},
): "stop" {
  const { state, row, going } = step;
  const asks = work.stage !== "file";
  const login = Number(row.signed) === 1 && asks;
  state.write(null, (tx) => {
    nameFiles(tx, `request:${requestOf(step)}`, filesOf(work));
    leave(step, tx, work, {
      ...more,
      due: login ? null : (until ?? state.now()),
      until,
      state: row.document !== null && !login ? "captured" : login ? "needs_login" : "waiting",
    });
    if (login)
      runIn(
        tx,
        sql`UPDATE ${REQUEST} SET stood_at = ${state.instant()}, answered = ${going.inCall ? 1 : 0} WHERE request = ${requestOf(step)} AND state = 'needs_login'`,
      );
  });
  return "stop";
}

/** The files a request's work holds that no document names yet. */
function filesOf(work: Work): readonly Piece[] {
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
    mostBytes: LARGEST,
    answerWithinMs: going.signIn === null ? Math.min(30_000, Math.max(3_000, going.until - state.now())) : 30_000,
    unlessChanged: resumed === null ? (held?.validators ?? null) : null,
    from: resumed === null ? null : { offset: resumed.partly.bytes, etag: resumed.etag },
  });
  if (!answer.ok) return refusedFetch(step, work, answer);
  if (answer.value.answer === "unchanged") {
    if (held === null) throw new TypeError("capture: a source said unchanged of nothing asked about");
    return saidUnchanged(step, held.document, answer.value);
  }
  const served = answer.value;
  const { body, observed } = served;
  const from = resumed !== null && body.begins === resumed.partly.bytes ? resumed.partly : null;
  let lost: "broke" | "over" | null = null;
  const took = await takeIn(
    state,
    async () => {
      const next = await body.next();
      if (next.ok) return next.value;
      lost = next.code === "body_too_large" ? "over" : "broke";
      return "interrupted";
    },
    {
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
    const left: Work = strong
      ? { stage: "fetch", body: { partly: took.partly, etag } }
      : { stage: "fetch", whole: true };
    const tries = Number(row.tries);
    if (took.why === "interrupted" && !(strong && tries < AGAIN_AFTER.length))
      return again(step, left, { reason: "unreachable", status: observed.status });
    if (work.whole === true && took.why === "time")
      return again(step, left, { reason: "no_answer", status: observed.status });
    return wait(step, left, null, took.why === "interrupted" ? { tries: tries + 1 } : {});
  }
  const found: Found = {
    taken: took.took,
    name: nameOf(observed),
    mediaType: observed.mediaType,
    through: served.through,
    made: served.made,
    transport: transportOf(served.through, observed),
    servedBy: observed.servedBy,
    validators: served.validators,
    visit: served.visit,
    rendered: null,
  };
  const render = found.taken.page !== null && (row.page === "as_seen" || found.taken.page.shell);
  if (!render) return filed(step, found);
  keepWork(step, { stage: "render", found });
  return "on";
}

/** Keeps the work as it stands, still claimed. */
function keepWork(step: Step, work: Work): void {
  step.state.write(null, (tx) => {
    nameFiles(tx, `request:${requestOf(step)}`, filesOf(work));
    leave(step, tx, work, {});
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
 *  got signed in, one rendered, and one whose address was cut back say nothing of what the source serves anyone. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function validatorsFor(
  state: CaptureState,
  address: string,
): { readonly document: string; readonly validators: Validators } | null {
  const arrivals = arrivalsAt(state, keyOf(address));
  const [newest] = versionsOf(arrivals.filter((row) => row.served_by === "publisher"));
  if (newest === undefined || limitedTo(state, newest.document) !== null) return null;
  const row = state.row(
    sql`SELECT a.etag, a.last_modified, d.page FROM ${ARRIVAL} a JOIN ${DOCUMENT} d ON d.document = a.document WHERE a.document = ${newest.document} AND a.address_key = ${keyOf(address)} AND a.served_by = 'publisher' AND a.signed_in = 0 AND a.confirmed = 'same_bytes' AND (a.etag IS NOT NULL OR a.last_modified IS NOT NULL) ORDER BY a.turn DESC LIMIT 1`,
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
async function rendered(step: Step, found: Found): Promise<Next | OrderCode> {
  const { state, ctx, order } = step;
  const { taken } = found;
  const shell = taken.page?.shell === true;
  const work: Work = { stage: "render", found };
  const loads: Loaded[] = [];
  let unkept = false;
  const take = async (load: RenderLoad): Promise<void> => {
    if (load.kind.toLowerCase() === "document" && keyOf(load.address) === keyOf(order.address)) return;
    const kind = LOADED_AS[load.kind.toLowerCase()] ?? "other";
    let held: Piece | null = null;
    if (load.outcome === "completed" && load.bytes !== null && load.bytes.length > 0) {
      const capture = await keep(state, load.bytes);
      if (capture === "files_unavailable") unkept = true;
      else held = { capture, bytes: load.bytes.length };
    }
    loads.push({ address: load.address, kind, outcome: load.outcome, status: load.status, held, at: state.instant() });
  };
  const page = await renderPage(state.given.fetching, ctx, order, found.visit, take);
  if (!page.ok) {
    switch (page.code) {
      case "render_waits":
        return wait(step, work, Date.parse(page.until));
      case "visit_over": {
        const visit = await openVisit(state.given.fetching, ctx, order, found.visit);
        if (!visit.ok) return refusedVisit(step, work, visit);
        keepWork(step, { stage: "render", found: { ...found, visit: visit.value } });
        return "on";
      }
      case "host_held":
        return wait(step, work, Date.parse(page.until));
      case "requests_spent":
        return wait(step, work, null);
      case "render_unavailable":
      case "render_empty":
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
  const text = document.length <= PAGE_READ_MAX ? pageText(document, "utf-8") : null;
  if (text === null || isShell(text, order.address)) return unrendered(step, found, shell, "render_empty");
  const capture = await keep(state, document);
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
async function filed(step: Step, found: Found): Promise<Next> {
  const { state, ctx, row, going } = step;
  if (ctx.class === "assistant") return wait(step, { stage: "file", found }, null);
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
    member,
    evidence: "document",
    // canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
    // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
    letter:
      archived === null ? { letter: "B", by: null, rests: "fetched" } : { letter: "C", by: null, rests: "archived" },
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
  const earlier = versionsOf(arrivalsAt(state, keyOf(address)));
  const done = state.write(ctx.caller, (tx) => {
    const [ours] = runIn(
      tx,
      sql`SELECT request FROM ${REQUEST} WHERE request = ${requestOf(step)} AND mark = ${step.mark}`,
    );
    if (ours === undefined) return null;
    const files = must(fileArrival(state, tx, ctx, filing), "the filing of what was fetched");
    const { document, held, at } = files;
    const parts = taken.page === null ? null : partsLeft(tx, document, found, member, at);
    const before = earlier.filter((version) => version.document !== document);
    look(step, tx, {
      state: "present",
      document,
      result: { kind: "capture", capture: taken.capture },
      // A source that went back to an earlier text has changed, though the text is held.
      change:
        held !== null && earlier[0]?.document === document ? "unchanged" : before.length > 0 ? "changed" : "first",
      status: transport.status,
    });
    unname(tx, `request:${requestOf(step)}`);
    endRequest(state, tx, requestOf(step), "captured", {
      document,
      outcome: { how: held === null ? "captured" : "already_held", confirmed: held } satisfies Outcome,
      inCall: going.inCall,
    });
    if (parts !== null) nameFiles(tx, `request:${requestOf(step)}`, filesOf(parts));
    leave(
      { ...step, row: { ...row, state: "captured" } },
      tx,
      parts,
      parts === null ? { due: null } : { outstanding: 1 },
    );
    return { document, more: parts !== null };
  });
  if (done === null) return "stop";
  await armAttestations(state.given.fetching);
  return done.more ? "on" : "stop";
}

type Outcome = { readonly how: "captured" | "already_held"; readonly confirmed: AlreadyHeld["confirmed"] | null };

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
        parent: null,
        signedIn: made.signedInAs !== null,
        letter: { letter: "B", by: null, rests: "fetched" },
        transport: transportOf(through, observed),
        validators: null,
        member: made.onBehalfOf,
      },
      at,
      "said_unchanged",
      false,
    );
    askFor(tx, document, purposeOf(row), made.onBehalfOf, at);
    runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${document}`);
    look(step, tx, {
      state: "present",
      document: idOf<"INFO">(document),
      result: { kind: "capture", capture: String(held.capture) as Sha256Hex },
      change: "unchanged",
      status: observed.status,
    });
    endRequest(state, tx, requestOf(step), "captured", {
      document,
      outcome: { how: "already_held", confirmed: "said_unchanged" } satisfies Outcome,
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
  target: null,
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
    unname(tx, `request:${requestOf(step)}`);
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
    unname(tx, `request:${requestOf(step)}`);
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

/** Says what a refused fetch comes to: what could not be sent at all is answered as it is, what is held back by our
 *  own pace waits where nobody is waiting for the answer, and what the source said ends the request. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
function refusedFetch(step: Step, work: Work, refused: FetchRefusal & Explained): Next | OrderCode {
  const { tried, next } = refused;
  const base = { ...NOTHING, tried, next: next as readonly NextStep[] };
  switch (refused.code) {
    case "requests_spent":
      return wait(step, work, null);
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
    state.write(null, (tx) =>
      leave(step, tx, work, { due: state.now() + DAY, state: row.document === null ? "paused" : "captured" }),
    );
    return "stop";
  }
  // The call that asked is answered so, and its request stands as it did before.
  if (going.inCall && (row.document === null || going.signIn !== null)) return code;
  if (row.document !== null) {
    // The page is held; what is left of it can be asked for no more, and says so.
    state.write(null, (tx) => leave(step, tx, null, { due: null, outstanding: 0 }));
    return "stop";
  }
  state.write(null, (tx) => {
    unname(tx, `request:${requestOf(step)}`);
    endRequest(state, tx, requestOf(step), "refused", { refusal: code, inCall: going.inCall });
  });
  return "stop";
}

/** Says what a visit that is not opened comes to: the page is fetched again where it is not held yet. */
export function refusedVisit(
  step: Step,
  work: Work,
  refused: FetchRefusal | { readonly ok: false; readonly code: "visit_over" },
): Next | OrderCode {
  if (refused.code === "host_held") return wait(step, work, Date.parse(refused.until));
  if (refused.code === "visit_over") {
    if (work.stage === "render") {
      keepWork(step, { stage: "fetch" });
      return "on";
    }
    return "stop";
  }
  if (refused.code === "requests_spent") return wait(step, work, null);
  return refusedFetch(step, work, { ...refused, tried: [], next: [] } as FetchRefusal & Explained);
}

// ---- looks ----

type Looked = {
  readonly state: LookGiven["state"];
  readonly document: InformationId | null;
  readonly result: LookGiven["result"];
  readonly change: LookGiven["change"];
  readonly status: number | null;
  readonly governed: boolean;
  readonly condition: LookGiven["condition"];
  readonly bound: { readonly bound: string; readonly limit: number } | null;
};

/** What a capture that brought nothing in says of its look. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
function lookedOf({ why, reason, status }: NotCaptured): Partial<Looked> {
  if (why === "source_refused" && reason === "not_found") return { state: "looked_absent", status };
  const base = { state: "looked_indeterminate", status } as const;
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
  const { document = null, status = null } = looked;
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
    detail: status === null ? null : ({ code: "answered", values: { status } } as unknown as LookGiven["detail"]),
  };
  must(appendLook(state.given.looks, tx, ctx, given), "a look");
}

// ---- a page's parts ----

async function parted(step: Step, work: PartsWork): Promise<Next | OrderCode> {
  const { state, ctx, order, going } = step;
  const alive = state.row(sql`SELECT document FROM ${DOCUMENT} WHERE document = ${work.document}`);
  if (alive === null) {
    state.write(null, (tx) => {
      unname(tx, `request:${requestOf(step)}`);
      leave(step, tx, null, { due: null, outstanding: 0 });
    });
    return "stop";
  }
  const until = going.signIn === null ? going.until : Number.MAX_SAFE_INTEGER;
  const ready = work.plan === null ? await startParts(state, work) : work;
  if (ready === "files_unavailable") return wait(step, work, state.now() + MINUTE);
  const end = await takeParts(state, ctx, order, ready, until);
  if (typeof end === "string") return refusedOrder(step, ready, end as OrderCode);
  const { work: left, outstanding, wait: later } = end;
  if (outstanding > 0) return wait(step, left, later, { outstanding });
  state.write(null, (tx) => {
    if (!leave(step, tx, null, { due: null, outstanding: 0, state: "captured" })) return;
    unname(tx, `request:${requestOf(step)}`);
    // What was made of the page while some of its parts were wanting is made again.
    for (const made of runIn(tx, sql`DELETE FROM ${COMPANION} WHERE document = ${work.document} RETURNING digest`))
      loosen(tx, String(made.digest), "derived");
    runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${work.document}`);
  });
  return "stop";
}

// ---- how a request came out ----

/** How a request's capture came out so far, for the call that asked for it. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
export function outcomeOf(state: CaptureState, ctx: CallContext, request: string): CaptureOutcome {
  const row = requestRow(state, request);
  if (row === null) throw new TypeError("capture: a request's row is gone");
  const document = textOrNull(row.document);
  if (document !== null && row.outcome !== null) {
    const { how, confirmed } = json<Outcome>(row.outcome);
    return filedOutcome(state, ctx, document, how === "captured" ? null : (confirmed ?? "same_bytes"));
  }
  const refusal = jsonOrNull<Refusal>(row.refusal);
  if (refusal !== null && typeof refusal !== "string") return refusal;
  const work = jsonOrNull<Work>(row.work);
  const doing: GoingOn["doing"] =
    row.state === "needs_login"
      ? "needs_login"
      : row.until_ms !== null
        ? "waiting"
        : work?.stage === "render"
          ? "rendering"
          : work?.stage === "file"
            ? "keeping"
            : "fetching";
  const until = row.until_ms === null ? null : (new Date(Number(row.until_ms)).toISOString() as Instant);
  return { outcome: "going_on", request: idOf<"CREQ">(request), doing, until };
}

/** The answer of a filing: the document it made, with the newest before it at its address, or the one that held the
 *  bytes already. */
export function filedOutcome(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  held: AlreadyHeld["confirmed"] | null,
): Captured | AlreadyHeld {
  const row = state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  const id = idOf<"INFO">(document);
  const capture = String(row?.capture) as Sha256Hex;
  const grade = noteOf(state, ctx, document);
  if (held !== null) return { outcome: "already_held", document: id, capture, confirmed: held, grade };
  return {
    outcome: "captured",
    document: id,
    capture,
    grade,
    page: row === null ? null : completenessOf(state, row),
    earlier: earlierThan(state, ctx, document),
  };
}

/** The newest document of the same address held before one, that the call may see. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
function earlierThan(state: CaptureState, ctx: CallContext, document: string): InformationId | null {
  const row = state.row(sql`SELECT seq, address_key, address_cut FROM ${DOCUMENT} WHERE document = ${document}`);
  if (row === null || row.address_key === null || Number(row.address_cut) === 1) return null;
  const before = versionsOf(arrivalsAt(state, String(row.address_key))).find(
    (version) => version.seq < Number(row.seq) && sees(state, ctx, version.document),
  );
  return before === undefined ? null : idOf<"INFO">(before.document);
}
