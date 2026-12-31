// A standard that is sold: what is asked of a document for it, by as what it goes, and what bars it there. What a document
// holds `slice/case-checks` answers by a slot, asked at each judging and never kept.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, heldAndVisible } from "@civicsmith/kernel-record";
import { type Carried, soldTextLooked } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { publicOf } from "./beside.ts";
import { type Copies, goesAsCarried, Known, State, type Texts } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What a document that goes as each is asked of what it holds of a standard whose text isn't known to be free, and what
 *  bars it where that is so. A quotation in what others sent goes as they sent it, and what the team adds is held to the
 *  judgment of a case. Of a reaction nothing goes, so nothing is asked. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
const TEXT_RULE: Readonly<
  Record<C.GoesAs, { readonly asks: "heldBack" | "whole"; readonly bar: C.DocumentBar } | null>
> = {
  response: { asks: "whole", bar: "holds_whole_standard" },
  statement: { asks: "whole", bar: "holds_whole_standard" },
  outcome: { asks: "heldBack", bar: "holds_unfree_text" },
  disclosure: { asks: "heldBack", bar: "holds_unfree_text" },
  reaction: null,
};
/** The same document may go on several dockets, and as several people's. */
const textKey = ({ document, as, case: of, sender }: C.DocumentAsked): string =>
  JSON.stringify([document, as, of, sender]);

/** The ways in which another file goes than the document's own, or is to. */
const COPIED: ReadonlySet<Carried["as"]> = new Set(["photo_copy", "cleaned_copy", "covered_copy", "waiting"]);
const isOwnFile = ({ as, document }: C.DocumentAsked, copies: Copies): boolean => {
  const goes = goesAsCarried(as) ? copies.get(document)?.as : undefined;
  return goes === undefined || !COPIED.has(goes);
};
/** What stands of such a text in documents, as things are now: asked once for all of them, and of none that is no longer
 *  held, each with whose it is: the team's, for that case, or a sender's, with what they have in public there
 *  (`beside.ts`). */
export function textsIn(state: State, copies: Copies, among: readonly C.DocumentAsked[]): Texts {
  const asked = new Map<string, Parameters<C.SoldTextReader>[0][number]>();
  const publicThere = publicOf(state);
  for (const one of among) {
    const { document, as, case: of, sender } = one;
    const rule = TEXT_RULE[as];
    if (rule === null || !bundleHeld(state.given.record, document)) continue;
    const sentHere = () => (sender === null ? [] : publicThere(of, sender));
    const by = rule.asks === "whole" ? { sentHere } : { case: of };
    asked.set(textKey(one), { document: document as Id<string>, itself: isOwnFile(one, copies), ...by });
  }
  const told = asked.size === 0 ? [] : (state.soldText?.([...asked.values()]) ?? []);
  return new Map([...asked.keys()].flatMap((key, at) => (told[at] === undefined ? [] : [[key, told[at]] as const])));
}

/** Whether what bars a document for a text in it is so, by the rule of what it goes as; `null` where that can't be
 *  told. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isTextIn = (one: C.DocumentAsked, { texts }: Known, asks: "heldBack" | "whole"): boolean | null =>
  texts.get(textKey(one))?.[asks] ?? null;
/** What such a text in a document bars it by. */
export function textBar(one: C.DocumentAsked, known: Known): C.DocumentBar | null {
  const rule = TEXT_RULE[one.as];
  const is = rule === null ? false : isTextIn(one, known, rule.asks);
  return is === null ? "standard_not_looked_for" : is && rule !== null ? rule.bar : null;
}
export const wholeStandardIn: typeof C.wholeStandardIn = (asked, given) =>
  TEXT_RULE[asked.as]?.asks === "whole" ? isTextIn(asked, Known.of(given), "whole") : false;

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const lookOf: typeof C.lookOf = (documents, ctx, asked, given, bars) => {
  const state = State.of(documents);
  const known = Known.of(given).texts.get(textKey(asked));
  if (known === undefined || !bars.includes("standard_not_looked_for"))
    return { lookWith: [], lookLacking: null, lookTold: [] };
  const lookWith = known.lookWith.filter((one) => holdsDocument(state, ctx, one));
  // Of the team's, others are named only once its own file is answered for.
  const isOthers = TEXT_RULE[asked.as]?.asks === "heldBack" && known.lookWith.length > 0;
  const told: readonly (readonly [C.LookTold, boolean])[] = [
    ["said_before", !isOthers && soldTextLooked(state.given.renditions, ctx, asked.document)],
    ["each_alone", isOthers && lookWith.length > 0],
    ["one_not_yours", lookWith.length < known.lookWith.length],
    ["one_nobodys", known.lacking !== null],
  ];
  return { lookWith, lookLacking: known.lacking, lookTold: told.flatMap(([code, is]) => (is ? [code] : [])) };
};
/** Whether a document is held now, and the call sees it. */
const holdsDocument = (state: State, ctx: CallContext, document: string): boolean =>
  parseId(INFORMATION_ID, document).ok && heldAndVisible(state.given.record, ctx, document as Id<string>).ok;

export const registerSoldTexts: typeof C.registerSoldTexts = (documents, reads) => {
  const state = State.of(documents);
  if (state.soldText !== null) return refuse("sold_texts_registered");
  state.soldText = reads;
  return accept(true);
};
