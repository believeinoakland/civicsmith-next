// What a check's parameter and a detector's cite, judged before it is held: that the document is held, seen and in use, and
// that the passage lies inside it.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type RemovedNote, readPassage, removedNotes } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { heldAndVisible, purgedBundle, type RecordHold, type VersionKey } from "@civicsmith/kernel-record";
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
 *  it; with the version of the document that it was judged by. The act asks `documentsInUse` again as it writes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
async function citePassage(
  record: RecordHold,
  ctx: CallContext,
  cited: CitedPassage,
): Promise<Outcome<{ readonly passage: HeldPassage; readonly version: VersionKey }, CitationRefused, OffendingItems>> {
  const document = cited.document as Id<string>;
  const read = await readPassage(record, ctx, { document, extent: cited.extent as never }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? notInUse(document, read.heldFor ?? null) : refuse(read.code);
  const { bounds, version } = read.value;
  if (!bounds.ok) return refuse("passage_outside_document", { items: [document], outside: bounds });
  const passage = { document: cited.document, extent: cited.extent };
  if (bounds.within === "inside") return accept({ passage, version });
  return accept({ passage: { ...passage, within: bounds.within, level: bounds.level, why: bounds.why }, version });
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

/** What a parameter cites as its row holds it: a passage, or the member's own word; once the file that the passage was
 *  read in gave way and nothing keeps it, its document's id alone; or, once the document is expunged, that id and whom
 *  it was limited to, by which it is told only to who could see it that the source is gone. */
export type HeldCites =
  | Citing
  | { readonly passage: { readonly document: Id<string>; readonly extent?: undefined } }
  | { readonly expunged: { readonly document: Id<string>; readonly limitedTo: LimitedTo } };
type Citing = { readonly passage: HeldPassage } | { readonly memberWord: string };

/** What stands for a passage of a document that is expunged. Whom a purged one was limited to can't be told, so that it is
 *  gone is then told to none but who sees every project. */
export const goneOf = ({ record, time }: SumsState, document: Id<string>): HeldCites => ({
  expunged: { document, limitedTo: purgedBundle(record, document) ? [[]] : limitedTo(time, document) },
});

/** Whether a parameter still states what it did: it cites the member's own word, or a passage that stands. The value
 *  was read where the passage was, so once that is gone none is stated any more. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const isStated = (
  state: SumsState,
  { cites, at }: { readonly cites: HeldCites; readonly at: Instant },
): boolean => "memberWord" in cites || ("passage" in cites && state.stands(cites.passage, at));

/** What a parameter cites as the call sees it: nothing where it may not see the document, or could not, nor where the
 *  file that the passage was read in gave way. That the source is gone is told from when the document is deleted,
 *  whatever keeps the passage here a while. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function citesSeen(
  state: SumsState,
  ctx: CallContext,
  { cites, at }: { readonly cites: HeldCites; readonly at: Instant },
): CheckParameter["cites"] {
  if ("memberWord" in cites) return cites;
  if ("expunged" in cites) {
    const { document, limitedTo: to } = cites.expunged;
    return seenOrGone(state.time, ctx, document, to) ? { sourceGone: true } : null;
  }
  const { passage } = cites;
  const document = passage.document as Id<string>;
  if (state.isGone(document)) return citesSeen(state, ctx, { cites: goneOf(state, document), at });
  if (passage.extent === undefined || !state.stands(passage, at)) return null;
  return heldAndVisible(state.record, ctx, document).ok ? { passage } : null;
}

/** What the call is told went from a parameter of a check or a detector, `of` its code: that it was read in a letter whose
 *  file gave way since, and the day. The row keeps its document and its instant once the passage is taken out. Of a document
 *  that is gone itself nothing is told here, since `sourceGone` says it (`citesSeen`), whatever keeps the row a while. */
// canon:tnxf4b — The removal of cited material is never silent
export const parameterRemoved = (
  state: SumsState,
  ctx: CallContext,
  of: string,
  { cites, at }: { readonly cites: HeldCites; readonly at: Instant },
): readonly RemovedNote[] => {
  if (!("passage" in cites) || state.isGone(cites.passage.document as Id<string>)) return [];
  const { store, record } = state;
  const rests = [{ readIn: [cites.passage.document as Id<string>], seenBy: [], at }];
  const place = { of: of as Id<string>, field: "value" };
  return removedNotes({ store, record, tables: EXPUNGED }, ctx, place, { holds: "one", rests, about: "other" });
};

/** What an act is given to cite, judged: as it is held; and whether the document has still the version it was judged
 *  by, which the act asks in the turn in which it writes, and begins again where it isn't so: the same place may hold
 *  other words since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
type CitesJudged = { readonly cites: Citing; readonly isOfNow: () => boolean };

/** What a parameter cites, from outside: a passage, judged as `citePassage` does, or the member's own word,
 *  which is the reason of the act, and so doesn't begin with a web address: nothing can cut it
 *  later. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export async function readCites(
  state: SumsState,
  ctx: CallContext,
  value: unknown,
): Promise<Outcome<CitesJudged, "arguments_malformed" | "text_malformed" | CitationRefused, OffendingItems>> {
  if (isObject(value) && keysAre(value, ["passage"])) {
    const given = passageOf(value.passage);
    if (given === null) return refuse("arguments_malformed");
    const held = await citePassage(state.record, ctx, given);
    if (!held.ok) return held;
    const { passage, version } = held.value;
    const isOfNow = () => state.versionOf(ctx, passage.document as Id<string>) === version;
    return accept({ cites: { passage }, isOfNow });
  }
  const word = isObject(value) && keysAre(value, ["memberWord"]) ? memberText(value.memberWord) : null;
  if (word === null) return refuse("arguments_malformed");
  if (beginsWithAddress(word)) return refuse("text_malformed", tells(field("member_word")));
  return accept({ cites: { memberWord: word }, isOfNow: () => true });
}
