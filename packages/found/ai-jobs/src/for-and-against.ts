// Evidence for and against a claim. The AI names the sentences of each paper that speak for the claim and those that speak
// against it, and the program makes the label from them. The words are those that were tried (items 1326, 1331 and 1332): a
// change of one is a change of what was tested, and of `VERSION`.

import {
  type Element,
  formOf,
  inLine,
  isFlaw,
  type Job,
  type JsonValue,
  type Later,
  type Shape,
} from "@civicsmith/found-ai-exchange";
import type { Document, ForAndAgainst, Handed, Made, Side } from "../contract.ts";
import { aiWords, listIn, textIn } from "./found.ts";
import { around, beyond, laidOut, lengthOf, type Paper, shownPaper, withPointing } from "./laid.ts";
import { answersOf, besideOf, inOneList } from "./parts.ts";
import { sumLine, sumsIn } from "./sums.ts";

const VERSION = "1";

/** The claim, with what the question itself says of it. */
const claimed = (claim: string, meaning: string): string =>
  [
    `Here is a claim: '${claim}'.`,
    ...(meaning === "" ? [] : [meaning]),
    "For each passage, say which of its sentences speak for the claim, and which speak against it. Go by what the passage itself shows.",
  ].join(" ");
const SIDES =
  "For: the sentence bears the claim out. Against: the sentence goes against it. One passage may have both. A passage that speaks of the same subject and shows neither has none: give it with both lists empty.";
const OF_MANY =
  "Where the claim speaks of many, one case that fits it speaks for it, and one case that doesn't fit speaks against it.";
/** What an AI supposes from a sentence is its own, and not the paper's. */
const SAYS_ITSELF =
  "A sentence counts for or against only by what it says itself of what the claim speaks of. What it merely lets one suppose is no evidence, and a passage that does no more than that has neither.";
const READ_WHOLE =
  "Read each passage whole before you sort it. What decides may stand in its last sentence, or in one item of several.";
/** For a paper with sentences on both sides, asked by itself: whether it speaks of two things, or a word has two meanings. The
 *  third answer is there so that no word is made up, and changes nothing. */
const BOTH_WAYS = [
  "Say of each passage which of these it is. Each is as good an answer as the others.",
  '"two_things": it speaks of two things, of which one bears the claim out and the other goes against it. It has sentences on both sides.',
  '"two_meanings": what it shows is one thing, which bears the claim out by one meaning of a word in the claim and not by another. The meaning that most readers would take decides: give the sentences for that side alone, and name the word with both meanings.',
  '"one_side": it has sentences on one side at the most, whatever a word is taken to mean.',
].join("\n");
const LISTS =
  '"for": a list of the numbers of its sentences that speak for the claim, or an empty one, "against": the same of those that speak against it';
const FORM = `{${LISTS}}`;
const FORM_BOTH = `{"shows": "two_things", "two_meanings" or "one_side", ${LISTS}, and only with "two_meanings" "word": the word, as it stands in the claim, "plainest": in a few words, the meaning that most readers would take, "other": in a few words, the other meaning}`;

/** The label that the sentences for and against make of a paper. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
const sideOf = (value: JsonValue): Side => {
  const [isFor, isAgainst] = [listIn(value, "for").length > 0, listIn(value, "against").length > 0];
  return isFor ? (isAgainst ? "both" : "for") : isAgainst ? "against" : "neither";
};
/** Words that an AI took from the claim, as they stand there, or `null` where they don't. Capitals and the marks around them
 *  don't count. */
function inClaim(claim: string, said: string): string | null {
  const signs = [...inLine(said)];
  const isInWord = (sign: string): boolean => /[\p{L}\p{N}]/u.test(sign);
  const words = signs.slice(Math.max(signs.findIndex(isInWord), 0), signs.findLastIndex(isInWord) + 1).join("");
  if (words === "" || words.length > claim.length) return null;
  const literally = words.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${literally}(?![\\p{L}\\p{N}])`, "iu").exec(claim)?.[0] ?? null;
}
/** The word of the claim by whose plainest meaning a paper speaks for one side alone, with both meanings, or `null` where the
 *  answer doesn't have all of that. */
function wordOf(claim: string, value: JsonValue): ForAndAgainst["papers"][number]["words"][number] | null {
  const word = inClaim(claim, textIn(value, "word") ?? "");
  const [plainest, other] = [aiWords(textIn(value, "plainest")), aiWords(textIn(value, "other"))];
  if (word === null || plainest === null || other === null) return null;
  return inLine(plainest.byAi) === inLine(other.byAi) ? null : { word, plainest, other };
}

export function forAndAgainst(
  { rules, digest }: Handed,
  input: { readonly claim: string; readonly meaning: string | null; readonly papers: readonly Document[] },
): Made<ForAndAgainst> {
  const [claim, meaning] = [inLine(input.claim).replace(/\.$/, ""), inLine(input.meaning ?? "")];
  if (claim === "") throw new Error("there is no claim");
  const laid = laidOut(input.papers, [claim, meaning]);
  if (!laid.ok) return laid;
  const { papers, lineOf, quoteOf } = laid;
  const sums = new Map(papers.map(({ number, document, sentences }) => [number, sumsIn(document, sentences)] as const));
  // A paper may be written so that its sums are longer than its sentences.
  const isTooLarge = beyond("text", laid.length + lengthOf([...sums.values()].flat().map(sumLine)));
  if (isTooLarge !== null) return isTooLarge;
  // Of a paper without a word nothing can be asked.
  const asked = papers.filter(({ sentences }) => sentences.length > 0);
  /** All that are asked about, or some of them, each with the sums of its numbers. Each is judged by itself, so that only those
   *  asked about are shown again. */
  const shown = (ids: readonly string[] | null): readonly string[] =>
    asked
      .filter(({ number }) => ids?.includes(number) ?? true)
      .map((paper) => shownPaper(paper, (sums.get(paper.number) ?? []).map(sumLine)));
  const pointed = ({ number, sentences }: Paper): Shape => {
    const own = new Set(sentences.map(({ at }) => at));
    return { is: "sentences", known: (at) => own.has(at), of: number };
  };
  const elements = asked.map((paper): Element => {
    const lists = pointed(paper);
    return {
      ...{ id: paper.number, words: "", form: FORM },
      shape: { is: "parts", parts: { for: lists, against: lists } },
    };
  });
  const told = withPointing(rules.work);
  const question = [claimed(claim, meaning), `${SIDES} ${OF_MANY} ${SAYS_ITSELF}`, READ_WHOLE].join("\n");

  // A paper that speaks for and against may do so by two things, or by two meanings of one word. Such papers are asked about by
  // themselves, as if for the first time.
  const bothAgain: Later = {
    ...{ purpose: "both_again", told },
    asks(standing) {
      const both = asked.filter(({ number }) => sideOf(standing.get(number) ?? null) === "both");
      if (both.length === 0) return null;
      const which = [claimed(claim, meaning), `${SIDES} ${SAYS_ITSELF}`, BOTH_WAYS, READ_WHOLE].join("\n");
      const text: Shape = { is: "text", orNone: true };
      const own = both.map((paper): Element => {
        const lists = pointed(paper);
        const shows: Shape = { is: "choice", of: ["two_things", "two_meanings", "one_side"] };
        return {
          ...{ id: paper.number, words: "", form: FORM_BOTH },
          shape: { is: "parts", parts: { shows, for: lists, against: lists, word: text, plainest: text, other: text } },
        };
      });
      return {
        said: [around(which, shown(own.map(({ id }) => id))), formOf(own, "first")].join("\n\n"),
        elements: own,
      };
    },
    // "Both" gives way only to one side by the plainest meaning of a word that the claim has. The word and its meanings stay
    // with the answer, for a member to see.
    takes: (_, given) =>
      [...given]
        .filter(
          ([, value]) =>
            textIn(value, "shows") === "two_meanings" &&
            wordOf(claim, value) !== null &&
            ["for", "against"].includes(sideOf(value)),
        )
        .map(([id]) => [id]),
  };
  const job: Job = {
    ...{ name: "for_and_against", version: VERSION, digest, told, elements },
    asks: (again) => around(question, shown(again?.ids ?? null)),
    cite: lineOf,
    mend: (_, value) => ({ value, repairs: [] }),
    // What a sentence means for a claim, code can't prove.
    check: () => new Map(),
    later: bothAgain,
  };
  const jobs = elements.length === 0 ? [] : [job];
  return inOneList(jobs, ([came]) => {
    const answerOf = answersOf(jobs[0], came);
    return {
      papers: papers.map(({ number, document, sentences }) => {
        const answer = answerOf(number);
        const { value, findings } = answer;
        const side = (name: "for" | "against") => {
          const named = new Set(listIn(value, name));
          const quotes = sentences.filter(({ at }) => named.has(at)).flatMap(({ at }) => quoteOf(at) ?? []);
          // What was said for this side isn't known: a sentence was named that there isn't, and none stands.
          const isLost = findings.some(({ code, parts }) => isFlaw(code) && parts?.includes(name));
          return { quotes, isUnknown: quotes.length === 0 && isLost };
        };
        const [speakFor, against] = [side("for"), side("against")];
        return {
          document: document.id,
          label: value === null || speakFor.isUnknown || against.isUnknown ? null : sideOf(value),
          ...{ for: speakFor.quotes, against: against.quotes },
          words: [wordOf(claim, value)].filter((one) => one !== null),
          sums: (sums.get(number) ?? []).flatMap(({ at, parts, sum, unit }) => {
            const from = quoteOf(at);
            return from === null ? [] : [{ from, parts, sum, unit }];
          }),
          ...besideOf(answer, quoteOf, (id) => papers.find((one) => one.number === id)?.document.id ?? id),
        };
      }),
      groups: jobs.map(() => asked.map(({ document }) => document.id)),
    };
  });
}
