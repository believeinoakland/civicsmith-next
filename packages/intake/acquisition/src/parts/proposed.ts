// The parts of a document that hold the words of a question or a project, told without any model.
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type * as C from "../../contract.ts";
import type { Handler } from "../ops.ts";
import type { proposedParts as op } from "../ops-parts.ts";
import { pageOf } from "../pages.ts";
import { compareOrders, type Order } from "../positions.ts";
import { purposeSeen, sessionRefused, textInUse } from "../standing.ts";
import { unitsWalked } from "../units.ts";
import { foldedWords, refuse } from "../values.ts";
import { isInterpreted } from "./held.ts";

/** The words of a language that say nothing of what a text is about. */
const JOINING = ["articles", "conjunctions", "connectors", "sentence_words"] as const;
/** What tells such words, by the language of the active profiles; of none where they name no language. */
function joiningWords(view: View): (word: string) => boolean {
  const held = languageWords(view);
  if (!held.ok) return () => false;
  const patterns = JOINING.flatMap((kind) => held.words.words[kind]).map(
    ({ pattern }) => new RegExp(`^(?:${pattern.re})$`, "iu"),
  );
  return (word) => patterns.some((pattern) => pattern.test(word));
}
/** A page, a slide or a paragraph whole, not the run of it that a unit holds. */
const elementOf = (place: Extent): Extent => {
  if (!("run" in place) || place.run === undefined) return place;
  const { run: _, ...whole } = place;
  return whole;
};

export const proposedParts: Handler<typeof op> = async (state, ctx, { document, for: purpose, after, limit }) => {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const text = textInUse(state, ctx, document);
  if (!text.ok) return text;
  if (!purposeSeen(state, ctx, purpose)) return refuse("purpose_unknown");
  const stated = state.purposeWords?.(ctx, purpose) ?? null;
  if (stated === null) return refuse("words_unreadable");
  const isJoining = joiningWords(state.given.view());
  const asked = new Set(stated.flatMap(foldedWords).filter((word) => !isJoining(word)));
  const parts = new Map<string, { readonly place: Extent; readonly at: number; readonly words: Set<string> }>();
  let at = 0;
  if (asked.size > 0)
    for (const { place, says, order, text: said } of unitsWalked(state, text.value)) {
      if (says === "envelope" || order[1] !== 0) continue;
      const words = foldedWords(said).filter((word) => asked.has(word));
      if (words.length === 0) continue;
      const whole = elementOf(place);
      const canonical = canonicalExtent(whole);
      const part = parts.get(canonical) ?? { place: whole, at: (at += 1), words: new Set<string>() };
      for (const word of words) part.words.add(word);
      parts.set(canonical, part);
    }
  const own = text.value.document;
  // Those that hold the most of the words first, and of those that hold as many the first in the document.
  const found = [...parts.values()]
    .map((part) => ({ part, order: [-part.words.size, part.at] as Order }))
    .sort((a, b) => compareOrders(a.order, b.order));
  return pageOf(
    state,
    ctx,
    { list: ["proposed_parts", own, purpose.question, purpose.project], after, limit },
    (from, most) =>
      (from === null ? found : found.filter(({ order }) => compareOrders(order, from) > 0)).slice(0, most),
    ({ part: { place, words }, order }) => {
      const item: C.PartProposed = {
        part: place as AsData<Extent>,
        words: [...words],
        interpreted: isInterpreted(state, own, place),
      };
      return { order, item };
    },
  );
};
