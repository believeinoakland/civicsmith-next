// The words of English that say of somebody that they followed a rule (`followed_words`): refused where those that say
// that they broke one are (`en-accusing.ts`), and written as those are.
//
// Every verb here has other uses, so each stands beside the name of a rule, a duty or the law, and that name is a
// narrower one than for a rule that was broken: no "procedure", "protocol" or "guideline" is among it, and an order, an act
// or a resolution only with a word that makes it a rule, since "followed the usual procedure" and "the vote followed the
// debate on the resolution" say nothing of one.
//
// What stands behind "whether", "if", "unless" or "until" says nothing of what happened, nor does what must, should or
// is to be; and those who write of themselves ("we complied with section 911") speak of no office. All of it is passed
// over.
//
// Nor is it of an office that a bidder met the requirements, or that a protest followed the court's order: those who are
// no office, and what only comes after, are passed over right before the verb.
//
// What this misses: "did everything by the book", "kept to the procedure in section 4", "the notice was proper", "acted
// within her authority", a rule called by a name that has none of these words. What it stops though harmless: a thing that
// meets a condition ("the building meets the standards for a school"), one who is no office and isn't among those named
// here, and "the clerk complied" where only a request was made.
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
import type { LanguageWord } from "../../contract.ts";
import { APART, CONST, NUMBERED, notBehind, OF } from "./en-accusing.ts";

const R = String.raw;

/** What a rule is called by, but for what is only called after one: "the rules committee", "the policy change". */
const KEPT = R`(?:${NUMBERED}|${CONST}|(?:laws?|by-?laws?|rules?|regulations?|statutes?|ordinances?|codes?|charters?|constitution|polic(?:y|ies)|requirements?|standards?|mandates?|dut(?:y|ies)|obligations?|injunctions?|consent\s+decrees?|(?:the|this|that)\s+(?:(?!(?:opening|closing|balancing|juggling|class|and|or|to|of|in|on|by|for|with|that|which|who)\s)(?:[^\s.,;:!?()\[\]"“”„«»]+|[a-z]\.)\s+){0,5}act(?!\s+of\s+(?!\d))|(?:court|council|board|commission|judge|restraining|executive|administrative)(?:['’]s)?\s+orders?|orders?\s+of\s+(?:the|an?)\s+(?:\w+\s+)?(?:court|judge))(?![\w'’-])(?!\s+(?:adoption|advocates?|amendments?|analysts?|attorneys?|boards?|books?|changes?|clerks?|clinics?|commissions?|committees?|debates?|departments?|directors?|enforcement|experts?|firms?|groups?|hearings?|journals?|librar(?:y|ies)|makers?|making|meetings?|of\s+order|officers?|panels?|professors?|proposals?|reviews?|schools?|section|sessions?|staff|students?|teams?|violations?|vote|workshops?)\b))`;
const ADVERBS = R`(?:(?:[a-z]+ly|all|both|also|again|still|always|indeed|in\s+fact|in\s+full)\s+){0,2}`;
const IS = R`(?:is|are|was|were|has\s+been|have\s+been|had\s+been)`;
/** Not what is open, what is owed, what hasn't been done yet, nor what the writer says of their own side. "Appears to have
 *  followed" says that it did. */
const OPEN = R`${notBehind("whether|if|unless|until")}(?<!(?<!\b(?:appear|seem)(?:s|ed)?\s+)\b(?:must|shall|should|may|might|could|would|to)\s+(?:not\s+)?(?:be\s+|have\s+(?:been\s+)?)?${ADVERBS})(?<!\b(?:i|we|plaintiffs?|petitioners?|claimants?|requesters?)\s+(?:(?:have|had|has)\s+)?${ADVERBS})`;
/** Nor what is asked for, or done by the writer, "in accordance with the Act". */
const LED = R`(?:(?!(?:is|are|was|were|has|had|did|says?|said|and|but|that|which|who|when|where)\s)[^\s.;:!?]+\s+)`;
const ASKED = R`(?<!\b(?:must|shall|should|may|might|could|would|will|be|to)\s+(?!(?:the|an?|its|their|his|her|this|that|council|staff)\s)${LED}{0,5})(?<!\b(?:(?:i|we)\s+(?:am\s+|are\s+|have\s+|hereby\s+)?(?:ask|request|seek|submit|writ(?:e|ing)|appeal|file|act|made|sent)(?:ed|d|ted)?|please),?\s+${LED}{0,9})`;
const ASKING = R`(?!(?:\s+[^\s.,;:!?]+){0,6},\s+(?:(?:i|we)\s+(?:am\s+|are\s+|hereby\s+)?(?:ask|request|seek|submit|write|writing|appeal|file)|please)\b)`;

/** Those who are no office, and what comes after a rule and follows none, right before the verb. */
const NO_OFFICE = R`(?<!\b(?:applicants?|applications?|bidders?|bids?|business(?:es)?|buyers?|candidates?|companies|company|contractors?|customers?|developers?|drivers?|families|firms?|homeowners?|landlords?|motorists?|neighbou?rs?|nonprofits?|owners?|parents?|people|proposals?|protest(?:e?rs|s)?|renters?|residents?|sellers?|students?|subcontractors?|suppliers?|tenants?|vendors?|visitors?|voters?|appeals?|complaints?|law\s?suits?|layoffs|outcry|rall(?:y|ies)|resignations?|strikes?|suits?)\s+(?:(?:who|that|which)\s+)?(?:(?:have|had|has)\s+)?${ADVERBS})`;
/** Where a clause ends. */
const CLOSES = R`(?=\s*(?:[.,;:!?)]|$)|\s+(?:and|but)\s)`;
/** Not where the law is only told of: "as required by the charter, the council must vote twice". */
const TOLD_OF = R`(?!,?\s+(?:[^\s.;:!?]+\s+){0,4}(?:must|shall|should|may|will)\b)`;
/** Nor what is as many, or the same, "as the charter requires", nor what must be done so. */
const AS = R`(?<!\b(?:as|same|such)\s+(?:[^\s.,;:!?]+\s+){1,3})(?<!\b(?:must|shall|should|may|might|could|would|will)\s+${LED}{0,12})${ASKED}as\s+`;

const word = (re: string): Omit<LanguageWord, "basis"> => ({ pattern: { re: `${OPEN}(?:${re})`, flags: "i" } });

/** The words, those of one meaning together. */
export const enFollowed: readonly Omit<LanguageWord, "basis">[] = [
  // "followed its own policy", "complies fully with the ordinance", "abided by the charter", "stayed within the law".
  word(
    R`${NO_OFFICE}(?:follow(?:ed|s)|obey(?:ed|s)|respect(?:ed|s)|honou?r(?:ed|s)|observe[ds]|met|meets|satisf(?:ied|ies)|fulfill?(?:ed|s)|(?:abide[ds]|abode|play(?:ed|s))\s+by|(?:adhere[ds]|st(?:uck|icks)|hew(?:ed|s))\s+${ADVERBS}to|conform(?:ed|s)\s+${ADVERBS}(?:to|with)|kept\s+(?:to|within)|(?:stayed|stays|remained|remains|acted|acts)\s+within|complie[ds]\s+${ADVERBS}with)\s+${APART}${KEPT}`,
  ),
  // "did follow the policy", "is following the law", "has been complying with the order".
  word(
    R`${NO_OFFICE}(?:(?:did|does|do)\s+${ADVERBS}(?:follow|obey|respect|honou?r|observe|meet|satisfy|fulfill?|(?:abide|play)\s+by|adhere\s+to|conform\s+(?:to|with)|keep\s+(?:to|within)|comply\s+${ADVERBS}with)|${IS}\s+(?:being\s+)?${ADVERBS}(?:following|obeying|respecting|honou?ring|observing|meeting|satisfying|fulfilling|(?:abiding|playing)\s+by|adhering\s+to|conforming\s+(?:to|with)|keeping\s+(?:to|within)|complying\s+${ADVERBS}with))\s+${APART}${KEPT}`,
  ),
  // "met its obligations", "did her duty".
  word(
    R`${NO_OFFICE}(?:met|satisfied|fulfill?ed|performed|discharged|did|carried\s+out|lived\s+up\s+to)\s+(?:its|his|her|their|the)\s+(?:\w+\s+){0,2}(?:dut(?:y|ies)|obligations?)`,
  ),
  // "the rules for purchasing were followed"; but not "the ordinance was followed by a resolution".
  word(
    R`${KEPT}${OF}\s+(?:(?:that|which)\s+)?(?:${IS}|(?:is|are|was|were)\s+being|got)\s+${ADVERBS}(?:followed(?!\s+by\s+(?:an?|another|two|three|several|more|further|public|months|years|weeks)\b)|obeyed|respected|honou?red|observed|met|satisfied|fulfill?ed|complied\s+with|adhered\s+to|abided\s+by)`,
  ),
  // "is in full compliance", "acted compliantly", "was found compliant"; but not "is compliance staff".
  word(
    R`${NO_OFFICE}(?:${IS}|acted|remain(?:s|ed)?|stayed)\s+${ADVERBS}(?:(?:found|deemed|judged|considered|declared)\s+(?:to\s+be\s+)?)?${ADVERBS}(?:(?:[a-z]+-)?compliant(?:ly)?|in\s+(?:\w+\s+)?compliance)(?!\s+(?:officers?|staff|reviews?)\b)`,
  ),
  // "the city complied", "has fully complied", "did comply": where nothing is named, a rule is meant.
  word(
    R`${NO_OFFICE}(?:complie[ds]|(?:did|does|do)\s+${ADVERBS}comply|${IS}\s+${ADVERBS}complying)(?:\s+(?:[a-z]+ly|in\s+full|at\s+once|on\s+time))?${CLOSES}`,
  ),
  // "acted by following the charter".
  word(
    R`(?<!\b(?:can|cannot)\s+${LED}{0,8})${ASKED}by\s+${ADVERBS}(?:following|obeying|respecting|observing|honou?ring|(?:abiding|playing)\s+by|adhering\s+${ADVERBS}to|keeping\s+(?:to|within)|complying\s+${ADVERBS}with)\s+${APART}${KEPT}`,
  ),
  // "posted as required by the Act", "voted twice, as the charter requires", "did what the law requires".
  word(
    R`${AS}(?:(?:is|was)\s+)?(?:required|prescribed|mandated|directed|provided|specified|called\s+for)\s+(?:by|in|under)\s+${APART}${KEPT}${ASKING}${TOLD_OF}`,
  ),
  word(
    R`${AS}${APART}${KEPT}\s+(?:require[ds]?|prescribe[ds]?|mandate[ds]?|demand(?:s|ed)?|direct(?:s|ed)?|call(?:s|ed)?\s+for)${CLOSES}${ASKING}${TOLD_OF}`,
  ),
  word(
    R`(?:did|does|done)\s+(?:(?:only|just|exactly|precisely|more\s+than|less\s+than)\s+)?(?:what|whatever|(?:everything|all)(?:\s+(?:that|which))?)\s+${APART}${KEPT}\s+(?:require[ds]?|ask(?:s|ed)?|demand(?:s|ed)?|call(?:s|ed)?\s+for|says?|said)`,
  ),
  // "the shooting was within policy"; but not "is within the policy area".
  word(
    R`${NO_OFFICE}${IS}\s+${ADVERBS}(?:found\s+to\s+be\s+)?(?:well\s+)?within\s+(?:(?:the|its|his|her|their|city|county|state|federal|police|department(?:al)?)\s+){0,2}${KEPT}(?!\s+(?:areas?|deviation|districts?|limits?|periods?|ranges?|zones?)\b)`,
  ),
  // "awarded in accordance with the charter", "acted consistently with its policy", "ran according to the rules".
  word(
    R`${ASKED}in\s+(?:\w+\s+)?(?:accordance|conformity|conformance|compliance|line|keeping)\s+with\s+${APART}${KEPT}${ASKING}`,
  ),
  word(R`(?:${IS}|acted)\s+${ADVERBS}(?:consistent|consistently)\s+with\s+${APART}${KEPT}`),
  word(
    R`${ASKED}(?:acted|adopted|approved|awarded|bought|chosen|conducted|done|handled|held|hired|made|paid|posted|proceeded|ran|run|signed|sold|voted)\s+${ADVERBS}according\s+to\s+${APART}${KEPT}`,
  ),
  // "the sale was lawful", "acted lawfully", "was legally adopted"; but not "it is legal advice".
  word(
    R`${IS}\s+${ADVERBS}(?:an?\s+(?:[a-z]+ly\s+)?)?(?:legal|lawful|constitutional)(?!\s+(?:actions?|advice|aid|amendments?|analys[ei]s|basis|battles?|cases?|challenges?|claims?|costs?|counsel|definitions?|departments?|disputes?|documents?|duty|entit(?:y|ies)|fees?|fights?|guardians?|holds?|issues?|laws?|matters?|notices?|obligations?|ones?\s+(?:for|about)|opinions?|proceedings?|questions?|reasons?|requirements?|reviews?|rights?|scholars?|services?|staff|standards?|teams?|terms?|theor(?:y|ies)|work)\b)`,
  ),
  word(R`lawfully(?!\s+(?:admitted|owned|parked|present|residing)\b)`),
  word(
    R`(?:(?:acted|proceeded|voted|did\s+so|(?:was|were|been)\s+(?:all\s+)?(?:done|made))\s+legally(?!\s+(?:binding|required)\b)|(?:adopted|appointed|approved|awarded|enacted|hired|signed|sold)\s+legally(?!\s+(?:binding|required)\b)|legally\s+(?:adopted|appointed|approved|awarded|enacted|held|hired|noticed|signed|sold))`,
  ),
];
