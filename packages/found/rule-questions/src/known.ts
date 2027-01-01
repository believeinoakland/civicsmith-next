// The words by which a sentence is known to say what it seems to (rule: known words). A sentence that holds any other
// word gives no reading: nobody can foresee every way of not saying a thing, and a reading missed says what it misses,
// while one wrongly made can't be told from a right one. The words are this package's own, by language; of a language
// that has none here nothing is read.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Day, RuleQuestion } from "../contract.ts";
import { before, nextDay } from "./days.ts";
import { folded, hits } from "./phrases.ts";

export type Stretch = { readonly start: number; readonly end: number };
/** What a sentence is read for: an amount; a day; a heading's name; a thing done; one undone, or an item of a record in
 *  which the act wasn't decided; what the keeper of a record writes; and the day a passage gives of a thing done. */
export type Purpose = "paid" | "filed" | "headed" | "told" | "undone" | "kept" | "dayOf";
/** By what one question's sentences are read: the list's own phrases, and the offices that the question speaks of. */
export type Own = {
  readonly phrases: readonly string[];
  readonly who: string;
  /** Whether one of the phrases, first on a line, belongs to what stands above it, as "Approved" does beneath the title
   *  of an item; a label ("Total price:") doesn't. */
  readonly answers: boolean;
  /** What a record is searched by: the act's own names, which a longer name may hold. */
  readonly terms?: readonly string[];
};

const split = (s: string) => s.split(" ");
const whole = (source: string, flags = "giu") =>
  new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${source})(?![\p{L}\p{N}])`, flags);
/** Phrases, each with any spacing between its words. */
const phrases = (...all: readonly string[]) => whole(all.map((p) => p.replaceAll(" ", String.raw`\s+`)).join("|"));

/** Words that change nothing, wherever they stand among others that are known. */
const PLAIN = split(
  "a an the this of for in on at to with by and was were is are has have had been city town county item items contract " +
    "agreement resolution ordinance matter bill monday tuesday wednesday thursday friday saturday sunday",
);
/** Offices and bodies: known only where the question itself speaks of them, since what another one did is another act. */
const OFFICES = split(
  "council selectboard assembly board commission committee trustees supervisors directors manager administrator clerk mayor staff department " +
    "secretary superintendent attorney auditor governor district agency office",
);
const VOTED = split("vote votes unanimously unanimous motion moved made seconded duly meeting regular special");
const FILED = split(
  "received answered answer complaint request requested response responded reply replied sent mailed emailed posted filed published " +
    "delivered dated date record records public your our we notice agenda letter acknowledges act law which",
);
const PAID = split(
  "contractor consultant vendor provider supplier parties compensation price sum amount total maximum under pursuant " +
    "hereunder services work works goods performed rendered shall will be pay paid dollars cents usd",
);
const HEADED = split("notice call agenda meeting minutes regular special final");

const VOTE_PHRASES = [
  "by the following vote",
  "the following vote",
  "roll call",
  "there being no objections?",
  "hearing no objections?",
  "without objection",
  "by unanimous consent",
  "for final passage",
];
const WORDS: Readonly<Record<Purpose, { readonly words: readonly string[]; readonly said: RegExp }>> = {
  paid: {
    words: PAID,
    said: phrases(
      "(?:shall|will|may|must)? ?(?:not|never) (?:to )?(?:exceed|be more than)",
      "the term of",
      "no more than",
    ),
  },
  filed: {
    words: [...FILED, "signed"],
    said: phrases(
      "by e-?mail",
      "city hall",
      "(?:this|our) (?:office|department)",
      "freedom of information",
      "pursuant to",
    ),
  },
  headed: { words: [...HEADED, ...OFFICES], said: phrases("approved minutes", "city hall") },
  told: {
    words: [...VOTED, ...FILED],
    said: phrases(
      ...VOTE_PHRASES,
      "consent (?:calendar|agenda|item)",
      "and the president signed the (?:council bill|resolution)",
      "city hall",
    ),
  },
  undone: {
    words: VOTED,
    said: phrases(
      ...VOTE_PHRASES,
      "by staff",
      "by the applicant",
      "at the request of (?:the )?(?:staff|applicant)",
      "from (?:the|this) agenda",
      "to the next",
      "to a date uncertain",
    ),
  },
  // A letter that speaks of a meeting, an item or a motion tells of that one alone.
  kept: {
    words: split("vote votes that between"),
    said: phrases(
      "at any meeting",
      "at no meeting",
      "at any time",
      "on it",
      // Its own day, past which no writing tells anything.
      "(?:as of|by|through|until|up to|to) (?:the date (?:of this (?:letter|certificate|answer)|hereof)|this (?:date|day))",
      "to date",
    ),
  },
  dayOf: { words: [...HEADED, ...OFFICES, ...FILED], said: phrases("approved minutes", "city hall") },
};

/** Small words that are no letters of a number ("contract not 24-118"). */
const SMALL =
  "(?:not|nor|or|if|but|per|till|each|only|with|by|for|from|upon|over|than|less|past|save|when|then|to|on|at|in|of|and|the|is|was|as)";
/** An act's or a paper's number, a count of votes, an hour, and an item's number at the start of a line. */
const IDS = whole(
  String.raw`items\s+\p{N}{1,3}(?:\s*(?:to|through|and|–|-)\s*\p{N}{1,3})+|(?:(?:no|number|item|items|res|ord|cons|cb|file|contract|agreement|resolution|ordinance|order|complaint|request|bill)(?!\p{L})\.?\s*(?:no(?!\p{L})\.?\s*)?[:#]?\s*)(?:(?!${SMALL}\s)\p{L}{1,4}[ -]?)?\p{N}[\p{L}\p{N}.-]*|\p{N}{2,}-\p{N}{2,}|\p{N}{4,6}\s+c\.?m\.?s|c\.m\.s|cb|res`,
);
const TALLY = whole(
  String.raw`(?:ayes?|noes?|nays?|yes|no|no\s+votes?|abstain(?:ed)?|abstentions?|absent|excused|recused|present)\s*[:,–—-]?\s*\p{N}{1,3}|\p{N}{1,2}\s*(?:-|–|to)\s*\p{N}{1,2}(?:\s*-\s*\p{N}{1,2})?|\p{N}{1,3}\s+votes?\s+to\s+\p{N}{1,3}|\p{N}{1,2}\s+(?:ayes?|noes?|nays?|absent|excused|recused)`,
);
const HOURS =
  /(?:,?\s*(?:at\s+)?)?(?<![\p{L}\p{N}])\d{1,2}(?::\d\d)?\s*[ap]\.?m\.?(?![\p{L}\p{N}])(?:\s*\(?(?:[A-Z]{1,4}T|UTC|GMT)\)?)?/giu;
/** A day without its year, in an item put off to it. */
const MONTH = "(?:jan|febr)uary|march|april|may|june|july|august|(?:septem|octo|novem|decem)ber";
const DAY_ALONE = whole(String.raw`\p{N}{1,2}\s+(?:${MONTH})|(?:${MONTH})\s+\p{N}{1,2}`);
/** The same, where no year follows. */
export const DAY_BARE = new RegExp(String.raw`(?:${DAY_ALONE.source})(?!,?\s*\p{N}{4})`, "giu");
const NUMBERED = /(?:^|[\r\n])[^\S\r\n]*\(?\p{N}{1,3}(?:\.\p{N}{1,3})*[.):]?(?=\s+\p{L})/gu;

/** A run of names: those who moved and voted, and with whom a contract is. The word before it is in small letters, for
 *  where every word begins with a capital nothing tells a name. */
const NAME = String.raw`\p{Lu}[\p{L}\p{M}'’.-]*`;
const TITLE = String.raw`(?:[Vv]ice\s+|[Cc]ouncil\s*)?(?:[Mm]ember|[Mm]ayor|[Pp]resident|[Ss]upervisor|[Tt]rustee|[Cc]ommissioner|[Dd]irector|[Cc]hair)(?:\s+[Pp]ro\s+[Tt]em(?:pore)?)?\s+`;
const MOVERS = new RegExp(
  String.raw`(?<=(?:made|moved|[Mm]otion|seconded|second)\s+by\s+)(?:${TITLE})?${NAME}(?:\s+${NAME}){0,3}`,
  "gu",
);
const VOTER = String.raw`(?!(?:Aye|Noe?|Nay|Absent|Excused|Recused|Abstain|AYE|NOE?|NAY)[a-z]*[\s:])${NAME}`;
const VOTERS = new RegExp(
  String.raw`(?<=(?:[Aa]yes?|AYES?|[Nn]oes?|NOES?|[Nn]ays?|NAYS?|No|NO|[Aa]bsent|[Ee]xcused|[Rr]ecused|[Aa]bstain(?:ed)?)\s*[:,–—-]?\s*\p{N}{1,3}\s*[:,–—-]?\s*)${VOTER}(?:,?\s+(?:and\s+)?${VOTER})*`,
  "gu",
);
const FIRMS = new RegExp(
  String.raw`(?<=\bwith\s+|\bawarded\s+to\s+)${NAME}(?:\s+(?:(?:&|and)\s+)?${NAME}){0,5}(?:,\s+(?:Inc|LLC|LLP|LP|Ltd|Co|Corp)\.?)?`,
  "gu",
);
/** Words that are no part of a name, though they stand in capitals among some: what they say would be lost. */
const NO_NAME = whole(
  [
    "not never no nor neither without if unless until pending subject when after before except deny denial reject rejection",
    "withdraw withdrawal withdrawn withheld postpone table continue defer amend rescind veto void lost fail draft proposed",
    "for to of as was is be been approve adopt award upon per plus on at in only off over held hold next later again",
    "first second third reading readings introduction condition conditions conditional conditionally contingent provided",
    "provisional provisionally tentative tentatively preliminary principle concept future tie vote motion item items",
    "amendment amendments change changes modification modifications revision revisions exception exceptions direction",
  ]
    .flatMap(split)
    .join("|") +
    String.raw`|(?!united\b|allied\b|unified\b|limited\b|consolidated\b|associated\b|incorporated\b)\p{L}{4,}ed`,
  "iu",
);

/** Whether words of this package's are held for the place's language. */
export function wordsHeld(place: Jurisdiction): boolean {
  return (place.view.language as { readonly value?: unknown } | undefined)?.value === "en";
}

/** What a question's own words are, and which offices it speaks of. */
export function ownOf(q: RuleQuestion): Own {
  const { takes } = q;
  const said =
    takes.kind === "done"
      ? [...takes.words, ...takes.undoneBy]
      : takes.kind === "vote"
        ? [...takes.carried, ...takes.lost]
        : takes.kind === "named"
          ? [...takes.yes, ...takes.no]
          : "called" in takes
            ? takes.called
            : [];
  const who = [q.asks, ...q.quotes.map((x) => x.words)];
  return { phrases: said, who: folded(who.join(" ")), answers: !("called" in takes) };
}

// ---- motions ----

const MATTER = String.raw`(?:city\s+)?(?:matter|item|resolution|ordinance|contract|agreement|bill)`;
/** What stands before a word by which a thing is done, where it is only moved that it be done. */
const MOVED = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:that\s+(?:this|the)\s+${MATTER}\s+be|to)\s+$`, "iu");
const MOTION = whole("motion|moved", "iu");
/** The forms in which a motion names what it would do. */
const TO_DO: ReadonlyMap<string, string> = new Map([
  ["approve", "approved"],
  ["adopt", "adopted"],
  ["award", "awarded"],
  ["pass", "passed"],
  ["authorize", "authorized"],
  ["ratify", "ratified"],
  ["enact", "enacted"],
]);
const DOING = whole(`to\\s+(?:${[...TO_DO.keys()].join("|")})`);
const CARRIED = String.raw`(?:was\s+|has\s+)?(?:carried|passed|prevailed|approved|adopted)`;
const LOST = String.raw`(?:was\s+|has\s+)?(?:failed|lost|defeated)|did\s+not\s+(?:carry|pass)`;
const RESULT = whole(String.raw`(?:the\s+)?motion\s+(?:(?<carried>${CARRIED})|(?<lost>${LOST}))`);
const VERB = whole(String.raw`(?<carried>(?:was\s+|has\s+)?(?:carried|passed|prevailed))|(?<lost>${LOST})`);

/** Words by which somebody asks for a thing, and doesn't move it. */
const ASKED = /(?<!\p{L})(?:request|letter|answer|respon|notice|repl|complaint)/iu;
/** A motion for something else, and the number of an act or an item. */
const FURTHER = whole(String.raw`motions?\s+(?:to|for|of|with|on(?!\s+(?:a\s+)?roll))`, "iu");
const NUMBER = whole(
  String.raw`(?:items?|contract|agreement|resolution|ordinance|matter|bill)\s+(?:no\.?\s*)?(\p{N}[\p{L}\p{N}-]*)`,
);
/** Put off to another day or meeting: "carried to the meeting of 10 March". */
const PUT_OFF = /^\s+(?:over\s+)?to(?!\p{L})/iu;
/** Whether the end told of a motion may be that of another: a further motion stands between the two, or, after the
 *  sentence of the first, another act's or item's number; or whether it is no end, but tells what was put off. */
function ofAnother(text: string, moved: Stretch, end: Stretch): boolean {
  const between = text.slice(moved.end, end.start);
  const after = text.slice(end.end);
  if (FURTHER.test(between) || PUT_OFF.test(after)) return true;
  const stop = /[.;](?=\s)|[\r\n]/u.exec(between)?.index ?? between.length;
  const first = new Set([...text.slice(0, moved.end + stop).matchAll(NUMBER)].map((m) => m[1]));
  const later = `${between.slice(stop)}#${/^[^.;\r\n]*/u.exec(after)?.[0]}`;
  return [...later.matchAll(NUMBER)].some((m) => !first.has(m[1]));
}

/** What a passage tells of a thing done or carried: each way it does, with the list's phrase; and the stretches that
 *  told it, which are known words. A motion tells it only by its end, and only where the passage says that it was to do
 *  the thing. */
export type Telling = {
  readonly ways: readonly { readonly did: boolean; readonly phrase: string }[];
  /** Whether any of the list's words stands there, or a motion for one, whatever comes of it. */
  readonly any: boolean;
  /** Whether a motion was lost there of which the passage doesn't say what it was for. */
  readonly loose: boolean;
  readonly covers: readonly Stretch[];
};
export function telling(
  text: string,
  sets: { readonly did: readonly string[]; readonly undid: readonly string[] },
): Telling {
  type Event = Stretch & { readonly is: "told" | "moved" | "carried" | "lost"; readonly did: boolean; phrase: string };
  const all = (r: RegExp) =>
    [...text.matchAll(r)].map((m) => ({ start: m.index, end: m.index + m[0].length, m }) as const);
  const results: Event[] = all(RESULT).map(({ start, end, m }) => {
    const is = m.groups?.carried ? "carried" : "lost";
    return { start, end, is, did: is === "carried", phrase: m[0] };
  });
  const within = (x: Stretch, of: readonly Stretch[]) => of.some((o) => o.start < x.end && x.start < o.end);
  const covers: Stretch[] = [...results];
  const events: Event[] = [...results];
  // What a letter asked for after somebody moved isn't what was moved.
  const inMotion = (at: number) => {
    const before = text.slice(Math.max(0, at - 400), at);
    return MOTION.test(before) && !ASKED.test(before.split(MOTION).at(-1) as string);
  };
  const asMoved = (at: number) => {
    const before = MOVED.exec(text.slice(0, at));
    return before && inMotion(before.index) ? before : null;
  };
  let [any, loose] = [false, false];
  for (const h of hits(text, sets)) {
    any = true;
    if (within(h, results)) {
      loose ||= h.of === "undid";
      continue;
    }
    const before = asMoved(h.start);
    const start = before?.index ?? h.start;
    covers.push({ start, end: h.end });
    events.push({ start, end: h.end, is: before ? "moved" : "told", did: h.of === "did", phrase: h.phrase });
  }
  const done = new Map(sets.did.map((p) => [folded(p), p]));
  for (const { start, end, m } of all(DOING)) {
    const phrase = done.get(TO_DO.get((m[0].split(/\s+/u)[1] as string).toLowerCase()) as string);
    if (!phrase || !inMotion(start)) continue;
    any = true;
    covers.push({ start, end });
    events.push({ start, end, is: "moved", did: true, phrase });
  }
  if (events.some((e) => e.is === "moved"))
    for (const { start, end, m } of all(VERB)) {
      if (within({ start, end }, events)) continue;
      covers.push({ start, end });
      const is = m.groups?.carried ? "carried" : "lost";
      events.push({ start, end, is, did: is === "carried", phrase: m[0] });
    }
  events.sort((a, b) => a.start - b.start);
  const ways: { did: boolean; phrase: string }[] = [];
  const both = (phrase: string) => ways.push({ did: true, phrase }, { did: false, phrase });
  let moved: Event | null = null;
  let ended: Event | null = null;
  for (const e of events) {
    if (e.is === "told") ways.push({ did: e.did, phrase: e.phrase });
    else if (e.is === "moved") moved = e;
    else if (moved) {
      // Of a motion not to do it, only that it carried tells anything.
      if ((moved.did || e.did) && !ofAnother(text, moved, e))
        ways.push({ did: moved.did && e.did, phrase: moved.phrase });
      else both(moved.phrase);
      [moved, ended] = [null, e];
    } else if (ended && ended.did !== e.did) both(e.phrase);
  }
  return { ways, any, loose: loose && !events.some((e) => e.is === "moved"), covers };
}

const COUNT = String.raw`(\p{N}{1,3})(?![\p{L}\p{N}]|-\p{N})`;
const labelled = (label: string) =>
  whole(String.raw`${label}\s*[:,–—-]?\s*${COUNT}|(?<![\p{N}-])(\p{N}{1,2})\s+${label}`);
const AYES = labelled("(?:ayes?|yes)");
const NOES = labelled(
  String.raw`(?:noes?|nays?|(?<!(?:contract|agreement|resolution|ordinance|item|order|file|bill|complaint|request)\s+)no(?:\s+votes?)?)`,
);
const PAIR =
  /(?<![\p{L}\p{N}/.–-]|items?\s+)(\p{N}{1,2})\s*(?:-|–|(?:votes?\s+)?to)\s*(\p{N}{1,2})(?![\p{L}\p{N}/]|\.\p{N}|\s*[-–]\s*\p{N}+\s*[-–])/giu;
/** Each count of a vote that stands in a text: those for, and those against, `null` where it doesn't say. */
export function countsIn(text: string): readonly (readonly [ayes: number, noes: number | null])[] {
  const of = (r: RegExp) => [...text.matchAll(r)].map((m) => Number(m[1] ?? m[2]));
  const [ayes, noes] = [of(AYES), of(NOES)];
  return [
    ...ayes.map((a, i) => [a, noes[i] ?? (a === 0 ? 0 : null)] as const),
    ...[...text.matchAll(PAIR)].map((m) => [Number(m[1]), Number(m[2])] as const),
  ];
}
/** Whether a count of the vote that stands in a text can't be that of what its words tell: of a thing carried, where those
 *  for it aren't more than those against; of one lost, where nobody was against, since a rule may ask for more than most. */
export const countDenies = (text: string, did: boolean): boolean =>
  countsIn(text).some(([a, n]) => n !== null && (did ? a <= n : a > 0 && n === 0));

// ---- what may be told, though it can't be read ----

const UNDONE = whole(
  String.raw`(?:was|were|been|hereby)\s+(?:(?:not|then|later|duly|subsequently)\s+)*` +
    "(?:rejected|denied|defeated|lost|vetoed|rescinded|revoked|repealed|withdrawn|cancell?ed|void|voided|annulled|tabled|postponed|reconsidered|superseded|reversed|overturned)",
);
const COUNTED = /(?<!\p{L})(?:ayes?|noes?|nays?|votes?|voted)(?!\p{L})/iu;
const holds = (r: RegExp, text: string) => text.search(r) !== -1;
/** Whether a sentence may tell of a thing done or carried, or of one undone or lost, though it holds none of the list's
 *  words for it: by words that say so of anything. What can't be read isn't told as what isn't there. */
export function mayTell(text: string, vote: boolean): { readonly did: boolean; readonly undid: boolean } {
  const ends = [...text.matchAll(RESULT)];
  return {
    did: vote && (hits(text, { c: CARRYING }).length > 0 || ends.some((m) => m.groups?.carried)),
    undid: holds(UNDONE, text) || (vote && ends.some((m) => m.groups?.lost)),
  };
}
/** Whether a sentence gives a count of votes. */
export const tellsCount = (text: string): boolean => COUNTED.test(text) && countsIn(text).length > 0;

const MONTH_SHORT = `(?:${MONTH}|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\\.?`;
/** What looks like a day and may not be read as one: a day without its year, a month without its day, one in digits. */
const DAY_LIKE = whole(
  String.raw`\p{N}{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?${MONTH_SHORT}(?:,?\s+\p{N}{4})?|${MONTH_SHORT}\s+\p{N}{1,4}(?:st|nd|rd|th)?(?:,?\s+\p{N}{4})?|\p{N}{1,4}/\p{N}{1,2}/\p{N}{1,4}|\p{N}{1,2}\.\p{N}{1,2}\.\p{N}{2,4}|\p{N}{4}-\p{N}{1,2}-\p{N}{1,2}|\p{N}{1,2}/\p{N}{1,2}`,
);
const DATE = String.raw`(?:0?[1-9]|[12]\d|3[01])(?:st|nd|rd|th)?`;
const GAP = String.raw`\s{0,4}`;
const DATES = String.raw`${DATE}(?:${GAP},${GAP}${DATE}){0,30}`;
const ITS_MONTH = String.raw`(?=(?:the\s{1,4})?${DATE}\s{1,4}(?:of\s{1,4})?${MONTH_SHORT}(?!\p{L}))`;
const DASH = String.raw`[-\u2010-\u2015]`;
/** The dates that take their month from the one after them, as "10 and" in "10 and 24 February 2026". A comma, or a dash
 *  between spaces, joins two only where the first isn't some word's number, as in "Room 4, 3 March 2026". Every run is
 *  bounded, so that the time of a search grows no faster than the text. */
const MONTH_AFTER = new RegExp(
  String.raw`(?<![\p{L}\p{N}.,/$£€-])${DATES}(?:${GAP},?${GAP}(?:and|&|or|to|until|through)${GAP}|${DASH}|/)${ITS_MONTH}|(?<=(?:^|[\r\n:;(]|(?<!\p{L})(?:on|of|the))${GAP})${DATES}${GAP}(?:,|${DASH})${GAP}${ITS_MONTH}`,
  "giu",
);
export const dayLike = (text: string): readonly Stretch[] =>
  [...text.matchAll(DAY_LIKE), ...text.matchAll(MONTH_AFTER)]
    .map((m) => ({ start: m.index, end: m.index + m[0].trimEnd().length }))
    .sort((a, b) => a.start - b.start);
/** A day told by no date, beside a word that calls it so. */
const DAY_TOLD =
  /(?<!\p{L})(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|today|yesterday|tomorrow|tonight|(?:same|next|following|previous|preceding|first|last)\s+(?:\p{L}+\s+)?day|days?\s+(?:after|before|later|earlier|following)|\p{N}{1,2}(?:st|nd|rd|th)|(?:jan|febr)uary|march|april|june|july|august|(?:septem|octo|novem|decem)ber|(?:in|during)\s+\p{N}{4}|date\s+(?:below|above|stamped|shown))(?!\p{L})/iu;
const MONEY =
  /\p{Sc}|(?<!\p{L})(?:usd|eur|gbp|cad|aud|nzd|chf|jpy|mxn|inr|cny|euros?|pounds?|sterling|dollars?|francs?|pesos?|yen|rupees?|cents)(?!\p{L})/iu;
const POINTS =
  /_{3,}|\.{4,}|…|(?<!\p{L})(?:below|above|following|follows|schedules?|exhibits?|attach(?:ed|ments?)|appendix|annex|addendum|table|proposal|quotation|set\s+(?:out|forth)|specified|stated|shown|thousand|million|hundred)(?!\p{L})/iu;
/** Whether a sentence in which no amount, or no day, was found may give one all the same: beside a word that calls it so
 *  (`called`), any figure, blank or pointer elsewhere; without one, what is money or looks like a day. */
export function mayGive(text: string, kind: "figure" | "day", called: boolean): boolean {
  if (kind === "day") return dayLike(text).length > 0 || (called && DAY_TOLD.test(text));
  if (MONEY.test(text)) return true;
  // The number of a clause, first in its sentence, is no amount.
  return (
    called &&
    (POINTS.test(text) || /\p{N}/u.test(text.replace(/^\s*\(?\p{N}{1,3}(?:\.\p{N}{1,3})*[.):]?(?=\s+\p{L})/u, "")))
  );
}

// ---- sentences ----

/** Words after which a line's end ends nothing. */
const GOES_ON = whole(
  "a an the this that of for in on at to with by and or nor not no never be been was were is are has have had if unless " +
    "until when while as from after before than per which who",
  "iu",
).source;
const HANGS = new RegExp(`(?:${GOES_ON}|[,:(&/–—-])\\s*$`, "iu");
const STARTS = new RegExp(
  String.raw`^(?:(?:this|the|an?|there|on|upon|councilmember|motion)(?![\p{L}\p{N}])|[•·*]\s|\(?\p{N}{1,3}(?:\.\p{N}{1,3})*[.):]?\s+\p{L})`,
  "iu",
);

/** Where one sentence ends and the next begins. It parts less than a reader would: what is joined to a sentence can only
 *  take a reading away. A line ends one only where the next begins like a new one, and nothing joins the two; a word of
 *  the question's own, first on a line, belongs to what stands above it ("Motion to deny / Approved"). */
export function sentencesOf(text: string, own: Own, abbreviations: readonly RegExp[]): readonly Stretch[] {
  const mine = hits(text, { own: own.phrases });
  const [begins, ends] = [new Set((own.answers ? mine : []).map((h) => h.start)), new Set(mine.map((h) => h.end))];
  const out: Stretch[] = [];
  let start = 0;
  const cut = (end: number, next: number) => {
    if (/\S/u.test(text.slice(start, end))) {
      const lead = /^\s*/u.exec(text.slice(start, end))?.[0].length ?? 0;
      out.push({ start: start + lead, end: start + text.slice(start, end).trimEnd().length });
    }
    start = next;
  };
  for (const m of text.matchAll(/(?<stop>[.!?]["'”’)\]]*)?(?<gap>\s+)/gu)) {
    const [gap, end] = [m.groups?.gap as string, m.index + (m.groups?.stop?.length ?? 0)];
    const next = m.index + m[0].length;
    if (next >= text.length || end === 0) continue;
    const line = /[\r\n]/u.test(gap);
    const after = text.slice(next, next + 60);
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    // An item's number at the start of its line ("5. Contract 24-118") ends nothing.
    if (m.groups?.stop && /(?:^|[\r\n])\s*\(?\p{N}{1,3}(?:\.\p{N}{1,3})*$/u.test(before)) continue;
    if (m.groups?.stop) {
      const short =
        m.groups.stop.startsWith(".") && (/^\p{Ll}/u.test(after) || abbreviations.some((r) => r.test(before)));
      if (!short || (line && STARTS.test(after))) cut(end, next);
      continue;
    }
    if (!line || begins.has(next) || ends.has(end) || HANGS.test(before) || /^[\p{Ll}($£€]/u.test(after)) continue;
    if (/(?:\r\n|\r|\n)[^\S\r\n]*(?:\r\n|\r|\n)/u.test(gap) || STARTS.test(after)) cut(end, next);
  }
  cut(text.length, text.length);
  return out;
}

// ---- whether a sentence is known ----

const SETS = new Map<Purpose, ReadonlySet<string>>(
  (Object.keys(WORDS) as Purpose[]).map((p) => [p, new Set([...PLAIN, ...WORDS[p].words])]),
);

/** What a day or a number is named with: "the 10 March 2026 resolution". */
const THING = "(?:contract|agreement|resolution|ordinance|matter|bill)";
/** Known words that together say something else: "voted to have approved"; the motion was withdrawn, and not the act; a
 *  keeper's letter on one item. */
const UNSURE: Partial<Readonly<Record<Purpose, RegExp>>> = {
  told: whole(String.raw`to\s+(?:have|has|had|be|was|were|is|are|vote)`, "iu"),
  // Or on years, "in 2025-26" or "(2017-2019)", whose days nobody reads off them; not "contract 2025-26" or "on 2025-26",
  // an act's number.
  kept: whole(
    [
      "items?",
      String.raw`(?:in|for|during|of|by|to|until|till|through|before|since|from)\s+(?:the\s+)?(?:19|20)\p{N}{2}\s*[-–—]\s*(?:\p{N}{2}|\p{N}{4})(?!-\p{N})`,
      String.raw`(?<![-/])(?<!(?<!\p{L})(?:${THING}|number|no|file|order|on)[\s.:#]*)(?:19|20)\p{N}{2}[-–—](?:\p{N}{2}|\p{N}{4})(?!-\p{N}|\s+(?:${THING}|${MONTH_SHORT})(?!\p{L}))`,
      String.raw`(?:in|during)\s+(?:the\s+)?\p{N}{2}-\p{N}{2}`,
      String.raw`fy\s*\p{N}{2,4}`,
    ].join("|"),
    "iu",
  ),
  // The price of one item is a part of what the contract is for.
  paid: whole(String.raw`items?\s+\p{N}+`, "iu"),
};

const VERBS = "(?:approved|adopted|passed|carried|awarded|authorized|ratified|enacted)";
const PAPER = "(?:agenda|notice|letter|request|records?|complaint|response|reply|answer|vote|meeting|date|motion)";
/** The same as what was carried: a motion only where it is one on something. */
const SUBJECT = PAPER.replace("|vote", "").replace("|motion", String.raw`|motion(?=\s+(?:on|for|of|with)\s)`);
const BEFORE_IT = String.raw`(?:(?:the|an?|this|our|your|public|special|regular|city|town|county)\s+)*`;
const BODY = "(?:city|town|county)";
/** Known words by which something else was carried than what is asked of ("approved the request for a meeting on it",
 *  "approved for the agenda"), by a body that the question doesn't speak of, or by which it was put off or passed over. */
const ELSE: readonly { readonly r: RegExp; readonly verb: "first" | "last"; readonly unless: boolean }[] = [
  { r: whole(`${VERBS}\\s+(?:for\\s+|on\\s+)?${BEFORE_IT}(?<of>${PAPER})(?!\\s+items?)`), verb: "first", unless: true },
  {
    r: new RegExp(
      String.raw`(?<=(?:^|[\r\n:;,(.–—-])[\s\p{N}.()•*-]*)${BEFORE_IT}(?<of>${SUBJECT})(?!\p{L}|\s+items?)[^.:;]*?\s(?:was|were|is|are|been)\s+(?:duly\s+|unanimously\s+)?${VERBS}(?!\p{L})`,
      "giu",
    ),
    verb: "last",
    unless: true,
  },
  { r: whole(`${VERBS}\\s+by\\s+(?:the\\s+)?(?<of>${BODY})`), verb: "first", unless: true },
  {
    r: whole(`(?<of>${BODY})\\s+(?:(?:has|had|have|duly|unanimously)\\s+)*${VERBS}`),
    verb: "last",
    unless: true,
  },
  { r: whole(String.raw`(?:approved|adopted|passed|carried)\s+(?:over\s+)?to`), verb: "first", unless: false },
  {
    r: whole(
      String.raw`passed\s+on\s+(?:(?:the|this|an?)\s+)?(?:items?|contract|agreement|resolution|ordinance|matter|bill)`,
    ),
    verb: "first",
    unless: false,
  },
];
/** Whether one of these stands in a text, and no longer phrase of the list's own takes it for the thing itself. */
function saysElse(text: string, own: Own): boolean {
  const mine = hits(text, { own: own.phrases });
  return ELSE.some(({ r, verb, unless }) =>
    [...text.matchAll(r)].some((m) => {
      if (unless && whole(m.groups?.of as string, "iu").test(own.who)) return false;
      const end = m.index + m[0].length;
      return !mine.some((h) =>
        verb === "first"
          ? h.start <= m.index && h.end >= end
          : h.end >= end && h.start < end - (m[0].split(/\s+/u).at(-1) as string).length,
      );
    }),
  );
}

/** Whether everything that stands in a text is known: what `covers` holds, being the list's phrases, amounts and days;
 *  names, numbers and hours; and the words of the purpose. */
export function isKnown(text: string, purpose: Purpose, own: Own, covers: readonly Stretch[]): boolean {
  if (UNSURE[purpose]?.test(text) || (purpose === "told" && saysElse(text, own))) return false;
  const chars = text.split("");
  const blank = (s: Stretch) => {
    for (let i = s.start; i < s.end; i++) chars[i] = " ";
  };
  const mine = hits(text, { own: own.phrases });
  const taken = [...covers, ...mine];
  for (const s of [...taken, ...hits(text, { terms: own.terms ?? [] })]) blank(s);
  const named = (r: RegExp) => {
    for (const m of text.matchAll(r)) {
      const s = { start: m.index, end: m.index + m[0].length };
      if (NO_NAME.test(m[0].replace(/\s+and\s+/gu, " ")) || taken.some((t) => t.start < s.end && s.start < t.end))
        continue;
      blank(s);
    }
  };
  const seen = (r: RegExp) => {
    for (const m of text.matchAll(r)) blank({ start: m.index, end: m.index + m[0].length });
  };
  if (purpose === "told" || purpose === "undone") {
    named(MOVERS);
    named(VOTERS);
    named(FIRMS);
    seen(TALLY);
  }
  if (purpose === "undone") seen(DAY_ALONE);
  for (const r of [WORDS[purpose].said, IDS, HOURS, NUMBERED]) seen(r);
  const rest = chars.join("");
  if (/[^\p{L}\p{N}\p{M}\s.,:;()'’–—\-#*•·&]/u.test(rest)) return false;
  const words = SETS.get(purpose) as ReadonlySet<string>;
  return (rest.match(/[\p{L}\p{N}\p{M}'’-]*[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu) ?? []).every((w) => {
    const bare = w.toLowerCase();
    return words.has(bare) || (OFFICES.includes(bare) && whole(bare, "u").test(own.who));
  });
}

/** Whether a day stands where it can be that of what is told: first, after a mark, or after "on", a word of filing or
 *  one of the list's own. After any other word ("by", "until", "a contract of") it is another day, or bounds this one. */
const DAY_AFTER = new RegExp(
  String.raw`(?:^|[,:;.()–—-]|(?<![\p{L}\p{N}])(?:on|was|is|(?:meeting|minutes)(?:\s+of)?|date|dated|${FILED.join("|")}))\s*$`,
  "iu",
);
export function dayStands(text: string, at: number, own: Own): boolean {
  const before = text
    .slice(0, at)
    .replace(/(?:(?<![\p{L}\p{N}])(?:the|(?:mon|tues|wednes|thurs|fri|satur|sun)day)[,\s]*)+$/iu, "");
  if (DAY_AFTER.test(before)) return true;
  const end = before.trimEnd().length;
  return hits(before, { own: own.phrases }).some((h) => h.end === end);
}

/** Words by which a paper is filed, sent or asked for, each with a day of its own. */
const FILINGS = whole(
  "received|answered|requested|responded|replied|sent|mailed|emailed|posted|filed|published|delivered|signed",
);
const DOC =
  "(?:notice|letter|request|complaint|response|reply|answer|records?|contract|agreement|resolution|ordinance|bill|item|matter)";
const DATED = /(?<!\p{L})(?:dated|date)\s*$/iu;
const CALLED_FOR =
  /(?<!\p{L})(?:(?:agenda|notice|call)(?!\p{L})[^.;:]*|for\s+(?:[\p{L}]+\s+){0,4})meeting(?:\s+(?:of|on))?\s*$/iu;
const NAMES_AGENDA =
  /^[^\S\r\n]+(?:(?:regular|special|city|town|county|council|board)\s+)*(?:agenda|meeting\s+(?:agenda|notice|call|was|were|is))(?!\p{L})/iu;
const NAMES_PAPER = new RegExp(String.raw`^[^\S\r\n]+(?:(?:regular|special|public)\s+)*${DOC}(?!\p{L})`, "iu");
/** Whether a day of a sentence can be that on which the question's thing was done, and is no other's: that of a meeting
 *  which an agenda or a notice calls, the date that a paper bears which was then received or approved, or the day of
 *  another word of filing ("the notice received on 1 March 2026 was posted"). */
export function dayOfDeed(text: string, { start, end }: Stretch, own: Own): boolean {
  if (!dayStands(text, start, own)) return false;
  const [all, after] = [text.slice(0, start), text.slice(end)];
  const before = all.replace(/(?:(?<!\p{L})(?:mon|tues|wednes|thurs|fri|satur|sun)day[,\s]*)+$/iu, "");
  const mine = hits(text, { own: own.phrases });
  if (CALLED_FOR.test(before) || NAMES_AGENDA.test(after)) return false;
  if (/(?<!\p{L})(?:the|this|our|your)\s+$/iu.test(before) && NAMES_PAPER.test(after)) return false;
  if (DATED.test(before) && /\p{L}/u.test(before.replace(DATED, ""))) {
    const be = /(?<!\p{L})(?:was|were|is|are|been)\s+(?:duly\s+|unanimously\s+)?$/iu;
    if (mine.some((h) => h.end <= start || be.test(text.slice(0, h.start)) || FILINGS.test(h.phrase))) return false;
  }
  const last = [...before.matchAll(new RegExp(FILINGS.source, "giu"))].at(-1);
  if (!last) return true;
  const at = last.index + last[0].length;
  return mine.some((h) => h.end <= start && h.end >= at);
}

/** A day as a sentence gives it; `null` for one that can't be told. */
type DayThere = Stretch & { readonly value: Day | null };
const ITS_WEEKDAY = String.raw`(?:the\s+)?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day[,\s]\s*)?`;
const TO = String.raw`(?:up\s+)?(?:to|until|till)`;
const INCLUDING = String.raw`(?:up\s+)?through(?:\s+and\s+including)?|(?:${TO}|prior\s+to)\s+and\s+including`;
/** An hour beside a day: what is said then doesn't hold for the whole of it. */
const HOUR = String.raw`(?<![\p{L}\p{N}])\d{1,2}(?::\d\d)?\s*[ap]\.?m\.?(?![\p{L}\p{N}])`;
const HOUR_ON = String.raw`(?:(?<hour>${HOUR}),?\s+(?:on\s+)?)?`;
const HOUR_NEXT = new RegExp(String.raw`^[\s,;(–—-]*(?:at\s+)?${HOUR}\)?`, "iu");
const HOUR_THERE = new RegExp(HOUR, "iu");
/** The hour that stands right after a day, with what joins the two; "" where none does. */
export const hourNext = (after: string): string => HOUR_NEXT.exec(after)?.[0] ?? "";
export const hourStands = (text: string): boolean => HOUR_THERE.test(text);
const BOUND = new RegExp(
  String.raw`(?<!\p{L})(?:(?<with>by|(?<asOf>as\s+of)|on\s+(?:or|and)\s+(?:before|prior\s+to)|${INCLUDING})|before|prior\s+to|${TO})\s+(?:(?:this\s+(?:date|day)|today),?\s+)?${HOUR_ON}${ITS_WEEKDAY}$`,
  "iu",
);
/** Whether a day is a part of another thing's name: "by the 10 March 2026 resolution". */
const inName = (text: string, { start, end }: Stretch): boolean =>
  /(?<!\p{L})the\s+(?:\p{L}+day[,\s]\s*)?$/iu.test(text.slice(0, start)) &&
  new RegExp(String.raw`^\s+${THING}(?!\p{L})`, "iu").test(text.slice(end));
/** The words right before a day by which a keeper's writing says that something wasn't done in all the days before it, and
 *  whether they take in the day itself: "by", "as of", "on or before", "through" and "up to and including" do, where no
 *  hour stands beside it. "Before" doesn't, and "until" and "to" may not, so they are taken as if they didn't: "until 3
 *  March" may even mean that it was done that day. `null` where no such words lead to it. */
export function boundOf(
  text: string,
  day: Stretch,
): { readonly start: number; readonly withDay: boolean; readonly asOf: boolean } | null {
  const m = BOUND.exec(text.slice(0, day.start));
  if (!m || inName(text, day)) return null;
  const { with: taken, asOf, hour } = m.groups ?? {};
  const withDay = taken !== undefined && hour === undefined && hourNext(text.slice(day.end)) === "";
  return { start: m.index, withDay, asOf: asOf !== undefined };
}

type Span = Stretch & { readonly from: Day; readonly to: Day | null };
const PERIOD = String.raw`(?:for|during|in|within|over|throughout)\s+(?:the|this)\s+(?:time\s+)?period`;
const SPAN_FROM = new RegExp(
  String.raw`(?<!\p{L})(?:(?:${PERIOD}\s+)?(?:from(?:\s+and\s+including)?|(?<after>(?<between>between)|since))|${PERIOD}(?:\s+of)?)\s+${ITS_WEEKDAY}$`,
  "iu",
);
const SPAN_TO = new RegExp(
  String.raw`^,?\s*(?:(?:(?<with>${INCLUDING})|${TO}|(?<and>and))\s+|[-–—]\s*)${HOUR_ON}${ITS_WEEKDAY}$`,
  "iu",
);
/** Words by which a span ends with the day that the writing bears. */
const TO_ITS_DAY = new RegExp(
  String.raw`^,?\s*(?:${INCLUDING}|${TO})\s+(?:date|(?:the\s+)?present(?:\s+(?:date|day|time))?|the\s+date\s+(?:of\s+this\s+(?:letter|certificate|answer)|hereof)|this\s+(?:date|day))(?!\p{L}|\s+${THING}(?!\p{L}))`,
  "iu",
);
const INCLUSIVE = /^,?\s*\(?(?:both\s+)?(?:(?:days|dates)\s+)?inclusive\)?(?!\p{L})/iu;
/** The spans of days that a keeper's writing names, "from 1 May 2017 to 1 September 2026" or "between" the two, each with
 *  the first and the last day that it surely holds, the last `null` where that is the day that the writing bears: "from 1
 *  May 2017 to date", "since 1 May 2017". "From" takes its day in, and its end is taken as `boundOf` takes it; "since" may
 *  not take its own in, and "between" neither of its two, unless "inclusive" stands after them. */
export function spansOf(text: string, days: readonly DayThere[]): readonly Span[] {
  return days.flatMap((one, i): readonly Span[] => {
    const lead = SPAN_FROM.exec(text.slice(0, one.start));
    if (!lead || one.value === null || inName(text, one)) return [];
    const { after, between } = lead.groups ?? {};
    const start = lead.index;
    const from = after === undefined ? one.value : nextDay(one.value);
    const next = days[i + 1];
    const to = next ? SPAN_TO.exec(text.slice(one.end, next.start)) : null;
    if (next && to) {
      const { with: taken, and, hour } = to.groups ?? {};
      if (next.value === null || inName(text, next) || (and !== undefined && between === undefined)) return [];
      const rest = text.slice(next.end);
      const both = INCLUSIVE.exec(rest)?.[0];
      const at = hourNext(rest);
      const withLast = hour === undefined && at === "" && (both ?? taken) !== undefined;
      return [
        {
          start,
          end: next.end + (both ?? at).length,
          from: both === undefined ? from : one.value,
          to: withLast ? next.value : before(next.value, 1, "days"),
        },
      ];
    }
    const open = TO_ITS_DAY.exec(text.slice(one.end))?.[0];
    if (open === undefined && (after === undefined || between !== undefined)) return [];
    return [{ start, end: one.end + (open ?? "").length, from, to: null }];
  });
}

/** What may stand between the words that call an amount or a day so and it. */
const LINKS: Readonly<Record<"figure" | "day", RegExp>> = {
  figure: new RegExp(
    String.raw`^(?:[^\p{L}\p{N}_…]|(?:(?:shall|will|may|must|is|are)\s+)?(?:not|never|no)\s+(?:to\s+|be\s+)?(?:in\s+excess\s+of|exceed(?:ing)?|more\s+than)|(?<!\p{L})(?:is|are|shall|will|be|of|the|a|an|sum|amount|total|maximum|under|this|contract|agreement|services|work|works|goods|paid|to|contractor|consultant|for)(?!\p{L}))*$`,
    "iu",
  ),
  day: /^(?:[^\p{L}\p{N}_…]|(?<!\p{L})(?:by\s+(?:the|this|our)\s+(?:office|department|city|county|town|clerk)|on|was|is|the|date|of|(?:mon|tues|wednes|thurs|fri|satur|sun)day)(?!\p{L}))*$/iu,
};
export const links = (gap: string, kind: "figure" | "day"): boolean =>
  LINKS[kind].test(gap) && !/\.{3,}|:[^:]*:/u.test(gap) && !(kind === "figure" && /(?<!\p{L})under\s*$/iu.test(gap));
/** What a price in a sentence is for, where that is a part of what a contract can be for: goods, or services and work. */
export const partOf = (text: string): "goods" | "services" | null => {
  const [goods, services] = [whole("goods", "iu").test(text), whole("services|works?", "iu").test(text)];
  return goods === services ? null : goods ? "goods" : "services";
};

/** The few forms of a longer sentence in which a day is told surely, whatever else the sentence speaks of: whoever
 *  answers a request, or keeps a register, seldom writes a sentence of known words alone.
 *
 *  - "your request [for records], received by this office on DAY", "the City received your request on DAY", "On DAY the
 *    Mayor's Office received your request": the day stands beside its own verb, which nothing denies;
 *  - "Received: DAY", on a line of its own.
 *
 *  No other day stands in the sentence but on lines of that kind, nor a word by which such a thing is denied, taken back or made to wait. */
const WHO = String.raw`(?:this|the|our)\s+(?:[\p{Lu}][\p{L}'’]*\s+|of\s+|and\s+|the\s+){0,8}?(?:[Oo]ffice|[Dd]epartment|City|County|Town|Clerk|Board|Council|[\p{Lu}][\p{L}'’]*)(?:\s*\(["“”'‘’\p{L}\s]{1,30}\))?`;
const REQUEST = String.raw`(?:your|the)\s+(?:(?:[\p{L}'’/]+|\([^()]{1,30}\))\s+){0,8}?[Rr]equest(?:\s+for\s+(?:public\s+)?(?:records|information))?(?:\s+(?:under|pursuant\s+to)\s+the\s+(?:\p{Lu}\p{L}+\s+){1,5}?(?:Act|Law))?(?:\s+\([^()]{1,30}\))?`;
const ITS_VERB = String.raw`(?<own>[\p{L}-]+)`;
const FORMS = {
  after: [
    String.raw`${REQUEST},?\s+(?:which\s+was\s+|was\s+)?${ITS_VERB}(?:\s+by\s+${WHO})?`,
    String.raw`${WHO}\s+${ITS_VERB}\s+${REQUEST}`,
  ].map((form) => new RegExp(String.raw`(?:${form})\s+(?:on\s+)?(?:\p{Lu}\p{Ll}+day,?\s+)?$`, "u")),
  before: new RegExp(String.raw`^,?\s+${WHO}\s+${ITS_VERB}\s+${REQUEST}`, "u"),
  label: /(?:^|[\r\n])[^\S\r\n]*(?<own>\p{L}+):[^\S\r\n]*(?:\p{Lu}\p{Ll}+day,?\s+)?$/u,
  ends: /^(?:,?\s+(?:at\s+)?\d{1,2}:\d\d(?::\d\d)?\s*(?:[AaPp]\.?[Mm]\.?)?)?[^\S\r\n]*(?:[\r\n]|$)/u,
};
const TAKEN_BACK = whole(
  "not|never|but|however|although|though|until|unless|if|deemed|considered|treated|again|resubmitted|amended|revised|" +
    "corrected|withdrawn|incomplete|instead|rather|second|first|earlier|previous(?:ly)?|later|erroneously|no",
  "iu",
);
/** What stands before such a form and makes it somebody's saying, a question or a guess. "This letter confirms that" does
 *  not, but another "that" may. */
const HEARSAY =
  /(?<!\p{L})(?:whether|if|how|when|please|you|cannot|\p{L}+n['’]?t|unable|assum\p{L}+|suppos\p{L}+|stat(?:es?|ed|ing)|claim\p{L}*|assert\p{L}*|alleg\p{L}*|believ\p{L}+|sa(?:y|ys|id)|writes?|wrote|den(?:y|ies|ied)|disput\p{L}+|doubt\p{L}*|according|ask\p{L}*)(?!\p{L})/iu;
const THAT = /(?<!\p{L})that\s*$/iu;
const CONFIRMED = /(?<!\p{L})(?:acknowledg(?:e|es|ing)|confirm(?:s|ing)?)\s+that\s*$/iu;
const SAID_AFTER =
  /\?|(?:^|,)\s*(?:as\s+)?(?:you|he|she|they|it\s+is|the\s+\p{L}+)\s+(?:say|state|claim|assert|alleg|believ|said)/iu;
const plainly = (lead: string, after: string) =>
  !HEARSAY.test(lead) && (!THAT.test(lead) || CONFIRMED.test(lead)) && !SAID_AFTER.test(after);
/** Of the days in a sentence, those told by one of these forms, its verb being a word of the question's own; none where
 *  another day stands there otherwise. */
export function daysTold<D extends Stretch>(text: string, days: readonly D[], own: readonly string[]): readonly D[] {
  const mine = new Set(own.map(folded));
  const is = (m: RegExpExecArray | null) => m !== null && mine.has(folded(m.groups?.own ?? ""));
  if (days.length === 0 || TAKEN_BACK.test(text)) return [];
  const around = days.map((d) => ({ d, before: text.slice(0, d.start), after: text.slice(d.end) }));
  if (around.every((x) => FORMS.label.test(x.before) && FORMS.ends.test(x.after)))
    return around.filter((x) => is(FORMS.label.exec(x.before))).map((x) => x.d);
  const [one, ...more] = around;
  if (!one || more.length > 0) return [];
  const told =
    FORMS.after.some((r) => {
      const m = r.exec(one.before);
      return is(m) && plainly(one.before.slice(0, m?.index), one.after);
    }) ||
    (/(?:^|\s)[Oo]n\s+$/u.test(one.before) &&
      is(FORMS.before.exec(one.after)) &&
      plainly(one.before.replace(/[Oo]n\s+$/u, ""), one.after));
  return told ? [one.d] : [];
}

/** Words by which any vote is told to have carried, whether or not the list has them: an item that holds one may tell of
 *  the act, wherever in it the word stands. */
export const CARRYING: readonly string[] = split(
  "approved adopted passed carried awarded authorized ratified enacted prevailed",
);
