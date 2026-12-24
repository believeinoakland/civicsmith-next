// The page as it looked, and the links it carries: both come of one finishing of the page's plan, so they are made
// together, once the page is in use, and again when parts that were still coming have ended.
import { decodeText } from "@civicsmith/found-formats-container";
import {
  beginCapture,
  type CapturePlan,
  finishCapture,
  type LinkRecord,
  nextFetch,
  pageBounds,
  planJson,
  readPlan,
  settleFetch,
} from "@civicsmith/found-html-capture";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { begin, dropPage, finish, markDue, servedAs, takeBack } from "./derive.ts";
import { fileRow, giveUp, intended, letGo, putWhole, readBytes } from "./keep.ts";
import { NOWHERE } from "./pages.ts";
import { keepPlan, partsNamed, planHeld } from "./plan.ts";
import { insert, remove, rowOf, runIn } from "./rows.ts";
import { docRow, everCut, inUse, partInUse, seenDoc } from "./sight.ts";
import { State } from "./state.ts";
import { COMPANION, type CompanionRow, type DocRow, LINK, PAGE_OVER, PART, type PartRow, SWEEP } from "./tables.ts";
import { accept, digestOf, refuse } from "./values.ts";

/** Both runtimes have these, and the language's own types name neither. */
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new (encoding: string, how: { ignoreBOM: boolean }) => { decode(bytes: Uint8Array): string };
const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

// ---- what stands in the way ----

/** Why what is made of a page can't be read by a call that sees it, or `null`. */
export function withheld(
  state: State,
  ctx: CallContext,
  row: DocRow,
): C.NotAPage | C.DocumentNotInUse | C.PageOverBound | C.PageUnreadable | C.NotDerivedYet | null {
  if (!row.page) return "not_a_page";
  if (inUse(state, ctx, row.document) !== null) return "document_not_in_use";
  const { document } = row;
  const [over] = state.rows(
    sql`SELECT code FROM ${PAGE_OVER} WHERE document = ${document} UNION ALL
        SELECT 'page_unreadable' AS code FROM ${SWEEP} WHERE document = ${document} AND what = 'links' AND given_up = 1`,
  );
  if (over !== undefined) return over.code === "page_unreadable" ? "page_unreadable" : "page_over_bound";
  return companionRow(state, document) === null ? "not_derived_yet" : null;
}
const companionRow = (state: State, document: C.InformationId): CompanionRow | null => {
  const [row] = state.rows(sql`SELECT * FROM ${COMPANION} WHERE document = ${document}`);
  return row === undefined ? null : rowOf(COMPANION, row);
};

// ---- the making ----

const fence = (url: string): boolean => readPublicAddress(url).ok;
/** The most kept of an address as it is written: a whole picture may stand in one, and the page itself has it still. */
const WRITTEN_MOST = 100_000;

/** Makes a page's links and its companion; `false` where the files can't be reached. A part whose bytes are lost is
 *  shown as what it was, and never holds the page up. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function makePage(state: State, ctx: CallContext, row: DocRow): Promise<boolean> {
  const { document } = row;
  const making = begin(state, document, "links");
  if (making === null) return true;
  const away = () => {
    takeBack(state, document, making);
    return false;
  };
  const refused = state.rows(sql`SELECT 1 AS held FROM ${PAGE_OVER} WHERE document = ${document}`).length > 0;
  if (refused) {
    finish(state, ctx, document, making, () => {});
    return true;
  }
  const text = await textOf(state, row);
  if (text === "away") return away();
  if (text === null) {
    state.transact(ctx, (tx) => accept(unreadable(tx, document)));
    return true;
  }
  const begun = await planOf(state, row, text);
  if (begun === "away") return away();
  if (!begun.ok) {
    const { code, size } = begun;
    finish(state, ctx, document, making, (tx) => insert(tx, PAGE_OVER, { document, code, size }, "replace"));
    return true;
  }

  const primarySha = digestOf(row.capture ?? "");
  const named = begun.anew ? partsNamed(begun.plan, text, row.entered) : [];
  // Finishing writes the page's links and an instant into the plan: what is kept is the plan as it stood before.
  const plan = begun.anew ? readPlan(planJson(begun.plan)) : null;
  // The instant stands in the copy itself. It is the page's own, so that the copy made again of the same page and parts
  // is the same bytes, in a team's copy put back too; when this one was made is kept beside it.
  // canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
  const made = finishCapture(begun.plan, text, { fence, primarySha, at: row.entered });
  const kept = await putWhole(state, utf8(made.companion), "derived");
  if (!kept.ok) return away();
  const { digest } = kept.value;
  let written = false;
  finish(state, ctx, document, making, (tx) => {
    // The file may have been cleared since it was put.
    const file = fileRow(state, digest, "derived");
    if (file === null || file.state === "clearing") throw new TypeError("capture: a page's companion was cleared");
    const before = companionRow(state, document);
    if (before !== null && before.digest !== digest) letGo(tx, state, [before.digest], "derived");
    const companion = { document, of_capture: primarySha, digest, made: making.at, open: begun.open };
    insert(tx, COMPANION, companion, "replace");
    intended(tx, [digest], "derived");
    // Of a page whose address was cut back, one read against none names no part as it is held, and is no plan of theirs.
    const isTheirs = servedAs(state, row).addressed !== null || !everCut(state, document);
    const kept = isTheirs && planHeld(state, document) === null;
    if (plan?.ok && kept) keepPlan(tx, state, document, plan.plan, named, false);
    writeLinks(tx, state, row, made.links);
    markDue(tx, state, document, ["edges", "verdicts"]);
    written = true;
  });
  if (!written) giveUp(state, kept.value, "derived");
  return true;
}
/** Nothing here decodes the page, or its bytes are lost: no trying again would read it. */
function unreadable(tx: Transaction, document: C.InformationId): void {
  runIn(tx, sql`UPDATE ${SWEEP} SET due = NULL, given_up = 1 WHERE document = ${document} AND what = 'links'`);
}

async function textOf(state: State, row: DocRow): Promise<string | null | "away"> {
  if (row.capture === null || row.bytes === null) return null;
  const read = await readBytes(state, row.capture, 0, row.bytes);
  if (!read.ok) return read.code === "files_unavailable" ? "away" : null;
  const decoded = decodeText(read.value, { declared: servedAs(state, row).charset, kind: "html" });
  return decoded.ok ? decoded.text : null;
}

type Begun =
  | { readonly ok: true; readonly plan: CapturePlan; readonly open: boolean; readonly anew: boolean }
  | { readonly ok: false; readonly code: C.PartNotHeld; readonly size: number };
/** The page's plan as its capture left it; or, where there is none, as in a team's copy put back, made again from the
 *  page and settled by what is known of each part, with nothing asked of any source. */
async function planOf(state: State, row: DocRow, html: string): Promise<Begun | "away"> {
  const { document } = row;
  const held = planHeld(state, document);
  if (held !== null) return { ok: true, ...held, anew: false };
  const begun = beginCapture({ html, base: baseOf(state, row) }, { platformCeiling: null });
  if (!begun.ok) {
    if ("size" in begun) return begun;
    throw new TypeError(`capture: a page could not be planned (${begun.code})`);
  }
  const { plan } = begun;
  const parts = new Map<string, PartRow>();
  for (const one of partRows(state, document)) {
    parts.set(one.address, one);
    if (one.address_norm !== null && !parts.has(one.address_norm)) parts.set(one.address_norm, one);
  }
  for (;;) {
    const step = nextFetch(plan, { fence, at: row.entered });
    if (step === null) return { ok: true, plan, open: false, anew: true };
    const part = parts.get(step.url) ?? parts.get(normOf(step.url) ?? "");
    if (part?.capture == null) {
      const fetchedAt = part?.fetched_at ?? row.entered;
      settleFetch(plan, {
        outcome: "failed",
        reason: part?.why ?? "deferred",
        status: part?.status ?? null,
        fetchedAt,
      });
      continue;
    }
    const known = { sha256: part.capture, size: part.bytes ?? 0, ...typed(part.media_type) };
    let bytes: Uint8Array | null = null;
    // Only a stylesheet is read, since it names parts itself.
    if (step.reference.kind === "stylesheet" && (part.bytes ?? 0) <= pageBounds.bytes.bound) {
      const read = await readBytes(state, part.capture, 0, part.bytes ?? 0);
      if (!read.ok && read.code === "files_unavailable") return "away";
      if (read.ok) bytes = read.value;
    }
    settleFetch(plan, { outcome: "reused", known, ...(bytes === null ? {} : { bytes }) });
  }
}
const typed = (contentType: string | null) => (contentType === null ? {} : { contentType });
const partRows = (state: State, document: C.InformationId): readonly PartRow[] =>
  state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document} ORDER BY seq`).map((one) => rowOf(PART, one));
/** What a page's relative addresses are read against: where it was served, or the address an archive's copy is of. One
 *  that was brought with no address, or whose address was cut back, is read against nothing. */
function baseOf(state: State, row: DocRow): string {
  const { addressed } = servedAs(state, row);
  if (addressed === null) return NOWHERE;
  const { transport, address } = addressed;
  const served = transport !== null && transport.through.route === "publisher" ? transport.servedFrom : address;
  return served ?? NOWHERE;
}

const hostOf = (norm: string): string => norm.replace(/^[a-z]+:\/\/([^/?#]*).*$/s, "$1");
const PARTITION = { anchor: "inside", intra: "alongside", deferred: "deferred", refused: "refused" } as const;
// canon:2c79mb — Every link is put in one of four partitions
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
function writeLinks(tx: Transaction, state: State, row: DocRow, links: readonly LinkRecord[]): void {
  const { document } = row;
  const own = servedAs(state, row).addressed?.address_norm ?? null;
  const host = own === null ? null : hostOf(own);
  remove(tx, LINK, { document });
  links.forEach((link, idx) => {
    const norm = link.type === "deferred" || link.type === "intra" ? normOf(link.address ?? "") : null;
    const here = link.type === "anchor" && link.address !== NOWHERE ? link.address : null;
    insert(tx, LINK, {
      document,
      idx,
      written: link.ref.slice(0, WRITTEN_MOST).replace(/\p{Cs}/gu, "\uFFFD"),
      address: norm === null ? here : link.address,
      address_norm: norm,
      partition: PARTITION[link.type],
      refused: link.type === "refused" ? (link.reason ?? "unresolvable") : null,
      chrome: link.chrome,
      page_n: row.n,
      host,
    });
  });
}
/** Takes an address that was cut back out of what was made of the page that was at it. Whatever is read against it
 *  names another page now, so the links and the companion go, and are made anew as those of a page of no address. */
export function cutPage(tx: Transaction, state: State, document: C.InformationId): void {
  if (docRow(state, document)?.page !== true) return;
  dropPage(tx, state, document);
  markDue(tx, state, document, ["links"]);
}

// ---- the reading ----

const NAMED = /about:capture#([0-9a-f]{64})/g;
const UNAVAILABLE = "about:capture#unavailable";
/** Each place that shows nothing, and not the label at the start, which says what that looks like. */
const SHOWS_NOTHING = /(?<!unavailable=)about:capture#unavailable/g;
// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const companionOf: typeof C.companionOf = async (capturing, ctx, asked) => {
  const state = State.of(capturing);
  const judged = () => {
    const row = seenDoc(state, ctx, asked);
    if (row === null) return refuse("document_unknown");
    const code = withheld(state, ctx, row);
    return code === null ? accept(row) : refuse(code);
  };
  const first = judged();
  if (!first.ok) return first;
  const { document } = first.value;
  const made = companionRow(state, document);
  if (made === null) return refuse("not_derived_yet");
  const size = fileRow(state, made.digest, "derived")?.bytes ?? 0;
  const read = await readFile(state.given.derived, made.digest, { offset: 0, length: Math.max(size, 1) });
  // It may have gone from sight, or out of use, or been made anew, while it was read.
  const again = judged();
  if (!again.ok) return again;
  if (!read.ok) return refuse("files_unavailable");

  const parts = new Set(partRows(state, document).flatMap((one) => one.capture ?? []));
  const usable = new Map<string, boolean>();
  const shown = (digest: Sha256Hex): boolean => {
    const known = usable.get(digest) ?? (parts.has(digest) && partInUse(state, document, digest) === null);
    usable.set(digest, known);
    return known;
  };
  const html = new TextDecoder("utf-8", { ignoreBOM: true })
    .decode(read.value.bytes)
    .replace(NAMED, (whole, digest: string) => (shown(digest as Sha256Hex) ? whole : UNAVAILABLE));
  return accept({
    of: made.of_capture,
    digest: sha256(utf8(html)),
    html,
    made: made.made,
    unavailable: html.match(SHOWS_NOTHING)?.length ?? 0,
  });
};
