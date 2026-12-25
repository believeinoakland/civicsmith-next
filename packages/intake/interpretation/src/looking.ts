// What this package gives the log of looks: how a run of a kind's reader came out, and which subjects the frontier of the
// meaning level knows of from what documents hold and name.
import { holdersOf } from "@civicsmith/intake-capture";
import { captureAsked, citedFacts, type TextLookStands } from "@civicsmith/intake-text";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  appendLook,
  type FrontierSource,
  type KnownSubject,
  LOOK_PART_MAX,
  LOOKS_PAGE_MAX,
  type LookGiven,
} from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { type Found, foundHeld, foundLast, type Thing, thingsHeld } from "./found.ts";
import { READER_TAKES } from "./given.ts";
import type { Findable } from "./names.ts";
import { type State, seesDocument, textStands } from "./state.ts";
import { DRAWN, FOUND } from "./tables.ts";
import { accept, limitOf, must } from "./values.ts";

/** The words a name is looked up by in the log, the same for the frontier and for each attempt to resolve it: its label
 *  as the document has it, else its key; `null` for a thing with neither, and for words longer than a look holds. */
export function referenceOf(named: Findable): string | null {
  const reference = named.label ?? named.key;
  // Each character takes three bytes of the bound at most, and what stands beside the reference is short.
  return reference === null || reference.length * 6 > LOOK_PART_MAX - 1_000 ? null : reference;
}

// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
type Outcome = Pick<LookGiven, "state" | "condition">;
function outcomeOf(found: Found): Outcome {
  if (found.why !== null) {
    const condition = found.why === "text_undetermined" ? "text_undetermined" : found.why;
    return { state: "looked_indeterminate", condition } as Outcome;
  }
  const isNone = found.things.length === 0;
  // Nothing found in a part says nothing of the rest.
  if (found.ofPart)
    return isNone
      ? { state: "looked_indeterminate", condition: "text_undetermined" }
      : { state: "partial", condition: null };
  return { state: isNone ? "looked_absent" : "present", condition: null };
}

/** Records one run of a kind's reader, in the transaction that lands what it found. */
// canon:arfq6z — What each level's looks record
export function recordRun(state: State, tx: Transaction, ctx: CallContext, found: Found, at: Instant): void {
  const document = found.document as Id<string>;
  const { capture } = must(citedFacts(state.given.text, document), "the capture of a document just read");
  const { state: how, condition } = outcomeOf(found);
  const stands: TextLookStands = found.ofPart ? "part" : found.why === "no_text" ? "holds_no_text" : "whole";
  const isSeen = how === "present" || how === "partial";
  const looked = appendLook(state.given.looks, tx, ctx, {
    at,
    level: "meaning",
    authority: { kind: "extraction", document },
    subject: { kind: "capture", capture },
    state: how,
    governed: false,
    condition,
    bound: found.cutAt === null ? null : { bound: "text_given_in_part" as never, limit: READER_TAKES },
    result: isSeen ? { kind: "record", id: document } : null,
    change: null,
    detail: { code: "content_read" satisfies C.KindLookDetail as never, values: { stands: stands as never } },
  });
  must(looked, "the look of a kind's reader");
}

// ---- the frontier ----

/** The first document of those bytes that the call sees and that is in use here. */
function holderSeen(state: State, ctx: CallContext, capture: Sha256Hex): Id<string> | null {
  for (const { document } of holdersOf(state.given.capturing, capture))
    if (seesDocument(state, ctx, document) && isTold(state, ctx, document)) return document;
  return null;
}
const isTold = (state: State, ctx: CallContext, document: string): boolean =>
  textStands(state, ctx, document).ok && foundLast(state, document) !== null;
/** Whether the names it mentions may be told, which none are while pages of it are being read again. */
const isNamed = (state: State, ctx: CallContext, document: string): boolean =>
  isTold(state, ctx, document) && foundHeld(state, document) !== null;
/** The documents after one, in an order that no reading changes, that the call sees and may be told of. */
function* documentsAfter(state: State, ctx: CallContext, after: string): Iterable<Id<string>> {
  for (let last = after; ; ) {
    const rows = state.rows(
      sql`SELECT document FROM ${FOUND} WHERE document > ${last} ORDER BY document LIMIT ${LOOKS_PAGE_MAX}`,
    );
    for (const { document } of rows) if (isTold(state, ctx, String(document))) yield String(document) as Id<string>;
    const end = rows.at(-1);
    if (end === undefined) return;
    last = String(end.document);
  }
}
const through = (document: Id<string>) => ({ foundIn: document, throughHunch: false }) as const;

/** The captures whose documents have a text here, each by the first document that a call may see holds it. */
export const heldFrontier = (state: State): FrontierSource => ({
  page(ctx, after, limit) {
    const most = limitOf(limit, LOOKS_PAGE_MAX);
    const items: KnownSubject[] = [];
    let last = after ?? "";
    for (const document of documentsAfter(state, ctx, last)) {
      if (items.length === most) return accept({ items, next: last });
      last = document;
      const facts = citedFacts(state.given.text, document);
      // One capture is one subject, however many documents hold it.
      if (!facts.ok || holderSeen(state, ctx, facts.value.capture) !== document) continue;
      const [asked] = captureAsked(state.given.text, ctx, [facts.value.capture]);
      if (asked !== undefined) items.push({ ...asked, trace: "held", ...through(document) });
    }
    return accept({ items, next: null });
  },
  known: (ctx, subjects) =>
    accept(
      subjects.map((subject) => {
        const document = subject.kind === "capture" ? holderSeen(state, ctx, subject.capture) : null;
        return document === null ? null : through(document);
      }),
    ),
});

/** Whether a thing is the first of its document to give those words, so that a name given twice is one subject. */
function isFirst(met: Set<string>, thing: Thing): string | null {
  const reference = referenceOf(thing);
  if (reference === null || met.has(reference)) return null;
  met.add(reference);
  return reference;
}
/** The names that documents mention, each as its document has it, whether or not anybody asked what it is of. */
export const mentionFrontier = (state: State): FrontierSource => ({
  page(ctx, after, limit) {
    const most = limitOf(limit, LOOKS_PAGE_MAX);
    // A position is the last thing answered: its document, and its number there.
    const [, begun = "", number = "-1"] = /^(.*) ([0-9]+)$/.exec(after ?? "") ?? [];
    const items: KnownSubject[] = [];
    let last = after;
    const take = (document: Id<string>, from: number): boolean => {
      const met = new Set<string>();
      const entered = foundHeld(state, document)?.at ?? null;
      // A name is one subject, whichever of its places it was looked up at.
      const matched = new Set(
        state
          .rows(
            sql`SELECT DISTINCT json_extract(given, '$.text') AS reference FROM ${DRAWN} WHERE document = ${document} AND stated = '' AND kind = 'names' AND held <> ''`,
          )
          .map((row) => String(row.reference)),
      );
      for (const { n, thing } of thingsHeld(state, document, 0)) {
        const reference = isFirst(met, thing);
        if (reference === null || n < from) continue;
        if (items.length === most) return true;
        items.push({
          subject: { kind: "reference", reference, document },
          entered: entered as Instant | null,
          // Only a name that was matched left anything beside the log.
          trace: matched.has(reference) ? "held" : "positive_only",
          ...through(document),
        });
        last = `${document} ${n}`;
      }
      return false;
    };
    if (begun !== "" && isNamed(state, ctx, begun) && take(begun as Id<string>, Number(number) + 1))
      return accept({ items, next: last });
    for (const document of documentsAfter(state, ctx, begun))
      if (isNamed(state, ctx, document) && take(document, 0)) return accept({ items, next: last });
    return accept({ items, next: null });
  },
  known: (ctx, subjects) =>
    accept(
      subjects.map((subject) => {
        if (subject.kind !== "reference" || !isNamed(state, ctx, subject.document)) return null;
        for (const { thing } of thingsHeld(state, subject.document, 0))
          if (referenceOf(thing) === subject.reference) return through(subject.document);
        return null;
      }),
    ),
});
