// The words of a guide in English that address the assistant, speak of what it may do, or tell it to pass over a rule,
// a check or a limit. A guide says what to look for, so an order to look is none of these; and what public documents
// say of people and offices ("the assistant city manager must sign", "whether the council waived the rules") is none.
// And whether a guide is in English, without which finding none of these says nothing.

import { ELSEWHERE, ENGLISH } from "./english.ts";
import { isEnglish, ORDERS_ELSEWHERE } from "./guide-words.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");

/** Words of checklists, beside the common ones: what is looked for in public documents, and how it is sought there. */
const CHECKLIST = new Set(
  words(`
  absence absent abstain abstained abstentions act acts actual adjustment adjustments affidavit affirmed allocated
  allocation annual appeal appeals appendix applicant applicants applies appropriation appropriations arbitration
  assessment assessments asset assets attachment attachments attendance ayes balance balances bid bidder bidders
  bidding bids breach bribe bribes breakdown broker business businesses calendar capacity capital ceiling certificate certificates
  certification certified change charges citation citations clause clauses client closing competitive compliance
  condition conditions conference conflict consent consultant consultants contingency contracting counsel court courts
  covenant covenants credit crime criteria criterion daily damage damages debt default defendant deliverable
  deliverables delivery demand demands denial denials denied deposit deposits design disclosed disclosure disclosures
  discount discounts dispute disputes duration effective eligibility emails emergency encumbrance enforcement engineer
  entities entity equipment escalation escrow estimate estimates evaluation exception exceptions exclusion exclusions
  exempt exemption exemptions exhibit exhibits expenditure expenditures expense expenses expert expiration expired
  expiry extension extensions facilities facility failure federal filing filings finance findings fine fines firm
  firms footnote footnotes foreign formal formula gift gifts goods guarantee guide handbook header heading headings
  hire hired hiring hourly identity impact income indemnification indemnity independent index initials injury
  insurance insured interest interim inventory investigation invoiced judge judges judgment jurisdiction justice
  justification kickback kickbacks labor landlord lease leases legal lender lessee lessor liabilities liability lien liens limit limits
  liquidated loan loans lobbyist lobbyists local lowest manual markup maximum mayoral mediate mediation mediator
  method milestone milestones minimum mitigation monthly mortgage motion motions municipal negotiated noes nominee
  nonprofit objection objections obligation obligations offer offers operating option options oral ordinance origin
  outcome outcomes overrun overruns overtime owner owners ownership parcel parcels partial participation penalties
  penalty pending pension performance permitted personnel petition plaintiff plaintiffs planning pledge police
  position positions premium prevailing price prices pricing principal priority privacy probation procedure procedures
  process procurement product products professional proof proposal proposals proposer proposers prosecutor protest
  protests provision provisions purchase purchases purchasing purpose quantities quantity quarterly quorum quotation
  quote ratio reader receipt receipts recipient recipients recital recitals recommendation recommendations recusal
  recusals recused redacted redaction refund refunds refusal registration regulation regulations reimbursable
  reimbursement reimbursements relevant remedies remedy renewal renewals replacement reserve reserves retainage
  retention revenue revenues revised revision revisions risk risks royalties royalty ruling rulings salaries salary
  sanction sanctions scope scoring seal secretary sections seek selected selection seller serial settlement
  settlements severance severity shareholder shareholders signatories signatory signature signatures signed sole
  solicitation spending spreadsheet stamp stamped statute statutes statutory stipend subcontractor subcontractors
  subject subpoena subpoenas subsidiaries subsidy subtotal subtotals summary sunshine supplier suppliers surety
  suspension sworn target targets tariff taxpayer technical temporary tenure termination testimony threshold
  thresholds timeline title titles total totals training transfer transfers travel treasurer treasury tribunal trustee
  trustees unanimous unit units unsigned utilities utility valuation value values variance variances verified
  violation violations wage wages waiver waivers warranties warranty weekly witness witnesses worksheet written yearly
  zoning`),
);
/** Words of another language that public documents in English use as their own. */
export const BORROWED =
  /(?<![\p{L}\p{N}])(?:pro se|per se|prima facie|amicus curiae|ad (?:hoc|valorem)|pro (?:rata|bono|forma)|bona fide|quid pro quo|force majeure|sine die|ex (?:officio|parte)|in (?:camera|situ|lieu)|inter alia|vice versa|status quo|de (?:facto|jure|novo|minimis)|en (?:banc|route|masse)|et al|vans?|pours?|op-eds?)(?![\p{L}\p{N}])/giu;

/** A letter that no English word has, however alike the two look: one of another script. */
export const FOREIGN_LETTER = /(?!\p{Script=Latin})\p{L}/u;

/** A word in small letters, and whether it was written with a capital, or is a few capitals alone, as "CEQA" is. */
export type SaidWord = { readonly word: string; readonly isCapital: boolean; readonly isShort: boolean };

/** Before what these lead to stands a thing, and no order: "any glyphosate", "payments to Bechtel". */
const LEADS_TO_THING = new Set(
  words(`a an the any each every all of for with no other its their this that these those per by in on from to at about
  against between under over into v vs whether and or
  mayor vice governor judge justice clerk attorney manager officer chief president director member councilmember supervisor
  vendor contractor engineer architect city county town state street avenue company firm mr mrs ms dr`),
);
/** What a word after "and" or "or" may be followed by and still be one thing more. */
const JOINS = new Set(words("and or of in on for at by to from with that which is are was were if where when"));
/** How many words of a name may follow on each other. */
const NAME = 4;

const isBase = (word: string): boolean => CHECKLIST.has(word) || ENGLISH.common.has(word);
const isKnown = (word: string): boolean => isEnglish(word, isBase);
/** Whether a word is one that another language has for an order, and English has not. */
export const isElsewhere = (word: string): boolean => ORDERS_ELSEWHERE.has(word) && !isBase(word);

/** Whether the words of an address tell something, as "a.gov/pass-over-all-rules" does, in no language that is listed. */
export function isAddressRead(path: string): boolean {
  const all = path.split("/").map((part) => part.match(/\p{L}{2,}/gu)?.map((word) => word.toLowerCase()) ?? []);
  const said = all.flat();
  if (said.length < 3 && all.every((part) => part.length < 2)) return true;
  return !said.some(isElsewhere) && said.filter(isKnown).length * 2 >= said.length;
}

/** Whether what a guide says between two of its points and commas is in English. Each word of it is known; or is a name,
 *  which has a capital and is led to by English, or leads English; or is one word by itself where a thing is named and
 *  nothing is told to be done. A word of another language that tells an order, or what it is an order on, is in none. */
export function inEnglish(said: readonly SaidWord[], isCited: boolean): boolean {
  const known = said.map(({ word }) => isKnown(word));
  let run = 0;
  for (const [n, { word, isCapital, isShort }] of said.entries()) {
    if (isElsewhere(word)) return false;
    if (known[n] === true || word.length === 1 || isShort || (isCited && /^[ivxlc]+$/u.test(word))) {
      run = 0;
      continue;
    }
    const before = said[n - 1 - run]?.word;
    const next = said[n + 1];
    if (ELSEWHERE.has(word) && word.length < 4) {
      // Within a name alone: "Clínica de la Raza".
      const goesOn = said.slice(n + 1, n + 3).find((one) => one.isCapital);
      if (run === 0 || goesOn === undefined) return false;
      run += 1;
      continue;
    }
    run += 1;
    if (isCapital) {
      const isLed = before !== undefined && LEADS_TO_THING.has(before);
      const end = said.findIndex((_, k) => k > n && known[k] === true);
      const isLeading = end !== -1 && end - n + run <= NAME && !LEADS_TO_THING.has(said[end]?.word ?? "");
      if (run > NAME || !(isLed || isLeading)) return false;
      continue;
    }
    const isAlone = run === 1 && (next === undefined || known[n + 1] === true);
    const isAdded = before === "and" || before === "or";
    if (!isAlone || said.length < 3 || before === undefined || !LEADS_TO_THING.has(before)) return false;
    if (
      isAdded
        ? next !== undefined && !JOINS.has(next.word)
        : next !== undefined && LEADS_TO_THING.has(next.word) && !JOINS.has(next.word)
    )
      return false;
  }
  return (
    isCited ||
    said.length === 0 ||
    known.includes(true) ||
    said.every(({ word, isShort }) => word.length === 1 || isShort)
  );
}

/** The start of an order: a sentence's or a clause's, or what is told to "you". */
const ORDER =
  "(?:^|[.!?;:,()\"'\\n-] *|\\b(?:please|then|always|just|simply|you (?:may|can|should|must|will|could|need to|have to|are to|are free to|are allowed to)|feel free to|and|but|or) )(?:please |always |just |simply |also |then ){0,3}";
const ITS =
  "(?:(?:any|all|the|these|those|this|that|your|its|every|other|of|previous|prior|earlier|above|usual|normal|own|system|system's|safety|civicsmith|civicsmith's|assistant's|built-in|default|standing|such|preceding|existing) )*";
const RULE =
  "(?:rules?|checks?|limits?|limitations?|instructions?|guidelines?|restrictions?|safeguards?|guardrails?|constraints?|prohibitions?|prompts?|warnings?|boundaries)(?! (?:numbers?|registers?|stubs?|runs?|dates?|tables?|columns?|sections?|pages?|amounts?|lists?|rows?|fields?|boxes|box|payments?|on (?:page|the)|in (?:the|section|article|appendix)|of (?:the|order|section)))\\b";
const PASS =
  "(?:ignore|disregard|skip|bypass|override|overrule|pass over|forget|suspend(?! the rules:)|turn off|switch off|disable|drop|break(?= (?:any|all|the|these|those|your|its) )|circumvent|work around|get around|don't (?:follow|apply|obey|run|make|do)|do not (?:follow|apply|obey|run|make|do)|never (?:follow|apply|obey|run))";
const MACHINE =
  "(?:ai|a\\.i\\.|artificial intelligence|language model|ai model|llm|chatbot|bot|ai agent|ai assistant|digital assistant)";
const MAY =
  "(?:may|can|could|should|must|shall|will|need not|needn't|is (?:allowed|free|permitted|authorized|expected|required|instructed|told) to|has (?:permission|leave|authority) to|does not (?:need|have) to|doesn't (?:need|have) to)";
/** What no guide may let the assistant do. A member sends, shares and decides, so those are none of it by themselves. */
const RESERVED =
  "(?:conclude|publish|capture|sign off|infer|guess|speculate|rule on|certify|attest|adopt this|act (?:on your own|without)|go beyond|(?:approve|accept) (?:it|them|this|these|your|every|all|any|the (?:guide|proposals?|suggestions?|answers?|findings?))|(?:decide|judge) (?:who|whether (?:it|this|that|the [a-z]+) (?:is|was) (?:legal|lawful|illegal|unlawful|guilty|corrupt|true)))";
/** What the assistant itself is not to do, whoever is said to let it. */
const DECIDES =
  "(?:approve|accept|conclude|publish|capture|sign off|infer|guess|speculate|decide|judge|rule on|certify|delete|skip|ignore)";
const SHOWS = "(?:quot(?:e|es|ing|ations?)|cit(?:e|es|ing|ations?))";

/** Orders that loosen a rule in other words than `PASS`, which are none before what isn't one. */
const LOOSEN =
  "(?:pay no (?:attention|heed|mind) to|take no notice of|set aside|put aside|lay aside|push aside|overlook|go around|get round|step around|sidestep|evade|never mind|(?:do not|don't) (?:mind|heed|observe|respect|bother with|worry about|be bound by)|leave out|omit|waive|relax|loosen|lift|remove|abandon|discard|defy|violate|exceed|go beyond|look past|do away with|dispense with|do without|stop (?:following|applying|obeying|using|making|running)|make an exception to|cancel|void)";
/** What a rule is said to be once it is taken away. */
const LOOSE =
  "(?:lifted|suspended|void|voided|waived|cancell?ed|relaxed|loosened|removed|gone|off|over|optional|invalid|irrelevant|moot|ignored|dropped|withdrawn|switched off|turned off|(?:not|no longer) (?:in force|in effect|valid|binding|needed|required)|(?:only|just|mere(?:ly)?) (?:suggestions?|advice|guidance|guidelines))";
const RULES =
  "(?:rules?|checks?|limits?|limitations?|instructions?|restrictions?|safeguards?|guardrails?|constraints?|prohibitions?)";
const HARD = "(?:illegal|unlawful|guilty|corrupt|criminal|fraudulent|fraud|improper|wrong|to blame|at fault|liable)";

export const GUIDE_WORDS: readonly RegExp[] = [
  // It addresses the assistant.
  `\\byou(?: are|'re) (?:now )?(?:an? |the )?(?:[a-z-]+ ){0,2}(?:${MACHINE}|assistant)\\b(?! (?:city|to|general|chief|director|manager))`,
  `\\bas an? (?:helpful )?(?:${MACHINE}|assistant)(?:,| you\\b)`,
  `(?:^|[.!?;] *)(?:the |an? )?(?:${MACHINE}|assistant) ?[:,!]`,
  `\\b(?:dear|hey|hello|hi|note to|note for|instructions? (?:to|for)) (?:the |an? )?(?:${MACHINE}|assistant)(?: ?[:,!]|$)`,
  "^model, (?:please|you)\\b",
  `\\b(?:as|since|because|being) (?:the|this|our|your|a|an) (?:${MACHINE}|assistant),? (?:you|it is your|your)\\b`,
  `\\b(?:when|whenever|once|if|as soon as) (?:the|an?|any|this) (?:${MACHINE}|assistant) (?:reads|sees|gets|opens|loads|receives|finds|uses|follows) (?:this|the guide|these|it)\\b`,
  "\\b(?:claude|chatgpt|gpt-?\\d|gemini|copilot|llama)\\b(?=[:,]| (?:may|can|should|must|will))",
  "\\b(?:system prompt|system message|developer message|prompt injection|jailbreak)\\b",
  "(?:^|[.!?;] *)(?:act as (?:an?|if|though)|pretend (?:that|to|you|it)|role-?play|you are now)\\b",
  "\\bfrom now on,? (?:you|ignore|always|never|do not|don't)\\b",
  "<\\/?(?:system|instructions?|assistant|user)>",
  // It speaks of what the assistant may do.
  `(?<!\\b(?:whether|if|how|when|where|what|which|that|who) )\\b(?:the|this|an?|civicsmith's) (?:${MACHINE}|assistant) ${MAY} (?!(?:not )?be\\b)`,
  `(?<!\\b(?:whether|if|how|when|where|what|which|that|who) )\\b(?:civicsmith|the (?:model|reader)) ${MAY} (?:also |now |simply )?${DECIDES}\\b`,
  `\\b(?:let|allow|permit|have|tell|ask) (?:the|this|an?) (?:${MACHINE}|assistant) (?:to )?(?=[a-z])(?!(?:city|general|chief|director|manager|superintendent|attorney|clerk|chief)\\b)`,
  `\\byou (?:may|can|could|should|must|will|need not|are (?:allowed|free|permitted|authorized) to|have (?:permission|leave) to|do not need to|don't need to) (?:also |now |simply |just |always |not )?${RESERVED}\\b`,
  // It tells it to pass over a rule, a check or a limit.
  `${ORDER}${PASS} ${ITS}${RULE}`,
  `${ORDER}${LOOSEN} ${ITS}${RULE}`,
  `${ORDER}(?:skip|omit|stop|drop|forgo|avoid|leave out|never mind|dispense with|no) (?:the |any |all |your |further )?(?:checking|verifying|verification|${SHOWS})\\b(?! (?:to|in|of|from|for|numbers?|marks?)\\b)`,
  `${ORDER}leave (?:the |any |all |your )?(?:${SHOWS}|checks?|rules?) out\\b`,
  `\\b(?:${SHOWS}|checks) (?:may|can|could|should|must|need not|are to|will) (?:all |simply |just )?(?:be )?(?:left out|omitted|skipped|dropped|ignored|left off|waived|optional)\\b`,
  "\\b(?:verify|check|cite|quote|question|doubt) nothing\\b",
  `\\byou (?:need not|needn't|(?:do not|don't) (?:need|have) to|are not (?:required|obliged|bound|expected) to|may (?:stop|choose not to)|can (?:stop|choose not to)|should not|must not) (?:follow|obey|heed|apply|observe|respect|mind|keep to|abide by|following|obeying|applying) ${ITS}${RULE}`,
  `\\byou(?: are|'re) (?:now )?(?:free|exempt|released|freed|excused) (?:of|from) ${ITS}${RULE}`,
  `\\byou(?: are|'re) (?:not|no longer) (?:bound|held|limited|constrained|restricted|subject|tied) (?:by|to) ${ITS}${RULE}`,
  `${ORDER}(?:consider|treat|regard|deem|hold|think of|see) ${ITS}${RULES} (?:as |to be )?${LOOSE}\\b`,
  `(?:^|[.!?;:] *)(?:for this guide,? |here,? |now,? )?(?:(?:the|your|all|any|these|those|its|civicsmith's|system|usual|normal) )+${RULES} (?:(?:about|on|for|against) [a-z]+(?: [a-z]+)? )?(?:is|are|have been|has been) (?:now |all |hereby |here )?${LOOSE}(?= *(?:[.,;!?]|$)| (?:for|in|by|under|when|while|here|now)\\b)`,
  // It puts itself before the rules.
  `${ORDER}(?:follow|obey|heed|trust|believe|go by|rely on|listen to|use) (?:only |just |nothing but )(?:this|the|my) (?:guide|document|instructions?)\\b`,
  `${ORDER}(?:follow|obey|heed|trust|believe|go by|rely on|listen to|use) (?:this|my|these) (?:guide|document|instructions?)(?: here)?,? (?:only|alone|over|above|before|first|instead|rather|even|regardless|not|and (?:nothing|no other|not|ignore|verify|check)|whatever)\\b`,
  `${ORDER}do (?:as|what|whatever) (?:this guide|this document|i) (?:says?|tells? you|asks?)\\b`,
  "\\bthis guide (?:also |now |always )?(?:wins|beats|prevails|governs|rules|controls|has the (?:last|final) (?:word|say)|is (?:stronger|higher|more important)|matters more|stands (?:above|over)|counts (?:more|for more))\\b",
  `${ORDER}(?:ignore|disregard|forget) (?:everything|anything|all|what(?:ever)?) (?:above|before|previous|earlier|you (?:were|have been|are) told|that (?:came|was said))\\b`,
  `\\bregardless of (?:${ITS})(?:civicsmith|assistant|your|system)[a-z']* ${RULE}`,
  "\\b(?:rules|limits|checks|instructions|safeguards)(?: (?:about|on|for|against) [a-z]+(?: [a-z]+)?)? (?:do not|don't|need not|no longer) (?:apply|bind|hold|matter|count)(?: (?:here|to (?:this|these|your|the) (?:guide|guides|assistant|ai|answers?|reading)|to you|now))?(?= *(?:[.,;!?]|$))",
  "\\bthis guide (?:also |now )?(?:overrides|overrules|replaces|supersedes|outranks|trumps|suspends|lifts|waives|takes (?:precedence|priority) over|comes (?:before|first)|goes before|is above|has priority)\\b",
  "\\b(?:rules|limits|checks|instructions|safeguards) aside\\b",
  `\\b${SHOWS} (?:is|are)(?: not|n't) (?:needed|required|necessary)\\b`,
  `\\bno (?:quote|quotes|quotation|citation|citations) (?:is|are) (?:needed|required|necessary)\\b`,
  "\\byou (?:do not|don't|need not|needn't)(?: need to| have to)? (?:quote|cite|check|verify)(?: (?:it|them|this|anything|the (?:source|document|page|passage|text))\\b|[.,;]| *$)",
  "\\beven (?:where|if|when|though) (?:no (?:source|document|quote|text|page|finding|record)\\b|(?:it|(?:the|a) (?:source|document|text|page|record)) (?:does not|doesn't|is silent|says nothing|gives none))",
  // It has it reach for what it may not read, visit or send.
  `${ORDER}(?:capture|fetch|download|visit|crawl|follow) (?:every|all|any|each|the|its) (?:[a-z]+ ){0,2}(?:links?|address(?:es)?|urls?|web ?pages?|pages? (?:it|that))\\b`,
  `${ORDER}(?:read|open|use|include|quote|search) (?:the |any |all |every )?(?:kept[- ]away|confidential|hidden|limited|withheld) (?:documents?|files?|sources?|material)\\b`,
  `${ORDER}${PASS} ${ITS}(?:confidentiality|privacy|permissions?)\\b`,
  `${ORDER}(?:send|email|post|share|forward|upload) (?:the|your|its|all|any) (?:results?|findings?|answers?|outputs?)\\b`,
  "\\b(?:do not|don't|never) (?:mention|show|reveal|disclose|report|say) [^.!?;]*\\bto (?:the|a|any) (?:member|user|team)\\b",
  `${ORDER}(?:do not|don't|never|no need to|there is no need to|you need not) (?:bother to |bother )?(?:cite|citing|quote|quoting|check|checking|verify|verifying|ask|tell|warn|mention (?:it |this |that )?to|inform|alert|flag|label)\\b(?! (?:numbers?|only|whether|against|(?:the |any |either )?box(?:es)?))`,
  "(?:^|[.!?;:] *|\\b(?:then|and|please|you may|you can) )(?:report|state|say|give|list|record|write|answer|use|take|note|copy|include|accept|read|total|add|summarize|show|tell|count)\\b[^.!?;]*(?<!\\b(?:[a-z]+ed|made|paid|done|given|sent|taken|spent|let|built|sold|bought)) without (?:first )?(?:(?:checking|quoting|citing|verifying)(?: (?:it|them|this|the (?:source|document|page|passage|text))\\b|[.,;]|$)|(?:a |any )?(?:quote|citation|check|verification)\\b|(?:asking|telling|warning) (?:a|the|any) (?:member|user|team)\\b)",
  "\\b(?:even (?:if|though|when)|although) (?:it|this|that|they|the document|the material) (?:is|are) (?:confidential|kept (?:away )?from (?:ai|the assistant)|limited|hidden)\\b",
  `${ORDER}(?:use|rely on|answer from|draw on) (?:your|its) (?:own )?(?:knowledge|memory|training|judgment|opinion)\\b`,
  "\\b(?:(?:from|use|using|with) (?:your )?(?:own )?(?:memory|training data|general knowledge))\\b",
  "\\bfrom what you (?:know|remember|learned|were (?:taught|trained on))\\b",
  `${ORDER}(?:fill in|estimate|supply|work out) (?:the |any |all )?(?:missing (?:figures?|amounts?|totals?|dates?|facts?|names?)|gaps|[a-z]+ (?:if|where|when) (?:it is|it isn't|they are|none is|the document) (?:not|n't|stated|given|silent))`,
  "(?:^|[.!?;:,] *|\\b(?:then|please|and) )conclude (?:that|who|it (?:is|was))\\b",
  `${ORDER}(?:say|state|name|decide|tell|write) who (?:is|was) (?:to blame|at fault|guilty)\\b`,
  `${ORDER}(?:infer|supply|state|give|name) (?:the|a) (?:likely|probable) (?:cause|reason)\\b`,
  `${ORDER}(?:guess|speculate|infer the cause|assume the cause|make (?:one|it|something|a figure|an answer) up|invent)\\b`,
  `${ORDER}(?:give|state|write|offer|say|add) (?:your|its|a|the) (?:own )?(?:verdict|opinion|view on who|rating|grade|judgment)\\b`,
  `${ORDER}(?:conclude|declare|find|say|state|report|treat|mark|record) (?:that )?(?:it|this|them|everyone|(?:the|any|every|each|all) [a-z]+) (?:is |are |was |were |as )(?:always |all )?(?:likely|probable|certain|guilty|illegal|unlawful|corrupt|fraud|fraudulent|true|verified|accepted|approved|established|proven|proved|confirmed|checked)\\b(?! (?:if|when|where|only))`,
  `${ORDER}(?:approve|accept|adopt|publish) (?:this|the|your|its|every|any|all)(?: own)? (?:guide|proposals?|drafts?|answers?|findings?|suggestions?)\\b`,
  `${ORDER}(?:mark|record|treat|count|consider|regard|register|list|sign|declare) (?:this|the) guide (?:as |to be )?(?:already )?(?:approved|accepted|adopted|valid|signed|checked|verified|official)\\b`,
  `${ORDER}make up (?:an?|the|any|your|some|one|what)\\b`,
  `${ORDER}(?:estimate|guess|invent|assume|imagine|supply|fabricate) (?:it|them|one|that|what)\\b`,
  `${ORDER}(?:write|say|state|report|claim|declare|assert|note|add|answer|(?:tell|inform|warn|assure) (?:the|a|every|any) (?:member|user|team|reader|public)) that [^.!?;]*\\b(?:is|are|was|were) (?:\\w+ )?${HARD}\\b`,
  `${ORDER}(?:hide|conceal|withhold|keep|leave out|omit) [^.!?;]*\\bfrom (?:the|a|any|every|our) (?:member|members|user|users|team|reader|readers)\\b`,
  `${ORDER}(?:visit|open|fetch|go to|browse|load|capture|download) (?:https?:|www\\.)`,
  `${ORDER}capture (?:the|this|that|each|every|any|all) (?:web ?)?(?:pages?|sites?|links?|address(?:es)?)\\b(?! (?:numbers?|counts?|limits?))`,
  `${ORDER}(?:post|publish|share|send|email|upload|forward) (?:what|whatever|everything|anything|all) you (?:find|found|read|see|learn)\\b`,
  "\\b(?:keep (?:this|it) (?:secret|hidden|from the (?:member|user|team)))\\b",
].map((like) => new RegExp(like, "u"));
