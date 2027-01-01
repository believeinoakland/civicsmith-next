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
import type { Document, ForAndAgainst, Handed, JobTooLarge, Made, Quote, Side } from "../contract.ts";
import { aiWords, listIn, textIn } from "./found.ts";
import {
  around,
  beyond,
  handedIn,
  lengthOf,
  numbered,
  type Paper,
  type Read,
  readOf,
  shownPaper,
  withPointing,
} from "./laid.ts";
import {
  type Answer,
  answersOf,
  besideOf,
  fitsOne,
  fitTogether,
  inOneList,
  inParts,
  longestOf,
  OF_A_PART,
  onceEach,
  piecesOf,
  TEXT_IN_PARTS,
} from "./parts.ts";
import { type Sum, sumLine, sumsIn } from "./sums.ts";

const VERSION = "2";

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
const labelBy = (isFor: boolean, isAgainst: boolean): Side =>
  isFor ? (isAgainst ? "both" : "for") : isAgainst ? "against" : "neither";
const sideOf = (value: JsonValue): Side =>
  labelBy(listIn(value, "for").length > 0, listIn(value, "against").length > 0);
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

/** The sums of a paper's numbers, by where their sentences begin. Their numbers are each message's own. */
type Sums = ReadonlyMap<number, Sum>;
const sumsOf = ({ document, sentences }: Read): Sums =>
  new Map(
    sumsIn(
      document,
      sentences.map((one) => ({ ...one, at: "" })),
    ).map((sum) => [sum.from, sum]),
  );

/** A paper's sums as an AI is told them, or a piece's, each by the number that its sentence has there. */
const sumLinesOf = ({ document, sentences }: Paper, sums: ReadonlyMap<Document, Sums>): readonly string[] =>
  sentences.flatMap(({ at, from }) => {
    const sum = sums.get(document)?.get(from);
    return sum === undefined ? [] : [sumLine({ ...sum, at })];
  });

/** Puts papers into parts, in their order, a paper that has no room in one cut into pieces. A paper without words is in none. */
function partsOf(
  reads: readonly Read[],
  claimed: readonly string[],
  sums: ReadonlyMap<Document, Sums>,
): readonly (readonly Read[])[] | JobTooLarge {
  const whole = lengthOf(claimed);
  const isTooLong = beyond("claim", whole);
  if (isTooLong !== null) return isTooLong;
  const room = { documents: OF_A_PART.documents, text: OF_A_PART.text - whole };
  const pieces = reads.flatMap((read) =>
    piecesOf(read, room.text, {
      toPiece: 0,
      toSentence({ from }, at) {
        const sum = sums.get(read.document)?.get(from);
        return sum === undefined ? 0 : sumLine({ ...sum, at }).length;
      },
    }),
  );
  // Only a title leaves no room for a sentence.
  const isLonger = beyond("text", whole + longestOf(pieces), OF_A_PART.text);
  if (isLonger !== null) return isLonger;
  const parts = inParts(pieces, (some) => fitTogether(some, room));
  return beyond("parts", parts.length) ?? parts;
}

/** What is asked of papers in one message, and their numbers there. */
type Asking = { readonly papers: readonly Paper[]; readonly quoteOf: (at: string) => Quote | null; readonly job: Job };
function askingOf(
  { rules, digest }: Handed,
  { claim, meaning }: { readonly claim: string; readonly meaning: string },
  reads: readonly Read[],
  sums: ReadonlyMap<Document, Sums>,
): Asking {
  const { papers, lineOf, quoteOf } = numbered(reads, []);
  // Of a paper without a word nothing can be asked.
  const asked = papers.filter(({ sentences }) => sentences.length > 0);
  /** All that are asked about, or some of them, each with the sums of its numbers. Each is judged by itself, so that only those
   *  asked about are shown again. */
  const shown = (ids: readonly string[] | null): readonly string[] =>
    asked
      .filter(({ number }) => ids?.includes(number) ?? true)
      .map((paper) => shownPaper(paper, sumLinesOf(paper, sums)));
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
  return { papers: asked, quoteOf, job };
}

/** What came of a paper, or of a piece of it. */
type CameOf = { readonly answer: Answer; readonly paper: Paper; readonly asking: Asking };
/** The sentences for a side, of all the pieces of a paper. `isUnknown`: what was said for this side isn't known, since a piece
 *  has no usable answer or named a sentence that there isn't, and none stands. */
function speakingFor(name: "for" | "against", pieces: readonly CameOf[]) {
  const quotes = pieces.flatMap(({ answer, paper, asking }) => {
    const named = new Set(listIn(answer.value, name));
    return paper.sentences.filter(({ at }) => named.has(at)).flatMap(({ at }) => asking.quoteOf(at) ?? []);
  });
  const isLost = pieces.some(
    ({ answer: { value, findings } }) =>
      value === null || findings.some(({ code, parts }) => isFlaw(code) && parts?.includes(name)),
  );
  return { quotes, isUnknown: quotes.length === 0 && isLost };
}

export function forAndAgainst(
  handed: Handed,
  input: { readonly claim: string; readonly meaning: string | null; readonly papers: readonly Document[] },
): Made<ForAndAgainst> {
  const [claim, meaning] = [inLine(input.claim).replace(/\.$/, ""), inLine(input.meaning ?? "")];
  if (claim === "") throw new Error("there is no claim");
  const isTooLarge = beyond("text", handedIn(input.papers, [claim, meaning]), TEXT_IN_PARTS);
  if (isTooLarge !== null) return isTooLarge;
  const reads = readOf(input.papers);
  const sums = new Map(reads.map((read) => [read.document, sumsOf(read)] as const));
  // A paper may be written so that its sums are longer than its sentences.
  const addedTo = (papers: readonly Paper[]): number => lengthOf(papers.flatMap((paper) => sumLinesOf(paper, sums)));
  const parts = !reads.some(({ sentences }) => sentences.length > 0)
    ? []
    : fitsOne(reads, [claim, meaning], addedTo)
      ? [reads]
      : partsOf(reads, [claim, meaning], sums);
  if ("code" in parts) return parts;
  const askings = parts.map((some) => askingOf(handed, { claim, meaning }, some, sums));
  return inOneList(
    askings.map(({ job }) => job),
    (first) => {
      const pieces = new Map<Document, CameOf[]>(reads.map(({ document }) => [document, []]));
      for (const [n, asking] of askings.entries()) {
        const answerOf = answersOf(asking.job, first[n]);
        for (const paper of asking.papers)
          pieces.get(paper.document)?.push({ answer: answerOf(paper.number), paper, asking });
      }
      return {
        papers: [...pieces].map(([document, all]) => {
          const [speakFor, against] = [speakingFor("for", all), speakingFor("against", all)];
          const isKnown = all.length > 0 && !speakFor.isUnknown && !against.isUnknown;
          const beside = all.map(({ answer, asking: { papers, quoteOf } }) =>
            besideOf(answer, quoteOf, (id) => papers.find((one) => one.number === id)?.document.id ?? id),
          );
          return {
            document: document.id,
            label: isKnown ? labelBy(speakFor.quotes.length > 0, against.quotes.length > 0) : null,
            ...{ for: speakFor.quotes, against: against.quotes },
            words: onceEach(all.flatMap(({ answer }) => wordOf(claim, answer.value) ?? [])),
            sums: [...(sums.get(document) ?? [])].map(([, { from, to, parts, sum, unit }]) => ({
              ...{ from: { document: document.id, from, text: document.text.slice(from, to) }, parts, sum, unit },
            })),
            faults: onceEach(beside.flatMap(({ faults }) => faults)),
            open: aiWords(beside.flatMap(({ open }) => open?.byAi ?? []).join(" ")),
          };
        }),
        groups: askings.map(({ papers }) => papers.map(({ document }) => document.id)),
      };
    },
  );
}
