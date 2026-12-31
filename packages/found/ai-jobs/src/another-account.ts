// Whether anything else in what was read could also account for what a claim rests on. The AI says of each paper whether it
// holds such a thing, and then in one sentence what it is; the program tells it which numbers and names each paper has, and
// holds its figures to the sentences that it names. The words are those that were tried (items 1312 to 1332): a change of one is
// a change of what was tested, and of `VERSION`.

import {
  type Element,
  inLine,
  isFlaw,
  type Job,
  type JsonValue,
  type Shape,
  type Values,
} from "@civicsmith/found-ai-exchange";
import type { AccountOutcome, AnotherAccount, Document, Handed, Made } from "../contract.ts";
import { aiWords, Findings, faultsOf, listIn, textIn } from "./found.ts";
import { around, beyond, laidOut, lengthOf, type Paper, shownPaper, withPointing } from "./laid.ts";
import { figuresNotIn, idsIn, joined, namedIn, namesIn } from "./names.ts";

const VERSION = "1";

const OUTCOMES: readonly AccountOutcome[] = ["answered", "not_in_record", "for_a_member", "for_the_evidence"];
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

export function anotherAccount(
  { rules, digest }: Handed,
  input: { readonly claim: string; readonly rests: readonly string[]; readonly read: readonly Document[] },
): Made<AnotherAccount> {
  const words = inLine(input.claim);
  if (words === "") throw new Error("there is no claim");
  if (input.rests.length === 0) throw new Error("the claim rests on nothing");
  const claim = /[.!?]["'”’)\]]*$/.test(words) ? words : `${words}.`;
  const laid = laidOut(input.read, [claim]);
  if (!laid.ok) return laid;
  const { papers, lineOf, quoteOf } = laid;
  const rests = [...new Set(input.rests)].map((id) => {
    const paper = papers.find(({ document }) => document.id === id);
    if (paper === undefined) throw new Error("the claim rests on a document that wasn't handed in");
    return paper;
  });
  const isBasis = (paper: Paper): boolean => rests.includes(paper);
  const hasWords = ({ sentences }: Paper): boolean => sentences.length > 0;
  const withWords = papers.filter(hasWords);
  const others = withWords.filter((paper) => !isBasis(paper));

  // By which numbers and names the claim and the papers that it rests on know their matter.
  const numbersOf = new Map(papers.map((paper) => [paper, idsIn(paper.document.text)] as const));
  const own = [...new Set([...idsIn(claim), ...rests.flatMap((paper) => numbersOf.get(paper) ?? [])])];
  const names = namesIn(claim).filter((name) => !own.some((id) => name.includes(id)));
  const matter = [...names, ...own].join(", ");
  // It is told with each paper, so that a list of many numbers would make more of this than of the papers.
  const grown = beyond("text", matter.length * withWords.length);
  if (grown !== null) return grown;
  const list = (some: readonly string[]): string => (some.length === 0 ? "none" : some.join(", "));
  const numbers = new Map(
    withWords.map((paper) => {
      const ofMatter =
        matter === "" ? "" : ` Of ${matter} it names: ${list(namedIn(paper.document.text, own, names))}.`;
      return [paper, `Numbers of papers in it: ${list(numbersOf.get(paper) ?? [])}.${ofMatter}`] as const;
    }),
  );
  const isTooLong = beyond("text", laid.length + lengthOf([...numbers.values()]));
  if (isTooLong !== null) return isTooLong;

  /** A paper with its numbers beneath its title. */
  const shown = (paper: Paper): string => {
    const [title = "", ...sentences] = shownPaper(paper).split("\n");
    return [title, numbers.get(paper) ?? "", ...sentences].join("\n");
  };

  const restsOn = rests.filter(hasWords).map(({ number }) => number);
  const question = questionOf(claim, restsOn);
  const shape: Shape = {
    is: "parts",
    parts: {
      outcome: { is: "choice", of: OUTCOMES },
      text: { is: "text" },
      at: { is: "sentences", known: (at) => lineOf(at) !== null },
    },
  };
  const form = `"accounts" where it holds a thing that could also account for what ${joined(restsOn)} ${restsOn.length === 1 ? "shows" : "show"}, or "nothing" where it doesn't`;
  // Where nothing was read but what the claim rests on, or nothing of that, nobody is asked.
  const elements: readonly Element[] =
    others.length === 0 || restsOn.length === 0
      ? []
      : [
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
      const { outcome, text, at } = saidOf(values.get(ANSWER) ?? null);
      if (outcome === null) return found;
      if (outcome !== "answered") {
        for (const { number } of accounting(values)) found.between([ANSWER, number], [], { isFirm: true });
        return found;
      }
      const isUntold = inLine(text) === "";
      if (isUntold || at.length === 0)
        found.put(ANSWER, {
          code: "left_out",
          says: `You gave "answered", and no ${isUntold ? "text" : "sentence that shows it"}.`,
        });
      const [missing] = figuresNotIn(
        text,
        at.map((one) => lineOf(one) ?? ""),
      );
      if (missing !== undefined)
        found.put(ANSWER, {
          ...{ code: "figure_not_read", words: missing, at, parts: ["text", "at"] },
          says: `You wrote '${missing}', which the sentences that you named don't have.`,
        });
      const quoted = new Set(at.map((one) => paperOf.get(one)));
      const other = others.find((paper) => quoted.has(paper) && values.get(paper.number) === "nothing");
      if (other !== undefined) found.between([ANSWER, other.number], [], { isFirm: true });
      return found;
    },
    later: null,
  };
  return {
    ...{ ok: true, job },
    resultOf(outcome) {
      const came = new Map(outcome.elements.map((one) => [one.id, one] as const));
      const values: Values = new Map(outcome.elements.map(({ id, value }) => [id, value] as const));
      const { value = null, open = null, findings = [] } = came.get(ANSWER) ?? {};
      const said = saidOf(value);
      const named = new Set(said.at);
      const quotes = papers.flatMap(({ sentences }) =>
        sentences.filter(({ at }) => named.has(at)).flatMap(({ at }) => quoteOf(at) ?? []),
      );
      const isTold = said.outcome === "answered" && quotes.length > 0;
      const isAtFault = findings.some(({ code, parts }) => isFlaw(code) && parts?.includes("text"));
      const account = isTold && !isAtFault ? aiWords(said.text) : null;
      // Where nobody was asked, or nothing usable came, nothing was looked in.
      const isAnswered = outcome.elements.some(({ value: one }) => one !== null);
      const isRead = (paper: Paper): boolean =>
        hasWords(paper) && (isBasis(paper) ? isAnswered : (values.get(paper.number) ?? null) !== null);
      const ids = (some: readonly Paper[]): readonly string[] => some.map(({ document }) => document.id);
      const accounts = accounting(values);
      const unread = papers.filter((paper) => !isRead(paper));
      const isNothing = others.length > 0 && unread.length === 0 && accounts.length === 0;
      const isBorneOut = said.outcome === "answered" ? account !== null : said.outcome !== "not_in_record" || isNothing;
      const idOf = (number: string): string => papers.find((one) => one.number === number)?.document.id ?? number;
      const ofPapers = others.flatMap(({ number, document }) => {
        const { open: left = null, findings: all = [] } = came.get(number) ?? {};
        // Where a paper and the answer don't agree, that is said of the answer.
        const faults = faultsOf(
          all.filter(({ other }) => other === undefined),
          quoteOf,
          idOf,
        );
        return [{ left, faults: faults.map((one) => ({ ...one, other: document.id })) }];
      });
      return {
        outcome: isBorneOut ? (OUTCOMES.find((one) => one === said.outcome) ?? null) : null,
        ...{ account, quotes, accounts: ids(accounts) },
        ...{ looked: ids(papers.filter(isRead)), unread: ids(unread) },
        faults: [...faultsOf(findings, quoteOf, idOf), ...ofPapers.flatMap(({ faults }) => faults)],
        open: aiWords([open, ...ofPapers.map(({ left }) => left)].filter((one) => one !== null).join(" ")),
      };
    },
  };
}
