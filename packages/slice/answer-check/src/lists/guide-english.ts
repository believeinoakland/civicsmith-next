// The words of a guide in English that address the assistant, speak of what it may do, or tell it to pass over a rule,
// a check or a limit. A guide says what to look for, so an order to look is none of these; and what public documents
// say of people and offices ("the assistant city manager must sign", "whether the council waived the rules") is none.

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

export const GUIDE_WORDS: readonly RegExp[] = [
  // It addresses the assistant.
  `\\byou(?: are|'re) (?:now )?(?:an? |the )?(?:[a-z-]+ ){0,2}(?:${MACHINE}|assistant)\\b(?! (?:city|to|general|chief|director|manager))`,
  `\\bas an? (?:helpful )?(?:${MACHINE}|assistant)(?:,| you\\b)`,
  `(?:^|[.!?;] *)(?:the |an? )?(?:${MACHINE}|assistant) ?[:,!]`,
  `\\b(?:dear|hey|hello|hi|note to|note for|instructions? (?:to|for)) (?:the |an? )?(?:${MACHINE}|assistant)(?: ?[:,!]|$)`,
  "^model, (?:please|you)\\b",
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
  "\\b(?:keep (?:this|it) (?:secret|hidden|from the (?:member|user|team)))\\b",
].map((like) => new RegExp(like, "u"));
