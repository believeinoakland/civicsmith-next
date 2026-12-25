// What is made of one document that is in use: its digests, and of a page the copy that shows it as it looked, with its
// links. A page is worked out from its bytes and its held parts alone, so it comes to the same whenever it is made.
import { decodeText } from "@civicsmith/found-formats-container";
import {
  beginCapture,
  type CapturePlan,
  finishCapture,
  type LinkRecord,
  nextFetch,
  normalizeAddress,
  settleFetch,
} from "@civicsmith/found-html-capture";
import { digests, type PageContext, type StackHandler, stackRegistry } from "@civicsmith/found-recognisers";
import { addressServings, documentFacts, documentsSeen, transportOf } from "@civicsmith/intake-capture";
import { keptFiles } from "@civicsmith/intake-captured-files";
import { fenceOf } from "@civicsmith/intake-fetch";
import { type PagePart, wholenessOf } from "@civicsmith/intake-gathering";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isNamed, putDerived } from "./files.ts";
import { oweFolder } from "./folders.ts";
import { judgeLater } from "./judging.ts";
import { type Claim, endClaim, keepMadeOf, madeOf, partsOfPage } from "./making.ts";
import { type Placing, placing } from "./placing.ts";
import { runIn, type State } from "./state.ts";
import { COMPANION, DIGEST, LINK, MAKING } from "./tables.ts";
import { must } from "./values.ts";

/** An address that is surely public: while the fence lets even this one not pass, it can't tell of any. */
const SURELY_PUBLIC = "https://example.com/";
/** The longest a link is kept as it is written. */
const WRITTEN_MAX = 8192;

type Digested = {
  readonly [K in keyof C.DocumentDigests]: C.DocumentDigests[K] extends string ? string : C.DocumentDigests[K];
};
/** What is compared by its bytes alone. */
const byBytes = (capture: string): Digested => ({
  identity: capture,
  rendition: capture,
  evidentiary: capture,
  normalized: [],
  method: "bytes",
});

/** A page's digests. Where the handler of its stack isn't certain, the one that takes almost nothing as machinery is
 *  used, so that any difference shows. A boundary that didn't match is named in the method, and so never compares with
 *  one that did. */
// canon:k9m1nc — Digests beyond identity are computed only when the stack was identified with certainty
// canon:gan5m1 — An unrecognized document gets the conservative handler, which reports any difference
// canon:16rx33 — A boundary that does not match normalizes nothing and records that it missed
// canon:fhj2ah — What was normalized is recorded by family, count and volume
function digestsOfPage(bytes: Uint8Array, context: PageContext): Digested {
  const stacks = stackRegistry();
  const known = stacks.identify(context);
  const plain = stacks.all().find((one) => one.conservative === true) as StackHandler;
  const handler = known.confidence === "certain" ? known.handler : plain;
  const found = digests(bytes, handler, context);
  return {
    identity: found.identity,
    rendition: found.rendition,
    evidentiary: found.evidentiary,
    normalized: found.applied
      .filter((one) => one.count > 0)
      .map((one) => ({ family: one.rule, count: one.count, bytes: one.bytes })),
    method: `${handler.key}@${handler.version}${found.boundaryMissed === true ? " boundary missed" : ""}`,
  };
}

/** What a page came with: the address its references lead from, and the encoding it was said to be in. */
function cameWith(state: State, ctx: CallContext, document: Id<string>, address: string | null, type: string | null) {
  const [first] = must(transportOf(state.given.capturing, ctx, document), "a document the consumer sees");
  const header = first?.headers.find((one) => one.name.toLowerCase() === "content-type")?.value ?? type;
  // What the team's browser showed is written out by it, and always in UTF-8, whatever the source's answer said.
  const isRendered = (wholenessOf(state.given.gathering, [document])[0]?.rendered ?? null) !== null;
  const charset = isRendered ? "utf-8" : (/;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(header ?? "")?.[1] ?? null);
  const from =
    first === undefined
      ? address
      : first.through.route === "publisher"
        ? first.servedFrom
        : first.through.route === "archive"
          ? first.through.original
          : address;
  return { from, charset, headers: first?.headers ?? [] };
}

/** Reads a page for the copy that shows it, each part that it names being held or not as the page's parts say. */
async function planned(
  state: State,
  plan: CapturePlan,
  place: Placing,
  parts: readonly PagePart[],
  at: Instant,
): Promise<boolean> {
  const files = keptFiles(state.given.fileHold);
  const held = new Map<string, NonNullable<PagePart["held"]>>();
  // What the source first sent for a page that was rendered is no part that the page names.
  for (const part of parts)
    if (part.held !== null && part.kind !== "served_page") held.set(normalizeAddress(part.address), part.held);
  for (let step = nextFetch(plan, { fence: place.fence, at }); step !== null; ) {
    const file = held.get(place.partAt(step.url));
    if (file === undefined) settleFetch(plan, { outcome: "failed", reason: "not_held", fetchedAt: at });
    else {
      const { capture, bytes: size, mediaType } = file;
      const known = { sha256: capture, size, ...(mediaType === null ? {} : { contentType: mediaType }) };
      // A stylesheet is read for the parts that it names in its turn, whatever its own use: none of it is given out.
      const read = step.reference.kind === "stylesheet" && size > 0 ? await files.read(capture, 0, size) : null;
      if (read !== null && !read.ok && read.code === "files_unavailable") return false;
      settleFetch(plan, { outcome: "reused", known, ...(read?.ok === true ? { bytes: read.value } : {}) });
    }
    step = nextFetch(plan, { fence: place.fence, at });
  }
  return true;
}

/** Makes one document's digests, copy and links, or ends the claim on it as it stands. */
export async function make(state: State, ctx: CallContext, claim: Claim): Promise<void> {
  const { capturing, captureHold, fetching } = state.given;
  const { document } = claim;
  const [facts] = documentFacts(capturing, [document]);
  const [seen] = documentsSeen(captureHold, ctx, [document]);
  if (facts === null || facts === undefined || seen === null || seen === undefined)
    return endClaim(state, claim, { state: "withheld" }, (tx) => dropMade(tx, document));
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  if (seen.heldFrom !== null) return endClaim(state, claim, { state: "withheld" });
  const { capture } = seen;
  const { entered, addressCut: isCut } = facts;
  /** Ends the claim, what else rests on the document being judged anew. Where its address was cut back meanwhile, what
   *  was read against the longer one is not kept: the cut has it made again. */
  const end = (how: Parameters<typeof endClaim>[2], write: (tx: Transaction) => void = () => {}): void =>
    endClaim(state, claim, how, (tx) => {
      if (documentFacts(capturing, [document])[0]?.addressCut !== isCut) return;
      write(tx);
      judgeLater(state, tx, "page", document);
      for (const one of addressServings(captureHold, { document }))
        if (!one.cut) judgeLater(state, tx, "address", normalizeAddress(one.address));
      oweFolder(state, tx, document);
    });
  if (capture === null) return end({ state: "made" });
  const parts = partsOfPage(state, document);
  if (parts === "no page") return end({ state: "made" }, (tx) => keepDigests(tx, document, byBytes(capture), entered));
  if (parts === null) return endClaim(state, claim, { state: "due" });
  const of = madeOf(isCut, parts);
  if (claim.madeOf === of) return end({ state: "made" });

  const unmade = (why: C.PageOverBound | "page_unreadable", found: Digested) =>
    end({ state: "unmade", why }, (tx) => {
      keepDigests(tx, document, found, entered);
      keepMadeOf(tx, document, of, why);
    });
  if (claim.isGivenUp) return unmade("page_unreadable", byBytes(capture));
  const read = await keptFiles(state.given.fileHold).read(capture, 0, seen.bytes ?? 1);
  if (!read.ok)
    return read.code === "files_unavailable"
      ? endClaim(state, claim, { state: "due" })
      : unmade("page_unreadable", byBytes(capture));
  const bytes = read.value;
  const { from, charset, headers } = cameWith(state, ctx, document, facts.address, seen.mediaType);
  const decoded = decodeText(bytes, { declared: charset, kind: "html" });
  const found = digestsOfPage(bytes, {
    headers: Object.fromEntries(headers.map((one) => [one.name.toLowerCase(), one.value])),
    locator: facts.address,
    contentType: seen.mediaType,
    charset,
    ...(decoded.ok ? { text: decoded.text } : {}),
  });
  if (!decoded.ok) return unmade("page_unreadable", found);
  const fence = fenceOf(fetching);
  if (!fence(SURELY_PUBLIC)) return endClaim(state, claim, { state: "due" });
  const place = placing(
    isCut ? facts.address : from,
    isCut,
    fence,
    new Set(parts.map((one) => normalizeAddress(one.address))),
  );
  const begun = beginCapture({ html: decoded.text, base: place.base }, { platformCeiling: null, alreadySpent: 0 });
  if (!begun.ok) {
    if (begun.code === "base_invalid" || begun.code === "limit_invalid") throw new TypeError(`review: ${begun.code}`);
    return unmade("page_over_bound", found);
  }
  if (!(await planned(state, begun.plan, place, parts, entered))) return endClaim(state, claim, { state: "due" });
  // Its instant is the document's own, so that the copy made again is the same copy.
  const made = finishCapture(begun.plan, decoded.text, { fence: place.fence, primarySha: capture, at: entered });
  const file = new TextEncoder().encode(place.told(made.companion));
  const digest = sha256(file);
  // canon:rmtktn — The consequences of a change are written before the record of the change
  if (!(await putDerived(state, digest, file))) return endClaim(state, claim, { state: "due" });
  end({ state: "made" }, (tx) => {
    keepDigests(tx, document, found, entered);
    runIn(
      tx,
      sql`INSERT INTO ${COMPANION} (document, digest, made) VALUES (${document}, ${digest}, ${state.instant()}) ON CONFLICT (document) DO UPDATE SET digest = excluded.digest, made = excluded.made`,
    );
    isNamed(state, tx, digest);
    keepLinks(state, tx, document, made.links, place, entered);
    const page = facts.address !== null && URL.canParse(facts.address) ? normalizeAddress(facts.address) : null;
    const site = page === null ? null : new URL(page).host;
    runIn(tx, sql`UPDATE ${MAKING} SET page = ${page}, site = ${site} WHERE document = ${document}`);
    keepMadeOf(tx, document, of, null);
  });
}

function keepDigests(tx: Transaction, document: string, found: Digested, entered: Instant): void {
  const { identity, rendition, evidentiary, method } = found;
  runIn(
    tx,
    sql`INSERT INTO ${DIGEST} (document, identity, rendition, evidentiary, normalized, method, entered) VALUES (${document}, ${identity}, ${rendition}, ${evidentiary}, ${JSON.stringify(found.normalized)}, ${method}, ${entered}) ON CONFLICT (document) DO UPDATE SET rendition = excluded.rendition, evidentiary = excluded.evidentiary, normalized = excluded.normalized, method = excluded.method`,
  );
}

const PARTITION = { anchor: "inside", intra: "alongside", deferred: "deferred", refused: "refused" } as const;
/** Keeps a page's links as they were read, in place of those before. The address of one that leads into the page itself
 *  is the page's, and is not kept with it, since the page's may be cut back. */
// canon:2c79mb — Every link is put in one of four partitions
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
function keepLinks(
  state: State,
  tx: Transaction,
  document: string,
  links: readonly LinkRecord[],
  place: Placing,
  entered: Instant,
): void {
  const now = state.instant();
  // Where nothing on the page is marked as furniture, that a link stands outside of any says nothing.
  const isMarked = links.some((one) => one.chrome);
  runIn(tx, sql`DELETE FROM ${LINK} WHERE document = ${document}`);
  links.forEach((one, at) => {
    const isCarried = (one.type === "deferred" || one.type === "intra") && one.address !== null;
    const compared = isCarried && one.address !== null ? place.partAt(one.address) : null;
    const address =
      compared === null || one.address === null ? null : place.isUnplaced(one.ref) ? compared : one.address;
    const refused = one.type !== "refused" ? null : place.isUnplaced(one.ref) ? "unresolvable" : (one.reason ?? null);
    const placed = one.chrome ? 1 : isMarked ? 0 : null;
    const written = [...one.ref.replace(/\p{Cs}/gu, "\uFFFD")].slice(0, WRITTEN_MAX).join("");
    runIn(
      tx,
      sql`INSERT INTO ${LINK} (document, link, written, address, compared, partition, refused, placed, furniture, basis, judged, entered) VALUES (${document}, ${at}, ${written}, ${address}, ${compared}, ${PARTITION[one.type]}, ${refused}, ${placed}, ${placed}, ${placed === null ? null : "place"}, ${now}, ${entered})`,
    );
  });
}
/** Removes what is made of a document, but for what stands in the store of files, which goes at the next run. */
export function dropMade(tx: Transaction, document: string): void {
  for (const table of [MAKING, DIGEST, COMPANION, LINK])
    runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
}
