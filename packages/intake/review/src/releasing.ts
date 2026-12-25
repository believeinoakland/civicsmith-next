// Reviewing a document for release, releasing it and retiring it, and what was done to it since it was captured.
import { attestationsOf } from "@civicsmith/intake-attestations";
import {
  armCapture,
  documentCourse,
  type InformationId,
  moveDocument,
  REASON_MAX,
  setDocumentEdge,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import { compareInstants, type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome } from "@civicsmith/kernel-ops";
import { dependentsOf } from "@civicsmith/kernel-record";
import { append } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { asideActs } from "./aside.ts";
import { judgeLater } from "./judging.ts";
import { matchesOf } from "./matches.ts";
import { heldOf } from "./seen.ts";
import { actRefused, factsOf, isSeen, isSession, State } from "./state.ts";
import { RELEASED_TOGETHER } from "./tables.ts";
import { accept, isLine, isWords, must, refuse } from "./values.ts";

/** Why a document goes with no others in one release. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export function notInABatch(state: State, ctx: CallContext, held: C.HeldDocument): readonly C.NotInABatch[] {
  const contested = state.contested?.(ctx, held.document) ?? null;
  return [
    ...(held.weighing.criticality === "crucial" ? (["crucial"] as const) : []),
    ...(contested === null ? (["contested_unread"] as const) : contested ? (["contested"] as const) : []),
  ];
}

/** The attestations a capture has, its containers' that it carries among them. */
const attestationsHeld = (state: State, ctx: CallContext, held: C.HeldDocument) => {
  if (held.capture === null) return [];
  const found = attestationsOf(state.given.attesting, ctx, held.capture);
  if (!found.ok) return [];
  const { attempts, carried } = found.value;
  return [...attempts, ...carried.flatMap((container) => container.attempts)].map((one) => ({
    kind: one.kind,
    held: one.outcome === "held",
  }));
};

function refusalsOf(held: C.HeldDocument): readonly C.ReleaseCode[] {
  if (held.state !== "collected") return ["not_collected"];
  return [
    ...(held.setAside !== null ? (["aside_already"] as const) : []),
    ...(held.heldFrom !== null ? (["document_not_in_use"] as const) : []),
    // canon:dv0gxq — Release requires Grade B or better on every attesting document
    ...(held.grade.letter !== "B" ? (["grade_too_low"] as const) : []),
  ];
}
const cautionsOf = (held: C.HeldDocument, isMatched: boolean): readonly C.ReleaseCaution[] => [
  ...(!held.grade.coAttested && !isMatched ? (["neither_co_attested_nor_corroborated"] as const) : []),
  ...(held.weighing.by === null ? (["never_weighed"] as const) : []),
  ...(held.page !== null && (held.page.outstanding > 0 || held.page.partsNotHeld.length > 0)
    ? (["page_incomplete"] as const)
    : []),
  ...(held.page?.shell === true ? (["shell"] as const) : []),
];

/** All that bears on a document's release now. `seen` stands for what a reviewer must have been shown of it: whoever
 *  gives it back was told this of this document, and nothing of it has changed since. */
// canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
function reviewed(state: State, ctx: CallContext, document: string) {
  const held = heldOf(state, ctx, document);
  if (held === null) return null;
  const matched = matchesOf(state, ctx, document) ?? [];
  const told = {
    held,
    refusals: refusalsOf(held),
    cautions: cautionsOf(held, matched.length > 0),
    notInABatch: notInABatch(state, ctx, held),
    attestations: attestationsHeld(state, ctx, held),
    matched: [...new Set(matched.map((one) => one.record as InformationId))],
  };
  const { cautions, notInABatch: alone, attestations } = told;
  const shown = [document, held.capture, held.grade, held.weighing, cautions, alone, attestations, told.matched];
  const seen = sha256(`${state.secret()}\nseen\n${ctx.caller}\n${JSON.stringify(shown)}`) as string as C.ReviewSeen;
  return { ...told, seen };
}

export async function reviewRun(state: State, ctx: CallContext, args: { readonly document: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const review = reviewed(state, ctx, args.document);
  return review === null ? refuse("document_unknown") : accept(review);
}

type Asked = { readonly document: string; readonly seen: C.ReviewSeen | null };
/** Each document is judged and moved in a transaction of its own, so that one that is refused holds none back. */
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export async function releaseRun(
  state: State,
  ctx: CallContext,
  args: { readonly documents: readonly Asked[]; readonly reason: string; readonly alike: string | null },
) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const isBatch = args.documents.length > 1;
  if (isBatch && args.alike === null) return refuse("batch_unacknowledged");
  const alike = isBatch ? args.alike : null;
  if (!isLine(args.reason, REASON_MAX) || (alike !== null && !isWords(alike, WORDS_MAX)))
    return refuse("words_malformed");
  const outcomes = args.documents.map(
    (one): ItemOutcome<C.ReleaseGiven, C.ReleaseCode> => ({
      item: one.document as Id<string>,
      outcome: release(state, ctx, one, args.reason, alike),
    }),
  );
  await armCapture(state.given.capturing);
  return accept(outcomes);
}
const release = (
  state: State,
  ctx: CallContext,
  one: Asked,
  reason: string,
  alike: string | null,
): ItemOutcome<C.ReleaseGiven, C.ReleaseCode>["outcome"] =>
  state.transact(ctx, (tx) => {
    const review = reviewed(state, ctx, one.document);
    if (review === null) return refuse("document_unknown");
    const { document, heldFrom } = review.held;
    const [code] = review.refusals;
    if (code === "document_not_in_use" && heldFrom !== null) return refuse(code, { heldFor: heldFrom });
    if (code !== undefined) return refuse(code);
    if (review.notInABatch.length > 0) {
      if (alike !== null) return refuse("never_in_a_batch");
      if (one.seen !== review.seen) return refuse("attestations_unverified");
    }
    const { at } = must(moveDocument(state.given.captureHold, tx, ctx, document, "verified", reason), "a release");
    if (alike !== null)
      must(append(tx, RELEASED_TOGETHER, { document, by_actor: ctx.caller, at, alike }), "what was said of a batch");
    return accept({ document, by: ctx.caller, at, batch: alike });
  });

export async function retireRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly reason: string },
) {
  const { record, linksTo, captureHold: hold, capturing } = state.given;
  const document = args.document as InformationId;
  const done = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!isSeen(state, ctx, document)) return refuse("document_unknown");
    if (factsOf(state, [document])[0]?.state !== "verified") return refuse("not_verified");
    if (!isLine(args.reason, REASON_MAX)) return refuse("words_malformed");
    // A page's link to it is no citation, and goes first; where something else cites it, this is undone with the rest.
    // One of a page that the call may not see is withdrawn by the consumer alone, after the retirement.
    // canon:gse9ge — Retirement is refused while a live edge cites the item
    for (const { from, edge } of must(dependentsOf(record, ctx, document), "what leads to a document"))
      if (edge.kind === linksTo && edge.status !== "severed")
        setDocumentEdge(hold, tx, ctx, from, linksTo, document, false, null);
    const moved = moveDocument(hold, tx, ctx, document, "retired", args.reason);
    if (!moved.ok) return moved;
    judgeLater(state, tx, "target", document);
    return accept({ document, state: "retired" as const });
  });
  if (done.ok) await armCapture(capturing);
  return done;
}

/** What members did that this package keeps stands among the rest by its instant. */
export async function standingRun(state: State, ctx: CallContext, args: { readonly documents: readonly string[] }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  return accept(
    args.documents.map((document): readonly C.StandingEntry[] | null => {
      const course = documentCourse(state.given.captureHold, ctx, document as Id<string>);
      if (course === null) return null;
      const asides = asideActs(state, document).map(({ at, by, act, reason }) => ({ at, by, did: act, reason }));
      return [...course, ...asides].sort((a, b) => compareInstants(a.at, b.at));
    }),
  );
}
export const registerContested: typeof C.registerContested = (handle, reader) => {
  const state = State.of(handle);
  if (state.contested !== null) return refuse("contested_reader_registered");
  state.contested = reader;
  return accept(true);
};
