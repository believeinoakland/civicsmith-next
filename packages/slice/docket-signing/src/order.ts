// A court order's entry: what it says, and what its owner is told of copies it doesn't reach.
import { heldDocuments, redactionsOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-document";
import { originalSeal } from "@civicsmith/slice-content";
import { filingFor, type Weighed } from "@civicsmith/slice-docket";
import {
  type CourtOrder,
  editionAsSigned,
  editionsNaming,
  type Naming,
  type OrderedPart,
  type PublishedPage,
  type PublishedPosition,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { isSettled, type Said } from "./prepare.ts";
import type { CaseHeld } from "./record.ts";
import type { State } from "./state.ts";
import { PLACED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { brought, isAddressPublic, weighedOf } from "./weighing.ts";

/** The most bytes of a copy that is carried within the call that signs it. */
export const WHOLE_MAX = 8_388_608;

/** What the entry states of an order whose own copy stays with the team: its fingerprint sealed, since the plain one
 *  would let what it holds be found by trying, and never that an archive has it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function withoutCopy(state: State, ctx: CallContext, asked: C.OrderAsked, its: Weighed | null) {
  const document = asked.document as Id<string>;
  const [held] = heldDocuments(state.given.capturing, ctx, [document]);
  if (held === undefined || held === null) return refuse("document_unknown");
  const seal = originalSeal(state.given.contents, ctx, document);
  if (!seal.ok) return refuse("document_unknown");
  let from = asked.origin;
  if (from === null) {
    // The address of one that is not for the public isn't either: whoever enters it says where it came from.
    const isPublic = isAddressPublic(state, ctx, weighedOf(its));
    if (!isPublic.ok) return isPublic;
    from = isPublic.value ? held.address : null;
  }
  const origin = from === null ? null : state.words(from, "origin");
  if (origin === null) return refuse("text_malformed");
  const captured = {
    sha256: seal.value.fingerprint,
    sealed: true,
    copy: null,
    origin,
    grade: held.grade.letter,
    archived: null,
    carried: false,
  };
  return accept({ published: null, brings: held.document, captured, printed: null });
}

/** Whether the filing that a member brought the order by is one of it, by this very document, and waits for its entry. */
function filingFits(state: State, ctx: CallContext, of: CaseHeld, asked: C.OrderAsked) {
  if (asked.filing === null) return accept(null);
  const filing = filingFor(state.given.docket, ctx, asked.filing);
  if (!filing.ok) return filing;
  const { kind, case: at, document, stands } = filing.value;
  if (kind !== "court_order" || at !== of.case || document !== asked.document) return refuse("filing_not_fitting");
  return isSettled(stands) ? refuse("filing_settled") : accept(filing.value);
}

export function orderSays(
  state: State,
  ctx: CallContext,
  of: CaseHeld,
  asked: C.OrderAsked,
  its: Weighed | null,
): Said {
  const says = state.words(asked.says, "says");
  if (says === null) return refuse("text_malformed");
  const own = asked.carries ? brought(state, ctx, asked, weighedOf(its)) : withoutCopy(state, ctx, asked, its);
  if (!own.ok) return own;
  const { captured, ...rest } = own.value;
  if ((rest.published?.file?.bytes ?? 0) > WHOLE_MAX) return refuse("copy_would_wait");
  const filing = filingFits(state, ctx, of, asked);
  if (!filing.ok) return filing;
  const order = asked.order as CourtOrder;
  return accept({
    ...rest,
    edition: asked.editions,
    body: { kind: "court_order", shelf: "listed", captured, order, says },
    wrote: [says, ...(asked.origin === null ? [] : [captured.origin])],
    filing: filing.value,
    drafted: asked.drafted,
    refers: { order },
  });
}

// ---- redacted copies that an order doesn't reach ----

type Document = Id<string>;
const OF_DOCUMENT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text"]);

function* namingsOf(state: State, material: string): Generator<Naming> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<Naming> = editionsNaming(
      state.given.publication,
      { capture: material as never },
      after,
      200,
    );
    yield* page.items;
    after = page.next;
  } while (after !== null);
}
/** The documents that stand in public under a fingerprint, or whose copy an entry carries under a digest. */
function* documentsUnder(state: State, material: string): Generator<Document> {
  for (const { at } of namingsOf(state, material)) {
    const signed = must(editionAsSigned(state.given.publication, at), "an edition that names something");
    for (const { document, sha256 } of signed.document.materials) if (sha256 === material) yield document;
  }
  const rows = state.rows(
    sql`SELECT DISTINCT document FROM ${PLACED} WHERE document IS NOT NULL AND (named = ${material} OR carried = ${material})`,
  );
  for (const { document } of rows) yield String(document) as Document;
}
/** The fingerprint under which a part of an order names a document, `null` where it gives none. */
function materialOf(part: OrderedPart): string | null {
  if (part.part === "material") return part.material;
  const file = part.part === "file" ? readCaseFilePath(part.path) : null;
  return file !== null && "material" in file && OF_DOCUMENT.has(file.is) ? file.material : null;
}
/** The documents that stand now under what a part of an order names, for telling an owner alone: what an order withholds
 *  or refuses, `slice/publication` says. */
export function* namedBy(state: State, of: Id<"CASE">, part: OrderedPart): Generator<Document> {
  const material = materialOf(part);
  if (material !== null) yield* documentsUnder(state, material);
  if (part.part === "entry")
    for (const { document } of state.rows(
      sql`SELECT document FROM ${PLACED} WHERE case_id = ${of} AND entry = ${part.entry} AND document IS NOT NULL`,
    ))
      yield String(document) as Document;
}

/** Each redacted copy that the caller may see of a document that an order names, and of such a copy in turn, but for those
 *  it names too; and that there may be more, wherever it names one: capture says nothing of a copy that the caller may not
 *  see or that is gone, nor so of the copies made of that one. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:8ghvb1 — Undetermined is a first-class answer
export async function copiesApart(
  state: State,
  ctx: CallContext,
  asked: C.OrderAsked,
): Promise<Pick<C.EntryTold, "copiesApart" | "copiesUntold">> {
  const order = asked.order as CourtOrder;
  if (order.effect === "unseal") return { copiesApart: [], copiesUntold: false };
  const named = new Set(order.parts.flatMap((part) => [...namedBy(state, asked.case as Id<"CASE">, part)]));
  const apart = new Map<string, C.CopyApart>();
  // A set gives what is added to it while it is walked.
  const originals = new Set(named);
  for (const document of originals) {
    const read = await call(state.given.ops, ctx, redactionsOf, { document });
    if (!read.ok) continue;
    for (const { document: of, approved } of read.value.redactions) {
      const copy = approved?.document;
      if (copy === undefined || named.has(copy) || apart.has(copy)) continue;
      const [held] = heldDocuments(state.given.capturing, ctx, [copy]);
      if (held === undefined || held === null) continue;
      apart.set(copy, { of, copy });
      originals.add(copy);
    }
  }
  return {
    copiesApart: [...apart.values()],
    copiesUntold: named.size > 0 || order.parts.some((part) => materialOf(part) !== null),
  };
}
