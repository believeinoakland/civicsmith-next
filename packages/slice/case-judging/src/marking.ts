// How each text of a case is marked, as fact or as somebody's own, and which seem to be marked wrongly. It reads English,
// by short lists of words, and refuses nothing: whoever publishes the case corrects a text or confirms how it is marked.
// No list finds every claim that is put as an opinion.

import type { CaseDocument } from "@civicsmith/slice-case-document";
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
/** Words that say why something happened, or what somebody knew, wanted or hid. What the team itself wants is no motive of
 *  another's. */
const CAUSE_OR_MOTIVE = anyOf(
  "because|led to|leads? to|in order to|so as to|due to|caus(?:e|es|ed|ing)|resulted in|as a result|thanks to|on purpose|deliberately|intentionally|motives?|knew|knows|intended|meant to|aimed to|hid|hides?|hiding|hidden|cover(?:s|ed|ing)? up|lied|lies|lying|pretend(?:s|ed|ing)?|to (?:please|favou?r|punish|reward)|(?<!(?<!\\p{L})(?:we|i)(?: \\p{L}+ly)? )want(?:s|ed)? to",
);
/** Words by which somebody judges, wishes or proposes, whatever they stand beside. "We believe", "in our view" and "it
 *  seems" aren't among them: they are how a claim is dressed up. */
const JUDGES = anyOf(
  "should|ought to|had better|unfair(?:ly)?|unjust(?:ly)?|unacceptabl[ey]|unreasonabl[ey]|inexcusabl[ey]|shameful(?:ly)?|disgraceful(?:ly)?|outrageous(?:ly)?|appalling(?:ly)?|disappointing(?:ly)?|troubling(?:ly)?|worrying(?:ly)?|reckless(?:ly)?|careless(?:ly)?|foolish(?:ly)?|unwise(?:ly)?|greedy|sadly|unfortunately|regrettabl[ey]|deserve[sd]?|too (?:much|many|little|few|long|late|soon|slow(?:ly)?|high|low|often|rarely|far|close|expensive|cheap)|(?:we|i) (?:\\p{L}+ly )?(?:hope|wish|urge|ask|recommend|suggest|propose|prefer|regret|welcome|thank|admire|call (?:on|for)|would like)",
);
/** Words that judge in an opinion and may be plain in a fact, as in "fair market value" and "the best bid": they spare an
 *  opinion, and show no fact. A name that has one with a capital says nothing. */
const MAY_JUDGE = anyOf(
  "fair(?:ly)?|(?:is|are|was|were|be|not|seems) right|wrong(?:ly)?|good|bad(?:ly)?|better|worse|best|worst|poor(?:ly)?|important|matters|matter to|reasonabl[ey]|sensibl[ey]|wise(?:ly)?|worth|needs? to|must|enough|a pity|a shame|grateful|thanks",
);
/** Words by which a sentence gives what somebody else says or asks for. */
const REPORTS = anyOf(
  "says?|said|states?|stated|requires?|required|asks?|asked|recommend(?:s|ed)|ruled|finds?|found|writes?|wrote|argue[sd]?|calls?|called|tells?|told|claims?|claimed|warn(?:s|ed)|advise[sd]?|according to",
);

const has = (form: RegExp, text: string): boolean => text.search(form) !== -1;
/** Whether a text judges in words of its own, and not in what it reports. */
const judges = (own: string): boolean =>
  [...own.matchAll(JUDGES)].some(({ index }) => !has(REPORTS, own.slice(0, index)));
/** Whether a sentence of a text has no word by which somebody judges, wishes or proposes, and asks nothing. */
const saysPlainly = (own: string): boolean =>
  own.split(/(?<=\p{L}{4}[.!?]"?) (?=\p{Lu})/u).some((one) => {
    const said = `${one.charAt(0).toLowerCase()}${one.slice(1)}`;
    return !blank(one) && !/\?"?$/.test(one.trim()) && !has(JUDGES, one.toLowerCase()) && !has(MAY_JUDGE, said);
  });

// ---- what seems to be in the wrong place ----

/** The texts that state what a finding claims or rests on, beside the sentences: each may read as a view. */
const OF_A_FINDING: ReadonlySet<string> = new Set(["chain[].claim", "chain[].grounds[].statement"]);
const SENTENCE = /^(?:account|statements\.[a-z_]+)\[\]\.text$/;

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export function seemsMismarked(document: CaseDocument): readonly SeemsMismarked[] {
  const saysClaim = claimSaid(document.chain.map(({ claim }) => claim));
  const names = document.people.flatMap(({ name }) => {
    const whole = plain(name ?? "");
    const last = whole.split(" ").at(-1) ?? "";
    return last.length > 2 ? [whole, last] : [whole];
  });
  const whyOf = ({ as, says, pattern }: Marked): readonly SeemsWhy[] => {
    const own = ownWords(says);
    if (as === "fact")
      return (SENTENCE.test(pattern) || OF_A_FINDING.has(pattern)) && judges(own.toLowerCase())
        ? ["reads_as_view"]
        : [];
    const { quotations, dates, figures } = statedIn(says);
    const isStating =
      quotations.length + dates.length + figures.length > 0 || names.some((name) => holds(plain(says), name));
    const isCause = as !== "own_reason" && has(CAUSE_OR_MOTIVE, own.toLowerCase());
    const isPlain = (as === "opinion" || as === "comment") && saysPlainly(own);
    return [
      ...(isStating ? (["states"] as const) : []),
      ...(saysClaim(says) ? (["says_a_finding"] as const) : []),
      ...(isCause ? (["cause_or_motive"] as const) : []),
      ...(isPlain ? (["reads_as_fact"] as const) : []),
    ];
  };
  return [...marked(document)].flatMap((one): SeemsMismarked[] => {
    const [first, ...more] = whyOf(one);
    const { at, as, says } = one;
    return first === undefined ? [] : [{ at, as, says, why: [first, ...more] }];
  });
}
