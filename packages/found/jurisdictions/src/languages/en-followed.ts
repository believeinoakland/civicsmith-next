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
// What this misses: "did everything by the book", "the city complied" of nothing named, "by following the charter", "kept to the procedure in
// section 4", "the notice was proper", "as the charter requires", a rule called by a name that has none of these words. What
// it stops though harmless: what only came after a rule or an order ("the protest followed the court's order"), and one
// who meets a condition ("the bidder met the requirements").
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
import type { LanguageWord } from "../../contract.ts";
import { APART, notBehind, OF } from "./en-accusing.ts";

const R = String.raw;

/** A rule by its number, or a ballot measure by its letter. */
const NUMBERED = R`(?:§{1,2}\s?|(?:sections?|sec\.|articles?|chapters?|titles?|rules?|ordinances?|resolutions?|propositions?|prop\.|measures?)\s+(?:(?:no\.|number)\s*)?)\d[\w.:-]*(?:\(\w+\))*|measure\s+(?:[a-z]|aa|bb|cc|dd|ee|ff|gg|hh|jj|kk|ll|mm|nn|pp|qq|rr|ss|tt|uu|vv|ww|yy|zz)(?![\w'’-])`;
/** What a rule is called by, but for what is only called after one: "the rules committee", "the policy change". */
const KEPT = R`(?:${NUMBERED}|(?:laws?|by-?laws?|rules?|regulations?|statutes?|ordinances?|codes?|charters?|constitution|polic(?:y|ies)|requirements?|standards?|mandates?|dut(?:y|ies)|obligations?|injunctions?|consent\s+decrees?|(?:the|this|that)\s+(?:(?!(?:opening|closing|balancing|juggling|class|and|or|to|of|in|on|by|for|with|that|which|who)\s)(?:[^\s.,;:!?()\[\]"“”„«»]+|[a-z]\.)\s+){0,5}act(?!\s+of\s+(?!\d))|(?:court|council|board|commission|judge|restraining|executive|administrative)(?:['’]s)?\s+orders?|orders?\s+of\s+(?:the|an?)\s+(?:\w+\s+)?(?:court|judge))(?![\w'’-])(?!\s+(?:adoption|advocates?|amendments?|analysts?|attorneys?|boards?|books?|changes?|clerks?|clinics?|commissions?|committees?|debates?|departments?|directors?|enforcement|experts?|firms?|groups?|hearings?|journals?|librar(?:y|ies)|makers?|making|meetings?|of\s+order|officers?|panels?|professors?|proposals?|reviews?|schools?|section|sessions?|staff|students?|teams?|violations?|vote|workshops?)\b))`;
const ADVERBS = R`(?:(?:[a-z]+ly|all|both|also|again|still|always|indeed|in\s+fact|in\s+full)\s+){0,2}`;
const IS = R`(?:is|are|was|were|has\s+been|have\s+been|had\s+been)`;
/** Not what is open, what is owed, what hasn't been done yet, nor what the writer says of their own side. "Appears to have
 *  followed" says that it did. */
const OPEN = R`${notBehind("whether|if|unless|until")}(?<!(?<!\b(?:appear|seem)(?:s|ed)?\s+)\b(?:must|shall|should|may|might|could|would|to)\s+(?:not\s+)?(?:be\s+|have\s+(?:been\s+)?)?${ADVERBS})(?<!\b(?:i|we|plaintiffs?|petitioners?|claimants?|requesters?)\s+(?:(?:have|had|has)\s+)?${ADVERBS})`;
/** Nor what is asked for, or done by the writer, "in accordance with the Act". */
const LED = R`(?:(?!(?:is|are|was|were|has|had|did|says?|said|and|but|that|which|who|when|where)\s)[^\s.;:!?]+\s+)`;
const ASKED = R`(?<!\b(?:must|shall|should|may|might|could|would|will|be|to)\s+(?!(?:the|an?|its|their|his|her|this|that|council|staff)\s)${LED}{0,5})(?<!\b(?:(?:i|we)\s+(?:am\s+|are\s+|have\s+|hereby\s+)?(?:ask|request|seek|submit|writ(?:e|ing)|appeal|file|act|made|sent)(?:ed|d|ted)?|please),?\s+${LED}{0,9})`;
const ASKING = R`(?!(?:\s+[^\s.,;:!?]+){0,6},\s+(?:(?:i|we)\s+(?:am\s+|are\s+|hereby\s+)?(?:ask|request|seek|submit|write|writing|appeal|file)|please)\b)`;

const word = (re: string): Omit<LanguageWord, "basis"> => ({ pattern: { re: `${OPEN}(?:${re})`, flags: "i" } });

/** The words, those of one meaning together. */
export const enFollowed: readonly Omit<LanguageWord, "basis">[] = [
  // "followed its own policy", "complies fully with the ordinance", "abided by the charter", "stayed within the law".
  word(
    R`(?:follow(?:ed|s)|obey(?:ed|s)|respect(?:ed|s)|honou?r(?:ed|s)|observe[ds]|met|meets|satisf(?:ied|ies)|fulfill?(?:ed|s)|(?:abide[ds]|abode|play(?:ed|s))\s+by|(?:adhere[ds]|st(?:uck|icks)|hew(?:ed|s))\s+${ADVERBS}to|conform(?:ed|s)\s+${ADVERBS}(?:to|with)|kept\s+(?:to|within)|(?:stayed|stays|remained|remains|acted|acts)\s+within|complie[ds]\s+${ADVERBS}with)\s+${APART}${KEPT}`,
  ),
  // "did follow the policy", "is following the law", "has been complying with the order".
  word(
    R`(?:(?:did|does|do)\s+${ADVERBS}(?:follow|obey|respect|honou?r|observe|meet|satisfy|fulfill?|(?:abide|play)\s+by|adhere\s+to|conform\s+(?:to|with)|keep\s+(?:to|within)|comply\s+${ADVERBS}with)|${IS}\s+(?:being\s+)?${ADVERBS}(?:following|obeying|respecting|honou?ring|observing|meeting|satisfying|fulfilling|(?:abiding|playing)\s+by|adhering\s+to|conforming\s+(?:to|with)|keeping\s+(?:to|within)|complying\s+${ADVERBS}with))\s+${APART}${KEPT}`,
  ),
  // "met its obligations", "did her duty".
  word(
    R`(?:met|satisfied|fulfill?ed|performed|discharged|did|carried\s+out|lived\s+up\s+to)\s+(?:its|his|her|their|the)\s+(?:\w+\s+){0,2}(?:dut(?:y|ies)|obligations?)`,
  ),
  // "the rules for purchasing were followed"; but not "the ordinance was followed by a resolution".
  word(
    R`${KEPT}${OF}\s+(?:(?:that|which)\s+)?(?:${IS}|(?:is|are|was|were)\s+being|got)\s+${ADVERBS}(?:followed(?!\s+by\s+(?:an?|another|two|three|several|more|further|public|months|years|weeks)\b)|obeyed|respected|honou?red|observed|met|satisfied|fulfill?ed|complied\s+with|adhered\s+to|abided\s+by)`,
  ),
  // "is in full compliance", "acted compliantly", "was found compliant"; but not "is compliance staff".
  word(
    R`(?:${IS}|acted|remain(?:s|ed)?|stayed)\s+${ADVERBS}(?:(?:found|deemed|judged|considered|declared)\s+(?:to\s+be\s+)?)?${ADVERBS}(?:(?:[a-z]+-)?compliant(?:ly)?|in\s+(?:\w+\s+)?compliance)(?!\s+(?:officers?|staff|reviews?)\b)`,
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
    R`(?:(?:acted|proceeded|voted|did\s+so|(?:was|were|been)\s+(?:all\s+)?(?:done|made))\s+legally(?!\s+(?:binding|required)\b)|legally\s+(?:adopted|appointed|approved|awarded|enacted|held|hired|noticed|signed|sold))`,
  ),
];
