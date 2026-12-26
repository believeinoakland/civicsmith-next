// What a check's parameter and a detector's cite, judged before it is held: that the document is held, seen and in use, and
// that the passage lies inside it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { heldAndVisible, purgedBundle, type RecordHold } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { CitationRefused, DocumentNotInUse, PassageUnknown } from "@civicsmith/substrate-money";
import { type LimitedTo, limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import type { CheckParameter } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre, memberText, passage as passageOf } from "./shapes.ts";
import type { SumsState } from "./state.ts";
import { EXPUNGED } from "./tables.ts";
import { field, tells } from "./told.ts";

/** Takes a passage an act cites, and answers it as it is held, marked where the record cannot tell whether it lies
 *  inside its document, with the level and why; or refuses it, naming the document only once the call is known to see
 *  it. The act asks `documentsInUse` again as it writes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
async function citePassage(
  record: RecordHold,
  ctx: CallContext,
  cited: CitedPassage,
): Promise<Outcome<HeldPassage, CitationRefused, OffendingItems>> {
  const document = cited.document as Id<string>;
  const read = await readPassage(record, ctx, { document, extent: cited.extent as never }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? notInUse(document, read.heldFor ?? null) : refuse(read.code);
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_outside_document", { items: [document], outside: bounds });
  const passage = { document: cited.document, extent: cited.extent };
  if (bounds.within === "inside") return accept(passage);
  return accept({ ...passage, within: bounds.within, level: bounds.level, why: bounds.why });
}

/** The refusal of a document the call sees that is not released for use, with why it is held. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
const notInUse = (document: Id<string>, heldFor: string | null) =>
  refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", {
    items: [document],
    ...(heldFor === null ? {} : { heldFor }),
  });

/** Takes the documents an act rests something new on, and answers whether each is held, seen and in use now, or refuses
 *  for the first that is not. Asked in the transaction that writes, whatever was answered before: a document may go out
 *  of use while the act waits. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function documentsInUse(
  record: RecordHold,
  ctx: CallContext,
  documents: readonly string[],
): Outcome<true, PassageUnknown | DocumentNotInUse, OffendingItems> {
  for (const document of new Set(documents)) {
    const id = document as Id<string>;
    const held = heldAndVisible(record, ctx, id);
    if (!held.ok || held.value.held !== "bundle") return refuse("passage_unknown");
    if (!held.value.inUse) return notInUse(id, held.value.heldFor);
  }
  return accept(true);
}

/** What a parameter cites as its row holds it: a passage, or the member's own word; or, once the document is expunged,
 *  that document's id and whom it was limited to, by which it is told only to who could see it that the source is gone. */
export type HeldCites =
  Citing | { readonly expunged: { readonly document: Id<string>; readonly limitedTo: LimitedTo } };
type Citing = { readonly passage: HeldPassage } | { readonly memberWord: string };

/** What stands for a passage of a document that is expunged. Whom a purged one was limited to can't be told, so that it is
 *  gone is then told to none but who sees every project. */
export const goneOf = ({ record, time }: SumsState, document: Id<string>): HeldCites => ({
  expunged: { document, limitedTo: purgedBundle(record, document) ? [[]] : limitedTo(time, document) },
});

/** Whether what a parameter cites is a document since expunged: from when that is marked, whatever keeps the passage here a
 *  while. The value was read there too, so none is stated any more. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const isSourceGone = (state: SumsState, cites: HeldCites): boolean =>
  "expunged" in cites ||
  ("passage" in cites &&
    state.rows(sql`SELECT document FROM ${EXPUNGED.gone} WHERE document = ${cites.passage.document}`).length > 0);

/** What a parameter cites as the call sees it: nothing where it may not see the document, or could not. That the source is
 *  gone is told from when the document is marked, whatever keeps the passage here a while. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function citesSeen(state: SumsState, ctx: CallContext, cites: HeldCites): CheckParameter["cites"] {
  if ("memberWord" in cites) return cites;
  if ("passage" in cites) {
    const document = cites.passage.document as Id<string>;
    if (heldAndVisible(state.record, ctx, document).ok) return cites;
    return isSourceGone(state, cites) ? citesSeen(state, ctx, goneOf(state, document)) : null;
  }
  const { document, limitedTo: to } = cites.expunged;
  return seenOrGone(state.time, ctx, document, to) ? { sourceGone: true } : null;
}

/** What a parameter cites, from outside: a passage, judged as `citePassage` does, or the member's own word,
 *  which is the reason of the act, and so doesn't begin with a web address: nothing can cut it
 *  later. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export async function readCites(
  record: RecordHold,
  ctx: CallContext,
  value: unknown,
): Promise<Outcome<Citing, "arguments_malformed" | "text_malformed" | CitationRefused, OffendingItems>> {
  if (isObject(value) && keysAre(value, ["passage"])) {
    const given = passageOf(value.passage);
    if (given === null) return refuse("arguments_malformed");
    const held = await citePassage(record, ctx, given);
    return held.ok ? accept({ passage: held.value }) : held;
  }
  const word = isObject(value) && keysAre(value, ["memberWord"]) ? memberText(value.memberWord) : null;
  if (word === null) return refuse("arguments_malformed");
  if (beginsWithAddress(word)) return refuse("text_malformed", tells(field("member_word")));
  return accept({ memberWord: word });
}
