// An opinion goes out in words that say so: one that a member marks as such, and that doesn't say so itself, begins "In our
// view" from then on, in the member's own words and in what is said of the sentence, so that what is read, approved, sent
// and compared is one. And what of an opinion or a question reads as a statement of fact, by the lists that a case's
// marking is checked with, and by no second ones.

import { sentenceSeems } from "@civicsmith/slice-case-judging";
import { findingStands } from "@civicsmith/slice-determinations";
import {
  accountOf,
  type CiteHeld,
  citeSeen,
  primaryOf,
  type StatedAs,
  versionPublished,
} from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { type MarkHeld, writtenBy } from "./held.ts";
import { sentencesAt, sentencesOf } from "./splitting.ts";
import type { State } from "./state.ts";
import { filled, filledAt, sentenceKey, spelled } from "./values.ts";
import type { BlankKept } from "./write.ts";

/** Those words are English, and the lists read no other language. */
const reads = (language: string): boolean => primaryOf(language) === "en";
export const VIEW = "In our view: ";
/** What a sentence has before its words, where it is an item of a list or a heading. */
export const LEAD = /^(?:(?:[-*•–—]|\p{N}+[.)]|#{1,6})[ \t]+)?/u;

/** What a text states with each opinion saying that it is one. An opinion that stands within what the record fills a blank
 *  with stays as it is, since those words are the record's. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export function withViews(
  state: State,
  of: {
    readonly words: string;
    readonly fills: readonly BlankKept[];
    readonly marks: readonly C.SentenceMark[];
    readonly language: string;
  },
): Pick<typeof of, "words" | "fills" | "marks"> {
  const { language, marks } = of;
  const values = writtenBy(of.fills.map(({ name, value }) => ({ blank: name, value })));
  const { words, spans, opens } = filledAt(of.words, values);
  if (!reads(language) || !marks.some(({ as }) => as === "opinion") || spelled(words) !== words) return of;
  const standing = sentencesAt(state, words, language);
  const held = new Set(standing.map((one) => sentenceKey(one.words)));
  const open = new Map(sentencesOf(state, of.words, language).map((one) => [sentenceKey(one), one] as const));
  const opinions = new Map<string, C.SentenceMark>();
  for (const mark of marks) {
    if (mark.as !== "opinion") continue;
    const key = sentenceKey(mark.sentence);
    const template = held.has(key) ? undefined : open.get(key);
    opinions.set(template === undefined ? key : sentenceKey(filled(template, values)), mark);
  }
  let said = of.words;
  const fills = new Map(of.fills.map((one) => [one.name, one] as const));
  const now = new Map<C.SentenceMark, string>();
  for (const { words: sentence, from } of standing.toReversed()) {
    const mark = opinions.get(sentenceKey(sentence));
    if (mark === undefined || sentenceSeems({ as: "opinion", text: sentence }, NOBODY).saysItsView) continue;
    const lead = LEAD.exec(sentence)?.[0] ?? "";
    const at = from + lead.length;
    const within = spans.find((one) => one.from < at && at < one.to);
    if (within === undefined) said = `${said.slice(0, opens(at))}${VIEW}${said.slice(opens(at))}`;
    else {
      const fill = fills.get(within.blank as BlankKept["name"]);
      if (fill?.from !== "member") continue;
      const place = at - within.from;
      fills.set(fill.name, { ...fill, value: `${fill.value.slice(0, place)}${VIEW}${fill.value.slice(place)}` });
    }
    now.set(mark, `${lead}${VIEW}${sentence.slice(lead.length)}`);
  }
  return {
    words: said,
    fills: [...fills.values()],
    marks: marks.map((one) => ({ ...one, sentence: now.get(one) ?? one.sentence })),
  };
}
/** Nobody is named to those lists: that a letter names somebody is no reason to ask about a sentence of it. */
const NOBODY = { names: [], claims: [] } as const;

/** What a finding of the team's own claims, as far as the call may see it. */
function claimOf(eyes: Eyes, cite: MarkHeld["cites"][number]): readonly string[] {
  const { on }: { readonly on: CiteHeld } = cite;
  if (!("finding" in on) || !citeSeen(eyes.sight, cite)) return [];
  const { rests } = findingStands(eyes.state.given.determinations, on.finding);
  if (rests.from === "accepted") return [];
  const version = rests.from === "held" ? rests.version : versionPublished(eyes.state.facts, rests);
  const claim = version === null ? null : accountOf(eyes.state.facts, rests.finding, version)?.claim;
  return claim == null ? [] : [claim];
}
/** Why a sentence that isn't stated as fact reads as one; nothing of any other. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export function seemsFact(
  eyes: Eyes,
  one: { readonly words: string; readonly as: StatedAs; readonly cites: MarkHeld["cites"] },
  language: string,
): C.SentenceShown["seems"] {
  const { as, words, cites } = one;
  if ((as !== "opinion" && as !== "question") || !reads(language)) return [];
  const claims = cites.flatMap((cite) => claimOf(eyes, cite));
  return sentenceSeems({ as, text: words }, { ...NOBODY, claims }).why;
}
