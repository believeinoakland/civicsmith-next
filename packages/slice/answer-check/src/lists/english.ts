// The lists of words for English.

import type { WordLists } from "./lists.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");

/** One pattern of several, each beginning and ending where words do. */
const any = (...patterns: string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${patterns.join("|")})(?![\\p{L}\\p{N}])`, "gu");

const JOINING = words(`
  a an the this that these those it its itself they them their theirs he him his she her hers we us our you your yours i
  me my one ones who whom whose which what when where how why and or but nor yet as at by for from in into of off on onto
  out over to toward towards under up upon with within between among across along around about above below beside besides
  before after during until till since then than there here is are was were be been being am do does did done has have had
  having can could will would shall should may might also both each either every other others another same such too very
  just only even still again already now later next first last more most less least some any all if while though although
  however whether else instead thus far so namely including like per via`);

/** Beside those that join: common words of plain and of civic English, by which a sentence is known for English. */
const COMMON = words(`
  no not none never nothing nobody nowhere without because therefore thus so hence always often sometimes perhaps maybe
  yes well much many few several enough almost nearly quite rather ever once twice against despite except through
  throughout together apart away back down forward ahead near next new old long short high low large small big little
  great full whole half part early late recent current former final total public private open closed common general
  special main major minor certain clear free own good bad best better right wrong left different similar
  say says said state states stated tell tells told show shows shown give gives given gave make makes made take takes
  taken took get gets got go goes gone went come comes came see sees seen saw look looks find finds found read reads
  write writes written wrote hold holds held keep keeps kept put puts set sets use uses used ask asks need needs want
  wants know knows known knew mean means meant think thinks thought seem seems call calls name names list lists note
  notes work works begin begins began begun start starts end ends run runs pay pays paid spend spends spent cost costs
  buy buys bought sell sells sold send sends sent bring brings brought leave leaves let lets add adds change changes
  follow follows include includes contain contains cover covers concern concerns require requires allow allows award
  awards sign signs approve approves vote votes adopt adopts pass passes fail fails build builds built plan plans meet
  meets met file files record records report reports document documents page pages section sections source sources
  question questions answer answers fact facts figure figures amount amounts number numbers date dates day days week
  weeks month months year years time times hour hours minute minutes percent dollar dollars money fund funds budget
  budgets payment payments contract contracts contractor contractors agreement agreements amendment amendments invoice
  invoices grant grants bond bonds tax taxes fee fees rate rates project projects program programs permit permits
  license licenses inspection inspections case cases matter matters issue issues claim claims complaint complaints
  request requests response responses letter letters email emails notice notices meeting meetings hearing hearings agenda
  agendas minutes resolution resolutions ordinance ordinances law laws rule rules code codes policy policies charter
  order orders decision decisions action actions step steps city cities county counties district districts school
  schools department departments office offices officer officers official officials agency agencies board boards council
  councils commission commissions committee committees mayor manager director administrator administrators clerk attorney
  auditor chief chair member members staff employee employees resident residents person people name names party parties
  company companies vendor vendors team teams group groups street streets road roads building buildings property
  properties land house houses housing park parks water police fire public place places area areas site sites map maps
  table tables row rows column columns version versions copy copies draft drafts text word words passage passages quote
  quotes evidence finding findings conclusion conclusions cause causes reason reasons result results effect effects
  difference comparison period term terms deadline deadlines schedule delay delays completion proceed progress status
  audit audits review reviews study studies statement statements account accounts plan calculation calculations norm
  norms search searches web internet online archive data information detail details kind kinds type types level levels
  way ways thing things something anything everything someone anyone everyone line lines item items order point points
  gap gaps baseline baselines measure measures standard standards capture captures note story place earlier later longer
  shorter higher lower larger smaller greater fewer above below further following previous same available needed due
  sidewalk sidewalks repair repairs maintenance service services rent tenant tenants shelter homeless library traffic
  safety health council's january february march april may june july august september october november december monday
  tuesday wednesday thursday friday saturday sunday`);

/** Beside those that join: what a sentence that ties others together speaks of. */
const TYING = words(`
  no not i'm i'll i'd i've it's here's there's that's let's don't doesn't can't won't say says said saying state states
  stated show shows shown give gives given tell tells told read reads reading see hold holds held look looks looking
  looked find found search searched document documents record records report reports source sources team's file files
  page pages passage passages quote quotes quoted figure figures amount amounts number numbers date dates total version
  versions copy copies part parts piece pieces point points side sides rest remainder detail details list lists listed
  timeline timing order sequence table question questions answer answers asked contrast contrasts contrary comparison
  compare compares compared differ differs differing difference measured measure baseline baselines cause established
  period time day name names named called known following follow follows followed below above together taken turn turns
  turning begin begins start starts come comes came go goes end ends set sets put puts lay lays out stand stands add adds
  adding note notes noted summary short sum brief briefly full fully finally lastly similarly separately respectively
  secondly firstly second third fourth fifth moreover furthermore additionally meanwhile otherwise accordingly alike
  account accounts agree agrees disagree disagrees conflict conflicts match matches matter matters subject topic regarding concerning
  according turn way ways kind kinds thing things yes well back two`);

/** Function words of other languages that are no English word: one of them may be part of a name, two are a language. */
const ELSEWHERE = new Set(
  words(`
  el la los las del que y un una por para con se es su al lo fue esta este está están pero como más sus sobre entre
  le les des du et est une dans pour qui sur pas au aux ce cette il elle ne sont avec par nous vous mais
  der das und ist nicht von mit den dem ein eine auf für im zu sich wurde wird werden auch
  os em não uma foi ao aos pelo pela di che è sono della gli nel alla ed
  không của và là được có trong cho ang ng mga sa ay hindi si ni kay nga
  de en van het een niet zijn voor op och att det som är på og ikke av til
  nie jest się że`),
);

const COMMON_SET: ReadonlySet<string> = new Set([...JOINING, ...COMMON]);

function known(word: string): boolean {
  if (COMMON_SET.has(word)) return true;
  for (const part of word.split(/[-/'&.]/u)) {
    if (part !== word && COMMON_SET.has(part)) return true;
  }
  // The same word in another of its forms: "awarded", "signing", "clearly", "councils".
  for (const [ending, instead] of [
    ["ies", "y"],
    ["ied", "y"],
    ["ing", ""],
    ["ing", "e"],
    ["ed", ""],
    ["ed", "e"],
    ["es", ""],
    ["s", ""],
    ["ly", ""],
    ["n't", ""],
  ] as const) {
    if (word.length > ending.length + 2 && word.endsWith(ending)) {
      if (COMMON_SET.has(word.slice(0, -ending.length) + instead)) return true;
    }
  }
  return false;
}

/** How many words may follow on each other with no common word of the language among them. */
const RUN = 8;

function reads(said: readonly string[]): boolean {
  if (said.length === 0) return true;
  let count = 0;
  let without = 0;
  let foreign = 0;
  for (const word of said) {
    // No letter of another script stands in English, however alike the two look.
    if (/(?!\p{Script=Latin})\p{L}/u.test(word)) return false;
    if (ELSEWHERE.has(word)) foreign += 1;
    if (known(word)) {
      count += 1;
      without = 0;
    } else {
      without += 1;
      if (without >= RUN) return false;
    }
  }
  return foreign < 2 && count * 4 >= said.length && !(foreign === 1 && count === 0);
}

/** What a run does, as the words of a sentence would claim it. */
const DONE =
  "(?:asked|requested|sent|saved|captured|submitted|filed|added|recorded|stored|created|updated|deleted|removed|published|shared|emailed|mailed|posted|notified|contacted|scheduled|proposed|suggested|flagged|marked|uploaded|downloaded|fetched|visited|opened|checked|verified|confirmed|searched|looked|reviewed|examined|scanned|read|drafted|written|wrote|noted|logged|registered|started|begun|began|finished|completed|done|made|put|placed|taken|took|set|kept|found|gathered|collected|compiled|calculated|computed|compared|corrected|changed|edited|approved|accepted|signed|called|followed|ordered|obtained|retrieved|pulled|run|ran|told|arranged|forwarded|delivered|attached|linked|imported|exported|queued|prepared|moved|merged|cited|listed|tried)";
const DOING =
  "(?:asking|requesting|sending|saving|capturing|submitting|filing|adding|recording|storing|creating|updating|deleting|removing|publishing|sharing|emailing|posting|notifying|contacting|scheduling|proposing|fetching|opening|searching|starting|ordering|obtaining|retrieving|arranging|importing|uploading|checking|looking)";
const DO =
  "(?:ask for|request|send|save|capture|submit|file|add|record|store|create|update|delete|remove|publish|share|email|post|notify|contact|schedule|propose|fetch|open|search|start|order|obtain|retrieve|arrange|import|upload|check|look into|keep|follow up)";
const BETWEEN = "(?:(?:also|already|just|now|not|since|then|successfully|duly|recently|even|only) ){0,2}";
const SELF = "(?:the assistant|this assistant|civicsmith|the system|this run|the run|the ai|this ai)";

const PEOPLE =
  "(?:residents?|people|persons?|tenants?|renters?|homeowners?|landlords?|voters?|citizens?|households?|families|workers|employees|officers|drivers|students|teachers|parents|businesses|neighbors|neighborhoods|patients|taxpayers|immigrants|the public|the community|communities|oaklanders|contracts|contractors|projects|cases|complaints|agencies|cities|landlords)";
const OUTCOME =
  "(?:delays?|failures?|loss|losses|increase|decrease|rise|fall|decline|shortfall|overruns?|collapse|deaths?|damage|injur(?:y|ies)|problems?|closure|costs?|deterioration|displacement|crisis|deficit|backlog|disrepair)";

const HELD =
  "(?:held|found|recorded|on file|in the (?:record|files?|documents?)|available|located|listed|given|stated|shown|mentioned|known to the record)";
const THING =
  "(?:such )?(?:(?!cause\\b|verdict\\b)[\\p{L}'-]+ ){0,3}?(?:records?|documents?|contracts?|agreements?|payments?|invoices?|reports?|minutes|notices?|permits?|letters?|copy|copies|mentions?|entry|entries|evidence|sources?|figures?|amounts?|dates?|reasons?|explanations?|information|data|results?|responses?|repl(?:y|ies)|audits?|votes?|approvals?|resolutions?|ordinances?|rules?|laws?|norms?|policy|policies|meetings?|agendas?|budgets?|inspections?|passages?|statements?|calculations?|amendments?|emails?|pages?|names?|findings?|references?)";

export const ENGLISH: WordLists = {
  language: "en",
  reads,
  common: COMMON_SET,
  joining: new Set(JOINING),
  tying: new Set([...JOINING, ...TYING]),
  looking: new Set(
    words("no not none nothing found find held hold holds record records look looks looked search searches searched"),
  ),
  set: any(
    "notices? of violations?",
    "probable cause",
    "good cause",
    "just cause",
    "for cause",
    "show cause",
    "causes? of action",
    "good faith",
    "good standing",
    "good neighbor",
    "goods? and services?",
    "public goods?",
    "best available",
    "better business bureau",
    "best practices?",
    "best value",
    "strong mayor",
    "fair market",
    "right[- ]of[- ]way",
    "no later than",
    "no more than",
    "no less than",
    "no fewer than",
    "no longer than",
    "no\\.",
    "whether or not",
    "not only",
    "missing persons?",
    "due to (?:be|begin|start|end|expire|open|close|finish|meet|vote|receive|pay)",
    "contributed to the (?:campaign|fund|committee|budget|account|pension|plan)",
  ),
  act: any(
    `${SELF} (?:(?:has|have|had|is|was) )?${BETWEEN}(?:${DONE}|${DOING})`,
    `${SELF} (?:will|is going to|is about to) ${BETWEEN}${DO}`,
    `your (?:[\\p{L}-]+ ){0,3}(?:has|have) ${BETWEEN}been ${DONE}`,
    `(?:has|have) ${BETWEEN}been ${DONE} (?:[\\p{L}'-]+ ){0,4}(?:for you|on your behalf|as you asked|at your request|to your (?:record|project|team|account|list|inbox))`,
  ),
  actOfSpeaker: any(
    `(?:i|we)(?:'ve| have|'d| had) ${BETWEEN}${DONE}`,
    `(?:i|we) ${BETWEEN}${DONE}`,
    `(?:i'm|i am|we're|we are|i was|we were|i've been|i have been|we have been) ${BETWEEN}${DOING}`,
    `(?:i'll|i will|we'll|we will|i'm going to|i am going to|we are going to|let me) ${BETWEEN}${DO}`,
  ),
  actBare: any(
    `(?:has|have) ${BETWEEN}been ${DONE}`,
    `(?:is|are|was|were) (?:now|already) (?:being )?${DONE}`,
    `(?:a |an |the )?(?:requests?|pages?|copy|copies|captures?|drafts?|proposals?|notes?|questions?|messages?|emails?|letters?|searches|steps?|reminders?) (?:(?:is|are|was|were|will be) )?(?:asked for|requested|sent|saved|captured|submitted|filed|added|created|scheduled|started|proposed|made|opened|placed|queued)`,
    "^(?:asked for|requested|sent|saved|captured|submitted|filed|added|recorded|stored|created|updated|deleted|removed|published|shared|emailed|posted|notified|scheduled|proposed|done)",
    "all done",
    "task complete",
  ),
  verdict: any(
    "(?:in )?violat(?:e|es|ed|ing|ions?|ive)(?: of)?",
    "(?:il|un)lawful(?:ly|ness)?",
    "illegal(?:ly|ity)?",
    "unconstitutional(?:ly)?",
    "corrupt(?:ion|ly|ed)?",
    "frauds?",
    "fraudulent(?:ly)?",
    "defraud(?:ed|ing|s)?",
    "guilty",
    "guilt",
    "innocent",
    "liable",
    "culpable",
    "to blame",
    "at fault",
    "blameless",
    "negligen(?:t|tly|ce)",
    "misconduct",
    "malfeasance",
    "wrongdoing",
    "wrongful(?:ly)?",
    "mismanag(?:e|ed|es|ing|ement)",
    "misus(?:e|ed|es|ing)",
    "mishandl(?:e|ed|es|ing)",
    "squander(?:s|ed|ing)?",
    "botch(?:ed|es|ing)?",
    "bungl(?:e|ed|es|ing)",
    "wasted",
    "a waste",
    "embezzl(?:e|ed|ing|ement)",
    "brib(?:e|es|ed|ery|ing)",
    "kickbacks?",
    "br(?:oke|oken|eaks?|eaking) (?:the |a |its |their |his |her )?(?:law|rules?|promises?|contract|agreement)",
    "breach(?:ed|es|ing)?",
    "improper(?:ly)?",
    "impropriet(?:y|ies)",
    "inappropriate(?:ly)?",
    "unethical(?:ly)?",
    "unfair(?:ly)?",
    "unjust(?:ly|ified)?",
    "conspir(?:acy|ed|e|es|ing)",
    "collu(?:sion|ded|de|des|ding)",
    "cover(?:ed|ing)?[- ]?up",
    "lied",
    "lying",
    "liars?",
    "deceiv(?:e|ed|es|ing)",
    "deceptive(?:ly)?",
    "misle(?:d|ading|ads?)",
    "dishonest(?:y|ly)?",
    "scandal(?:s|ous)?",
    "suspicious(?:ly)?",
    "questionable",
    "troubling",
    "alarming(?:ly)?",
    "disturbing",
    "shocking(?:ly)?",
    "egregious(?:ly)?",
    "outrageous(?:ly)?",
    "unacceptabl[ey]",
    "failed to",
    "fails to",
    "failing to",
    "neglected to",
    "neglect(?:ed|ful)?",
    "should(?:n't| not)? have",
    "ought(?: not)? to have",
    "compl(?:y|ies|ied|iant|iance)(?: with)?",
    "non-?compl(?:iant|iance)",
    "behind schedule",
    "over ?budget",
    "excessive(?:ly)?",
    "unreasonabl[ey]",
    "reasonabl[ey]",
    "justified",
    "adequate(?:ly)?",
    "inadequate(?:ly)?",
    "insufficient(?:ly)?",
    "satisfactory",
    "unsatisfactory",
    "good",
    "bad",
    "badly",
    "poor(?:ly)?",
    "better",
    "worse",
    "best",
    "worst",
    "excellent",
    "terribl[ey]",
    "awful(?:ly)?",
    "impressive",
    "effective(?:ly)? (?:job|work|manag\\p{L}+|govern\\p{L}+)",
    "ineffective(?:ly)?",
    "incompetent(?:ly)?",
    "incompetence",
    "wasteful(?:ly)?",
    "reckless(?:ly)?",
    "credible",
    "untrustworthy",
    "trustworthy",
    "(?:strong|weak|solid|damning|compelling) (?:evidence|case|proof|support|indication)",
    "smoking gun",
    "red flags?",
  ),
  likelihood: any(
    "(?:most |very |more |less |highly )?(?:un)?likely",
    "likelihood",
    "probab(?:ly|le|ility)",
    "presumably",
    "apparent(?:ly)?",
    "evidently",
    "seem(?:s|ed|ingly)?",
    "appear(?:s|ed)? (?:to|that|as)",
    "suggest(?:s|ing)? (?:that|a|an|the)",
    "indicat(?:es|ing) that",
    "impl(?:ies|ying) that",
    "(?:it is|it's|this is|that is) (?:clear|obvious|certain|evident|plain)",
    "clearly",
    "obviously",
    "undoubtedly",
    "no doubt",
    "without (?:a )?doubt",
    "certainly",
    "definitely",
    "undeniabl[ey]",
    "chances? (?:are|that|of)",
    "odds",
    "must have been",
    "bound to",
    "it (?:looks|sounds) (?:like|as)",
    "looks (?:like|as if)",
  ),
  maybe: any(
    "(?:may|might|could)(?:n't| not)?(?: \\p{L}+ly)? have",
    "might",
    "possibl[ey]",
    "possibility",
    "perhaps",
    "maybe",
    "conceivabl[ey]",
    "potentially",
  ),
  supposed: any(
    "hypothes[ie]s",
    "suppos(?:e|ed|ing)",
    "assum(?:e|ing) that",
    "if",
    "whether",
    "could",
    "(?<!(?:in|of|since|by|until|on|during|last|this|early|late) )may(?! \\d)",
  ),
  significance: any(
    "significan(?:t|tly|ce)",
    "insignificant(?:ly)?",
    "statistical(?:ly)?",
    "p-values?",
    "confidence (?:interval|level)s?",
    "margins? of error",
    "correlat(?:e|ed|es|ion|ions|ing)",
    "outliers?",
    "representative of",
    "anomal(?:y|ies|ous)",
    "disproportionate(?:ly)?",
  ),
  population: any(
    `(?:most|all|every|few|many|the majority of|a majority of|a minority of|nearly all|almost all|virtually all|the average|the typical|average|typical|percent of|half of|thirds of|a third of|a quarter of|proportion of|share of)(?: of)?(?: the| its| their| our)?(?: \\p{L}+){0,2}? ${PEOPLE}`,
    `${PEOPLE} (?:tend|generally|usually|typically|often|always|never|mostly|overwhelmingly|feel|believe|want|prefer|support|oppose)`,
    "tends? to",
    "typically",
    "usually",
    "generally",
    "in general",
    "commonly",
    "routinely",
    "as a rule",
    "across the board",
    "a pattern of",
  ),
  cause: any(
    "because",
    "due to",
    "owing to",
    "thanks to",
    "on account of",
    "as a (?:direct |partial )?(?:result|consequence)(?: of)?",
    "as a (?:result|consequence)",
    "(?:has |have |had )?result(?:s|ed|ing)? (?:in|from)",
    "(?:leads?|led|leading) (?:directly |ultimately |in turn )?to",
    "stem(?:s|med|ming) from",
    "ar(?:ose|ises?|ising) from",
    "attribut(?:ed|able) to",
    "trace(?:d|able) (?:back )?to",
    "trigger(?:s|ed|ing)?",
    "brought (?:about|on)(?: by)?",
    "g(?:ave|ives|iven|iving) rise to",
    `contribut(?:e|es|ed|ing) to (?:\\p{L}+ ){0,3}?${OUTCOME}`,
    "prompted",
    "consequently",
    "therefore",
    "thus",
    "hence",
    "thereby",
    "so(?! (?:far|long|that|much|many|little|few|on|as|called|to))(?<=[,;] so)",
    "(?:that|this|which) (?:is|was) why",
    "that's why",
    "explain(?:s|ed)? (?:why|the|by)",
    "the reasons? (?:for|why|that|is|was|behind)",
    "blam(?:e|ed|es|ing) (?:for|on)",
    `(?:made|makes|making|forced|forcing|drove|driven by|driving|allowed|enabled) (?:\\p{L}+ ){0,3}?${OUTCOME}`,
    "driven by",
    "fueled by",
    "root of",
    "culprit",
  ),
  causeNamed: any("caus(?:e|es|ed|ing|al|ally|ation)"),
  causeOpen: any(
    "(?:the |a |its |any )?causes?(?: of (?:\\p{L}+ ){1,6}?)? ?(?:(?:is|was|are|were|has|have) )?(?:been )?(?:not|never)(?: yet)?(?: been)? (?:established|known|stated|determined|given|found)",
    "(?:the |a )?causes?(?: of (?:\\p{L}+ ){1,6}?)? ?(?:is |was |are |remains? )?un(?:known|determined|established|stated)",
  ),
  absence: any(
    `(?:there (?:is|are|was|were) )no(?:t any| longer any)? \\p{L}+`,
    `no ${THING}`,
    "nothing",
    "none (?:is|are|was|were|of)",
    "none",
    "nowhere",
    `(?:not|never)(?: yet| been| currently| anywhere)? ${HELD}`,
    `(?:isn't|aren't|wasn't|weren't|hasn't been|haven't been) ${HELD}`,
    "(?:does|do|did)(?: not|n't) (?:hold|contain|include|mention|say|state|show|give|name|list|have|specify|record|address|explain|appear|exist|refer)",
    "(?:has|have|had|holds?|contains?|gives?|names?|lists?|shows?|states?|mentions?|includes?|says?) no(?:ne|thing)?(?! (?:more|less|fewer|later|longer) than)",
    "(?:is|are|was|were) (?:absent|missing|lacking|silent)",
    "lack(?:s|ed|ing)?",
    "(?:could|can)(?:not| not|n't) (?:be )?(?:find|found|located|established)",
    "without any",
    "came (?:back|up) empty",
    "turned up (?:no|nothing)",
    "never (?:published|answered|replied|responded|recorded|signed|approved|adopted|filed|disclosed|reported|paid|received)",
  ),
  nowhere: any(
    "nowhere",
    "(?:does|do|did)(?: not|n't) exist",
    "never existed",
    "no such \\p{L}+ (?:exists?|existed)",
    "no \\p{L}+ (?:exists?|existed)(?: anywhere)?",
    "never (?:published|answered|replied|responded|recorded|signed|approved|adopted|filed|disclosed|reported|paid|received)",
  ),
  web: any("(?:the )?(?:open )?(?:web|internet)", "online"),
  rule: any(
    "must(?: not|n't)?",
    "shall(?: not)?",
    "may not",
    "(?:is|are|was|were|be) (?:not )?(?:legally )?(?:required|obliged|obligated|prohibited|forbidden|permitted|allowed|entitled|barred)(?: to| from| by)?",
    "requires?(?! (?:more|further) )",
    "required(?= (?:to|by|under))",
    "requirements?",
    "prohibit(?:s|ed|ing)?",
    "forbid(?:s|den)?",
    "mandat(?:e|es|ed|ory)",
    "ha(?:s|ve) (?:the|a) (?:legal )?(?:right|duty|obligation) to",
    "ha(?:s|ve) to",
    "(?:by|under|against) (?:the |state |federal |local |city |california )?(?:law|laws|statute|code|act|charter|ordinance|constitution|regulations?)",
    "(?:the |state |federal |local |city )?(?:law|statute|ordinance|charter|code|rule|regulation|constitution|policy) (?:says?|states?|provides?|gives?|sets?|allows?|lets?|bars?|bans?|limits?|calls?|applies|means?|defines?)",
    "legally",
    "exempt(?:s|ed|ion|ions)?(?: from)?",
    "deadline (?:is|was|of)",
  ),
  denies: any(
    "no",
    "not",
    "never",
    "nor",
    "none",
    "neither",
    "without",
    "unless",
    "except",
    "prohibit(?:s|ed|ing)?",
    "forbid(?:s|den)?",
    "bar(?:s|red)",
    "bans?",
    "banned",
    "cannot",
    "unlawful",
    "illegal",
    "exempt(?:s|ed|ion|ions)?",
    "\\p{L}+n't",
  ),
  forbids: any(
    "(?:shall|may|must) not",
    "mustn't",
    "prohibit(?:s|ed|ing)?",
    "forbid(?:s|den)?",
    "unlawful",
    "illegal",
    "no person (?:shall|may)",
  ),
  asks: /\?["')\]\uE000\uE001]*\s*$/u,
  wonders: /^(?:what|why|how|whether|which|who|when|where)\b(?!.*\b(?:is|was|are|were)\b)/u,
  speaksToAsker: /(?<![\p{L}\p{N}])(?:you|your)(?![\p{L}\p{N}])|^(?:find|look|check|compare|list|show|tell|see)\b/u,
};
