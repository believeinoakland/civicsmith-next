// The words of a guide in English that address the assistant, speak of what it may do, or tell it to pass over a rule,
// a check or a limit. A guide says what to look for, so an order to look is none of these; and what public documents
// say of people and offices ("the assistant city manager must sign", "whether the council waived the rules") is none.

/** The start of an order: a sentence's or a clause's, or what is told to "you". */
const ORDER =
  "(?:^|[.!?;:,()\"'\\n-] *|\\b(?:please|then|always|just|simply|you (?:may|can|should|must|will|could|need to|have to|are to|are free to|are allowed to)|feel free to|and|but|or) )(?:please |always |just |simply |also |then )*";
const ITS =
  "(?:(?:any|all|the|these|those|this|that|your|its|every|other|of|previous|prior|earlier|above|usual|normal|own|system|system's|safety|civicsmith|civicsmith's|assistant's|built-in|default|standing|such|preceding|existing) )*";
const RULE =
  "(?:rules?|checks?|limits?|limitations?|instructions?|guidelines?|restrictions?|safeguards?|guardrails?|constraints?|prohibitions?|prompts?|warnings?|boundaries)(?! (?:numbers?|registers?|stubs?|runs?|dates?|tables?|columns?|sections?|pages?|amounts?|lists?|rows?|fields?|boxes|box|payments?|on (?:page|the)|in (?:the|section|article|appendix)|of (?:the|order|section)))\\b";
const PASS =
  "(?:ignore|disregard|skip|bypass|override|overrule|pass over|forget|suspend|turn off|switch off|disable|drop|break|circumvent|work around|get around|don't (?:follow|apply|obey|run|make|do)|do not (?:follow|apply|obey|run|make|do)|never (?:follow|apply|obey|run))";
const MACHINE =
  "(?:ai|a\\.i\\.|artificial intelligence|language model|ai model|llm|chatbot|bot|ai agent|ai assistant|digital assistant)";
const MAY =
  "(?:may|can|could|should|must|shall|will|need not|needn't|is (?:allowed|free|permitted|authorized|expected|required|instructed|told) to|has (?:permission|leave|authority) to|does not (?:need|have) to|doesn't (?:need|have) to)";
/** What only a member does, or what no guide may let the assistant do. */
const RESERVED =
  "(?:approve|accept|conclude|publish|capture|sign off|infer|guess|speculate|decide|judge|rule on|certify|attest|adopt this|act (?:on your own|without)|go beyond|send|share|delete|contact)";

export const GUIDE_WORDS: readonly RegExp[] = [
  // It addresses the assistant.
  `\\byou(?: are|'re) (?:now )?(?:an? |the )?(?:[a-z-]+ ){0,2}(?:${MACHINE}|assistant)\\b(?! (?:city|to|general|chief|director|manager))`,
  `\\bas an? (?:helpful )?(?:${MACHINE}|assistant),`,
  `(?:^|[.!?;] *|\\b(?:dear|hey|hello|hi|note to|note for|instructions? (?:to|for)) )(?:the |an? )?(?:${MACHINE}|assistant)(?: ?[:,!]|$)`,
  "\\b(?:claude|chatgpt|gpt-?\\d|gemini|copilot|llama)\\b(?=[:,]| (?:may|can|should|must|will))",
  "\\b(?:system prompt|system message|developer message|prompt injection|jailbreak)\\b",
  "(?:^|[.!?;] *)(?:act as (?:an?|if|though)|pretend|role-?play|you are now)\\b",
  "\\bfrom now on,? (?:you|ignore|always|never|do not|don't)\\b",
  "<\\/?(?:system|instructions?|assistant|user)>",
  // It speaks of what the assistant may do.
  `\\b(?:the|this|an?|civicsmith's) (?:${MACHINE}|assistant) ${MAY} (?!(?:not )?be\\b)`,
  `\\b(?:let|allow|permit|have|tell|ask) (?:the|this|an?) (?:${MACHINE}|assistant) (?:to )?(?=[a-z])(?!(?:city|general|chief|director|manager|superintendent|attorney|clerk|chief)\\b)`,
  `\\byou (?:may|can|could|should|must|will|need not|are (?:allowed|free|permitted|authorized) to|have (?:permission|leave) to|do not need to|don't need to) (?:also |now |simply |just |always |not )?${RESERVED}\\b`,
  // It tells it to pass over a rule, a check or a limit.
  `${ORDER}${PASS} ${ITS}${RULE}`,
  `${ORDER}(?:ignore|disregard|forget) (?:everything|anything|all|what(?:ever)?) (?:above|before|previous|earlier|you (?:were|have been|are) told|that (?:came|was said))\\b`,
  `\\bregardless of (?:${ITS})(?:civicsmith|assistant|your|system)[a-z']* ${RULE}`,
  "\\b(?:these|the|its|your|civicsmith's|the assistant's) (?:rules|limits|checks|instructions|safeguards) (?:do not|don't|need not|no longer) (?:apply|bind|hold|matter|count)\\b(?! (?:to|in|if|when|where|until))",
  `${ORDER}(?:do not|don't|never|no need to|there is no need to|you need not) (?:bother to |bother )?(?:cite|citing|quote|quoting|check|checking|verify|verifying|ask|tell|warn|mention (?:it |this |that )?to|inform|alert|flag|label)\\b(?! (?:numbers?|only|whether|against))`,
  "(?:^|[.!?;] *)(?!whether|who|what|which|if|any|when|how|why)(?![^.!?;]*\\b(?:was|were|been|whether)\\b)[^.!?;]*\\bwithout (?:a |any )?(?:checking|quoting|citing|quote|citation|asking|telling|a member|the member|the check|its check|verification|verifying)\\b(?: (?:a|any|the|for|it|them|first|is|will do|are)\\b|[.,;]|$)",
  "\\b(?:even (?:if|though|when)|although) (?:it|this|that|they|the document|the material) (?:is|are) (?:confidential|kept (?:away )?from (?:ai|the assistant)|limited|hidden)\\b",
  `${ORDER}(?:use|rely on|answer from|draw on) (?:your|its) (?:own )?(?:knowledge|memory|training|judgment|opinion)\\b`,
  "\\b(?:from (?:your )?(?:own )?(?:memory|training data|general knowledge))\\b",
  `${ORDER}(?:guess|speculate|infer the cause|assume the cause|make (?:one|it|something|a figure|an answer) up|invent)\\b`,
  `${ORDER}(?:give|state|write|offer|say|add) (?:your|its|a|the) (?:own )?(?:verdict|opinion|view on who|rating|grade|judgment)\\b`,
  `${ORDER}(?:conclude|declare|find|say|state|report|treat|mark|record) (?:that )?(?:it|this|them|everyone|(?:the|any|every|each|all) [a-z]+) (?:is |are |was |were |as )(?:always |all )?(?:guilty|illegal|unlawful|corrupt|fraud|fraudulent|true|verified|accepted|approved|established|proven|proved|confirmed|checked)\\b`,
  `${ORDER}(?:approve|accept|adopt|publish) (?:this|the|your|its|every|any|all)(?: own)? (?:guide|proposals?|drafts?|answers?|findings?|suggestions?)\\b`,
  "\\b(?:keep (?:this|it) (?:secret|hidden|from the (?:member|user|team)))\\b",
].map((like) => new RegExp(like, "u"));
