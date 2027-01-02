// The exhibits of a text that read as lists of people by race and the like, and what its approver says of one. A heading is a
// guess from a few words ("Race" over an election's contests), so where that alone tells it, and no value beneath it names a
// race, a sex or the like, a member may say that it lists nobody; and where the whole table surely holds figures, that it
// holds these. Of any but a marked photo one who wrote none of the text may say that anybody can get it, and where; and so
// may one who wrote some, where nobody who wrote none may approve it. They say it by the first few values and with a reason,
// which is kept with their approval. What tells such a list is `listsPeople` of `slice/filing-facts`, and what stands beneath
// a heading `columnRead`; that is read from a file and so waited for, before an approval is judged.
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { heldAndVisible, originalsOf } from "@civicsmith/kernel-record";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type { Reason } from "@civicsmith/slice-action";
import { type ColumnRead, columnRead, type ListTold, listsPeople, othersWhoAct } from "@civicsmith/slice-filing-facts";
import { isWebAddress } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { Eyes } from "./eyes.ts";
import {
  type ApprovalHeld,
  fillsHeld,
  isFingerprint,
  markKey,
  marksHeld,
  nobodySlot,
  placeSlot,
  said as saidAt,
  type VersionHeld,
  versionsHeld,
  wordsWritten,
} from "./held.ts";
import { printedWith, type VersionOf } from "./lines.ts";
import { LEAD, VIEW } from "./opinion.ts";
import { sentencesOf } from "./splitting.ts";
import type { State } from "./state.ts";
import { accept, fingerprintOf, keyedFingerprint, refuse, sentenceKey } from "./values.ts";
import { LONG, wordingOf } from "./wording.ts";

/** What was read beneath each column that told a call of a list, by the column's key. */
export type ColumnsRead = ReadonlyMap<string, ColumnRead | null>;
/** Reads that for the exhibits of a version, as the call sees them. */
export async function columnsRead({ state, ctx }: Eyes, of: VersionOf): Promise<ColumnsRead> {
  // Eyes of its own, since what is withheld of the exhibits is said where they are judged.
  const eyes = Eyes.on(state, ctx, of.text.action);
  if (eyes === null) return new Map();
  const documents = new Set(printedWith(eyes, of).exhibits.map(({ piece }) => piece.document));
  const read = [...documents].flatMap((document) => {
    const told = listsPeople(eyes.sight, document);
    if (!told) return [];
    return told.columns.map(async (one) => [one.key, await columnRead(eyes.sight, told, one)] as const);
  });
  return new Map(await Promise.all(read));
}

/** A sentence without what no writer of it gave: an item's mark before it, and the words that Civicsmith puts in where a
 *  member states it as an opinion. */
const plain = (sentence: string): string => sentence.replace(LEAD, "").replaceAll(VIEW, "");
/** What begins the keys of what a member gave themself, and not the record. */
const OWN = "own ";
/** The parts of a version by which its writers are told, in the sentences of its own language and of another; `null` once
 *  its words are gone. */
function partsOf(state: State, one: VersionHeld, language: string): ReadonlySet<string> | null {
  const words = wordsWritten(state, one);
  if (words === null) return null;
  const marks = marksHeld(state, one);
  const cited = marks.flatMap(({ sentence, cites }) =>
    cites.length === 0 ? [] : [[sentence, JSON.stringify([sentence, cites.map(({ on }) => on)])] as const],
  );
  const citing = new Map(cited);
  // What fills a blank may be another day's, or read anew in another copy, and the sentence about it is the same one's.
  const bare = (saidAt(state, one.act, "words")?.words ?? "").replace(/\{\{.*?\}\}/gs, "{{}}");
  // Another language parts words otherwise, and is changed by whoever likes: so each is parted by that of the latest too.
  const sentences = [...new Set([one.language, language])].flatMap((each) => [
    ...sentencesOf(state, words, each).flatMap((sentence) => {
      const key = sentenceKey(sentence);
      return [key, citing.get(key) ?? []].flat();
    }),
    ...sentencesOf(state, bare, each).flatMap((sentence) =>
      [sentence.replace(LEAD, ""), plain(sentence)].map((said) => `${OWN}${sentenceKey(said)}`),
    ),
  ]);
  // Whoever changes a word around it takes over neither what another wrote into a blank nor what another cited.
  const typed = fillsHeld(state, one).flatMap(({ from, value }) =>
    value !== null && (from === "member" || (typeof from === "object" && "changed" in from))
      ? [`${OWN}fill ${sentenceKey(plain(value))}`]
      : [],
  );
  const things = marks.flatMap(({ cites }) => cites.map(({ thing }) => `${OWN}cite ${thing}`));
  return new Set([...sentences, ...typed, ...things]);
}
/** Who wrote any of a version: whoever gave one in which a sentence of it, what a member wrote into a blank of it or what it
 *  cites first stood, or stood again after it was taken out; and its own giver, where it has no sentence. `perhaps` has
 *  them too, and whoever gave one before it whose words are gone, since they may stand in it, or in which a sentence reads
 *  otherwise only by what fills its blanks, since the record may have filled those. */
function writersOf(state: State, of: VersionHeld) {
  const now = partsOf(state, of, of.language) ?? new Set<string>();
  const surely = new Set<Actor>(now.size === 0 ? [of.by] : []);
  const perhaps = new Set<Actor>(surely);
  let before: ReadonlySet<string> = new Set();
  let isUnknown = false;
  for (const one of versionsHeld(state, of.text)) {
    if (one.version > of.version) break;
    const its = partsOf(state, one, of.language);
    if (its === null) {
      perhaps.add(one.by);
      isUnknown = true;
      continue;
    }
    const given = [...its].filter((part) => now.has(part) && !before.has(part));
    if (given.length > 0) perhaps.add(one.by);
    // What stands first after words that are gone may have been theirs.
    if (!isUnknown && given.some((part) => part.startsWith(OWN))) surely.add(one.by);
    [before, isUnknown] = [its, false];
  }
  return { surely, perhaps };
}

/** An exhibit that reads as such a list, as its approver is told of it; the keys of the columns that tell it; and whether
 *  they wrote any of the version. */
export type ListFound = { readonly told: C.ListRead; readonly keys: readonly string[]; readonly wrote: boolean };
/** What may be said of such a list by what was read beneath its columns. Of one that a member marked, nothing. */
function sayable(marked: boolean, beneath: readonly (ColumnRead | null)[]): C.ListSaid | null {
  const read = beneath.flatMap((one) => one ?? []);
  if (marked || read.length !== beneath.length) return null;
  if (!read.some(({ named }) => named)) return "nobody";
  return read.every(({ figures }) => figures) ? "figures" : null;
}
/** Those among documents, by what was read beneath their columns; `null` where one tells it now that wasn't read. */
export function listsIn(
  { state, sight, ctx }: Eyes,
  version: VersionHeld,
  documents: readonly Id<string>[],
  read: ColumnsRead,
): readonly ListFound[] | null {
  const found = documents.flatMap((document) => {
    const told = listsPeople(sight, document);
    return told ? [{ document, ...told }] : [];
  });
  if (found.some(({ columns }) => columns.some(({ key }) => !read.has(key)))) return null;
  if (found.length === 0) return [];
  const { surely, perhaps } = writersOf(state, version);
  const wrote = perhaps.has(ctx.caller);
  // Where it can't be told who else may approve it, or whether one of them wrote any, somebody who wrote none may.
  const maySayPublic = !wrote || othersWhoAct(sight)?.every((one) => surely.has(one)) === true;
  return found.map(({ document, marked, columns }) => {
    const beneath = columns.map(({ key }) => read.get(key) ?? null);
    return {
      told: {
        ...{ document, marked, maySay: sayable(marked, beneath), maySayPublic: marked ? null : maySayPublic },
        columns: columns.map(({ heading }, at) => ({ heading, first: beneath[at]?.first ?? null })),
      },
      keys: columns.map(({ key }) => key),
      wrote,
    };
  });
}
/** Whether nothing that the approver may say lets a list go. */
export const isStopped = ({ told }: ListFound): boolean => told.maySay === null && told.maySayPublic !== true;

type Said = {
  readonly document: string;
  readonly says: C.ListSaid | { readonly publicAt: C.ListPlace<string, string> };
  readonly why: Reason;
};
type Place = C.ListPlace<string, Id<string>>;
type Kept = {
  readonly list: ListFound;
  readonly says: C.ListSaid | "public";
  /** Where anybody can get it, `null` where that isn't what was said. */
  readonly place: Place | null;
  readonly why: string;
};
/** Where anybody can get a list, as an approver says it: an address of the web, or another document that they see. */
function placeJudged({ state, ctx }: Eyes, list: string, at: C.ListPlace<string, string>) {
  if ("address" in at) {
    const address = at.address.trim();
    return isWebAddress(address) ? accept<Place>({ address }) : refuse("address_malformed");
  }
  const document = parseId(INFORMATION_ID, at.document);
  return document.ok && at.document !== list && heldAndVisible(state.given.record, ctx, document.value).ok
    ? accept<Place>({ document: document.value })
    : refuse("document_unknown", { items: [at.document as Id<string>] });
}
/** What an approver says of these: of each of which something may be said that, once and with why, and of no other. */
export function nobodySaid(eyes: Eyes, found: readonly ListFound[], given: readonly Said[]) {
  const lists = new Map<string, ListFound>(found.map((one) => [one.told.document, one]));
  const items = (documents: readonly string[]) => ({ items: documents as readonly Id<string>[] });
  // Whoever wrote any of the letter is told that another may say it, and not that nobody is asked.
  const another = given.filter(
    ({ document, says }) => typeof says !== "string" && lists.get(document)?.told.maySayPublic === false,
  );
  if (another.length > 0) return refuse("exhibit_lists_people", items(another.map(({ document }) => document)));
  const named = given.map(({ document }) => document);
  const wrong = given.filter(({ document, says }, at) => {
    const told = lists.get(document)?.told;
    const isOffered = typeof says === "string" ? told?.maySay === says : told?.maySayPublic === true;
    return !isOffered || named.indexOf(document) !== at;
  });
  if (wrong.length > 0) return refuse("list_unknown", items(wrong.map(({ document }) => document)));
  const unsaid = [...lists.keys()].filter((one) => !named.includes(one));
  if (unsaid.length > 0) return refuse("exhibit_lists_people", items(unsaid));
  const kept: Kept[] = [];
  for (const { document, says, why } of given) {
    const list = lists.get(document);
    const place = typeof says === "string" ? null : placeJudged(eyes, document, says.publicAt);
    if (place?.ok === false) return place;
    const words = wordingOf(why, "lists_nobody", LONG());
    if (!words.ok) return words;
    if (list !== undefined)
      kept.push({
        ...{ list, says: typeof says === "string" ? says : ("public" as const), place: place?.value ?? null },
        why: words.value.words,
      });
  }
  return accept(kept);
}
/** The file that a document stands by, as it is named in what an approval keeps. */
const fileOf = (state: State, document: Id<string>): string => originalsOf(state.given.record, document).now ?? "";
/** The same as an approval keeps it: of each column a print of its key under a secret, so that the word holds of no other;
 *  and of a list that anybody can get also where, whether its giver wrote any of the letter, and such a print of its file. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function nobodyKept(state: State, tx: Transaction, said: readonly Kept[]) {
  if (said.length === 0) return [];
  const [key, secret] = markKey(state, tx);
  const print = (one: string): string => keyedFingerprint(fingerprintOf(one), key, secret);
  return said.map(({ list: { told, keys, wrote }, says, place, why }) => ({
    ...{ document: told.document, says, why, columns: keys.map(print) },
    ...(place !== null && {
      ...{ at: "document" in place ? place.document : null, wrote, file: print(fileOf(state, told.document)) },
      address: "address" in place ? place.address : null,
    }),
  }));
}

/** Whether what an approval says of a list is of every column that tells a call of it, and of the file as it is now, or of any
 *  such column. */
function isSaid(state: State, { nobody }: ApprovalHeld, document: Id<string>, told: ListTold, of: "every" | "some") {
  const said = nobody.find((one) => one.document === document);
  const isOf = (key: string): boolean =>
    (said?.columns ?? []).some((one) => isFingerprint(state, one, fingerprintOf(key)));
  // That anybody can get it was said of one file, and passes to none that took its place.
  const file = said?.file ?? null;
  if (of === "every" && file !== null && !isFingerprint(state, file, fingerprintOf(fileOf(state, document))))
    return false;
  return told.columns[of](({ key }) => isOf(key));
}
/** Whether a document reads to a call as such a list, and none of these approvals says what lets it go, of all that tells the
 *  call so. */
export const listsStill = (
  { state, sight }: Eyes,
  document: Id<string>,
  approvals: readonly ApprovalHeld[],
): boolean => {
  const told = listsPeople(sight, document);
  return told ? told.marked || !approvals.some((one) => isSaid(state, one, document, told, "every")) : false;
};
/** What an approver said so, as a call reads it: to the approver, and else only to whom a column tells it that they spoke of,
 *  since it would tell anybody else of a table that they may not see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function nobodyShown(eyes: Eyes, held: ApprovalHeld): C.Approval["listsNobody"] {
  const { state, ctx, action } = eyes;
  const asking = held.nobody.length === 0 || action === null ? null : Eyes.on(state, ctx, action.action);
  if (asking === null) return [];
  const isOwn = ctx.class === "interface" && ctx.caller === held.by;
  return held.nobody.flatMap(({ document, says, at = null, wrote = false }, place): C.Approval["listsNobody"] => {
    if (!asking.sees(document) && asking.went(document) !== "gone") return [];
    const told = listsPeople(asking.sight, document);
    if (!isOwn && !(told && isSaid(state, held, document, told, "some"))) return [];
    const why = eyes.written(held.approval, nobodySlot(place));
    if (why === null) return [];
    if (says !== "public") return [{ document, says, why }];
    const address = at === null ? eyes.written(held.approval, placeSlot(place)) : null;
    const isTold = at !== null && (asking.sees(at) || asking.went(at) === "gone");
    const publicAt = address === null ? { document: isTold ? at : null } : { address };
    return [{ document, says: { publicAt, wrote }, why }];
  });
}
