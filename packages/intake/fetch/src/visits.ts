// A page's visit: leave to take up its parts on the admission already given for it, for ten minutes; and the parts.
import { type CapturePlan, nextFetch } from "@civicsmith/found-html-capture";
import type { Accepted, Instant, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  AddressCode,
  FetchBounds,
  Fetching,
  FetchRefusal,
  FromArchive,
  NoPartLeft,
  Order,
  PartServed,
  PublicAddress,
  Visit,
  VisitOver,
} from "../contract.ts";
import { fenceOf, hostOf, isUnprotected, overHttps, readPublicAddress } from "./address.ts";
import { fetchCopy } from "./archive.ts";
import { dropBody } from "./body.ts";
import { keepBrowserOf } from "./browsers.ts";
import { bodyOf, reach, reachSignedIn, refusalOf } from "./exchange.ts";
import { ARCHIVE, httpsForm, rawCopy, stampOf } from "./memento.ts";
import { type Judged, judge, madeOf, type Ready, readied } from "./order.ts";
import { accept, refuse } from "./outcome.ts";
import { admit, cooling, heldRefusal } from "./pace.ts";
import { sleep } from "./platform.ts";
import { FetchState } from "./state.ts";
import { VISIT } from "./tables.ts";

const MINUTE = 60_000;
/** How long a visit lasts. */
const VISIT_MS = 10 * MINUTE;
/** How long a visit that is over is still known, so that another may be opened for the same page. */
const KNOWN_MS = 30 * 24 * 60 * MINUTE;
/** The most a part is held back after the one before, so that a page's parts are not asked for all at once. */
const STAGGER_MS = 250;

/** The copy a page was served as, where an archive served it: the instant, and what it is a copy of. */
export type Copied = Pick<FromArchive, "archivedAt" | "original">;

/** Opens a visit for a page and the member it was fetched for. */
// canon:y0zxhv — How a fetch is admitted
export function beginVisit(
  state: FetchState,
  { order, member }: Judged,
  servedFrom: string,
  copied: Copied | null,
): Visit {
  const visit = `visit-${state.drawn(16)}`;
  const now = state.now();
  state.put(sql`DELETE FROM ${VISIT} WHERE until_ms < ${now - KNOWN_MS}`);
  state.put(
    sql`INSERT INTO ${VISIT} (visit, address, member, until_ms, served_from, copied, original) VALUES (${visit}, ${order.address}, ${member}, ${now + VISIT_MS}, ${servedFrom}, ${copied?.archivedAt ?? null}, ${copied?.original ?? null})`,
  );
  return visit as Visit;
}

/** The visit's row, where it is this page's and this member's. */
function visitRow(state: FetchState, { order, member }: Judged, visit: Visit): Row | null {
  return state.row(
    sql`SELECT * FROM ${VISIT} WHERE visit = ${String(visit)} AND address = ${order.address} AND member = ${member}`,
  );
}

const copiedOf = (row: Row): Copied | null =>
  row.copied === null ? null : { archivedAt: String(row.copied) as Instant, original: String(row.original) };

/** A visit under way: the order made ready, where the page was served from, and the copy it was served as. */
export type Visiting = { readonly ready: Ready; readonly servedFrom: string; readonly copied: Copied | null };

/** Judges the order again and finds the visit under way. Whoever is given one ends its session. */
export async function visiting(
  state: FetchState,
  ctx: CallContext,
  order: Order,
  visit: Visit,
): Promise<Accepted<Visiting> | FetchRefusal | Refused<VisitOver>> {
  const ready = await readied(state, ctx, order);
  if (!ready.ok) return ready;
  const row = visitRow(state, ready.value, visit);
  if (row === null || Number(row.until_ms) <= state.now()) {
    await ready.value.session?.end();
    return refuse("visit_over");
  }
  keepBrowserOf(state, ctx);
  return accept({ ready: ready.value, servedFrom: String(row.served_from), copied: copiedOf(row) });
}

export async function openVisit(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  served: Visit,
): Promise<Accepted<Visit> | FetchRefusal | Refused<VisitOver>> {
  const state = FetchState.of(fetching);
  // The host is asked nothing, so no place is opened.
  const judged = judge(state, ctx, order);
  if (!judged.ok) return judged;
  const row = visitRow(state, judged.value, served);
  if (row === null) return refuse("visit_over");
  const copied = copiedOf(row);
  const held = await admit(state, copied === null ? hostOf(order.address) : ARCHIVE.name);
  if (held !== null) return heldRefusal(held);
  keepBrowserOf(state, ctx);
  return accept(beginVisit(state, judged.value, String(row.served_from), copied));
}

type Bounds = Pick<FetchBounds, "mostBytes" | "answerWithinMs">;
type PartAnswer = Accepted<PartServed> | FetchRefusal | Refused<VisitOver | NoPartLeft | AddressCode>;

const NOT_HELD = {
  reason: "not_found",
  status: 404,
  signedIn: false,
  takesLogin: false,
  until: null,
} as const;

/** Takes up one part of the page a visit is of. */
async function partOf(
  fetching: Fetching,
  { ready, servedFrom, copied }: Visiting,
  plan: CapturePlan,
  bounds: Bounds,
): Promise<PartAnswer> {
  const state = FetchState.of(fetching);
  const fence = fenceOf(fetching);
  // Only the host is judged of what an archive's page names, since the archive answers over https whatever it copied.
  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  const reads = copied === null ? (url: string) => url : httpsForm;
  const step = nextFetch(plan, { fence: (url) => fence(reads(url)), at: state.instant() });
  if (step === null) return refuse("no_part_left");
  const address = readPublicAddress(reads(step.url));
  if (!address.ok) return address;
  const held = cooling(state, copied === null ? hostOf(address.value) : ARCHIVE.name);
  if (held !== null) return heldRefusal(held);
  await sleep(Math.floor(state.chance() * STAGGER_MS));

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  if (copied !== null) {
    const copy = await fetchCopy(state, {
      ...bounds,
      address: rawCopy({ stamp: stampOf(copied.archivedAt), original: step.url }),
      of: step.url,
      judged: ready,
      part: true,
      pacing: "visit",
    });
    if (copy === "nothing_held") return refuse("source_refused", NOT_HELD);
    if ("ok" in copy) return copy;
    const { through, observed, body } = copy;
    return accept({ through, observed, made: madeOf(ready, observed.servedFrom, null), body });
  }

  const request = {
    address: address.value,
    presenting: ready.presenting,
    headers: [],
    answerWithinMs: bounds.answerWithinMs,
    pacing: "visit",
    leads: (_led: PublicAddress) => true,
  } as const;
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  const open = isUnprotected(servedFrom);
  const reached = await (ready.session === null
    ? reach(state, { ...request, secureOnly: !open, open: open ? [hostOf(servedFrom)] : [] })
    : reachSignedIn(state, request, ready.session, bounds.mostBytes, overHttps(servedFrom as PublicAddress)));
  if ("ok" in reached) return reached;
  const { answer, observed, session, until } = reached;
  const refusal = refusalOf({ status: answer.status, until }, session !== null);
  if (refusal !== null) {
    await dropBody(answer.body);
    return refusal;
  }
  const body = await bodyOf(reached, { begins: 0, limitBytes: bounds.mostBytes });
  if ("ok" in body) return body;
  const made = madeOf(ready, observed.servedFrom, session);
  return accept({ through: { route: "publisher" }, observed, made, body });
}

// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:y0zxhv — How a fetch is admitted
export async function fetchPart(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  plan: CapturePlan,
  bounds: Bounds,
): Promise<PartAnswer> {
  const under = await visiting(FetchState.of(fetching), ctx, order, visit);
  if (!under.ok) return under;
  // A part's body, where one is given, holds the place open until it is read.
  let lent = false;
  try {
    const answer = await partOf(fetching, under.value, plan, bounds);
    lent = answer.ok && answer.value.made.signedInAs !== null;
    return answer;
  } finally {
    if (!lent) await under.value.ready.session?.end();
  }
}
