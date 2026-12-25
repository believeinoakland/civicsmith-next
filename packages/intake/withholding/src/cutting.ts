// The address of a paid result, cut back in every place that kept it.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import { cutAddress } from "@civicsmith/intake-attestations";
import {
  type AddressShortened,
  type Arrived,
  addressServings,
  arrivalsOf,
  cutArrivals,
  documentFacts,
  documentsSeen,
} from "@civicsmith/intake-capture";
import { cutGathered } from "@civicsmith/intake-gathering";
import { cutReviewed } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { isCutBack, receiptsOf } from "@civicsmith/kernel-provenance";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import { cutLookAddress } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { isSeen, isSession, runIn, State } from "./state.ts";
import { APPROVAL, CANDIDATE, REDACTION } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** The address at which an arrival came, as it is kept now, `null` for one of none. What a member stated is told with
 *  the instant of the arrival itself. What was fetched says it in its receipt: its own, or the latest before it, since
 *  an arrival that states anything else than the receipts before has one of its own (`observationsOf` of
 *  `intake/capture`). */
function addressOf(state: State, ctx: CallContext, document: Id<string>, arrival: Arrived): string | null {
  const { capturing, captureHold, provenance } = state.given;
  if (arrival.came === "cited") return documentFacts(capturing, [document])[0]?.address ?? null;
  const servings = addressServings(captureHold, { document });
  const stated = servings.find((one) => one.by === "stated" && one.at === arrival.at);
  if (stated !== undefined) return stated.address;
  const capture = documentsSeen(captureHold, ctx, [document])[0]?.capture ?? null;
  if (capture === null || !["fetched", "own_browser", "with_page"].includes(arrival.came)) return null;
  const receipt = receiptsOf(provenance, ctx, capture)
    .filter((one) => one.document === document && one.at <= arrival.at)
    .at(-1);
  // The chain runs back to the origin, by whose address the document is held; an archive's own isn't one of those.
  const stands = new Set(servings.map((one) => one.address));
  for (const { asserts } of receipt?.hops.toReversed() ?? [])
    if (asserts.locator.locator === "address" && stands.has(asserts.locator.address)) return asserts.locator.address;
  throw new TypeError("withholding: at which address the arrival came can't be told");
}

/** An address as this package's neighbours keep it, or as it was given where it is none that they would. */
const publicOf = (address: string): string => {
  const read = readPublicAddress(address);
  return read.ok ? read.value : address;
};
/** What a captured address is kept as: as far as its path ends, or the shorter one given, at the captured one's own
 *  scheme and host, however it was given; the captured one itself where that removes nothing; `null` where what was
 *  given is not that address cut back. */
function shorterOf(address: string, keep: string | null): string | null {
  if (keep === null) return address.replace(/[?#].*$/s, "");
  if (/[?#]/.test(keep) || !isCutBack(address, keep)) return null;
  const origin = /^https?:\/\/[^/]*/i.exec(address)?.[0];
  const kept = publicOf(
    origin === undefined ? keep : origin + keep.replace(/^(?:https?:)?\/\//i, "").replace(/^[^/]*/, ""),
  );
  return !/[?#]/.test(address) && normalizeAddress(kept) === normalizeAddress(address) ? address : kept;
}

/** Whether some words are an address that is cut back and nothing more, however it is spelled, over `http` or `https`,
 *  with its scheme or not. What follows `#` tells no two apart, save where that alone is cut. */
function isAddress({ address, kept }: AddressShortened): (words: string) => boolean {
  const form = (words: string) => {
    const bare = words.trim().replace(/^https?:\/\//i, "");
    return normalizeAddress(`https://${bare}`);
  };
  const fragment = (words: string) => /#.*$/s.exec(words.trim())?.[0] ?? "";
  const isFragmentCut = form(address) === form(kept);
  return (words) => form(words) === form(address) && (!isFragmentCut || fragment(words) === fragment(address));
}
/** Puts the shorter address in place of a reason kept here that is the longer one and nothing more: with a flagged
 *  place, a removal or an approval. Where another's public capture keeps the longer whole, only what is kept of a
 *  document cut there is reached. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutOwn(state: State, open: Transaction, cut: AddressShortened): void {
  const tx = joinTransaction(open, state.given.store);
  const isIt = isAddress(cut);
  // The host stands in every spelling of the address but an international one, and few rows hold it.
  const host = /^https?:\/\/([^/?#:]*)/i.exec(cut.address)?.[1]?.toLowerCase() ?? "";
  const word = host.includes("xn--") ? "" : host;
  const isReached = (...of: readonly unknown[]) =>
    !cut.wholeElsewhere || cut.documents.some((document) => of.includes(document));
  /** Removals as they are kept from now on, `null` where none of them changes. */
  const cutIn = (removals: readonly C.Removal[]) =>
    removals.some((one) => isIt(one.reason))
      ? removals.map((one) => (isIt(one.reason) ? { ...one, reason: cut.kept } : one))
      : null;
  for (const { document, candidate, removal } of state.rows(
    sql`SELECT document, candidate, removal FROM ${CANDIDATE} WHERE instr(lower(removal), ${word}) > 0`,
  )) {
    const shorter = isReached(document) ? cutIn([JSON.parse(String(removal))]) : null;
    if (shorter !== null)
      runIn(
        tx,
        sql`UPDATE ${CANDIDATE} SET removal = ${JSON.stringify(shorter[0])} WHERE document = ${document ?? null} AND candidate = ${candidate ?? null}`,
      );
  }
  for (const { redaction, document, removals } of state.rows(
    sql`SELECT redaction, document, removals FROM ${REDACTION} WHERE instr(lower(removals), ${word}) > 0`,
  )) {
    const shorter = isReached(document) ? cutIn(JSON.parse(String(removals))) : null;
    if (shorter !== null)
      runIn(
        tx,
        sql`UPDATE ${REDACTION} SET removals = ${JSON.stringify(shorter)} WHERE redaction = ${redaction ?? null}`,
      );
  }
  const approvals = state.rows(
    sql`SELECT a.redaction, a.document, a.reason, r.document AS original FROM ${APPROVAL} a LEFT JOIN ${REDACTION} r ON r.redaction = a.redaction WHERE instr(lower(a.reason), ${word}) > 0`,
  );
  for (const { redaction, document, reason, original } of approvals)
    if (isReached(document, original) && isIt(String(reason)))
      runIn(tx, sql`UPDATE ${APPROVAL} SET reason = ${cut.kept} WHERE redaction = ${redaction ?? null}`);
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const cutPaidAddress: typeof C.cutPaidAddress = (withholding, tx, hold, ctx, document, arrived, keep) => {
  const state = State.of(withholding);
  const { given } = state;
  if (!isSession(ctx)) throw new TypeError("withholding: an address is cut back in a member's own call alone");
  if (!isSeen(state, ctx, document)) return refuse("document_unknown");
  const arrival = arrivalsOf(given.capturing, document).find((one) => one.at === arrived);
  if (arrival === undefined) throw new TypeError("withholding: the document has no arrival at that instant");
  if (arrival.by !== ctx.caller) return refuse("not_the_capturer");
  const address = addressOf(state, ctx, document, arrival);
  const kept = address === null ? null : shorterOf(address, keep);
  if (kept === null && (address !== null || keep !== null)) return refuse("address_not_cut");
  if (hold.stands !== false) return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  if (address === null || kept === null || kept === address) return accept({ address, wholeElsewhere: false });

  const cut = cutArrivals(given.captureHold, tx, ctx, hold, document, arrived, kept);
  cutGathered(given.gathering, tx, ctx, cut, hold);
  cutReviewed(given.reviewing, tx, ctx, cut, hold);
  cutOwn(state, tx, cut);
  if (!cut.wholeElsewhere) {
    const [longer, shorter] = [readPublicAddress(cut.address), readPublicAddress(cut.kept)];
    // Attestations are of public addresses alone, and hold none that differs from another in its fragment.
    if (longer.ok && shorter.ok && longer.value !== shorter.value)
      cutAddress(given.attesting, tx, longer.value, shorter.value);
    must(cutLookAddress(given.looks, tx, ctx, { address: cut.address, kept: cut.kept, hold }), "a cut in the log");
  }
  return accept({ address: cut.kept, wholeElsewhere: cut.wholeElsewhere });
};
