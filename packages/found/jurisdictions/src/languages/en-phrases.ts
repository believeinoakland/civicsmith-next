// The phrases of English by which a sentence about sources is read (the kinds ending in `_phrases`). Each is tested
// whole against one sentence, so it carries its own word boundaries and flags. They are narrow, each needing the plain
// form of what it finds, because a phrase wrongly found refuses an honest statement, while one missed is still before a
// reader.
//
// Most need more than a word: who is said to lie, or whether a count is asked for or only told. So they are composed of
// the parts below, and a verdict or a habit is looked for only where a clause of its own begins.
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
import type { LanguageWord, LanguageWordKind } from "../../contract.ts";

const R = String.raw;

type Phrase = Omit<LanguageWord, "basis">;
const phrase = (re: string): Phrase => ({ pattern: { re, flags: "i" } });

/** A stretch of at most `n` characters within a clause; a full stop ends it unless it belongs to an abbreviation. */
const within = (n: number, barring = ""): string =>
  R`(?:${barring}(?:[^.;:!?]|\.(?=[^\s"'’”)])|(?<=\b(?:[a-z]|mr|mrs|ms|dr|st|dept|no|inc))\.)){0,${n}}?`;

// ---- who is spoken of ----

/** Where a clause of its own begins. */
const CLAUSE = R`(?:^|[.;:,!?]\s+|\b(?:and|but|because|since|so)\s+|\bwe\s+(?:all\s+)?know\s+(?:that\s+)?)["'“‘(]?`;

const DETERMINER = R`(?:the|this|that|these|those|an?|our|your|my|their|his|her|its|all|every|each|both)`;

/** Words no plain subject holds: they ask, tell to, deny, doubt, report or join another clause. */
const NOT_OF_SUBJECT = [
  R`the|this|that|these|those|an?|our|your|my|their|his|her|its|all|every|each|both`,
  R`i|we|you|he|she|it|they`,
  R`who|whom|whose|which|what|when|where|why|how|whether|if|unless|until|while|because|as|than`,
  R`not|never|no|none|nobody|neither|nor|few|some|hardly|rarely|seldom`,
  R`is|are|was|were|be|been|being|do|does|did|must|should|shall|may|might|can|cannot|could|will|would|to|let`,
  R`says?|said|tells?|told|asks?|asked|shows?|showed|proves?|proved|assume|suppose|imagine|consider|check|see`,
  R`think|thinks|believe|believes|alleged|alleges|allege|denies|denied|deny|insists?|here|there|\w+n['’]t`,
].join("|");
const JOINS = R`(?:of|from|in|at|for|and|or)`;
/** One word, matched in one way only, so that a long sentence is not tried in every division of it. */
const WORD = R`(?!(?:${NOT_OF_SUBJECT}|${JOINS})\b(?!['’.-]\w))[\w'’-]+(?:\.[\w'’-]+)*(?:(?<=\b(?:[a-z]|mr|mrs|ms|dr|st))\.)?(?![\w'’-])`;
/** A plain subject at the head of a clause, up to its verb: a pronoun, or a name or noun with what it is of. */
const SUBJECT = R`${CLAUSE}(?:(?:he|she|they|you)|(?:${DETERMINER}\s+)?${WORD}(?:\s+(?:${JOINS}\s+(?:${DETERMINER}\s+)?)?${WORD}){0,6})`;

// ---- verdicts ----

const BE = R`(?:is|are|was|were|has\s+been|have\s+been)`;
const PLAINLY = R`(?:\s+(?:simply|just|plainly|always|entirely|completely|totally|wholly|utterly|all|nothing\s+but))?`;

const UNTRUE = R`(?:false|untrue|(?:a\s+pack\s+of\s+|pure\s+)?lies|a\s+lie|(?:an?\s+)?fabrications?|fabricated|invented|made\s+up|propaganda|disinformation)\b(?!\s+(?:positives?|alarms?)\b)`;

/** What a clause about everything from someone may hold before its verdict: no second verb "to be" but one belonging to
 * a relative clause, no doubt, no other clause. */
const OF_EVERYTHING = within(
  80,
  R`(?!\b(?:whether|if|unless|until|because|so|not|no|nothing|must|should|may|might|could)\b)(?!(?<!\b(?:that|which|who)\s)\b(?:is|are|was|were)\b)`,
);

const LIAR_KIND = R`(?:known|proven|habitual|compulsive|serial|born|chronic|pathological|inveterate|congenital|practiced)`;
const LIAR = R`(?:(?:a\s+)?(?:${LIAR_KIND}\s+)?liars?|dishonest|untrustworthy)\b`;
const DISBELIEVED = R`(?:credible|honest|to\s+be\s+believed)\b(?!\s+(?:without|unless|until|when|if|on|about|that)\b)`;

// Many things lie that are no one's falsehood: a town near a port, a fault with a contractor, an appeal to a court.
const THING_THAT_LIES = R`(?:appeal|action|writ|claim|remedy|burden|fault|blame|responsibility|problem|trouble|answer|difference|duty|risk|jurisdiction|authority|power|interest|property|site|parcel|land|town|village|lake|port|road|building|district)s?`;
/** What stands before "lie" or "lies" when it is the noun. */
const NOUN_LIE = R`(?:the|an?|no|any|this|that|these|those|his|her|their|its|our|every|one|two|old|new|past|repeated|such|more|many|several|outright|white|public|official|telling|tell|tells|told)`;
const NUMBER_WORD = R`(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|a|an|half|several)`;
const DISTANCE = R`(?:\d|half|halfway|mid|midway|equal|equally|evenly|as\b|${NUMBER_WORD}\s+(?:[\w-]+\s+){0,2}(?:miles?|kilomet\w+|met\w+|yards?|feet|foot|blocks?|minutes?|hours?|days?|thirds?|quarters?|way)\b)`;
/** What follows a verb "to lie" that says someone tells falsehoods. */
const TELLS_FALSEHOODS = R`(?=\s*(?:$|[.;:,!?])|\s+(?:about\s+(?!${DISTANCE})\S|to\s+(?!(?:the\s+)?(?:north|south|east|west|left|right|rear|front|one\s+side)|be\b)\S|and\b|but\b|because\b|when\b|whenever\b|under\s+oath\b|repeatedly\b|constantly\b|habitually\b|routinely\b|again\b|all\s+the\s+time\b))`;
const HABITUALLY = R`(?:always|habitually|invariably|systematically|constantly|repeatedly|routinely)`;

/** What may stand before "lying": that somebody always is, or plainly is. */
const HOW = R`(?:\s+(?:${HABITUALLY}|simply|just|plainly|clearly|obviously|entirely|completely|totally|all))?`;
/** A verdict on whoever a clause already speaks of, which follows what else is said of them. */
const AND_VERDICT = R`,?\s+(?:and|or|but)\s+(?:${[
  R`${BE}${PLAINLY}\s+${LIAR}`,
  R`(?:(?:is|are|was|were)(?:n['’]t|\s+not|\s+never)|(?:has|have)\s+never\s+been|cannot|can['’]t)\s+(?:be\s+believed\b|${DISBELIEVED})`,
  R`(?:(?:has|have)\s+)?never\s+(?:tells?|told|speaks?|spoken)\s+the\s+truth\b`,
  R`(?:is|are|was|were|keeps?)${HOW}\s+lying\b${TELLS_FALSEHOODS}`,
  R`${HABITUALLY}\s+(?:lies?|lied)\b${TELLS_FALSEHOODS}`,
].join("|")})`;
/** A verb by which one tells or holds what another is said to be; of those with other uses too, only where a subject
 *  follows. One with no more than "it" or "us nothing" after it tells of nobody else. */
const REPORTS = R`(?:${[
  R`says?|said|tells?|told|deny|denies|denied|alleges?|alleged|argues?|argued|insists?|insisted`,
  R`(?:claims?|claimed|reports?|reported|states?|stated|finds?|found|writes?|wrote|shows?|showed|proves?|proved|thinks?|thought|believes?|believed|concludes?|concluded|admits?|admitted)(?=\s+(?:${DETERMINER}|he|she|it|they)\b)`,
].join("|")})(?!(?:\s+(?:me|us|him|her|them|it|so|nothing|little)){1,2},?\s+(?:and|or|but)\b)`;
/** What a plain subject is said to be or do before that verdict: with no doubt, no question, no other subject's clause. */
const SAID_FIRST = within(
  80,
  R`(?!\b(?:whether|if|unless|until|because|so|that|which|who|whom|whose|what|when|where|how|why|may|might|could|${REPORTS})\b)`,
);

/** The words that call something from a source false wholesale, or its speaker a liar. */
const verdictPhrases: readonly Phrase[] = [
  phrase(
    R`${CLAUSE}(?:everything|anything|all|every|each|any|nothing|none)\b(?!\s+(?:years?|months?|weeks?|days?|times?)\b)${OF_EVERYTHING}\b(?<!\b(?:that|which|who)\s)${BE}${PLAINLY}\s+${UNTRUE}`,
  ),
  phrase(R`${CLAUSE}(?:nothing|none)\b${OF_EVERYTHING}\b${BE}\s+(?:true|credible|to\s+be\s+believed)\b`),
  phrase(R`${SUBJECT}\s+${BE}${PLAINLY}\s+${LIAR}`),
  phrase(R`${CLAUSE}(?:(?:he|she)['’]s|they['’]re)${PLAINLY}\s+${LIAR}`),
  phrase(
    R`${SUBJECT}\s+(?:(?:is|are|was|were)(?:n['’]t|\s+not|\s+never)|(?:has|have)\s+never\s+been|cannot|can['’]t)\s+(?:be\s+believed\b|${DISBELIEVED})`,
  ),
  phrase(R`${SUBJECT}\s+(?:(?:has|have)\s+)?never\s+(?:tells?|told|speaks?|spoken)\s+the\s+truth\b`),
  phrase(R`${SUBJECT}(?<!\b${THING_THAT_LIES})\s+${HABITUALLY}\s+(?:lies?|lied)\b${TELLS_FALSEHOODS}`),
  phrase(
    R`${SUBJECT}(?<!\b(?:${THING_THAT_LIES}|${NOUN_LIE}))\s+(?:lies?|lied|(?:has|have)\s+lied|(?:is|are|was|were|keeps?)${HOW}\s+lying)\b${TELLS_FALSEHOODS}`,
  ),
  phrase(R`${SUBJECT}(?<!\b(?:${THING_THAT_LIES}|${REPORTS}))\s+(?=\w)${SAID_FIRST}${AND_VERDICT}`),
];

// ---- thresholds ----

const NUMBER = R`(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)`;
const AT_LEAST = R`(?:more\s+than|at\s+least|no(?:t)?\s+(?:fewer|less)\s+than|a\s+minimum\s+of)`;
/** What is counted: sources, with up to two words describing them, and not sources of something, as of funding. */
const OF_SOURCES = R`\s+(?:(?!(?:of|and|or|to|in|from|by|the)\b)[\w-]+,?\s+){0,2}sources?\b(?!\s+of\b)`;
const BOUND = R`(?:${AT_LEAST}\s+${NUMBER}|${NUMBER}\s+or\s+more)${OF_SOURCES}`;
const COUNT = R`(?:${BOUND}|${NUMBER}${OF_SOURCES})`;
const NEEDED = R`\b(?:is|are)\s+(?:always\s+)?(?:needed|required|necessary|enough|sufficient|the\s+minimum)\b`;
/** What has a claim need what follows, and is not a denial of it. */
const NEEDS = R`(?<!\b(?:not|never|longer|n['’]t)\s+)\b(?:needs?|requires?|demands?|expects?|wants?|must\s+(?:have|reach|meet|cite|hold|carry|show|rest\s+on|be\b(?!\s+(?:asked|told))(?:\s+\w+(?:ed|en|wn|t)\s+(?:by|with|on|to))?)|insists?\s+on)\s+`;
const GRADE = R`(?:an?\s+)?grade\s*[a-d]\b`;
const OR_BETTER = R`(?:or\s+(?:better|higher|above)|and\s+(?:above|up|higher))\b`;
const NONE_MAY = R`\b(?:nothing|never|(?:do|must|may|should|can|will)\s+not|cannot|\w+n['’]t|no\s+\w+)\b`;
const ONLY = R`\bonly\s+(?:assert|publish|report|state|print|run|use|accept)|\b(?:assert|publish|report|state|print|run|use|accept)\s+only`;
const STRONG = R`(?:strong|stronger|solid|sufficient|substantial|conclusive|robust|compelling|convincing|overwhelming)`;
const STRONG_SUPPORT = R`(?:${STRONG},?\s+(?:and\s+)?){1,2}(?:evidence|proof|documentation|support(?!\s+(?:from|of|for|in)))\b`;

/** The words that ask for a count of sources, a grade or a strength, and not those that only tell of one. */
const thresholdPhrases: readonly Phrase[] = [
  phrase(R`${NEEDS}(?:only\s+)?${COUNT}`),
  phrase(R`\b${COUNT}${within(40)}${NEEDED}`),
  phrase(
    R`\b${COUNT}\s+(?:must|shall|should|have\s+to|has\s+to)\s+(?:independently\s+)?(?:confirm|corroborate|support|back|agree|attest|verify|establish)\b`,
  ),
  phrase(
    R`\b(?:without|unless|until)\s+(?:(?:we|you|there|it|they)\s+(?:have|has|are|is)\s+)?(?:(?:confirmed|supported|backed)\s+by\s+)?${COUNT}`,
  ),
  phrase(R`${NONE_MAY}${within(40)}\b(?:fewer|less)\s+than\s+${NUMBER}${OF_SOURCES}`),
  phrase(
    R`^\W*(?:always\s+)?(?:(?:get|obtain|seek|use|cite|name|find|have)\s+)?${BOUND}(?:\s+(?:for|per)\s+(?:(?:each|every|any)\s+)?\w+|\s+before${within(60)})?\s*[.!]?\s*$`,
  ),

  phrase(R`${NEEDS}${within(20, R`(?!\b(?:why|how|whether|that|if|when)\b)`)}\b${GRADE}`),
  phrase(R`\b(?:no|not)\s+(?:lower|less|worse)\s+than\s+${GRADE}`),
  phrase(R`\b(?:(?:at\s+least|a\s+minimum\s+of)\s+)?${GRADE}(?:\s+${OR_BETTER})?${within(30)}${NEEDED}`),
  phrase(R`^\W*(?:at\s+least\s+${GRADE}|${GRADE}\s+${OR_BETTER})\s*[.!]?\s*$`),
  phrase(R`${NONE_MAY}${within(40)}\b(?:below|under|beneath|(?:less|lower|worse)\s+than)\s+${GRADE}`),
  phrase(R`(?:${ONLY})\b${within(40)}\b${GRADE}\s+${OR_BETTER}`),

  phrase(R`${NEEDS}${STRONG_SUPPORT}`),
  phrase(R`\b${STRONG_SUPPORT}${within(30)}${NEEDED}`),
  phrase(R`${NONE_MAY}${within(40)}\bwithout\s+${STRONG_SUPPORT}`),
  phrase(R`\bmust\s+be\s+(?:strongly|firmly|well)\s+(?:supported|evidenced|documented|corroborated)\b`),
];

// ---- what does not follow, what to check, what is a habit ----

const NOT = R`(?:\s+not|n['’]t)`;

const inferenceBlockPhrases: readonly Phrase[] = [
  phrase(R`\b(?:do|does|did)${NOT}\s+(?:(?:by\s+itself|necessarily|alone)\s+)?(?:mean|indicate|imply|constitute)\b`),
  phrase(
    R`\b(?:is|are|was|were)${NOT}\s+(?:(?:by\s+itself|itself|in\s+itself)\s+)?(?:evidence|(?:an\s+)?indications?|proof|(?:a\s+)?confirmation)\b`,
  ),
  // "Taken" and "read" alone are what is done to a photograph or a file, so they need what they are taken for.
  phrase(
    R`\b(?:should|must|may|can|could)(?:\s+not|not|n['’]t|\s+never)\s+be\s+(?:taken|read|treated|understood|construed)\s+(?:\w+\s+){0,3}?(?:as|for|into|to\s+(?:mean|imply|indicate|show|suggest))\b`,
  ),
  phrase(R`\b(?:should|must|may|can|could)(?:\s+not|not|n['’]t|['’]t|\s+never)\s+be\s+(?:inferred|assumed|presumed)\b`),
  phrase(
    R`\b(?:do\s+not|don['’]t|never|(?:must|should|may|can)(?:\s+not|not|n['’]t|['’]t))\s+(?:assume|infer|presume)\b`,
  ),
];

const scrutinyPhrases: readonly Phrase[] = [
  phrase(R`\b(?:un)?verif(?:y|ies|ied|ying|ications?|iable)\b`),
  phrase(R`\b(?:un)?corroborat\w+\b`),
  phrase(R`\b(?:cross|double|fact)[\s-]?check\w*\b`),
  phrase(R`\b(?:un)?confirm\w*\b`),
  phrase(R`\b(?:un)?reliab\w+\b`),
  phrase(R`\btrack\s+records?\b`),
  phrase(R`\bmotives?\b`),
  phrase(R`\bdirect\s+knowledge\b`),
  phrase(R`\bfirst-?hand\b`),
  phrase(R`\b(?:un)?vet(?:s|ted|ting)?\b`),
  phrase(R`\bscrutin\w+\b`),
  phrase(R`\bauthenticat\w+\b`),
];

// "Always verify" and "should routinely check" ask; "how often" asks too, and "not always" denies. None claims a habit.
const NO_HABIT = R`(?<!\b(?:must|should|shall|will|would|to|not|never|how|please|we|i|you)\s+)(?<!n['’]t\s+)`;

const patternPhrases: readonly Phrase[] = [
  phrase(R`(?<!^\W*)${NO_HABIT}\b(?:routinely|habitually|repeatedly|consistently|always|regularly|frequently)\b`),
  phrase(R`${NO_HABIT}\b(?:typically|often|usually)\b`),
  phrase(R`\b(?:has|have|had)\s+a\s+(?:long\s+)?history\s+of\b`),
  phrase(R`\btend(?:s|ed)?\s+to\b(?!\s+(?:the|an?|their|its|his|her)\b)`),
];

export const enPhrases: Readonly<
  Record<Extract<LanguageWordKind, `${string}_phrases`>, readonly Omit<LanguageWord, "basis">[]>
> = {
  // canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
  // canon:6pjqx3 — Strong scrutiny language without a verdict passes
  verdict_phrases: verdictPhrases,
  // canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
  threshold_phrases: thresholdPhrases,
  inference_block_phrases: inferenceBlockPhrases,
  scrutiny_phrases: scrutinyPhrases,
  pattern_phrases: patternPhrases,
};
