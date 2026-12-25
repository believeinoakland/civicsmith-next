// Why a document was brought in: the reasons members gave, how it came, and which documents hold its data in a later or
// more final state. The answer is worked out at each reading, in the call's sight, and kept nowhere.
import {
  armCapture,
  arrivalsOf,
  documentsSeen,
  type InformationId,
  markChanged,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress, receiptsOf } from "@civicsmith/kernel-provenance";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { DOCUMENTS_MAX } from "./declare.ts";
import { actRefused, add, among, factsOf, isSeen, isSession, mayBeSaid, State } from "./state.ts";
import { BROUGHT_IN } from "./tables.ts";
import { accept, isWords, refuse, text } from "./values.ts";

/** Keeps a reason with a document, and tells that the document changed. */
function keepReason(state: State, open: Transaction, document: string, given: C.ReasonBroughtIn): void {
  const { reason, by, at } = given;
  add(open, BROUGHT_IN, document, { by_actor: by, at, reason });
  markChanged(state.given.captureHold, open, document as Id<string>);
}

export async function giveReasonRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly reason: string },
) {
  const { reason } = args;
  const document = args.document as InformationId;
  const done = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!isSeen(state, ctx, document)) return refuse("document_unknown");
    if (!mayBeSaid(state, ctx, document, reason)) return refuse("words_malformed");
    const given: C.ReasonBroughtIn = { reason, by: ctx.caller, at: state.instant() };
    keepReason(state, tx, document, given);
    return accept({ document, given });
  });
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}

export const keepReasonBroughtIn: typeof C.keepReasonBroughtIn = (handle, open, document, reason, by, at) => {
  const state = State.of(handle);
  if (!text(reason) || !isWords(reason, WORDS_MAX) || beginsWithAddress(reason))
    throw new TypeError("review: a reason given before its document was in can't be kept with it");
  if (factsOf(state, [document])[0] === null)
    throw new TypeError("review: a reason was given for a document that is not held");
  keepReason(state, state.join(open), document, { reason, by, at });
};

export const registerLaterHeld: typeof C.registerLaterHeld = (handle, reader) => {
  const state = State.of(handle);
  if (state.laterHeld !== null) return refuse("later_held_registered");
  state.laterHeld = reader;
  return accept(true);
};

/** Every reason given of some documents, by the document, the latest first. */
function reasonsOf(state: State, documents: readonly string[]): ReadonlyMap<string, readonly C.ReasonBroughtIn[]> {
  const found = new Map<string, C.ReasonBroughtIn[]>();
  const rows = state.rows(
    sql`SELECT * FROM ${BROUGHT_IN} WHERE document IN (SELECT value FROM json_each(${among(documents)})) ORDER BY at DESC, n DESC`,
  );
  for (const row of rows) {
    const document = String(row.document);
    const given = {
      reason: String(row.reason),
      by: String(row.by_actor) as C.ReasonBroughtIn["by"],
      at: String(row.at) as C.ReasonBroughtIn["at"],
    };
    found.set(document, [...(found.get(document) ?? []), given]);
  }
  return found;
}

const seenOf = (state: State, ctx: CallContext, documents: readonly string[]) =>
  documentsSeen(state.given.captureHold, ctx, documents as readonly Id<string>[]);
type Seen = NonNullable<ReturnType<typeof seenOf>[number]>;

/** How the ids of named requests begin (`NAMED_REQUEST_ID` of `slice/standing-acts`, above this package). A watch and a
 *  request to capture direct fetches as acts of the same kind, `request`. */
const NAMED_REQUEST = "NREQ-";
/** What of its arrivals is the reason of a document that the call sees, from the receipts it may see: an act that it may
 *  not see is named in none. */
function reasonOfComing(state: State, ctx: CallContext, held: Seen): "asked_for" | "with_a_case" | null {
  const { capturing, provenance } = state.given;
  const { document, capture } = held;
  const receipts =
    capture === null ? [] : receiptsOf(provenance, ctx, capture).filter((receipt) => receipt.document === document);
  const isAskedFor = receipts.some(({ fetch }) => {
    const by = fetch?.directedBy;
    return by?.directed === "act" && by.kind === "request" && by.act.startsWith(NAMED_REQUEST);
  });
  if (isAskedFor) return "asked_for";
  const isOfCase =
    receipts.some(({ route }) => route === "imported") ||
    arrivalsOf(capturing, document).some(({ came, from }) => {
      const archive = came === "unpacked" && from !== null ? seenOf(state, ctx, [from])[0] : null;
      return archive != null && reasonOfComing(state, ctx, archive) === "with_a_case";
    });
  return isOfCase ? "with_a_case" : null;
}

/** Why each document was brought in, for a call that speaks for a member; `null` for one it may not see. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
function broughtInSeen(state: State, ctx: CallContext, documents: readonly string[]): readonly (C.BroughtIn | null)[] {
  const given = reasonsOf(state, documents);
  return seenOf(state, ctx, documents).map((held) => {
    if (held === null) return null;
    const { document } = held;
    const reasons = given.get(document) ?? [];
    const later = state.laterHeld?.(ctx, document) ?? null;
    const why =
      reasons.length > 0
        ? "given"
        : (reasonOfComing(state, ctx, held) ??
          (later === null ? "cannot_be_told" : later.length > 0 ? "none_yet" : "none_needed"));
    return { document, why, reasons, later };
  });
}

export async function whyBroughtInRun(state: State, ctx: CallContext, args: { readonly documents: readonly string[] }) {
  return isSession(ctx) ? accept(broughtInSeen(state, ctx, args.documents)) : refuse("not_a_session");
}

export const reasonsBroughtIn: typeof C.reasonsBroughtIn = (handle, ctx, documents) => {
  if (documents.length > DOCUMENTS_MAX) throw new TypeError(`review: ${documents.length} documents in one call`);
  // Whoever sees every project would be told of a document that the member it is asked for may not see.
  if (ctx.sight.projects === "all") throw new TypeError("review: why a document was brought in is asked for a member");
  return broughtInSeen(State.of(handle), ctx, documents);
};
