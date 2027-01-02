// What an approved text would tell outside the team of where somebody lives or how they are reached: in its words, in the
// stakes printed with it, and in what its file calls its documents. It may, where whoever approves it leaves each in; what
// finds one is `detailFinder` of `found/jurisdictions`, and no second list. No word of one is kept.
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
import { contactsInName, type DetailPlace, detailFinder } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { type ApprovalHeld, isFingerprint, markKey } from "./held.ts";
import { calledOut } from "./outside.ts";
import type { State } from "./state.ts";
import { accept, fingerprintOf, keyedFingerprint, refuse } from "./values.ts";

/** What a document is called outside the team, whole, where a detail stands in it, by the call's own sight; `null` for
 *  any other, and for one that the call may not see. */
function namesDetail(state: State, ctx: CallContext) {
  const { view } = state.given.jurisdiction();
  const look = detailFinder(view, "name");
  return (document: Id<string>): { readonly is: DetailPlace["is"]; readonly words: string } | null => {
    const { name, address } = calledOut(state, ctx, document);
    const words = name ?? address;
    const [first] = words === null ? [] : contactsInName(view, words, look);
    return words === null || first === undefined ? null : { is: first.is, words };
  };
}
/** Each detail that a file would tell, once: of its texts, and of the names of its documents. */
export function detailsOf(
  { state, ctx }: Eyes,
  texts: readonly string[],
  documents: readonly Id<string>[],
): readonly C.DetailTold[] {
  const find = detailFinder(state.given.jurisdiction().view);
  const inTexts = new Map<string, C.DetailTold>();
  for (const text of texts)
    for (const { is, from, to } of find(text)) {
      const words = text.slice(from, to);
      if (!inTexts.has(words)) inTexts.set(words, { is, words, document: null });
    }
  const named = namesDetail(state, ctx);
  return [
    ...inTexts.values(),
    ...[...new Set(documents)].flatMap((document) => {
      const one = named(document);
      return one === null ? [] : [{ ...one, document } as C.DetailTold];
    }),
  ];
}

type Said = { readonly words: string; readonly document: string | null; readonly stays: boolean };
const naming = (details: readonly Pick<Said, "words" | "document">[]) => {
  const documents = details.flatMap(({ document }) => (document === null ? [] : [document as Id<string>]));
  return {
    facts: details.map(({ words }): RefusalFact => ({ name: "detail", value: words })),
    ...(documents.length > 0 && { items: documents }),
  };
};
/** What an approver says of each detail found: that each was asked about, and each is spoken of once; and what one in the
 *  words or a stake says stays, since an approval changes no words. What it answers is the documents that the file may call
 *  by name, each with what it is called. */
export function detailsSaid(found: readonly C.DetailTold[], given: readonly Said[]) {
  const keyOf = ({ words, document }: Pick<Said, "words" | "document">) => JSON.stringify([words, document]);
  const asked = new Set(found.map(keyOf));
  const keys = given.map(keyOf);
  const wrong = given.filter((_, at) => !asked.has(keys[at] ?? "") || keys.indexOf(keys[at] ?? "") !== at);
  if (wrong.length > 0) return refuse("detail_unknown", naming(wrong));
  const stays = new Map(given.map((one) => [keyOf(one), one.stays] as const));
  const unsaid = found.filter((one) => {
    const says = stays.get(keyOf(one));
    return says === undefined || (one.document === null && !says);
  });
  if (unsaid.length > 0) return refuse("detail_unsaid", naming(unsaid));
  return accept(
    found.flatMap(({ words, document }) =>
      document !== null && stays.get(keyOf({ words, document })) === true ? [{ document, words }] : [],
    ),
  );
}

/** What is kept of the documents that an approval's file may call by name: each by its id, with a print of the name under
 *  a secret, so that one called otherwise since is asked about anew. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function namedKept(
  state: State,
  tx: Transaction,
  named: readonly { readonly document: Id<string>; readonly words: string }[],
): string {
  if (named.length === 0) return "{}";
  const [key, secret] = markKey(state, tx);
  return JSON.stringify(
    Object.fromEntries(
      named.map(({ document, words }) => [document, keyedFingerprint(fingerprintOf(words), key, secret)]),
    ),
  );
}
/** The documents of an approval's file that it doesn't call by name, to a call: each in whose name or address a detail
 *  stands that its approver didn't leave in, as it is called now. */
export function unnamedIn({ state, ctx }: Eyes, { named }: ApprovalHeld, documents: readonly Id<string>[]) {
  const called = namesDetail(state, ctx);
  return [...new Set(documents)].filter((document) => {
    const one = called(document);
    return one !== null && !isFingerprint(state, named?.[document] ?? null, fingerprintOf(one.words));
  });
}
