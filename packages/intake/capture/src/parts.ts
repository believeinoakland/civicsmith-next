// A page's parts: which are still to be taken up, by `found/html-capture`'s plan; each fetched, stood in for by an
// earlier copy, or taken from what the page loaded as it was rendered; and what became of each, as the page's rows.
import {
  beginCapture,
  type CapturePlan,
  captureLimits,
  finishCapture,
  type KnownAsset,
  nextFetch,
  type PartRecord,
  planJson,
  readPlan,
  reuseDecision,
  settleFetch,
} from "@civicsmith/found-html-capture";
import {
  type Body,
  type BrowserFault,
  fenceOf,
  fetchPart,
  judgeOrder,
  type Order,
  type OrderCode,
  openVisit,
  type RenderLoad,
  type Visit,
} from "@civicsmith/intake-fetch";
import { type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Completeness, FilesUnavailable, PagePart, PartNotHeld } from "../contract.ts";
import { keyOf } from "./address.ts";
import { fileFor, hold, keep, loosen, type Piece, readHeld, spare } from "./keep.ts";
import { pageText } from "./kinds.ts";
import { browserAgain, type CaptureState, runIn } from "./state.ts";
import { ARRIVAL, COMPANION, DOCUMENT, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { json, jsonOrNull, written } from "./values.ts";

/** One thing a page loaded as it was rendered. */
export type Loaded = {
  readonly address: string;
  /** The digest of the whole address, where the page was signed in to and the address is given without its query. */
  readonly addressSha256: Sha256Hex | null;
  readonly kind: PagePart["kind"];
  readonly outcome: RenderLoad["outcome"];
  readonly status: number | null;
  readonly held: Piece | null;
  readonly at: Instant;
};

/** What is left of a page: its parts. `arrival` is the arrival of the page they were served with. */
export type PartsWork = {
  readonly stage: "parts";
  readonly document: string;
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly charset: string | null;
  readonly base: string;
  readonly visit: Visit;
  readonly arrival: { readonly by: Actor; readonly at: Instant };
  readonly archived: boolean;
  readonly loads: readonly Loaded[];
  readonly served: (Piece & { readonly mediaType: string | null; readonly parts: readonly Piece[] }) | null;
  readonly plan: unknown;
  /** How many times in a row a host's hold was waited out. */
  readonly waited: number;
  /** How many times in a row the team's browser stopped at the part it was asked for. */
  readonly stops?: number;
};

/** Whether what a page loaded is of an address: by its digest, where the page was signed in to. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const isLoadOf = (load: Pick<Loaded, "address" | "addressSha256">, address: string): boolean =>
  load.addressSha256 === null ? keyOf(load.address) === keyOf(address) : load.addressSha256 === askedDigest(address);

/** The digest of an address as a browser asks it: whole, but for its fragment. */
const askedDigest = (address: string): Sha256Hex => sha256(address.replace(/#.*$/s, ""));

/** How a part came, kept beside it, so that one filed on its own says so. */
export type PartServedAs = {
  readonly by: Actor;
  readonly pageAt: Instant;
  readonly from: string;
  readonly host: string;
  readonly at: Instant;
  readonly archivedAt: Instant | null;
};

/** How many times in a row a hold on a part's host is waited out before the part is given up. */
const HOLDS_MAX = 3;
/** How many times in a row the team's browser may stop at a part before the part is given up. */
const STOPS_MAX = 3;
/** How often a page's parts are written down as they come. */
const WRITTEN_EVERY = 10;
/** The places of what a page loaded and names nowhere, after every part it names. */
export const LOADED_AT = 1_000_000;

async function htmlOf(state: CaptureState, work: PartsWork): Promise<string | null> {
  const bytes = await readHeld(state, work.capture, 0, Math.max(1, work.bytes));
  return bytes === null || bytes.length !== work.bytes ? null : pageText(bytes, work.charset);
}

/** What is kept of a page beside its file: whether it is a shell, how it was rendered; why none of its parts was taken
 *  up, with how many; how many are still to come, which travels as their request does not, so that a copy put back says
 *  that they are lacking; and whether nothing can be made of it, since it names more than a page is read for. */
type PageKept = {
  readonly shell: boolean;
  readonly rendered: { readonly ended: Completeness["rendered"] } | null;
  readonly untaken?: { readonly why: PartNotHeld; readonly count: number };
  readonly coming?: number;
  readonly unmade?: true;
};

export const pageOf = (row: Row): PageKept | null => jsonOrNull<PageKept>(row.page);

/** Adds to what is kept of a page. */
export function notePage(
  tx: Transaction,
  document: string,
  noted: Partial<Pick<PageKept, "untaken" | "coming" | "unmade">>,
): void {
  const [row] = runIn(tx, sql`SELECT page FROM ${DOCUMENT} WHERE document = ${document}`);
  const page = row === undefined ? null : pageOf(row);
  if (page !== null)
    runIn(tx, sql`UPDATE ${DOCUMENT} SET page = ${written({ ...page, ...noted })} WHERE document = ${document}`);
}

/** Has what is made of a page made again, once it is known which of its parts are held. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function remake(state: CaptureState, tx: Transaction, document: string): void {
  for (const made of runIn(tx, sql`DELETE FROM ${COMPANION} WHERE document = ${document} RETURNING digest`))
    loosen(tx, String(made.digest), "derived");
  runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${document}`);
}

/** Plans a page's parts. A page that names more than is planned for keeps none, says so, and is held all the same. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export async function startParts(state: CaptureState, work: PartsWork): Promise<PartsWork | FilesUnavailable> {
  const html = await htmlOf(state, work);
  if (html === null) return "files_unavailable";
  const begun = beginCapture({ html, base: work.base });
  if (begun.ok) return { ...work, plan: planJson(begun.plan) };
  if (!("size" in begun)) throw new TypeError(`capture: a page's parts could not be planned (${begun.code})`);
  state.write(null, (tx) => notePage(tx, work.document, { untaken: { why: begun.code, count: begun.size } }));
  return { ...work, plan: false };
}

/** Whether a page's plan names a part still to be asked for. */
export function isPlanned(state: CaptureState, work: PartsWork): boolean {
  const read = work.plan === null || work.plan === false ? null : readPlan(work.plan);
  if (read === null || !read.ok) return false;
  return nextFetch(read.plan, { fence: fenceOf(state.given.fetching), at: state.instant() }) !== null;
}

/** What is left of a page's parts, how many, and when they go on; or that the order for them is let out no more. */
type PartsEnd = {
  readonly work: PartsWork;
  readonly outstanding: number;
  readonly wait: number | null;
  /** What the team's browser said, where they wait for it. */
  readonly browser?: "browser_down" | "browser_full";
  readonly refused?: OrderCode;
};

/** Takes up a page's parts as far as the time allows, writing down what became of each as it goes. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:bva6ac — Fidelity of a rendition
export async function takeParts(
  state: CaptureState,
  ctx: CallContext,
  order: Order,
  given: PartsWork,
  until: number,
  /** What the files are kept for until the page names them, and what is told once, where the order is signed in and
   *  stands, before the source is first asked for a part. */
  { holder, asking }: { readonly holder: string; readonly asking: () => Promise<void> },
): Promise<PartsEnd> {
  const { fetching } = state.given;
  const read = given.plan === false ? null : readPlan(given.plan);
  if (read !== null && !read.ok) throw new TypeError("capture: a page's plan kept here could not be read");
  if (read === null) {
    write(state, given, null);
    return { work: given, outstanding: 0, wait: null };
  }
  const { plan } = read;
  const html = await htmlOf(state, given);
  if (html === null) return { work: given, outstanding: 1, wait: state.now() + 60_000 };
  const fence = fenceOf(fetching);
  const served = new Map<string, PartServedAs>();
  let work: PartsWork = given;
  let since = 0;
  let told = order.signIn === null;

  const note = (): number => {
    work = { ...work, plan: planJson(plan) };
    since = 0;
    return write(state, work, { plan, html, served });
  };
  /** Leaves the parts as they stand, once they are written down. */
  const stopped = (wait: number | null): PartsEnd => {
    const outstanding = note();
    return { work, outstanding, wait };
  };
  const noBrowser = (said: { readonly fault: BrowserFault } | { readonly until: Instant }): PartsEnd =>
    "fault" in said
      ? { ...stopped(browserAgain(state, said.fault, work.stops ?? 0)), browser: "browser_down" }
      : { ...stopped(Date.parse(said.until)), browser: "browser_full" };
  /** Counts a stop of the browser at a part, and says whether the part is given up for it. */
  const stopsAlways = ({ fault }: { readonly fault: BrowserFault }): boolean => {
    if (fault !== "stopped") return false;
    const stops = (work.stops ?? 0) + 1;
    work = { ...work, stops: stops < STOPS_MAX ? stops : 0 };
    return stops >= STOPS_MAX;
  };
  const refused = (code: OrderCode): PartsEnd => ({ ...stopped(null), refused: code });
  const failed = (reason: string, status: number | null = null) =>
    settleFetch(plan, { outcome: "failed", status, reason, fetchedAt: state.instant() });

  for (;;) {
    const step = nextFetch(plan, { fence, at: state.instant() });
    if (step === null) break;
    if (state.now() >= until) return stopped(null);
    const loaded = work.loads.find((load) => load.held !== null && isLoadOf(load, step.url));
    if (loaded?.held) {
      const bytes = await readHeld(state, loaded.held.capture, 0, loaded.held.bytes);
      if (bytes === null) return stopped(state.now() + 60_000);
      const { keep: kept } = settleFetch(plan, {
        outcome: "fetched",
        bytes,
        sha256: loaded.held.capture,
        ...(loaded.status === null ? {} : { status: loaded.status }),
        fetchedAt: loaded.at,
      });
      if (kept) served.set(step.url, servedAs(work, loaded.address, loaded.at, null));
      continue;
    }
    // canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
    const known = work.archived ? null : knownPart(state, step.url);
    const reuse = known === null ? null : reuseDecision(step.reference, known, { now: state.now() });
    const size = known?.size ?? 0;
    // The copy is kept from here on, whatever becomes of the pages that hold it before this one does.
    if (known !== null && reuse?.reuse === true && spare(state, known.sha256 as Sha256Hex, size, holder)) {
      const bytes = await readHeld(state, known.sha256 as Sha256Hex, 0, Math.max(1, size));
      if (bytes !== null) {
        settleFetch(plan, { outcome: "reused", known, bytes });
        continue;
      }
    }
    if (!told && judgeOrder(fetching, ctx, order).ok) {
      told = true;
      await asking();
    }
    const part = await fetchPart(fetching, ctx, order, work.visit, plan, {
      mostBytes: captureLimits.partBytes,
      answerWithinMs: 15_000,
    });
    if (!part.ok) {
      switch (part.code) {
        case "visit_over": {
          const visit = await openVisit(fetching, ctx, order, work.visit);
          if (visit.ok) {
            work = { ...work, visit: visit.value };
            continue;
          }
          if (visit.code === "host_held" && work.waited < HOLDS_MAX) {
            work = { ...work, waited: work.waited + 1 };
            return stopped(Date.parse(visit.until));
          }
          if (visit.code === "browser_down" || visit.code === "browser_full") return noBrowser(visit);
          if (visit.code === "sign_in_asked") return stopped(null);
          if (visit.code === "visit_over" || visit.code === "host_held") {
            failed("visit_over");
            break;
          }
          return refused(visit.code as OrderCode);
        }
        case "host_held":
          if (work.waited < HOLDS_MAX) {
            work = { ...work, waited: work.waited + 1 };
            return stopped(Date.parse(part.until));
          }
          failed(part.why);
          break;
        case "browser_down":
          if (!stopsAlways(part)) return noBrowser(part);
          failed("browser_stopped");
          break;
        case "browser_full":
          return noBrowser(part);
        case "sign_in_asked":
          // What is left waits for the member to sign in anew.
          return stopped(null);
        case "source_refused":
          settleFetch(plan, { outcome: "failed", status: part.status, fetchedAt: state.instant() });
          break;
        case "source_failed":
          failed(part.reason, part.status);
          break;
        case "body_too_large":
          failed("too_large");
          break;
        case "redirect_refused":
        case "drive_not_a_document":
        case "drive_shell":
        case "address_malformed":
        case "address_not_https":
        case "address_not_public":
        case "private_address":
          failed(part.code);
          break;
        case "no_part_left":
          return stopped(null);
        default:
          return refused(part.code);
      }
    } else {
      const { observed, through, body } = part.value;
      const read = await wholeOf(body);
      if (typeof read === "object" && "fault" in read && !stopsAlways(read)) return noBrowser(read);
      const bytes = typeof read === "object" && "fault" in read ? "browser_stopped" : read;
      if (typeof bytes === "string") failed(bytes, observed.status);
      else {
        const digest = sha256(bytes);
        const { keep: kept } = settleFetch(plan, {
          outcome: "fetched",
          bytes,
          sha256: digest,
          status: observed.status,
          ...(observed.mediaType === null ? {} : { contentType: observed.mediaType }),
          fetchedAt: observed.at,
        });
        if (kept) {
          if ((await keep(state, bytes, holder)) === "files_unavailable") {
            // The part is asked for again with the plan as it was last written down.
            return { work, outstanding: 1, wait: state.now() + 60_000 };
          }
          const archivedAt = through.route === "archive" ? through.archivedAt : null;
          served.set(step.url, servedAs(work, observed.servedFrom, observed.at, archivedAt, observed.servedBy));
        }
        work = { ...work, waited: 0, stops: 0 };
      }
    }
    since += 1;
    if (since >= WRITTEN_EVERY) note();
  }
  return stopped(null);
}

const servedAs = (
  { arrival }: PartsWork,
  from: string,
  at: Instant,
  archivedAt: Instant | null,
  host: string = hostIn(from),
): PartServedAs => ({ by: arrival.by, pageAt: arrival.at, from, host, at, archivedAt });

const hostIn = (address: string): string => /^[a-z]+:\/\/([^/?#:]+)/i.exec(address)?.[1]?.toLowerCase() ?? address;

/** Reads a part whole: it is held to a size that fits in memory. */
async function wholeOf(
  body: Body,
): Promise<Uint8Array | "too_large" | "interrupted" | { readonly fault: BrowserFault }> {
  const pieces: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const next = await body.next();
    if (!next.ok) {
      if (next.code === "browser_down") return { fault: next.fault };
      return next.code === "body_too_large" ? "too_large" : "interrupted";
    }
    if (next.value === null) break;
    pieces.push(next.value);
    size += next.value.length;
  }
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  return whole;
}

/** What earlier captures hold of a part's address, by which one of them may stand in for a fetch now. What came with a
 *  page that was signed in to stands in for nothing: the source may serve it to that member alone. Nor does what came
 *  with a page over an unprotected connection: anyone on the way could have changed it, and the source may offer better
 *  by now. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
function knownPart(state: CaptureState, address: string): KnownAsset | null {
  const rows = state.rows(
    sql`SELECT document, capture, bytes, media_type, served FROM ${PART} WHERE address_key = ${keyOf(address)} AND capture IS NOT NULL AND served IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${ARRIVAL} a WHERE a.document = ${PART}.document AND a.at = ${PART}.served ->> '$.pageAt' AND a.by_member = ${PART}.served ->> '$.by' AND (a.signed_in = 1 OR a.unprotected = 1)) ORDER BY served ->> '$.at' DESC, document DESC, place DESC LIMIT 200`,
  );
  const [latest] = rows;
  if (latest === undefined) return null;
  const { at } = json<PartServedAs>(latest.served);
  let stable = at;
  for (const row of rows) {
    if (row.capture !== latest.capture) break;
    stable = json<PartServedAs>(row.served).at;
  }
  const { pages } = state.row(
    sql`SELECT count(DISTINCT document) AS pages FROM ${PART} WHERE address_key = ${keyOf(address)} AND capture = ${String(latest.capture)}`,
  ) ?? { pages: 0 };
  return {
    sha256: String(latest.capture),
    size: Number(latest.bytes),
    ...(latest.media_type === null ? {} : { contentType: String(latest.media_type) }),
    documents: Number(pages),
    lastFetched: at,
    lastFetchedBy: String(latest.document),
    stableSince: stable,
  };
}

/** Why a part is not held, as it is told: a part over the bound for one is too large however that was found. */
export const whyOf = (record: PartRecord): PartNotHeld | null =>
  record.ok
    ? null
    : record.fetchReason === "too_large" || record.fetchReason === "address_cut_back"
      ? record.fetchReason
      : (record.reason ?? "fetch_failed");

type PartsTaken = {
  readonly plan: CapturePlan;
  readonly html: string;
  readonly served: ReadonlyMap<string, PartServedAs>;
};

const write = (state: CaptureState, work: PartsWork, taken: PartsTaken | null): number =>
  state.write(null, (tx) => writeParts(state, tx, work, taken));

/** Gives up what is left of a page's parts, where its address was cut back, so that it names another page, its asker
 *  stopped the request, or the act behind it stands no more (`why` is then the order's refusal): each reads as not
 *  held, and one stands for all where nobody had read yet which there are. */
// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function giveUpParts(
  state: CaptureState,
  tx: Transaction,
  work: PartsWork,
  why: "address_cut_back" | "withdrawn" | OrderCode,
): void {
  remake(state, tx, work.document);
  const read = work.plan === null || work.plan === false ? null : readPlan(work.plan);
  if (read === null || !read.ok) {
    if (work.plan === null)
      notePage(tx, work.document, {
        untaken: { why: why === "address_cut_back" ? why : "fetch_failed", count: 1 },
      });
    writeParts(state, tx, work, null);
    return;
  }
  const { plan } = read;
  const at = state.instant();
  while (nextFetch(plan, { fence: fenceOf(state.given.fetching), at }) !== null)
    settleFetch(plan, { outcome: "failed", reason: why, fetchedAt: at });
  writeParts(state, tx, work, { plan, html: "", served: new Map() });
}

/** Writes down what became of a page's parts, its plan and the files it holds, and answers how many are still to
 *  come. */
function writeParts(state: CaptureState, tx: Transaction, work: PartsWork, taken: PartsTaken | null): number {
  const { document } = work;
  const result =
    taken === null
      ? null
      : finishCapture(taken.plan, taken.html, {
          fence: fenceOf(state.given.fetching),
          primarySha: work.capture,
          at: state.instant(),
        });
  const records = result?.records ?? [];
  const named = new Set(records.map(({ addressNorm }) => addressNorm));
  const digests = new Set(
    work.loads.some(({ addressSha256 }) => addressSha256 !== null) ? records.map(({ url }) => askedDigest(url)) : [],
  );
  const others = work.loads.filter(({ address, addressSha256 }) =>
    addressSha256 === null ? !named.has(keyOf(address)) : !digests.has(addressSha256),
  );
  const [alive] = runIn(tx, sql`SELECT document FROM ${DOCUMENT} WHERE document = ${document}`);
  if (alive === undefined) return 0;
  const put = (place: number, part: Omit<PagePart, "document" | "heldFrom">, served: PartServedAs | null) => {
    const { address, kind, held, why, reused } = part;
    const asServed = served === null ? null : written(served);
    runIn(
      tx,
      sql`INSERT INTO ${PART} (document, place, address, address_key, kind, capture, bytes, media_type, why, reused, served) VALUES (${document}, ${place}, ${address}, ${keyOf(address)}, ${kind}, ${held?.capture ?? null}, ${held?.bytes ?? null}, ${held?.mediaType ?? null}, ${why}, ${reused ? 1 : 0}, ${asServed}) ON CONFLICT (document, place) DO UPDATE SET address = excluded.address, address_key = excluded.address_key, kind = excluded.kind, capture = excluded.capture, bytes = excluded.bytes, media_type = excluded.media_type, why = excluded.why, reused = excluded.reused, served = coalesce(excluded.served, served)`,
    );
    if (held !== null)
      fileFor(tx, {
        document,
        holds: "part",
        capture: held.capture,
        bytes: held.bytes,
        name: null,
        mediaType: held.mediaType,
        fetched: true,
        at: state.instant(),
      });
  };
  records.forEach((record, place) => {
    const held =
      record.ok && record.sha256 !== undefined
        ? {
            capture: record.sha256 as Sha256Hex,
            bytes: record.size ?? 0,
            mediaType: record.contentType ?? null,
          }
        : null;
    const { url: address, kind } = record;
    const part = { address, kind, held, why: whyOf(record), reused: record.fetchedThisCapture === false };
    put(place, part, taken?.served.get(record.url) ?? null);
  });
  runIn(
    tx,
    sql`DELETE FROM ${PART} WHERE document = ${document} AND place >= ${records.length} AND place < ${LOADED_AT - 1}`,
  );
  if (work.served !== null) {
    const { capture, bytes, mediaType, parts } = work.served;
    hold(state, tx, capture, bytes, parts);
    const held = { capture, bytes, mediaType };
    put(LOADED_AT - 1, { address: work.base, kind: "served_page", held, why: null, reused: false }, null);
  }
  others.forEach(({ address, kind, held, outcome, at }, i) => {
    const why: PartNotHeld | null = held !== null ? null : outcome === "completed" ? "fetch_failed" : outcome;
    const part = {
      address,
      kind,
      held: held === null ? null : { ...held, mediaType: null },
      why,
      reused: false,
    };
    put(LOADED_AT + i, part, held === null ? null : servedAs(work, address, at, null));
  });
  if (taken !== null)
    runIn(
      tx,
      sql`INSERT INTO ${PAGE_PLAN} (document, base, charset, plan) VALUES (${document}, ${work.base}, ${work.charset}, ${written(planJson(taken.plan))}) ON CONFLICT (document) DO UPDATE SET plan = excluded.plan`,
    );
  const coming = result?.outstanding ?? 0;
  notePage(tx, document, { coming });
  return coming;
}

/** How whole a captured page is, or `null` for what is no page. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export function completenessOf(state: CaptureState, row: Row): Completeness | null {
  const page = pageOf(row);
  if (page === null) return null;
  const document = String(row.document);
  const [work] = state.rows(
    sql`SELECT outstanding FROM ${REQUEST} WHERE document = ${document} AND work IS NOT NULL ORDER BY seq LIMIT 1`,
  );
  // What was still to come when no request is left to bring it, as in a copy put back, was not fetched.
  const lost = work === undefined ? (page.coming ?? 0) : 0;
  const counts = state.rows(
    sql`SELECT why, sum(parts) AS parts FROM (SELECT why, count(*) AS parts FROM ${PART} WHERE document = ${document} AND kind <> 'served_page' GROUP BY why UNION ALL SELECT 'fetch_failed', ${lost} WHERE ${lost} > 0) GROUP BY why ORDER BY why`,
  );
  // A part held back reads as still to come only while something will come for it.
  const comes = (why: unknown): boolean => work !== undefined && (why === "deferred" || why === "platform_limit");
  return {
    rendered: page.rendered?.ended ?? null,
    partsHeld: Number(counts.find(({ why }) => why === null)?.parts ?? 0),
    partsNotHeld: [
      ...counts
        .filter(({ why }) => why !== null && !comes(why))
        .map(({ why, parts }) => ({ why: String(why) as PartNotHeld, count: Number(parts) })),
      ...(page.untaken === undefined ? [] : [page.untaken]),
    ],
    outstanding: Number(work?.outstanding ?? 0),
    shell: page.shell,
  };
}

/** Whether a page lacks a part: one that was never the document's, and one candidate of an image held in another, are
 *  not lacking. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export const lacks = ({ partsNotHeld, outstanding }: Completeness): boolean =>
  outstanding > 0 || partsNotHeld.some(({ why }) => !NOT_LACKING.includes(why));

const NOT_LACKING: readonly PartNotHeld[] = [
  "third_party",
  "outside_the_document",
  "collapsed_srcset_family",
  "refused_scheme",
];
