// The words of English that say of somebody that they violated, broke or failed to follow a rule (`accusing_words`). A
// member's own text that holds one outside a quotation is refused where a member concludes, signs or approves, so what
// stands here is what a member must reword: an exact word or phrase in each of its forms, and no guess at what a sentence
// means. The words that a rule was followed are "en-followed.ts", and those that call somebody corrupt or a liar are
// "en-blaming.ts".
//
// A word that a rule alone can suffer ("violated", "noncompliant") stands by itself. One that has other uses ("broke",
// "ignored", "followed") is found only with a rule's name beside it, at most four plain words between, none of which
// joins another thought ("broke the news that the law …"). "Failed to" is found before any verb, since it says that the
// thing was owed, where "did not" only says that it wasn't done.
//
// What stands behind "whether" says nothing of what happened, and is passed over: with a plain subject between them and
// nothing else, for behind a verb, a comma or a second thought the sentence states again ("whether or not she knew it,
// the mayor violated the charter"). "No doubt whether" and "not whether" leave none open.
//
// What this misses: whatever says it with none of these words ("the mayor ignored the council", "went behind the
// board's back", "the rule is broken each time", "exceeded its powers", "had no right to"), a rule called by
// another name ("ignored SB 1421"), a rule named further off or across a comma, a misspelling, and words of wrong that name
// no rule ("improper", "unfair"). What it stops though harmless: words behind "whether" with more
// than a plain subject between ("whether the mayor, who signed it, violated the charter"), a denial, a question or a
// condition in the same words ("did not violate", "how can this be done without violating the Act?"), a private person's
// or a thing's failing ("the tenant failed to pay", "the pump failed to start"), and a report of what
// somebody else said that isn't set in quotation marks. Each can be reworded, or quoted.
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;

/** A court's rule cited in short: "Fed. R. Civ. P. 26(a)", "R. Evid. 901". */
const COURT = R`rr?\.\s+(?:civ|crim|app|bankr|evid|ct)\.\s+(?:(?:p|proc)\.\s+)?\d[\w.:-]*(?:\(\w+\))*`;
/** A rule by its number, or a ballot measure by its letter. */
export const NUMBERED = R`${COURT}|(?:§{1,2}\s?|(?:sections?|sec\.|articles?|chapters?|titles?|rules?|ordinances?|resolutions?|propositions?|prop\.|measures?)\s+(?:(?:no\.|number)\s*)?)\d[\w.:-]*(?:\(\w+\))*|measure\s+(?:[a-z]|aa|bb|cc|dd|ee|ff|gg|hh|jj|kk|ll|mm|nn|pp|qq|rr|ss|tt|uu|vv|ww|yy|zz)(?![\w'’-])`;
/** The abbreviations by which a citation names a code, each with its stop: "Cal. Gov.", "Oakland Mun.", "5 U.S.C.",
 *  "O.M.C."; only where the code, its section or its article follows, since "Gov. Newsom" is a person and "Mr. Code" too. */
const SHORT = R`(?:(?:fed|cal)\.(?=\s+rr?\.\s+[a-z]+\.)|(?:cal|gov|govt|mun|civ|crim|proc|pub|pen|res|rev|tax|elec|lab|veh|wat|welf|inst|bus|prof|corp|educ|evid|fam|fin|ins|health|saf|harb|nav|util|cont|sts|hy|unemp|admin|const)\.(?=\s+(?:&\s+)?(?:[a-z]+\.\s+(?:&\s+)?){0,3}(?:codes?|const\.|regs?\.|charter|§|art\.|articles?\s+[\divx]|tit\.|sections?\s+\d|sec\.\s+\d)(?:\s|\d))|(?:[a-z]\.){2,4}(?=\s*§))`;
/** A constitution cited in short: "Cal. Const. art. XI". */
export const CONST = R`const\.(?=,?\s+(?:art\.|articles?\s|amends?\.|§))`;
/** What a rule is called by, a section or an article by its number among it. */
const RULE = R`(?:${NUMBERED}|${CONST}|laws?|by-?laws?|rules?|regulations?|statutes?|ordinances?|codes?|charters?|constitution|acts?|resolutions?|polic(?:y|ies)|procedures?|standards?|requirements?|dut(?:y|ies)|obligations?|orders?|injunctions?|mandates?|guidelines?|protocols?)`;
/** Up to four words between a verb and the rule it is done to: none that joins another thought or turns the verb into
 *  another ("broke down", "broke off"), no stop but an initial's ("the Ralph M. Brown Act") or a citation's ("Cal. Gov. Code"), no comma, and no mark that a
 *  quotation begins or ends with. */
export const APART = R`(?:(?!(?:that|which|who|when|while|where|because|after|before|as|if|and|or|but|about|for|with|from|under|over|by|to|on|at|in|into|down|up|out|off|away|through|even|ground)\s)(?:${SHORT}|[^\s.,;:!?()\[\]"“”„«»]+|[a-z]\.(?!\s+(?:the|an?|it|this|they|we|he|she)\s))\s+){0,4}`;
/** What a rule named before its verb is of: "the rules for purchasing", "a requirement of the charter", "the rule that
 *  applies". */
export const OF = R`(?:\s+(?:of|for|on|in|about|under|governing|(?:that|which)\s+(?:appl(?:y|ies)|governs?|covers?|binds?)(?:\s+to)?)(?:\s+(?!(?:that|which|who|when|while|where|because|after|before|as|if|and|or|but|is|are|was|were|has|have|had)\s)[^\s.,;:!?()\[\]"“”„«»]+){0,4}?)?`;
/** An adverb or two, which leave a verb what it is. */
const ADVERBS = R`(?:(?:[a-z]+ly|even|ever|once|yet|also|again|still|always|in\s+fact)\s+){0,2}`;
/** A verb denied: "did not", "didn't", "never", "has not been". */
const DENIED = R`(?:(?:did|does|do|has|have|had|was|were|is|are|will|would|could|can)(?:n['’]t|\s+not|\s+never)(?:\s+(?:been|being))?|never|cannot|can['’]t|won['’]t)`;
const WAS = R`(?:was|were|has\s+been|have\s+been|had\s+been|being|got)`;

const PAST = R`[a-z]*[^\s.,;:!?e]ed\s`;
/** A word of a plain subject: none that joins another thought, no pronoun and no verb. One in "-ed" is a verb but right
 *  behind an article or its like ("the amended lease"). */
const SUBJECT = R`(?!(?:that|which|who|whom|whose|when|while|where|because|after|before|as|if|but|so|since|though|although|than|then|yet|he|she|it|they|we|you|i|not|never|is|are|was|were|be|been|has|have|had|did|does|do|will|would|can|could|may|might|must|shall|should|knew|knows?|sa(?:id|ys?)|thought|thinks?|felt|saw|sees?|made|makes?|took|takes?|gave|gives?|got|held|holds?|sent|sends?|paid|pays?|went|goes|came|comes?|met|meets?|left|meant|means?|kept|keeps?|told|tells?|found|finds?|shows?|proves?|began|broke|wrote|understood|ran|won|lost|put|let)\s)(?:(?!${PAST})|(?=${PAST})(?<=\b(?:the|an?|its|their|his|her|our|this|that)\s+))(?<=\s)[^\s.,;:!?()\[\]"“”„«»]+\s+`;
/** Not where one of these words opens the clause, with nothing before the words sought but a plain subject, what helps
 *  their verb, and another verb joined to it by "or". */
export const notBehind = (opens: string): string =>
  R`(?<!(?<!\b(?:not|no\s+(?:doubt|question)(?:\s+(?:about|as\s+to))?)\s+)\b(?:${opens})\s+(?!(?:by|from|through|out|due|on)\s)(?:or\s+not\s+)?(?:(?:it|they|he|she|we|you|i|that)\s+)?(?:${SUBJECT}){0,9}(?:(?:is|are|was|were|be|been|being|has|have|had|did|does|do|may|might|could|would)\s+){0,3}(?:(?:[a-z]+ly|ever|also|again|still|always|in\s+fact)\s+){0,2}(?:[a-z]+ed\s+(?:and|or)\s+)?)`;
const WHETHER = notBehind("whether");

const word = (re: string): Omit<LanguageWord, "basis"> => ({ pattern: { re: `${WHETHER}(?:${re})`, flags: "i" } });

/** The words, those of one meaning together. */
export const enAccusing: readonly Omit<LanguageWord, "basis">[] = [
  // "violated", "violates", "violator", "violative of".
  word(R`violat(?:e|es|ed|ing|ors?|ive)`),
  // "in violation of", "violations of the Act"; but not the notice or citation that is called so, nor what an inspector
  // counts on somebody's property or in the street.
  word(
    R`(?<!\b(?:notices?|citations?|tickets?|fines?)\s+(?:of|for)\s+(?:an?\s+)?)(?<!\b(?:parking|traffic|speeding|moving|meter|housing|building|health|fire|zoning|noise|curfew|red[\s-]light(?:\s+camera)?)\s+(?:code\s+)?)violations?`,
  ),
  // "breached", "in breach of"; but not of data, nor of what holds water or a network.
  word(
    R`(?<!\b(?:data|security|cyber|cybersecurity|network|levee|dam|dike|seawall|hull)\s+)breach(?:es|ed|ing)?(?!\s+(?:of\s+)?(?:(?:the|an?|its|their)\s+)?(?:\w+\s+)?(?:data|network|servers?|systems?|databases?|levees?|dams?|dikes?|berms?|seawalls?|hulls?|walls?|fences?)\b)`,
  ),
  word(R`contraven(?:e|es|ed|ing|tions?)`),
  word(R`infring(?:e|es|ed|ing)`),
  // "broke the law", "breaking its own rules"; "the rule was broken", but not "into two parts"; "law-breaking".
  word(R`br(?:eak|eaks|oke|oken|eaking)\s+${APART}${RULE}`),
  word(
    R`${RULE}${OF}\s+(?:(?:that|which)\s+)?(?:(?:is|are|was|were)\s+being|${WAS})\s+${ADVERBS}broken(?!\s+(?:into|down|up|out)\b)`,
  ),
  word(R`(?:law|rule)[\s-]?break(?:ing|ers?)`),
  // "the rule was ignored".
  word(
    R`${RULE}${OF}\s+(?:(?:that|which)\s+)?(?:(?:is|are|was|were)(?:\s+being)?|${WAS})\s+${ADVERBS}(?:ignored|disregarded|disobeyed|defied|bypassed|circumvented|evaded|skirted)`,
  ),
  // "failed to post", "failure to answer", "neglected to ask"; but not what a vote or a motion fails to get, a court's
  // "failure to appear", nor people who don't come to agree.
  word(
    R`(?:fail(?:s|ed|ing|ures?)?|neglect(?:s|ed|ing)?|omit(?:s|ted|ting)?)\s+${ADVERBS}to(?!\s+(?:appear|agree|pass|carry|win|get|gain|garner|receive|obtain|secure|attract|reach|achieve|advance)\b)(?=\s+[a-z])`,
  ),
  // "failed in its duty", "neglected their obligations", "dereliction of duty".
  word(
    R`(?:fail(?:s|ed|ing)?|neglect(?:s|ed|ing)?)\s+(?:in\s+)?(?:its|his|her|their|the)\s+(?:\w+\s+){0,2}(?:dut(?:y|ies)|obligations?)`,
  ),
  word(R`(?:derelict(?:ion)?\s+(?:of|in)|neglect\s+of)\s+(?:(?:its|his|her|their|the)\s+)?(?:\w+\s+)?dut(?:y|ies)`),
  // "did not comply", "never complied", "is not in compliance", "noncompliant", "refused to comply".
  word(R`${DENIED}\s+${ADVERBS}(?:comply|complied|complying|compliant|in\s+(?:\w+\s+)?compliance)`),
  word(R`non-?\s?complian(?:ce|t)|non-?\s?complying|out\s+of\s+compliance`),
  word(R`non-?\s?conform(?:ance|ity)`),
  word(R`refus(?:e|es|ed|ing|als?)\s+to\s+(?:comply|obey|(?:follow|observe|honou?r|respect)\s+${APART}${RULE})`),
  // "did not follow its own policy", "is not following the law", "hasn't met the standard", "without following the
  // procedure"; a board that did not meet, staff who did not follow up, a chair who can't keep order, and an office that
  // kept no copy are none.
  word(
    R`(?:${DENIED}\s+${ADVERBS}(?!ke(?:ep|pt|eping)\s+(?:order|(?:(?:an?|any|the|its|their)\s+)?(?:cop(?:y|ies)|records?))\b(?![\s-]+(?:(?!(?:about|and|by|for|from|in|of|on|or|to|under|with)\b)[a-z]+[\s-]+)?${RULE}))(?:follow|obey|observe|respect|honou?r|uphold|satisfy|fulfill?|meet|keep|heed|met|kept|upheld|(?:follow|obey|observ|respect|honou?r|satisfi|fulfill|heed)ed|(?:follow|obey|observ|respect|honou?r|uphold|satisfy|fulfill|meet|keep|heed)ing)|(?:without|not)\s+(?:follow|obey|observ|respect|honou?r|satisfy|fulfill|meet|heed)ing)\s+${APART}${RULE}`,
  ),
  word(
    R`(?:${DENIED}\s+${ADVERBS}(?:abided?|abiding|adhered?|adhering|conform(?:ed|ing)?|ke(?:ep|pt)|keeping)\s+(?:by|to|with)|(?:without|not)\s+(?:abiding|adhering|complying|conforming)\s+(?:by|to|with))\s+${APART}${RULE}`,
  ),
  // "did not do what the charter requires".
  word(
    R`${DENIED}\s+(?:do|done|doing)\s+(?:what|everything|all)\s+(?:(?:that|which)\s+)?${APART}${RULE}\s+(?:require[ds]?|ask(?:s|ed)?|demand(?:s|ed)?|call(?:s|ed)?\s+for|says?|said)`,
  ),
  // "not in accordance with the charter", "inconsistent with state law".
  word(
    R`(?:(?:${DENIED}|not)\s+${ADVERBS}(?:in\s+(?:accordance|line|keeping|conformity)|consistent)|inconsistent)\s+with\s+${APART}${RULE}`,
  ),
  // "the rule was not followed", "requirements that were never met".
  word(
    R`${RULE}${OF}\s+(?:(?:that|which)\s+)?(?:was|were|is|are|has|have|had)(?:n['’]t|\s+not|\s+never)\s+(?:be(?:en|ing)\s+)?${ADVERBS}(?:followed|obeyed|observed|respected|honou?red|heeded|met|kept|upheld|satisfied|fulfilled|complied\s+with|adhered\s+to)`,
  ),
  // "ignored the rule", "flouted the ordinance", "in defiance of a court order".
  word(R`flout(?:s|ed|ing)?`),
  word(
    R`(?:ignor(?:e|es|ed|ing)|disregard(?:s|ed|ing)?(?:\s+(?:of|for))?|def(?:y|ies|ied|ying)|(?:in\s+)?defiance\s+of|disobey(?:s|ed|ing)?|evad(?:e|es|ed|ing)|circumvent(?:s|ed|ing)?|skirt(?:s|ed|ing)?|bypass(?:es|ed|ing)?)\s+${APART}${RULE}`,
  ),
  // "contrary to law", "against the law", "illegal", "unlawfully"; but not somebody's being against an ordinance, nor what
  // is a thing's or a suit's name.
  word(R`(?:contrary\s+to|(?:goes|go|acts|acted|acting)\s+against)\s+${APART}${RULE}`),
  // "went against the charter"; but not a vote or a ruling, which goes against what was before it.
  word(
    R`(?<!\b(?:votes?|voters?|voting|ballots?|elections?|courts?|judges?|jur(?:y|ies)|rulings?|decisions?|verdicts?)\s+)(?:went|gone|going)\s+against\s+${APART}${RULE}`,
  ),
  // "the shooting was out of policy"; but not a thing that a policy doesn't cover.
  word(
    R`(?:is|are|was|were|be|been)\s+${ADVERBS}(?:out\s+of|outside(?:\s+of)?)\s+(?:department(?:al)?\s+)?policy(?!\s+\w+ing\b)`,
  ),
  word(R`against\s+(?:the\s+law|(?:the\s+)?(?:rules|regulations))`),
  word(
    R`illegal(?:ly|ity)?(?!\s+(?:dump|fireworks|parking|parked|camping|drugs?|gambling|fishing|guns?|firearms?|weapons?|street\s+racing|sideshows?|substances?)\w*)`,
  ),
  word(R`unlawful(?:ly|ness)?(?!\s+(?:detainers?|assembl(?:y|ies))\b)`),
  word(R`(?:is|are|was|were)(?:n['’]t|\s+not)\s+${ADVERBS}(?:legal|lawful)`),
  word(R`unconstitutional(?:ly)?`),
];
