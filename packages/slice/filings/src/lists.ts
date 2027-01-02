// The exhibits of a text that read as lists of people by race and the like, and what its approver says of one. A heading is a
// guess from a few words ("Race" over an election's contests), so where that alone tells it, and no value beneath it names a
// race, a sex or the like, a member may say that it lists nobody; and where the whole table surely holds figures, that it
// holds these. They say it by the first few values and with a reason, which is kept with their approval. What tells such a list is `listsPeople` of `slice/filing-facts`, and what stands beneath a
// heading `columnRead`; that is read from a file and so waited for, before an approval is judged.
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
import type { Id } from "@civicsmith/kernel-grammar";
import type { Transaction } from "@civicsmith/kernel-store";
import type { Reason } from "@civicsmith/slice-action";
import { type ColumnRead, columnRead, type ListTold, listsPeople } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import { Eyes } from "./eyes.ts";
import { type ApprovalHeld, isFingerprint, markKey, nobodySlot } from "./held.ts";
import { printedWith, type VersionOf } from "./lines.ts";
import type { State } from "./state.ts";
import { accept, fingerprintOf, keyedFingerprint, refuse } from "./values.ts";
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

/** An exhibit that reads as such a list, as its approver is told of it, and the keys of the columns that tell it. */
export type ListFound = { readonly told: C.ListRead; readonly keys: readonly string[] };
/** What may be said of such a list by what was read beneath its columns. Of one that a member marked, nothing. */
function sayable(marked: boolean, beneath: readonly (ColumnRead | null)[]): C.ListSaid | null {
  const read = beneath.flatMap((one) => one ?? []);
  if (marked || read.length !== beneath.length) return null;
  if (!read.some(({ named }) => named)) return "nobody";
  return read.every(({ figures }) => figures) ? "figures" : null;
}
/** Those among documents, by what was read beneath their columns; `null` where one tells it now that wasn't read. */
export function listsIn(
  { sight }: Eyes,
  documents: readonly Id<string>[],
  read: ColumnsRead,
): readonly ListFound[] | null {
  const found = documents.flatMap((document) => {
    const told = listsPeople(sight, document);
    return told ? [{ document, ...told }] : [];
  });
  if (found.some(({ columns }) => columns.some(({ key }) => !read.has(key)))) return null;
  return found.map(({ document, marked, columns }) => {
    const beneath = columns.map(({ key }) => read.get(key) ?? null);
    return {
      told: {
        ...{ document, marked, maySay: sayable(marked, beneath) },
        columns: columns.map(({ heading }, at) => ({ heading, first: beneath[at]?.first ?? null })),
      },
      keys: columns.map(({ key }) => key),
    };
  });
}

type Said = { readonly document: string; readonly says: string; readonly why: Reason };
type Kept = {
  readonly document: Id<string>;
  readonly says: C.ListSaid;
  readonly keys: readonly string[];
  readonly why: string;
};
/** What an approver says of these: of each of which something may be said that, once and with why, and of no other. */
export function nobodySaid(found: readonly ListFound[], given: readonly Said[]) {
  const asked = new Map<string, ListFound & { readonly says: C.ListSaid }>(
    found.flatMap((one) =>
      one.told.maySay === null ? [] : [[one.told.document, { ...one, says: one.told.maySay }] as const],
    ),
  );
  const named = given.map(({ document }) => document);
  const wrong = given
    .filter(({ document, says }, at) => asked.get(document)?.says !== says || named.indexOf(document) !== at)
    .map(({ document }) => document);
  if (wrong.length > 0) return refuse("list_unknown", { items: wrong as readonly string[] as readonly Id<string>[] });
  const unsaid = [...asked.values()].map(({ told }) => told.document).filter((one) => !named.includes(one));
  if (unsaid.length > 0) return refuse("exhibit_lists_people", { items: unsaid });
  const kept: Kept[] = [];
  for (const { document, why } of given) {
    const one = asked.get(document);
    const words = wordingOf(why, "lists_nobody", LONG());
    if (!words.ok) return words;
    if (one !== undefined)
      kept.push({ document: one.told.document, says: one.says, keys: one.keys, why: words.value.words });
  }
  return accept(kept);
}
/** The same as an approval keeps it: of each column a print of its key under a secret, so that the word holds of no other. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function nobodyKept(state: State, tx: Transaction, said: readonly Kept[]) {
  if (said.length === 0) return [];
  const [key, secret] = markKey(state, tx);
  const print = (one: string): string => keyedFingerprint(fingerprintOf(one), key, secret);
  return said.map(({ document, says, keys, why }) => ({ document, says, why, columns: keys.map(print) }));
}

/** Whether an approval's word that a document is no list of people is of every column that tells a call otherwise, or of any. */
function isSaid(state: State, { nobody }: ApprovalHeld, document: Id<string>, told: ListTold, of: "every" | "some") {
  const prints = nobody.find((one) => one.document === document)?.columns ?? [];
  const isOf = (key: string): boolean => prints.some((one) => isFingerprint(state, one, fingerprintOf(key)));
  return told.columns[of](({ key }) => isOf(key));
}
/** Whether a document reads to a call as such a list, and none of these approvals says that it is none, of all that tells
 *  the call so. */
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
  return held.nobody.flatMap(({ document, says }, place) => {
    if (!asking.sees(document) && asking.went(document) !== "gone") return [];
    const told = listsPeople(asking.sight, document);
    if (!isOwn && !(told && isSaid(state, held, document, told, "some"))) return [];
    const why = eyes.written(held.approval, nobodySlot(place));
    return why === null ? [] : [{ document, says, why }];
  });
}
