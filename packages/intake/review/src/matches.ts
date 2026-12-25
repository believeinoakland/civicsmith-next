// A member's match of a document in hand with a posted copy, and what corroborates a document by it.
import {
  armCapture,
  arrivalsOf,
  documentsSeen,
  type InformationId,
  setDocumentEdge,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CorroboratingEdge } from "@civicsmith/kernel-provenance";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { actRefused, addressIn, factsOf, isSeen, State } from "./state.ts";
import { accept, isLine, isReason, isWords, refuse } from "./values.ts";

export const MATCHES = {
  name: "matches_posted",
  meaning: "A member compared the document they hold in hand with this posted copy, and says that the two match.",
} as const;

/** Every match a member recorded of a document, whichever side of it the document stands on, with a document that the
 *  call may see; `null` for one that the call may not. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export function matchesOf(state: State, ctx: CallContext, document: string): readonly CorroboratingEdge[] | null {
  const { record } = state.given;
  if (!isSeen(state, ctx, document)) return null;
  const own = readBundle(record, ctx, document as Id<string>);
  const others = dependentsOf(record, ctx, document as Id<string>);
  if (!own.ok || !others.ok) return null;
  return [
    ...own.value.edges.map((edge) => ({ record: edge.target, edge })),
    ...others.value.map(({ from, edge }) => ({ record: from, edge })),
  ].filter(
    ({ record: other, edge }) => edge.kind === state.matches && edge.status !== "severed" && isSeen(state, ctx, other),
  );
}
export const corroborationOf: typeof C.corroborationOf = (handle, ctx, document) => {
  const found = matchesOf(State.of(handle), ctx, document);
  return found === null ? refuse("document_unknown") : accept(found);
};

/** Whether a document was received, or obtained in person: itself, or the archive it came out of. */
const isInHand = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    (one) =>
      one.came === "given" ||
      one.came === "pulled" ||
      one.came === "in_person" ||
      (one.came === "unpacked" && one.from !== null && isInHand(state, one.from)),
  );
const isPosted = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    (one) => one.came === "fetched" || one.came === "with_page",
  );

// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export async function corroborateRun(
  state: State,
  ctx: CallContext,
  args: { readonly held: string; readonly posted: string; readonly reason: string },
) {
  const held = args.held as InformationId;
  const posted = args.posted as InformationId;
  const done = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const items = [...new Set([held, posted])].filter((document) => !isSeen(state, ctx, document));
    if (items.length > 0) return refuse("document_unknown", { items });
    if (!isInHand(state, held)) return refuse("not_in_hand");
    const [facts] = factsOf(state, [posted]);
    if (held === posted || !isPosted(state, posted) || facts?.limitedTo !== null || facts.state === "retired")
      return refuse("not_posted");
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    const outOfUse = documentsSeen(state.given.captureHold, ctx, [held, posted]).filter(
      (one) => one !== null && one.heldFrom !== null,
    );
    const [heldFrom] = outOfUse.flatMap((one) => one?.heldFrom ?? []);
    if (heldFrom !== undefined)
      return refuse("document_not_in_use", {
        heldFor: heldFrom,
        items: outOfUse.flatMap((one) => one?.document ?? []),
      });
    // The record keeps the words of an edge as one line.
    const line = args.reason.trim().replace(/\s*[\r\n\u0085\u2028\u2029]\s*/g, " ");
    // A cut finds a match by its documents alone, so it reaches their own addresses and no other.
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const said = [held, posted].map((document) => addressIn(state, ctx, document, line));
    const isCut = !said.includes("cut") && said.includes("whole");
    const isKept = isCut ? isLine(line, WORDS_MAX) : isReason(line, WORDS_MAX) && said.every((one) => one === null);
    if (!isWords(args.reason, WORDS_MAX) || !isKept) return refuse("words_malformed");
    setDocumentEdge(state.given.captureHold, tx, ctx, held, state.matches, posted, true, line);
    return accept({ held, posted });
  });
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}
