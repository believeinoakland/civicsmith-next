// Which sentences are nearest to some words. Each text is gone through once, however many items one lead has.

import { ITEM, type Sentence } from "./sentences.ts";

/** The words of a text by their first letters, so that "purchase" and "purchasing" are one. */
export const stemsOf = (text: string): ReadonlySet<string> =>
  new Set((text.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((word) => word.slice(0, 6)));

/** A sentence by its words, with the lead of the list whose item it is: "The board shall:", without which the item says too
 *  little. */
export type Near = { readonly at: string; readonly stems: ReadonlySet<string>; readonly lead: Near | null };
/** One document's sentences, in their order. */
export function withLeads(sentences: readonly Sentence[]): readonly Near[] {
  let lead: Near | null = null;
  return sentences.map(({ at, line }) => {
    const isItem = ITEM.test(line);
    const one: Near = { at, stems: stemsOf(line), lead: isItem ? lead : null };
    if (line.endsWith(":")) lead = one;
    else if (!isItem) lead = null;
    return one;
  });
}

/** The numbers of the sentences that share the most with some words, each with its lead's, the nearest first. A word counts the
 *  more the fewer sentences have it, and by its own weight. */
export function nearestTo(
  sentences: readonly Near[],
  weights: ReadonlyMap<string, number>,
  many: number,
): readonly string[] {
  const having = new Map<string, number>();
  const count = (stems: Iterable<string>, times: number): void => {
    for (const stem of stems) if (weights.has(stem)) having.set(stem, (having.get(stem) ?? 0) + times);
  };
  /** The words that a sentence has beside its lead's. */
  const ownOf = ({ stems, lead }: Near): readonly string[] => [...stems].filter((stem) => !lead?.stems.has(stem));
  const leads = new Map<Near, number>();
  for (const one of sentences) {
    count(ownOf(one), 1);
    if (one.lead !== null) leads.set(one.lead, (leads.get(one.lead) ?? 0) + 1);
  }
  for (const [{ stems }, items] of leads) count(stems, items);
  const worth = (stems: Iterable<string>): number => {
    let sum = 0;
    for (const stem of stems) {
      const many = having.get(stem);
      if (many !== undefined) sum += (weights.get(stem) ?? 0) * Math.log((sentences.length + 1) / many);
    }
    return sum;
  };
  const ofLead = new Map([...leads.keys()].map((lead) => [lead, worth(lead.stems)] as const));
  return sentences
    .map((one) => ({
      at: one.at,
      near: worth(ownOf(one)) + (one.lead === null ? 0 : (ofLead.get(one.lead) ?? 0)),
    }))
    .sort((one, other) => other.near - one.near)
    .slice(0, many)
    .map(({ at }) => at);
}
