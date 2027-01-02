// How each text of a case is marked, as fact or as somebody's own, and which seem to be marked wrongly. It reads English,
// by short lists of words, and refuses nothing: whoever publishes the case corrects a text or confirms how it is marked.
// No list finds every claim that is put as an opinion.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type * as C from "../contract.ts";
import type { MarkedAs, MarkedText, SeemsMismarked, SeemsWhy } from "../contract.ts";
import { around, type Whose, whoseAt, written } from "./accusing.ts";
import { textsOf } from "./hour.ts";
import { claimSaid } from "./sentences.ts";
import { blank, holds, ownWords, plain, statedIn } from "./stated.ts";

/** How a text of each kind is marked; `null` for what no publisher marks: what was suggested and set aside, a declared bias
 *  and the project's opened thinking, each of which stands apart as what it is, and what is another's or a record's. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
const MARKED: Readonly<Record<Whose, MarkedAs | "by_itself" | null>> = {
  fact: "fact",
  reason: "own_reason",
  opinion: "opinion",
  stated: "by_itself",
  comment: "comment",
  suggestion: null,
  bias: null,
  opened: null,
  quoted: null,
  thought: null,
  other: null,
};

type Marked = MarkedText & { readonly pattern: string };
function* marked(document: CaseDocument): Generator<Marked> {
  for (const { path, pattern, text } of textsOf(document)) {
    const as = MARKED[whoseAt(pattern)];
    if (as === null || blank(text)) continue;
    const { within } = around(document, path);
    yield { at: written(path), as: as === "by_itself" ? (within["as"] as MarkedAs) : as, says: text, pattern };
  }
}
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export const textsMarked = (document: CaseDocument): readonly MarkedText[] =>
  [...marked(document)].map(({ at, as, says }) => ({ at, as, says }));

// ---- the words ----

const anyOf = (words: string): RegExp => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, "gu");
/** Words that say why something happened; and those that say what somebody knew, wanted or hid. What the team itself wants
 *  is no motive of another's. */
const OF_CAUSE = "because|led to|leads? to|due to|caus(?:e|es|ed|ing)|resulted in|as a result|thanks to";
const OF_MOTIVE =
  "in order to|so as to|in (?:return|exchange) for|on purpose|deliberately|intentionally|secretly|motives?|knew|knows|known|(?:was|were|is|are) aware|intended|meant to|aimed to|hid|hides?|hiding|hidden|cover(?:s|ed|ing)? up|lied|lies|lying|pretend(?:s|ed|ing)?|to (?:please|favou?r|punish|reward)|(?<!(?<!\\p{L})(?:we|i)(?: \\p{L}+ly)? )(?:want(?:s|ed)?|tried|sought|hoped|planned) to";
const CAUSE_OR_MOTIVE = anyOf(`${OF_CAUSE}|${OF_MOTIVE}`);
const MOTIVE = anyOf(`${OF_MOTIVE}|(?:takes?|took|taken|taking) advantage of`);
const LAWS =
  "(?:rule|law|act|code|bylaw|by-law|ordinance|statute|charter|regulation|provision|section|article|policy|word)";
const AIMS = "(?:purpose|intent|intention|aim)s?";
/** Words that say what a rule is for, or that somebody went against that. */
const OF_SPIRIT = anyOf(
  `spirit|${AIMS} of (?:the|this|that|these|those) (?:\\p{L}+ )?${LAWS}s?|${LAWS}(?:['’]s|s['’]) ${AIMS}`,
);
/** Words by which the team says what it wishes, asks or proposes itself. */
const OF_OUR_WISH =
  "(?:we|i) (?:\\p{L}+ly )?(?:hope|wish|urge|ask|recommend|suggest|propose|prefer|regret|welcome|thank|admire|call (?:on|for)|would like)";
/** Words by which somebody judges, wishes or proposes, whatever they stand beside. "We believe", "in our view" and "it
 *  seems" aren't among them: they are how a claim is dressed up. */
const JUDGES = anyOf(
  `should|ought to|had better|unfair(?:ly)?|unjust(?:ly)?|unacceptabl[ey]|unreasonabl[ey]|inexcusabl[ey]|shameful(?:ly)?|disgraceful(?:ly)?|outrageous(?:ly)?|appalling(?:ly)?|disappointing(?:ly)?|troubling(?:ly)?|worrying(?:ly)?|reckless(?:ly)?|careless(?:ly)?|foolish(?:ly)?|unwise(?:ly)?|greedy|sadly|unfortunately|regrettabl[ey]|deserve[sd]?|too (?:much|many|little|few|long|late|soon|slow(?:ly)?|high|low|often|rarely|far|close|expensive|cheap)|${OF_OUR_WISH}`,
);
/** The same that may be plain in a fact, as in "fair market value" and "the best bid", so that they show no fact. They
 *  spare an opinion where it says so of something ("it is right that"), and not where they only describe a thing in what
 *  it tells ("it turned down the best bid"); and "must have" is no wish but a claim. A name that has one with a capital says
 *  nothing. */
const MAY_JUDGE = anyOf(
  "(?:is|are|was|were|be|been|not|seems?|looks?|sounds?|feels?)(?: \\p{L}+){0,2} (?:fair|right|wrong|good|bad|better|worse|best|worst|poor|important|reasonable|sensible|wise|enough|a (?:pity|shame)|grateful)|better to|worth \\p{L}+ing|worth it|needs? to|must(?! (?:not )?have(?!\\p{L}))|(?:it|this|that|what|which|really) matters?|matters? (?:to|more|most)|thanks(?! to)",
);
/** Words by which a sentence of fact gives what its author believes and nothing shows. */
const BELIEVES = anyOf(
  "(?:we|i) (?:\\p{L}+ly )?(?:believe|think|feel|suspect|doubt|fear|expect)|in (?:our|my) (?:view|opinion|judg(?:e)?ment)",
);
const OUR_WISH = anyOf(OF_OUR_WISH);
/** Words by which a sentence gives what somebody else says or asks for. */
const REPORTS = anyOf(
  "says?|said|states?|stated|requires?|required|asks?|asked|recommend(?:s|ed)|ruled|finds?|found|writes?|wrote|argue[sd]?|calls?|called|tells?|told|claims?|claimed|warn(?:s|ed)|advise[sd]?|according to",
);
/** The same where it gives as somebody's word all that follows, which is a claim about them. */
const REPORTS_ALL = anyOf(
  "(?:says?|said|states?|stated|requires?|required|ruled|finds?|found|writes?|wrote|argue[sd]?|told \\p{L}+|claims?|claimed|warn(?:s|ed)|admit(?:s|ted)) that|according to",
);

const has = (form: RegExp, text: string): boolean => text.search(form) !== -1;
/** Whether a sentence judges in words of its own, and not in what it reports. */
const judges = (own: string, form = JUDGES, reports = REPORTS): boolean =>
  [...own.matchAll(form)].some(({ index }) => !has(reports, own.slice(0, index)));
/** Where one sentence ends and the next begins: not after an abbreviation or an initial. */
const NEXT =
  /(?<=(?<!(?<!\p{L})(?:Mr|Mrs|Ms|Dr|St|No|Nos|Sec|Art|Ch|Gov|Sen|Rep|Prof|Jr|Sr|Inc|Co|Corp|Ltd|vs?|\p{Lu}))[.!?][")]?) (?=["(]?[\p{Lu}\p{Nd}])/u;
const sentencesOf = (own: string): readonly string[] => own.split(NEXT).filter((one) => !blank(one));
/** A text's own words, the stop that closes a quotation counted as the sentence's own, so that the next is read apart. */
const ownOf = (says: string): string => ownWords(says.replace(/[.!?](["”])(?=\s|$)/g, "$1."));
const isAsked = (one: string): boolean => /\?[")]?$/.test(one.trim());
/** Whether a sentence of a text says something as plainly as a fact is said: of an opinion or a comment, one with no word by
 *  which somebody judges, wishes or proposes, and that asks nothing; and of a question, one that asks nothing. */
const saysPlainly = (own: string, as: MarkedAs): boolean =>
  sentencesOf(own).some((one) => {
    const said = `${one.charAt(0).toLowerCase()}${one.slice(1)}`;
    if (isAsked(one)) return false;
    if (as === "question") return true;
    return !judges(one.toLowerCase(), JUDGES, REPORTS_ALL) && !judges(said, MAY_JUDGE, REPORTS_ALL);
  });

// ---- what seems to be in the wrong place ----

/** What of a text that isn't marked as fact reads as one, given who is named and whether it says what a finding claims. */
function readsAsFact(
  says: string,
  as: MarkedAs,
  saysClaim: (text: string) => boolean,
  names: readonly string[],
): readonly SeemsWhy[] {
  const own = ownOf(says);
  const { quotations, dates, figures } = statedIn(says);
  const isStating =
    quotations.length + dates.length + figures.length > 0 || names.some((name) => holds(plain(says), name));
  const isCause = as !== "own_reason" && has(CAUSE_OR_MOTIVE, own.toLowerCase());
  const isPlain = as !== "own_reason" && saysPlainly(own, as);
  return [
    ...(isStating ? (["states"] as const) : []),
    ...(saysClaim(says) ? (["says_a_finding"] as const) : []),
    ...(isCause ? (["cause_or_motive"] as const) : []),
    ...(isPlain ? (["reads_as_fact"] as const) : []),
  ];
}
/** The names by which a person may be named in a text. */
const namesOf = (people: readonly string[]): readonly string[] =>
  people.flatMap((name) => {
    const whole = plain(name);
    const last = whole.split(" ").at(-1) ?? "";
    return last.length > 2 ? [whole, last] : [whole];
  });
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export const sentenceSeems: typeof C.sentenceSeems = ({ as, text }, { names, claims }) => {
  const own = ownOf(text).toLowerCase();
  return {
    why: readsAsFact(text, as, claimSaid(claims), namesOf(names)),
    saysItsView: has(BELIEVES, own) || has(OUR_WISH, own),
  };
};

/** The texts of a member's own prose that are stated as fact, beside the sentences: each may read as a view. */
const STATED_AS_FACT: ReadonlySet<string> = new Set([
  "title",
  "chain[].claim",
  "chain[].grounds[].statement",
  "chain[].againstOffice.condition.says",
  "chain[].againstOffice.cause.says",
  "chain[].againstOffice.effect.says",
  "contradictions[].publisherSays",
  "determinations[].cause.says",
  "determinations[].effect.says",
  "determinations[].norms[].done.says",
  "determinations[].rules[].rows[].did.says",
  "exclusions[].what",
  "exclusions[].why",
  "outcomes[].says",
  "personFacts[].fact",
]);
/** What the team says of a rule's open words: a fact that may give no motive but a document's, quoted, and has no place
 *  for what the rule is for. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
const OF_OPEN_WORDS = "determinations[].rules[].open.says[].says";
const SENTENCE = /^(?:account|statements\.[a-z_]+)\[\]\.text$/;

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export function seemsMismarked(document: CaseDocument): readonly SeemsMismarked[] {
  const saysClaim = claimSaid(document.chain.map(({ claim }) => claim));
  const names = namesOf(document.people.map(({ name }) => name ?? ""));
  const whyOf = ({ as, says, pattern }: Marked): readonly SeemsWhy[] => {
    if (as === "fact") {
      const own = ownOf(says);
      const isSentence = SENTENCE.test(pattern);
      const isOfOpen = pattern === OF_OPEN_WORDS;
      if (!isSentence && !isOfOpen && !STATED_AS_FACT.has(pattern)) return [];
      const isView = (one: string): boolean => judges(one.toLowerCase()) || has(BELIEVES, one.toLowerCase());
      return [
        ...(isOfOpen && has(MOTIVE, own.toLowerCase()) ? (["cause_or_motive"] as const) : []),
        ...(sentencesOf(own).some((one) => isView(one) || (isSentence && isAsked(one))) ||
        (isOfOpen && has(OF_SPIRIT, own.toLowerCase()))
          ? (["reads_as_view"] as const)
          : []),
      ];
    }
    return readsAsFact(says, as, saysClaim, names);
  };
  return [...marked(document)].flatMap((one): SeemsMismarked[] => {
    const [first, ...more] = whyOf(one);
    const { at, as, says } = one;
    return first === undefined ? [] : [{ at, as, says, why: [first, ...more] }];
  });
}
