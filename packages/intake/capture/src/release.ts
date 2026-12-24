// Reviewing a held document, releasing it and retiring it. The state is the record's, and so is the reason, which stands
// in the document's history for as long as the document does.
import { canonicalJson, type Id, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome } from "@civicsmith/kernel-ops";
import { changeState, dependentsOf, readBundle } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { asideOf, matchesOf, recordState } from "./acts.ts";
import { attestationsFor, gradeNote } from "./grade.ts";
import { heldFrom, isPartial, notInABatch } from "./held.ts";
import { dropEdgesTo } from "./links.ts";
import { documentStanding, inUse, mayContribute, seenDoc } from "./sight.ts";
import { type Named, type Run, type Standing, type State, writeAct } from "./state.ts";
import type { DocRow } from "./tables.ts";
import { accept, lineOf, must, REASON_MAX, refuse, wordsOf } from "./values.ts";

/** One refusal of a release that turns on the caller and the document alone. */
type Refused = {
  readonly code: Exclude<C.ReleaseCode, C.NeverInABatch | C.AttestationsUnverified>;
  readonly heldFor?: C.HeldFrom;
};
/** Everything that would refuse a document's release now, whatever is given with it, in one order. */
// canon:dv0gxq — Release requires Grade B or better on every attesting document
function refusalsOf(state: State, ctx: CallContext, asked: string): readonly Refused[] {
  const row = seenDoc(state, ctx, asked);
  if (row === null) return [{ code: "document_unknown" }];
  const { document } = row;
  const heldFor = inUse(state, ctx, document);
  return [
    ...(recordState(state, ctx, document) !== "collected" ? [{ code: "not_collected" as const }] : []),
    ...(asideOf(state, document) !== null ? [{ code: "aside_already" as const }] : []),
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    ...(heldFor !== null ? [{ code: "document_not_in_use" as const, heldFor }] : []),
    // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
    ...(gradeNote(state, ctx, document).letter !== "B" ? [{ code: "grade_too_low" as const }] : []),
  ];
}

// ---- the review ----

/** What the review tells of a document beside the document itself, all as the call may see it now. */
function reviewed(state: State, ctx: CallContext, row: DocRow) {
  const { document } = row;
  const grade = gradeNote(state, ctx, document);
  const matched = matchesOf(state, ctx, document)
    .filter((one) => one.edge.status === "confirmed")
    .map((one) => one.record as C.InformationId);
  const told = {
    notInABatch: notInABatch(state, ctx, document),
    attestations: attestationsOf(state, ctx, row),
    matched: [...new Set(matched)].sort(),
  };
  // It is made of what this caller is told and of nothing else, so that it can't tell them more; and of whose it is, so
  // that a review serves the member who made it alone.
  // canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
  const { letter, coAttested } = grade;
  const shown = { v: 1, document, caller: ctx.caller, capture: row.capture, letter, coAttested, ...told };
  return { grade, ...told, seen: sha256(canonicalJson(shown)) as string as C.ReviewSeen };
}
/** Each kind of attestation this copy can have, and whether one is held, over the copy itself or an archive it was cut
 *  from. An archive's copy is no question for what came from no public address. */
// canon:yevgcz — Co-attestation
function attestationsOf(
  state: State,
  ctx: CallContext,
  row: DocRow,
): readonly { readonly kind: "timestamp" | "archive_save"; readonly held: boolean }[] {
  const found = attestationsFor(state, ctx, row, "caller");
  if (row.capture === null) return [];
  const attempts = [...(found?.attempts ?? []), ...(found?.carried ?? []).flatMap((one) => one.attempts)];
  const held = (kind: "timestamp" | "archive_save") =>
    attempts.some((one) => one.kind === kind && one.outcome === "held");
  const wanted = new Set<string>([null, "declined", "team_off", "team_turned_off"].map(String));
  const saves =
    found !== null && (wanted.has(String(found.noArchiveSave)) || attempts.some((one) => one.kind === "archive_save"));
  return [
    { kind: "timestamp", held: held("timestamp") },
    ...(saves ? [{ kind: "archive_save" as const, held: held("archive_save") }] : []),
  ];
}

export const reviewStanding: Standing<typeof C.reviewForRelease> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "session") as ReturnType<Standing<typeof C.reviewForRelease>>;
// canon:1h6m8e — Release a captured document: vouch for it
export const reviewRun: Run<typeof C.reviewForRelease> = async (state, ctx, { document: asked }) => {
  const [refused] = reviewStanding(state, ctx, asked as Id<string>);
  if (refused !== undefined) return refuse(refused.code);
  const row = seenDoc(state, ctx, asked);
  if (row === null) return refuse("document_unknown");
  const held = heldFrom(state, ctx, row);
  const { grade, ...review } = reviewed(state, ctx, row);
  const cautions: readonly (readonly [C.ReleaseCaution, boolean])[] = [
    // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
    ["neither_co_attested_nor_corroborated", !grade.coAttested && review.matched.length === 0],
    ["never_weighed", held.weighing.by === null],
    // canon:61jach — A rendered capture's completeness is stated apart from its grade
    ["page_incomplete", held.page !== null && isPartial(held.page)],
    // canon:0jnrsm — A release says exactly what the capture is and no more
    ["shell", row.shell],
  ];
  return accept({
    held,
    refusals: refusalsOf(state, ctx, row.document).map((one) => one.code),
    cautions: cautions.flatMap(([caution, holds]) => (holds ? [caution] : [])),
    ...review,
  });
};

// ---- the release ----

/** A reason the record can keep in a document as it was written, on one line; `null` for `words_malformed`. */
const reasonOf = (words: string): string | null => lineOf(words, REASON_MAX);

export const releaseStanding: Standing<typeof C.releaseDocuments> = (state, ctx, target) => {
  const caller = mayContribute(state, ctx);
  return caller !== null ? [{ code: caller }] : refusalsOf(state, ctx, target);
};
type Given = { readonly document: string; readonly seen: C.ReviewSeen | null };
type Release = Outcome<C.ReleaseGiven, C.ReleaseCode | C.WordsMalformed, { readonly heldFor?: string }>;
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
// canon:hj42e9 — AI may assist a review, and a release is made by and recorded as a member
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export const releaseRun: Run<typeof C.releaseDocuments> = async (state, ctx, { documents, reason, alike }) => {
  const caller = mayContribute(state, ctx);
  if (caller !== null) return refuse(caller);
  const why = reasonOf(reason);
  const sampled = alike === null ? null : wordsOf(alike);
  if (why === null || (alike !== null && sampled === null)) return refuse("words_malformed");
  const several = documents.length > 1;
  if (several && sampled === null) return refuse("batch_unacknowledged");
  const outcomes: ItemOutcome<C.ReleaseGiven, C.ReleaseCode>[] = [];
  for (const one of documents) {
    // Each is an act of its own, so that one refused or cut off undoes no other.
    const outcome: Release = state.transact(ctx, (tx) => release(state, tx, ctx, one, why, several ? sampled : null));
    if (!outcome.ok && outcome.code === "words_malformed") {
      // The record refuses the words alike for every document, so none was released before this one.
      return refuse("words_malformed");
    }
    outcomes.push({ item: one.document as Id<string>, outcome: outcome as (typeof outcomes)[number]["outcome"] });
  }
  return accept(outcomes);
};
function release(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { document: asked, seen }: Given,
  reason: string,
  batch: string | null,
): Release {
  const [refused] = refusalsOf(state, ctx, asked);
  if (refused !== undefined) {
    const { code, heldFor } = refused;
    return heldFor === undefined ? refuse(code) : refuse(code, { heldFor });
  }
  const row = seenDoc(state, ctx, asked);
  if (row === null) return refuse("document_unknown");
  const { document } = row;
  const review = reviewed(state, ctx, row);
  if (review.notInABatch.length > 0) {
    // canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
    if (batch !== null) return refuse("never_in_a_batch");
    // canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
    if (seen !== review.seen) return refuse("attestations_unverified");
  }
  const moved = enter(state, tx, ctx, document, "verified", reason);
  if (!moved.ok) return moved.code === "words_malformed" ? refuse(moved.code) : must(moved, "a release");
  const { at } = moved.value;
  writeAct(tx, state, { document, act: "released", by: ctx.caller, reason: null, detail: { alike: batch }, at });
  return accept({ document, by: ctx.caller, at, batch });
}
/** Moves a document to a state, through the record's one path. */
// canon:d44hbf — An information item's states
function enter(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: C.InformationId,
  to: C.InformationState,
  reason: string,
) {
  const { record } = state.given;
  const { version: base } = must(readBundle(record, ctx, document), "a document the call sees");
  const words = to as string as Parameters<typeof changeState>[3]["to"];
  const moved = changeState(record, tx, ctx, { bundle: document, base, to: words, reason });
  // How long one sentence may be is the record's to say.
  return !moved.ok && moved.code === "reason_missing" ? refuse("words_malformed") : moved;
}

// ---- retiring ----

export const retireStanding: Standing<typeof C.retireDocument> = (state, ctx, target) => {
  const refused = documentStanding(state, ctx, target, "contribute");
  if (refused.length > 0) return refused;
  if (recordState(state, ctx, target as C.InformationId) !== "verified") return [{ code: "not_verified" }];
  const { record, linksTo } = state.given;
  const items = must(dependentsOf(record, ctx, target), "what rests on a document the call sees")
    .filter(({ edge }) => edge.kind !== linksTo && edge.status === "confirmed")
    .map((one) => one.from);
  return items.length > 0 ? [{ code: "retirement_cited", items: [...new Set(items)] }] : [];
};
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const retireRun: Run<typeof C.retireDocument> = async (state, ctx, { document: asked, reason }) =>
  state.transact(ctx, (tx) => {
    const [refused] = retireStanding(state, ctx, asked as Id<string>);
    if (refused !== undefined) {
      const { code, items } = refused;
      return items === undefined ? refuse(code) : refuse(code, { items });
    }
    const why = reasonOf(reason);
    if (why === null) return refuse("words_malformed");
    const document = asked as C.InformationId;
    // A page's link is no citation, and goes first.
    dropEdgesTo(tx, state, ctx, document);
    // What cites it from a project's own scope only the record can tell.
    const moved = enter(state, tx, ctx, document, "retired", why);
    if (!moved.ok) {
      if (moved.code === "words_malformed") return refuse(moved.code);
      if (moved.code !== "retirement_cited") return must(moved, "a retirement");
      const items = "citedBy" in moved ? (moved.citedBy ?? []) : [];
      return refuse(moved.code, { items } as Named);
    }
    writeAct(tx, state, { document, act: "retired", by: ctx.caller, reason: null, detail: null, at: moved.value.at });
    return accept({ document, state: "retired" as const });
  });
