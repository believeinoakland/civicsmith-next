// Whether a question asks for a length of time, or whether something was in time: only then are the days between two days counted.
//
// It takes:
// - a length: "how long", "how soon", "how quickly", "how late", "how much time", "how many days", "the number of days", "the time
//   between", "too long";
// - whether something was in time, late or due: "on time", "in time", "late", "early", "overdue", "delayed", "was it due";
// - whether it was within a term: "within 30 days", "within the time allowed", "more than two years", "met the deadline".
// It doesn't take what asks for a day or an order: "when was", "by when", "what date", "what is the deadline", "what was due",
// "before the vote"; nor "why was it late", "a late fee", "late June", "a point in time", "within the last two years", "how long ago".
// Words alone can't tell all: "how long is the bridge" is taken, and "how prompt was the city" isn't. A count says only how far apart
// two days of the sentences are, so that one too many is true, and one too few leaves both days to be read.

import { MONTH } from "./days.ts";

const UNIT = "(?:hours?|days?|weeks?|months?|years?)";
const KIND = "(?:(?:calendar|business|working|whole|full|more|extra) )?";
const NUMBER =
  "(?:an?|\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|fifteen|twenty|thirty|forty-five|sixty|ninety)";
const THE = "(?:the|its|their|his|her|that|this|any|an?)";
const TERM = `(?:deadlines?|due dates?|time limits?|cut-?off|\\S+-(?:day|week|month|year) (?:limit|period|term|window))`;
const of = (...forms: readonly string[]): RegExp => new RegExp(`\\b(?:${forms.join("|")})\\b`, "i");

const LENGTH = new RegExp(
  `\\b(?:${[
    "how (?:long|soon|quickly|fast|promptly|late|early|overdue)",
    "how much (?:time|later|earlier|longer|sooner)",
    `how many ${KIND}${UNIT}`,
    "how far (?:apart|behind|ahead|past|in advance)",
    "(?:length|amount) of time",
    `number of ${KIND}${UNIT}`,
    `(?:time|${UNIT}) (?:between|passed|elapsed|went by|apart|late|overdue)`,
    "(?:too|take|took|taken) long(?:er)?",
  ].join("|")})\\b(?! ago\\b)`,
  "i",
);
const IN_TIME = of(
  "(?<!\\b(?:point|moment|place) )in time",
  ...["on time", "in good time", "ahead of time", "(?:on|behind|ahead of) schedule"],
  ...[
    "(?:un)?timely",
    "promptly",
    "overdue",
    "past due",
    "delayed",
    "(?:is|was|were) (?:there )?(?:the|an?|any) delays?",
  ],
);
const LATE = new RegExp(
  `\\b(?<!\\b(?:the|an?) )(?:late|early)\\b(?! (?:\\d|(?:in|${MONTH}|spring|summer|fall|autumn|winter|night|morning|evening|afternoon|fees?|charges?|payments?|penalty|penalties|voting|retirement|release|childhood)\\b))`,
  "i",
);
// Whether something was due, and not what was, or when.
const DUE_WORD = "(?<!\\b(?:amounts?|sum|balance|money|taxes|fees) )due\\b(?! (?:to|process|diligence|dates?)\\b)";
const DUE = new RegExp(
  `(?:^(?:is|are|was|were|has|have|had)|\\b(?:whether|if)|\\b(?:and|or) (?:is|are|was|were) (?:it|they|this|that))\\b[^?;]*\\b${DUE_WORD}`,
  "i",
);
const WITHIN = new RegExp(
  `\\b(?:${[
    `(?:within|(?:more|less|fewer|longer|sooner) than|at least|at most) (?:(?:the|its|their|those) )?${NUMBER} ${KIND}${UNIT}`,
    `within ${THE} (?:\\S+ ){0,2}(?:time|terms?|periods?|window|${TERM})`,
    `(?:meets?|met|miss(?:ed|es)?|keep|kept|exceed(?:s|ed)?|by|before|after|past|beyond) ${THE} (?:\\S+ ){0,2}${TERM}`,
  ].join("|")})\\b(?! (?:ago|old)\\b)`,
  "i",
);
/** By these a question asks for the cause of a delay, and not for the delay. */
const ASKS_WHY = /\b(?:why|caus(?:e|ed|es)|reasons?)\b/i;

export const asksHowLong = (question: string): boolean =>
  LENGTH.test(question) ||
  (!ASKS_WHY.test(question) && [IN_TIME, LATE, DUE, WITHIN].some((form) => form.test(question)));
