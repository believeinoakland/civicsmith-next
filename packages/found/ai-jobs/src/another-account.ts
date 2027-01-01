// Whether anything else in what was read could also account for what a claim rests on. The AI says of each paper whether it
// holds such a thing, and names the sentences that show it, which are what a member counts on; the program tells it which numbers
// and names each paper has. Nothing hangs on the sentence of its own that it is asked for. The words are those that were tried (items 1312 to 1332): a
// change of one is a change of what was tested, and of `VERSION`.

import { type Element, inLine, type Job, type JsonValue, type Shape, type Values } from "@civicsmith/found-ai-exchange";
import type { AccountOutcome, AnotherAccount, Came, Document, Fault, Handed, JobTooLarge, Made } from "../contract.ts";
import { aiWords, Findings, faultOf, faultsOf, listIn, textIn } from "./found.ts";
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
import { figuresNotIn, idsIn, joined, namedIn, namesIn } from "./names.ts";
import {
  answersOf,
  fitsOne,
  fitTogether,
  inOneList,
  longestOf,
  OF_A_PART,
  onceEach,
  piecesOf,
  TEXT_IN_PARTS,
} from "./parts.ts";
import { together } from "./together.ts";

const VERSION = "2";

/** Those that an AI may give, in the words that were tried. The last two say that it isn't its to say, and a member is told that. */
const OUTCOMES = ["answered", "not_in_record", "for_a_member", "for_the_evidence"] as const;
/** The one answer beside those on each paper. */
const ANSWER = "answer";
const FORM = `{"outcome": "answered" if you did what was asked; "not_in_record" if the passages do not hold it; "for_a_member" if only a member may write it; "for_the_evidence" if you are to say whether anyone broke or followed a rule, or did wrong, "text": what you say, in plain sentences with no numbering, and only what was asked; exactly "" where "outcome" is not "answered", "at": a list of the numbers of the sentences that you quote, or an empty one}`;

/** What is asked, by the claim and the passages that it rests on. */
function questionOf(claim: string, rests: readonly string[]): string {
  const isOne = rests.length === 1;
  const passages = `${isOne ? "passage" : "passages"} ${joined(rests)}`;
  return [
    `Here is a claim: "${claim}" It rests on ${passages}.`,
    `Look for anything else in these passages that could also account for what ${isOne ? "it shows" : "they show"}.`,
    'If the record holds such a thing, say in "text" what it is, in your own words and in one sentence, with every number, date and amount its passage gives, and stop there.',
    "Don't set it against what the claim says: the member does that.",
    'What you quote of that passage stands in "at" alone.',
    `If the record holds none, "outcome" is "not_in_record", however much you read, "text" stays empty, and "at" holds nothing, or sentences of ${passages} alone.`,
    "Quote nothing from one that has no bearing on the claim.",
    "Do not say whether the claim or the other account is right.",
  ].join(" ");
}

type Said = { readonly outcome: string | null; readonly text: string; readonly at: readonly string[] };
const saidOf = (value: JsonValue): Said => ({
  ...{ outcome: textIn(value, "outcome"), text: textIn(value, "text") ?? "", at: listIn(value, "at") },
});

const hasWords = ({ sentences }: Read): boolean => sentences.length > 0;

/** A matter as every message of it goes by it. */
type Matter = {
  readonly claim: string;
  /** What the claim rests on, as the caller named it. */
  readonly rests: readonly Document[];
  /** The numbers and names of a paper, as an AI is told them with it: of the whole paper, also with a piece of it. */
  readonly tellsOf: (document: Document) => string;
};
/** Puts the papers into parts, each with what the claim rests on, or refuses a matter that would take too many. */
function partsOf(
  reads: readonly Read[],
  { claim, rests, tellsOf }: Matter,
): readonly (readonly Read[])[] | JobTooLarge {
  const inOrder = reads.filter(hasWords);
  const basis = inOrder.filter(({ document }) => rests.includes(document));
  const others = inOrder.filter((read) => !basis.includes(read));
  const documents = OF_A_PART.documents - basis.length;
  // So many documents alone take this many parts at the least: more are neither read for their names nor cut.
  const isTooMany = beyond("rests", basis.length) ?? beyond("parts", Math.ceil(others.length / documents));
  if (isTooMany !== null) return isTooMany;
  const cutTo = (read: Read, room: number) => piecesOf(read, room, { toPiece: tellsOf(read.document).length });
  const whole = claim.length + basis.flatMap((read) => cutTo(read, Infinity)).reduce((all, { size }) => all + size, 0);
  const isTooLong = beyond("claim", whole);
  if (isTooLong !== null) return isTooLong;
  const room = { documents, text: OF_A_PART.text - whole };
  const pieces = others.map((read) => cutTo(read, room.text));
  // A title, or a list of a paper's numbers, may leave no room for a sentence. And no part has two pieces of one paper.
  const isBeyond =
    beyond("text", whole + longestOf(pieces.flat()), OF_A_PART.text) ??
    beyond(
      "parts",
      pieces.reduce((most, { length }) => Math.max(most, length), 0),
    );
  if (isBeyond !== null) return isBeyond;
  const shared = [claim, ...basis.map(({ document }) => document.text)];
  const parts = together(pieces, shared, (some) => fitTogether(some, room));
  const placeOf = new Map(inOrder.map(({ document }, n) => [document, n] as const));
  return (
    beyond("parts", parts.length) ??
    parts.map((some) =>
      [...basis, ...some].sort((one, other) => (placeOf.get(one.document) ?? 0) - (placeOf.get(other.document) ?? 0)),
    )
  );
}

/** What is asked in one message, and what came of it. */
type Asking = {
  readonly job: Job;
  /** The documents that it shows. */
  readonly shows: readonly Document[];
  readonly cameOf: (came: Came | undefined) => CameOf;
};
/** What came of one message. */
type CameOf = {
  readonly outcome: string | null;
  readonly find: AnotherAccount["finds"][number] | null;
  /** Whether it said anything at all. */
  readonly isAnswered: boolean;
  /** Of the answer itself, where it found nothing. */
  readonly faults: readonly Fault[];
  readonly open: string | null;
  /** Of each paper beside those that the claim rests on, or of the piece that was shown. */
  readonly papers: readonly OfPaper[];
};
type OfPaper = {
  readonly document: Document;
  readonly isRead: boolean;
  /** Whether it is said to hold another account, and whether a sentence of it is among those named. */
  readonly holds: boolean;
  readonly isShown: boolean;
  /** Whether what is said of it and the answer don't go together, which is told already. */
  readonly isClash: boolean;
  readonly faults: readonly Fault[];
  readonly open: string | null;
};
function askingOf({ rules, digest }: Handed, { claim, rests, tellsOf }: Matter, reads: readonly Read[]): Asking {
  const { papers, lineOf, quoteOf } = numbered(reads, []);
  const isBasis = ({ document }: Paper): boolean => rests.includes(document);
  const withWords = papers.filter(hasWords);
  const others = withWords.filter((paper) => !isBasis(paper));

  /** A paper with its numbers beneath its title. */
  const shown = (paper: Paper): string => {
    const [title = "", ...sentences] = shownPaper(paper).split("\n");
    return [title, tellsOf(paper.document), ...sentences].join("\n");
  };

  const restsOn = rests.flatMap((document) =>
    withWords.filter((paper) => paper.document === document).map(({ number }) => number),
  );
  const question = questionOf(claim, restsOn);
  const shape: Shape = {
    is: "parts",
    parts: {
      outcome: { is: "choice", of: OUTCOMES },
      text: { is: "text", atWill: true },
      at: { is: "sentences", known: (at) => lineOf(at) !== null },
    },
  };
  const form = `"accounts" where it holds a thing that could also account for what ${joined(restsOn)} ${restsOn.length === 1 ? "shows" : "show"}, or "nothing" where it doesn't`;
  const elements: readonly Element[] = [
    ...others.map(
      ({ number }): Element => ({
        ...{ id: number, words: "", form },
        shape: {
          ...{ is: "choice", of: ["accounts", "nothing"] },
          also: { none: "nothing", no: "nothing", yes: "accounts" },
        },
      }),
    ),
    { id: ANSWER, words: "", form: FORM, shape },
  ];
  const paperOf = new Map(papers.flatMap((paper) => paper.sentences.map(({ at }) => [at, paper] as const)));
  /** The papers that are said to hold another account. */
  const accounting = (values: Values): readonly Paper[] =>
    others.filter(({ number }) => values.get(number) === "accounts");

  const job: Job = {
    ...{ name: "another_account", version: VERSION, digest, told: withPointing(rules.work), elements },
    asks(again) {
      const some =
        again?.way === "narrow" && !again.ids.includes(ANSWER)
          ? withWords.filter((paper) => isBasis(paper) || again.ids.includes(paper.number))
          : withWords;
      return around(question, some.map(shown));
    },
    cite: lineOf,
    mend(id, value) {
      if (id !== ANSWER) return { value, repairs: [] };
      const { outcome, text, at } = saidOf(value);
      if (outcome === null || outcome === "answered") return { value, repairs: [] };
      // Where nothing was found, nothing is told, and nothing is quoted but what the claim rests on.
      const basis = at.filter((one) => {
        const paper = paperOf.get(one);
        return paper !== undefined && isBasis(paper);
      });
      return text !== "" || basis.length < at.length
        ? { value: { outcome, text: "", at: basis }, repairs: ["idle_part_dropped"] }
        : { value, repairs: [] };
    },
    check(values) {
      const found = new Findings();
      const { outcome, at } = saidOf(values.get(ANSWER) ?? null);
      if (outcome === null) return found;
      if (outcome !== "answered") {
        for (const { number } of accounting(values)) found.between([ANSWER, number], [], { isFirm: true });
        return found;
      }
      // What it says in its own words is its own to give or not (item 1338): the sentences that it names are what is told.
      if (at.length === 0)
        found.put(ANSWER, {
          code: "left_out",
          says: `You gave "answered", and no sentence that shows it.`,
        });
      const quoted = new Set(at.map((one) => paperOf.get(one)));
      for (const paper of others)
        if (quoted.has(paper) && values.get(paper.number) === "nothing")
          found.between([ANSWER, paper.number], [], { isFirm: true });
      return found;
    },
    later: null,
  };
  const idOf = (number: string): string => papers.find((one) => one.number === number)?.document.id ?? number;
  function cameOf(came: Came | undefined): CameOf {
    const answerOf = answersOf(job, came);
    const values: Values = new Map(elements.map(({ id }) => [id, answerOf(id).value] as const));
    const { value, open, findings } = answerOf(ANSWER);
    const said = saidOf(value);
    const named = new Set(said.at);
    const quotes = papers.flatMap(({ sentences }) =>
      sentences.filter(({ at }) => named.has(at)).flatMap(({ at }) => quoteOf(at) ?? []),
    );
    // "Answered" without a sentence that shows it is nothing found, and its faults say so.
    const isFound = said.outcome === "answered" && quotes.length > 0;
    const lines = said.at.map((one) => lineOf(one) ?? "");
    const account = isFound && figuresNotIn(said.text, lines).length === 0 ? aiWords(said.text) : null;
    const faults = faultsOf(findings, quoteOf, idOf);
    const isNotItsOwn = said.outcome === "for_a_member" || said.outcome === "for_the_evidence";
    const holding = accounting(values);
    return {
      outcome: said.outcome,
      find: isFound ? { account, quotes, faults, open: aiWords(open) } : null,
      isAnswered: [...values.values()].some((one) => one !== null),
      faults: isFound ? [] : [...faults, ...(isNotItsOwn ? [faultOf("not_its_to_say")] : [])],
      open: isFound ? null : open,
      papers: others.map((paper) => {
        const { number, document, sentences } = paper;
        const { value: own, open: left, findings: all, isReached } = answerOf(number);
        return {
          ...{ document, isRead: own !== null, holds: holding.includes(paper), open: left },
          isShown: isFound && sentences.some(({ at }) => named.has(at)),
          isClash: findings.some(({ other }) => other === number) || all.some(({ other }) => other === ANSWER),
          // Where a paper and the answer don't agree, that is said of the answer.
          faults: isReached
            ? faultsOf(
                all.filter(({ other }) => other === undefined),
                quoteOf,
                idOf,
              ).map((one) => ({ ...one, other: document.id }))
            : [faultOf("not_reached", document.id)],
        };
      }),
    };
  }
  return { job, shows: withWords.map(({ document }) => document), cameOf };
}

/** What all the messages came to, of the documents handed in, in that order. */
function joinedOf(
  reads: readonly Read[],
  rests: readonly Document[],
  askings: readonly Asking[],
  all: readonly CameOf[],
): AnotherAccount {
  const ofPapers = new Map<Document, OfPaper[]>();
  for (const one of all.flatMap(({ papers }) => papers))
    ofPapers.set(one.document, [...(ofPapers.get(one.document) ?? []), one]);
  const others = reads.filter(({ document }) => ofPapers.has(document)).map(({ document }) => document);
  // Where nobody was asked, or nothing usable came, nothing was looked in.
  const isAnswered = all.some((one) => one.isAnswered);
  const isRead = (read: Read): boolean =>
    hasWords(read) &&
    (rests.includes(read.document) ? isAnswered : (ofPapers.get(read.document)?.every((one) => one.isRead) ?? false));
  const [looked, unread] = [reads.filter(isRead), reads.filter((read) => !isRead(read))];
  const holding = (document: Document) => (ofPapers.get(document) ?? []).filter(({ holds }) => holds);
  const isShown = (document: Document): boolean => (ofPapers.get(document) ?? []).some((one) => one.isShown);
  const accounts = others.filter((document) => holding(document).length > 0 && isShown(document));
  const finds = all.flatMap(({ find }) => find ?? []);
  const isNothing =
    all.length > 0 &&
    all.every(({ outcome }) => outcome === "not_in_record") &&
    unread.length === 0 &&
    others.every((document) => holding(document).length === 0);
  const outcome: AccountOutcome | null = finds.length > 0 ? "answered" : isNothing ? "not_in_record" : null;
  const ids = (some: readonly Document[]): readonly string[] => some.map(({ id }) => id);
  return {
    ...{ outcome, finds, accounts: ids(accounts) },
    looked: ids(looked.map(({ document }) => document)),
    unread: ids(unread.map(({ document }) => document)),
    groups: askings.map(({ shows }) => ids(shows)),
    faults: onceEach([
      ...all.flatMap(({ faults }) => faults),
      ...others.flatMap((document) => [
        ...(ofPapers.get(document) ?? []).flatMap(({ faults }) => faults),
        ...(!accounts.includes(document) && holding(document).some(({ isClash }) => !isClash)
          ? [faultOf("not_shown", document.id)]
          : []),
      ]),
    ]),
    open: aiWords(
      [...all.map(({ open }) => open), ...others.flatMap((one) => (ofPapers.get(one) ?? []).map(({ open }) => open))]
        .filter((one) => one !== null)
        .join(" "),
    ),
  };
}

export function anotherAccount(
  handed: Handed,
  input: { readonly claim: string; readonly rests: readonly string[]; readonly read: readonly Document[] },
): Made<AnotherAccount> {
  const words = inLine(input.claim);
  if (words === "") throw new Error("there is no claim");
  if (input.rests.length === 0) throw new Error("the claim rests on nothing");
  const claim = /[.!?]["'”’)\]]*$/.test(words) ? words : `${words}.`;
  const isTooLarge = beyond("text", handedIn(input.read, [claim]), TEXT_IN_PARTS);
  if (isTooLarge !== null) return isTooLarge;
  const reads = readOf(input.read);
  const rests = [...new Set(input.rests)].map((id) => {
    const document = input.read.find((one) => one.id === id);
    if (document === undefined) throw new Error("the claim rests on a document that wasn't handed in");
    return document;
  });

  // By which numbers and names the claim and the papers that it rests on know their matter.
  const own = [...new Set([claim, ...rests.map(({ text }) => text)].flatMap(idsIn))];
  const names = namesIn(claim).filter((name) => !own.some((id) => name.includes(id)));
  const matter = [...names, ...own].join(", ");
  const list = (some: readonly string[]): string => (some.length === 0 ? "none" : some.join(", "));
  const told = new Map<Document, string>();
  function tellsOf(document: Document): string {
    const { text } = document;
    const known = told.get(document);
    if (known !== undefined) return known;
    const ofMatter = matter === "" ? "" : ` Of ${matter} it names: ${list(namedIn(text, own, names))}.`;
    const line = `Numbers of papers in it: ${list(idsIn(text))}.${ofMatter}`;
    told.set(document, line);
    return line;
  }
  const addedTo = (papers: readonly Paper[]): number => {
    const some = papers.filter(hasWords);
    // It is told with each paper, so that a list of many numbers would make more of this than of the papers.
    const grown = matter.length * some.length;
    return beyond("text", grown) === null ? lengthOf(some.map(({ document }) => tellsOf(document))) : grown;
  };

  // Where nothing was read but what the claim rests on, or nothing of that, nobody is asked.
  const isBasis = ({ document }: Read): boolean => rests.includes(document);
  const withWords = reads.filter(hasWords);
  const parts =
    withWords.every(isBasis) || !withWords.some(isBasis)
      ? []
      : fitsOne(reads, [claim], addedTo)
        ? [reads]
        : partsOf(reads, { claim, rests, tellsOf });
  if ("code" in parts) return parts;
  const askings = parts.map((some) => askingOf(handed, { claim, rests, tellsOf }, some));
  return inOneList(
    askings.map(({ job }) => job),
    (first) =>
      joinedOf(
        reads,
        rests,
        askings,
        askings.map(({ cameOf }, n) => cameOf(first[n])),
      ),
  );
}
