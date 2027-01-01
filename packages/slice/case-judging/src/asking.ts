// What a sentence says that the team asked, looked for or didn't find, told apart from what else it states.
//
// The rule. What was only asked bears out a sentence where the whole of it is a report, and then only the words asked:
//   sentence = part, and more of them, each after a mark or a word such as `and` or `but`
//   part     = team asks|doesn't know|... whether X  |  team asks|looks|... for THING  |  team asks "X?"
//            | it is open whether X  |  team|archive finds|holds no THING  |  THING was not found
//            | what the team did to ask, or that no answer came (`PLAIN`, a closed list)
//   X        = words with one verb;  THING = words that say nothing of a thing that is named as there
// Of a sentence with any other part, nothing counts as asked, so that no way of answering it needs to be known.
//
// What the judge doesn't see is what takes a thing as so within X or THING by a noun, an adjective, a participle or a verb
// that the lists lack: `We looked for proof of Ana's theft of $90,000` passes on a search for the $90,000, since of any
// sentence only the figures, dates, names and quotations are held to what it cites, and no other word.

import { dashesApart, plain, QUOTATION } from "./stated.ts";

/** Who a sentence may name as the team or what the team made. */
export const TEAM =
  "we|(?:the|this|our|its) (?:team|project|case|edition|publisher|calculation|workbook|count|sample|search)|(?:first|last|earlier|previous|older) edition|edition \\d+";

// The verbs of asking and looking, by what each takes: `asked the clerk for`, `requested the lease`, `looked for`.
const ASKS = "ask(?:s|ed)?|search(?:es|ed)?|want(?:s|ed)? to know";
const SEEKS = "request(?:s|ed)?|s(?:eeks?|ought)";
const LOOKS = "look(?:s|ed)?";
export const ASKING = `${ASKS}|${SEEKS}|${LOOKS}`;

const NO_LETTER = "(?!\\p{L})";
const WHOLE = "(?<!\\p{L})";

// ---- where a clause ends ----

// What ends what was asked, whatever follows: a mark, or a word by which the sentence goes on to state something.
// The comma of `May 3, 2026` and the full stop of `No. 12` end nothing.
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\p{L}*";
const WITHIN = `(?<=${WHOLE}${MONTH}\\.? \\d{1,2}(?:st|nd|rd|th)?),\\s\\d{4}(?!\\p{Nd})`;
const SHORTENED = `${WHOLE}(?:(?:jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec|nos?)(?=\\.\\s\\p{Nd})|(?:mr|mrs|ms|dr)(?=\\.\\s\\p{L}))`;
/** What ends a company's name ends no clause: `Acme, Inc. paid`. Two signs stand for its comma and its full stop. */
const COMPANY = /(,?)( (?:Inc|Corp|Co|Ltd|LLC|LLP|PLC)(?![\p{L}\p{Nd}]))(\.(?= \p{Ll}))?/gu;
const MARK = `(?!${WITHIN})(?:[;!?]|[,:](?!\\p{Nd})|(?<!\\p{Nd})[,:]|(?<!${SHORTENED})\\.(?=\\s|$))|[()\\[\\]]|\\s[-+=/|*•·→]\\s`;
const GOES_ON =
  "and|but|yet|so(?! far)|nor|as(?! (?:of|well|yet|required))|because|since|although|though|while|whereas";
const LEARNED = "(?:after|before|by|on|upon) (?:finding|learning|seeing|hearing|showing|proving|establishing)";
/** What ties to a thing a clause that takes the thing as so: `the 12 boats that left`. */
const RELATIVE = "that|which|who|whom|whose|what|where|how|why";
// After `for the lease` such a word states something too, and after `whether` it is a part of what was asked.
const TELLS_OF_IT = `${GOES_ON}|${RELATIVE}|when|after|before|until|once|unless|given|despite`;
const endAt = (words: string): RegExp => new RegExp(`${MARK}|${WHOLE}(?:${words})${NO_LETTER}|$`, "iu");
// `Whether anybody knew that 12 boats left` takes it as so, which no list of verbs would tell.
// `Given the $90,000` does too, and not the verb of `whether 12 permits were given`.
const GIVEN = `(?<!${WHOLE}(?:is|are|was|were|be|been|being|has|have|had)(?:n't)? (?:(?:not|never) )?)given`;
const END_OF_QUESTION = endAt(`${GOES_ON}|that|who|whom|whose|which|${GIVEN}|despite|knowing|having|${LEARNED}`);
const END_OF_THING = endAt(TELLS_OF_IT);

// `Only` is among the first of them, and named twice would be read in every way there is.
const HOW = "(?:(?:\\p{L}+ly|also|again|already|first|just|later|now|still|then) )*";
const MEMBERS = "(?:members?|owners?)";
const ON_A_DAY = `(?:in|on|since) (?:${MONTH}\\.?(?: \\d{1,2})?(?:,? \\d{4})?|\\d{4}),? `;
const CLAUSE = `(?:^|[-.,;:!?)] |${WHOLE}(?:and|but|so|then|yet) )(?:${ON_A_DAY})?`;
// It begins its clause, since `the lease we asked for cost $90,000` states what the lease cost; and nothing stands between
// it and its verb that denies it or says that the team was asked.
const ASKED = new RegExp(
  `${CLAUSE}${HOW}(?:(?:an?|one|the|another) (?:team )?${MEMBERS} of )?(?<who>${TEAM})(?:(?:'s)? ${MEMBERS})?(?:'(?:ve|re|ll|d))? ${HOW}(?<helps>(?:do|does|did|will|have|has|had|been|am|are|is|was|were) ${HOW}){0,2}(?<verb>(?<asks>${ASKS}|asking|searching)|(?<seeks>${SEEKS}|requesting|seeking)|(?<looks>${LOOKS}|looking))${NO_LETTER}`,
  "giu",
);
// Of any other, such as `the project`, `sought $90,000` may be said of somebody else's, and `the edition asked for` of what
// was asked for; so only what it asks with `whether` or in quotation marks is taken as asked.
const WE = /^we$/iu;
const ASKS_ITSELF = /^(?:we|(?:the|this|our) (?:team|search))$/iu;
/** That the team was asked says nothing of what it asked: after a form of `be`, only `asking` does. */
const WAS_ASKED = new RegExp(
  `${WHOLE}(?:been|am|are|is|was|were|'re) ${HOW}(?:ask|search|request|sought|look|seek|want)(?!\\p{L}*ing)`,
  "iu",
);
/** `Its team` is whoever's the sentence spoke of before. */
const ANOTHERS = /^its /iu;
/** Words that after any but `we` may name a thing: `the team request for $90,000 was paid`. */
const MAY_NAME = /^(?:ask|look|search(?:es)?|requests?)$/iu;
// Whom or where the team asked, in a few words, none of which says something of them: `the office paying for 12 boats`.
const whom = (most: number): string =>
  `(?: (?!(?:${TELLS_OF_IT})${NO_LETTER}|\\p{L}*(?:ing|ed|aid|ble)${NO_LETTER})[\\p{L}\\p{Nd}'-]+){0,${most}}`;
const WHOM = whom(5);
const IF = new RegExp(`^${whom(10)} if${NO_LETTER}`, "iu");
const WHETHER_TOO = new RegExp(`^(?:,? (?:and|or)|and|or|,) whether${NO_LETTER}`, "iu");
const FOR_TOO = new RegExp(`^(?:,? (?:and|or)|and|or) for${NO_LETTER}`, "iu");
const QUOTED = new RegExp(`^${WHOM}[,:]? +\uE000(\\d+)\uE001`, "iu");
const NOT_OF_IT = "(?! (?:which|whom|whose))";
// Whoever asks or looks for a thing says that they haven't got it; `asked about the payment` takes it as made.
const FOR: Readonly<Record<"asks" | "seeks" | "looks", RegExp>> = {
  asks: new RegExp(`^${WHOM} for${NO_LETTER}${NOT_OF_IT}`, "iu"),
  seeks: /^(?! (?:by|for|of|out|to)(?!\p{L}))/iu,
  looks: new RegExp(`^(?: again)? for${NO_LETTER}${NOT_OF_IT}`, "iu"),
};

// ---- what takes a thing as so ----

const IS_RELATIVE = new RegExp(`^(?:${RELATIVE})${NO_LETTER}`, "iu");
const NAMES_IT = "the|this|that|these|those|his|her|its|their|our|\\p{L}+'s|\\p{L}+s'";
const DEFINITE = new RegExp(`${WHOLE}(?:${NAMES_IT})(?!\\p{L})`, "iu");
const INDEFINITE = /^ ?(?:an?|any|some|another|no|nothing|none)(?!\p{L})/iu;
const PAST =
  "\\p{L}{3,}(?<!e|hundr|limit|unit|ahm|mohamm|muhamm)ed|used|owed|sued|died|lied|paid|sold|gave|given|made|took|taken|stole|stolen|left|kept|held|sent|spent|lent|bought|wrote|written|got|won|lost|found|built|hid|hidden|broke|broken|knew|known|put|cut|told|said|saw|seen|ran|went|gone|came|met|drew|drawn|hurt";
const SAYS_OF_IT = new RegExp(
  `${WHOLE}(?:he|she|they|it|we|you|is|are|was|were|has|have|had|would|should|must|do|does|did|owes?|pays|owns|keeps|hides|(?<!${WHOLE}(?:the|an?|no|any|this|that|our|their|its|his|her) )(?:${PAST}))${NO_LETTER}`,
  "iu",
);
/** Whether the words for a thing say something of it, by a closed list of verbs: `the $90,000 Acme paid`. One that isn't
 *  said to be there says nothing: `a lease signed in 2019`; but what it is of may: `any trace of the money Ana took`. */
function isTaken(thing: string): boolean {
  const from = INDEFINITE.test(thing) ? thing.search(DEFINITE) : 0;
  return from >= 0 && SAYS_OF_IT.test(thing.slice(from));
}

const HELPERS =
  "is|are|was|were|am|be|has|have|had|would|should|must|do|does|did|will|can|could|may|might|cannot|(?:is|are|was|were|has|have|had|would|should|must|do|does|did|wo|ca|could)n't";
const isHelper = new RegExp(`^(?:${HELPERS})$`, "u");
const isVerb = new RegExp(`^(?:${PAST}|agreed|knows?|sees?|admits?|regrets?|remembers?|realizes?|notices?)$`, "u");
const isPassedOver = /^(?:not|never|ever|yet|also|again|already|still|just|only|\p{L}+ly)$/u;
const LEADS_TO_PLACE = /^(?:by|under|in|on|to|for|at|from|with|of)$/u;
const COUNTS_OR_NAMES = new RegExp(`^(?:${NAMES_IT}|an?|any|some|all|no|\\p{Nd}+)$`, "u");
/** Whether the words after `whether` have more than one verb, so that one may take the other as so: `the mayor knew Ana
 *  took $90,000`. `Or` asks another thing, and `the lease signed in 2019` says which lease. */
const hasTwoVerbs = (question: string): boolean =>
  question.split(/ or /iu).some((one) => {
    const said = one.match(/[\p{L}\p{Nd}]+(?:'\p{L}+)?/gu) ?? [];
    let [count, isHelped] = [0, false];
    for (const [i, word] of said.entries()) {
      if (/^(?:been|being)$/u.test(word) || (word === "to" && /^(?:be|have)$/u.test(said[i + 1] ?? "")))
        isHelped = true;
      else if (isHelper.test(word)) {
        if (!isHelped) count++;
        isHelped = true;
      } else if (isVerb.test(word)) {
        const isOfIt =
          count === 0 && (LEADS_TO_PLACE.test(said[i + 1] ?? "") || COUNTS_OR_NAMES.test(said[i - 1] ?? ""));
        if (!isHelped && !isOfIt && !/^(?:the|an?|no|any|this|our|their|its|his|her)$/u.test(said[i - 1] ?? ""))
          count++;
        isHelped = false;
      } else if (!isPassedOver.test(word)) isHelped = false;
    }
    return count > 1;
  });

// `No record that the county paid`: the clause says what wasn't found, and takes nothing as so; `no reason that it paid`
// does.
const THAT_IT_IS = new RegExp(
  `^(?: (?!(?:${NAMES_IT})(?!\\p{L}))\\p{L}+){0,3}?(?:(?:^| (?:record|evidence|proof|signs?|indication|mention|trace|word)) that| whether| (?:showing|saying|stating)(?: that| whether)?)${NO_LETTER}`,
  "iu",
);

// ---- what a report may say besides ----

const PARTS = new RegExp(`${MARK}|${WHOLE}(?:${GOES_ON}|then)${NO_LETTER}`, "iu");
const IS_OPEN =
  "(?:(?:is|was|are|were|remains?|stays?|has been)(?: still)? (?:open|unknown|unclear|undecided|unanswered|not (?:yet )?(?:known|clear|shown|settled|told))|(?:is|was|are|were)n't (?:yet )?(?:known|clear|shown|settled|told))";
const DAY_OF_IT = `(?:in|on|since|by|before|until) (?:${MONTH}\\.?(?: \\d{1,2})?(?:,? \\d{4})?|\\d{4}|then)`;
const SINCE = `(?: ?(?:us|to us|yet|so far|to date|either|again|there|here|today|since|in time|twice|${DAY_OF_IT}))`;
const TAIL = `(?:${SINCE})*`;
// Somebody in a few words, none of which says something of them.
const SOMEBODY = `(?:(?!(?:${RELATIVE}|${HELPERS}|${PAST}|about|for|\\p{L}+ing)${NO_LETTER})[\\p{L}\\p{Nd}'-]+ ?){1,6}`;
const NOT = "(?:has|have|had|did|does|do|could|can|would|will)(?:n't| not| never)|cannot|never";
const REPLY =
  "(?:answer(?:ed)?|repl(?:y|ied)|respon(?:d|ded)|(?:write|written|wrote|hear|heard) back|(?:come|came|get|got) back to us)";
const NO_REPLY = "no (?:answer|reply|response|word)";
const TO_IT = "(?: (?:the|this|that|our|either|any) (?:question|letter|request)s?| to (?:it|them))?";
/** Whom the team may be sent on to. `It pointed us to the payment` says that there was one. */
const SENT_ON = `(?:(?!(?:about|as|at|by|from|in|of|on|that|with)${NO_LETTER})[\\p{L}'-]+ ){0,5}(?:agency|archive|assessor|attorney|auditor|authority|board|bureau|city|clerk|commission|committee|company|council|counsel|county|court|department|director|lawyer|library|manager|mayor|ministry|office|officer|police|port|registrar|registry|secretary|site|solicitor|state|town|treasurer|website)s?`;
/** What may stand in a report beside what was asked: what the team did to ask, and that no answer came. Nothing that
 *  answers is among them, and neither is a denial of anything else: `nobody disputes it` says that it is so. */
const PLAIN = new RegExp(
  `^(?:|first|second|third|also|later|finally|next|again|(?:(?:${SINCE})+ )?(?:in vain|without (?:success|result|${NO_REPLY.replace("no ", "an? ")}))|(?=.)${TAIL}|${[
    `(?:(?:(?:an?|one|the|another) (?:team )?${MEMBERS} of )?(?:we|(?:the|this|our) team) ${HOW}(?:(?:have|had|did) ${HOW})?|${HOW})(?:(?:asked|ask|wrote|write|looked|look|searched|search|visited|checked|inquired|enquired)(?: for (?:it|them)| ${SOMEBODY})?)${TAIL}`,
    `${SOMEBODY}(?:${NOT}) ${HOW}(?:yet |ever )?${REPLY}${TO_IT}${TAIL}`,
    `(?:nobody|no one|none|neither)(?: of (?:them|these|those))? (?:(?:has|have|had|could|can|would) )?${REPLY}${TO_IT}${TAIL}`,
    `(?:nobody|no one|none|neither)(?: of (?:them|these|those))? (?:(?:has|have|had) )?(?:told us|(?:could|can|would) (?:say|tell us))${TAIL}`,
    `we ${HOW}(?:${NOT}) (?:yet |been )?(?:know|tell|say|learn|told|heard|hear|learned|find out)${TAIL}`,
    `(?:we )?${HOW}(?:(?:have|had) )?(?:got|received|had|have|were given|been given) ${NO_REPLY}${TAIL}`,
    `we (?:are|were) (?:still )?waiting(?: for (?:an?|the|their|its) (?:answer|reply|response))?${TAIL}`,
    `${NO_REPLY}(?: (?:from|by) ${SOMEBODY})? ?(?:(?:has |had )?(?:come|came|followed|arrived)|(?:was|has been) (?:given|received|sent))?${TAIL}`,
    `(?:it|this|that|which|both|they|these|the (?:question|matter|answer)) ${IS_OPEN}${TAIL}`,
    `${SOMEBODY}(?:(?:has|have) )?(?:referred|sent|directed|pointed) us (?:back )?to ${SENT_ON}${TAIL}`,
  ].join("|")})$`,
  "iu",
);
/** Another of the things looked for: `leases, contracts and receipts`. */
const ANOTHER_THING = /^(?!(?:yes|success|exists|was|has|does)$)(?:(?:an?|any|other) \p{Ll}+|\p{Ll}{2,}s)$/u;

/** The words by which a part of `PLAIN` tells that nothing is known or that no answer came. Where what was asked has the
 *  same word, the part answers it: `whether the 12 gates were open, and they are open`. */
const TELLS_BY = [
  ...[/(?<!\p{L})open/iu, /kn[eo]w/iu, /clear/iu, /decided/iu, /answer/iu, /(?<!\p{L})show/iu, /settled/iu],
  ...[/(?<!\p{L})(?:told|tell)/iu, /(?<!\p{L})repl(?:y|ied|ies)/iu, /respon[ds]/iu, /(?<!\p{L})(?:say|said)/iu],
  ...[/(?<!\p{L})hear/iu, /(?<!\p{L})learn/iu, /(?<!\p{L})back(?!\p{L})/iu],
];
/** The question itself can't be what was asked about. */
const OF_THE_QUESTION = /^the (?:question|matter|answer) /iu;
const answersIt = (part: string, asked: string): boolean =>
  !OF_THE_QUESTION.test(part) && TELLS_BY.some((word) => word.test(part) && word.test(asked));

// ---- a sentence read ----

type Stretch = readonly [start: number, end: number];

/** A sentence made ready to be read: each quotation is one sign in it, so that nothing in one ends a clause outside it,
 *  and a line ends one. */
class Read {
  readonly words: string;
  readonly #quotations: string[] = [];

  constructor(text: string) {
    const apart = text.replace(QUOTATION, (one) => ` \uE000${this.#quotations.push(one) - 1}\uE001 `);
    this.words = plain(dashesApart(apart.replace(/[\n\v\f\r\u0085\u2028\u2029]+/g, " ; "))).replace(
      COMPANY,
      (_, comma: string, kind: string, stop = "") => `${comma && "\uE002"}${kind}${stop && "\uE003"}`,
    );
  }

  quotation(place: string | undefined): string {
    return this.#quotations[Number(place)] ?? "";
  }

  endOf(start: number, end: RegExp): number {
    return start + this.words.slice(start).search(end);
  }

  /** The sentence without some stretches of it, its quotations put back. */
  without(stretches: readonly Stretch[]): string {
    const kept: string[] = [];
    let from = 0;
    for (const [start, end] of [...stretches].sort(([a], [b]) => a - b)) {
      if (start < from) continue;
      kept.push(this.words.slice(from, start));
      from = end;
    }
    return this.#written([...kept, this.words.slice(from)].join(" , "));
  }
  #written(words: string): string {
    return words
      .replaceAll("\uE002", ",")
      .replaceAll("\uE003", ".")
      .replace(/\uE000(\d+)\uE001/g, (_, place: string) => this.quotation(place));
  }

  /** Whether the sentence says nothing but the stretches given and what `PLAIN` lists, which answers nothing of the words
   *  asked. */
  isReport(said: readonly Stretch[], words: readonly Stretch[], hasThing: boolean): boolean {
    const asked = this.#written(words.map(([start, end]) => this.words.slice(start, end)).join(" , "));
    let from = 0;
    const others: string[] = [];
    for (const [start, end] of [...said].sort(([a], [b]) => a - b)) {
      if (start > from) others.push(this.words.slice(from, start));
      from = Math.max(from, end);
    }
    others.push(this.words.slice(from));
    return others.every((one) =>
      one.split(PARTS).every((each) => {
        const part = each.trim();
        return (PLAIN.test(part) && !answersIt(part, asked)) || (hasThing && ANOTHER_THING.test(part));
      }),
    );
  }
}

// Nobody takes as so what they say `whether` of, so there any words of the team's do: `we don't know whether`, `we wrote to
// the clerk to ask whether`. It is open, too, where nobody is named.
const SAYS_WHETHER = new RegExp(
  `${CLAUSE}(?:it ${HOW}${IS_OPEN} |(?:the|this|our|one|an?) (?:open )?question (?:is|was|remains|asks) |${HOW}(?:(?:an?|one|the|another) (?:team )?${MEMBERS} of )?(?<who>${TEAM})(?!\\p{L})(?<how>[^.;:!?()\uE000]{0,300}?) )whether${NO_LETTER}`,
  "giu",
);
const DID_NOT_ASK = new RegExp(
  `(?:${WHOLE}(?:not|never)|n't) ${HOW}(?:\\p{L}+ ){0,2}?(?:ask|search|request|sought|seek|look|inquir)`,
  "iu",
);

const BEGINS_A_PART = new RegExp(
  `^${HOW}(?:(?:${HELPERS}|been) (?:(?:not|never|yet|ever) )*${HOW}){0,3}(?:\\p{L}+|$)`,
  "iu",
);
/** Whether the words between the team and `whether` say what the team does and no more: `wrote to the clerk to ask`, and
 *  not `know the mayor took bribes, and ask`. */
const isOfTeamAlone = (how: string): boolean =>
  how.split(PARTS).every((part) => !SAYS_OF_IT.test(part.trim().replace(BEGINS_A_PART, "")));

/** `We state that Ana lied about whether` says something of Ana, and not that the team asked. */
const STATES = new RegExp(
  `${WHOLE}(?:that|who|whom|whose|which|as|because|since|although|though|while|whereas)${NO_LETTER}`,
  "iu",
);

/** What reports say in a sentence: each as a whole, the words that it says were asked, sought or not found, and whether one
 *  names a thing. */
type Reports = { readonly whole: readonly Stretch[]; readonly words: readonly Stretch[]; readonly hasThing: boolean };

/** What a sentence says that the team asked or looked for. */
function askedIn(read: Read): Reports {
  const { words } = read;
  const whole: Stretch[] = [];
  const found: Stretch[] = [];
  let hasThing = false;
  /** Takes the question that begins at a place, and each that follows at once. */
  const takeFrom = (report: number, first: number): void => {
    const mine: Stretch[] = [];
    let end = first;
    for (let start: number | null = first; start !== null; ) {
      end = read.endOf(start, END_OF_QUESTION);
      if (end > start) mine.push([start, end]);
      const too = WHETHER_TOO.exec(words.slice(end));
      start = too === null ? null : end + too[0].length;
    }
    if (mine.some(([from, to]) => hasTwoVerbs(words.slice(from, to)))) return;
    whole.push([report, end]);
    found.push(...mine);
  };
  for (const { 0: said, index, groups = {} } of words.matchAll(SAYS_WHETHER)) {
    const { who = "", how = "" } = groups;
    if (![DID_NOT_ASK, WAS_ASKED, STATES].some((one) => one.test(how)) && isOfTeamAlone(how) && !ANOTHERS.test(who))
      takeFrom(index, index + said.length);
  }
  for (const { 0: said, index, groups = {} } of words.matchAll(ASKED)) {
    const verb = index + said.length;
    const { who = "", helps, verb: how = "" } = groups;
    if (ANOTHERS.test(who) || WAS_ASKED.test(said)) continue;
    if (!WE.test(who) && helps === undefined && MAY_NAME.test(how)) continue;
    const after = words.slice(verb);
    const quoted = QUOTED.exec(after);
    if (quoted !== null && /\?[^\p{L}\p{Nd}]*$/u.test(read.quotation(quoted[1]))) {
      const end = verb + quoted[0].length;
      whole.push([index, end]);
      found.push([end - `\uE000${quoted[1]}\uE001`.length, end]);
      continue;
    }
    const conditional = IF.exec(after);
    if (conditional !== null) {
      takeFrom(index, verb + conditional[0].length);
      continue;
    }
    const way = (["asks", "seeks", "looks"] as const).find((one) => groups[one] !== undefined) ?? "asks";
    const thing = ASKS_ITSELF.test(who) ? FOR[way].exec(after) : null;
    if (thing === null) continue;
    const from = verb + thing[0].length;
    const clause = THAT_IT_IS.exec(words.slice(from));
    if (clause !== null) {
      takeFrom(index, from + clause[0].length);
      continue;
    }
    const mine: Stretch[] = [];
    let isTakenSo = false;
    let end = from;
    for (let start: number | null = from; start !== null; ) {
      end = read.endOf(start, END_OF_THING);
      const sought = words.slice(start, end);
      isTakenSo ||= end === start || isTaken(sought) || /(?<!\p{L})whether(?!\p{L})/iu.test(sought);
      mine.push([start, end]);
      const too = FOR_TOO.exec(words.slice(end));
      start = too === null ? null : end + too[0].length;
    }
    if (isTakenSo) continue;
    hasThing = true;
    whole.push([index, end]);
    found.push(...mine);
  }
  return { whole, words: found, hasThing };
}

const isAllReport = (read: Read, asked: Reports, unfound: Reports): boolean =>
  read.isReport(
    [...asked.whole, ...unfound.whole],
    [...asked.words, ...unfound.words],
    asked.hasThing || unfound.hasThing,
  );

/** What a sentence says beside the words that it says the team asked or looked for, such as the day it asked on; `null`
 *  where it says so of nothing, or says anything that is no report, as in `We asked whether 12 boats left, and the clerk
 *  agreed`. Then all of it is stated. It is told by closed lists of English words. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
export function besideAsked(text: string): string | null {
  const read = new Read(text);
  const asked = askedIn(read);
  return asked.words.length > 0 && isAllReport(read, asked, unfoundIn(read)) ? read.without(asked.words) : null;
}

// ---- a search that came to nothing ----

const SOUGHT_IN =
  "archives?|register|registry|records?|internet|web|site|website|index|database|docket|minutes|agendas?|files?|papers|documents|results?";
const WHO_SOUGHT = "we|(?:the|this|our) (?:team|search(?:es)?)";
// Nobody else is among them: `The county has no lease` is flatly said of the county.
const LOOKED_IN = `${WHO_SOUGHT}|(?:the|this|our|its|an?) (?:[\\p{L}\\p{Nd}'-]+ ){0,4}(?:${SOUGHT_IN})`;
const NOTHING = `(?:nothing|none|no(?! (?:doubt|later|longer|less|fewer|more|matter|question|wonder|sooner|one)${NO_LETTER}))${NO_LETTER}`;
// What was sought, where it stands before its verb, in its own clause.
const SOUGHT = `(?:(?! (?:${GOES_ON}|${RELATIVE})${NO_LETTER})(?:[^.,;:!?()]|(?<=\\p{Nd})[.,:](?=\\p{Nd}))){1,200}?`;
/** `Found guilty` is what somebody was found to be, and not that a search found them. */
const AS_FOUND = `${NO_LETTER}(?= ?(?:[-.,;:!?()]|$)| (?:in|on|at|by|through|among|under|with|for|from|anywhere|either|there|here|online|and|but|so|or)${NO_LETTER})(?! in (?:breach|violation|compliance|contempt|default)${NO_LETTER})`;
const WAS_NOT_FOUND = new RegExp(
  `${CLAUSE}(?:(?<none>${NOTHING}(?:${SOUGHT})?) (?:was|were|is|are|(?:has|have|had) been|could be|can be)|(?<sought>${SOUGHT})(?: (?:was|were|is|are|could|can|has|have|had)(?:n't| not| never)| cannot)(?: been| be)?) ${HOW}(?:found|located)${AS_FOUND}`,
  "giu",
);
const FINDS_NONE = `(?:(?:(?:can|could) )?find|finds|(?:(?:has|have|had) ${HOW})?(?:found|located|returned|saw|seen)|returns?) ${NOTHING}|(?:(?:do|does|did|could|can)(?:n't| not)|cannot) ${HOW}(?:find|locate|see)|(?:(?:has|have|had)(?:n't| not| never)|never) (?:yet )?(?:found|located|seen)|(?:failed|(?:was|were|is|are|been) (?:unable|not able)|(?:(?:has|have|had)(?:n't| not)|not) been able) to (?:find|locate)`;
/** `The archive was searched for a lease`, by whoever: the search is what the sentence rests on. */
const WAS_SEARCHED = `(?:was|were|has been|have been) ${HOW}searched(?: again)? for`;
const HOLDS_NONE = `(?:show(?:s|ed)?|holds?|held|names?|named|lists?|listed|contain(?:s|ed)?|mention(?:s|ed)?|gives?|gave|has|have|had) ${NOTHING}|(?:do|does|did)(?:n't| not) ${HOW}(?:show|hold|name|list|contain|mention|give|have)`;
// `We searched the archive and found no lease` names who found none only before.
const FOUND_NOTHING = new RegExp(
  `(?:${CLAUSE}${HOW}(?:${LOOKED_IN})(?:'(?:ve|d))?(?<about> (?:of|for|in|on|through) ${SOUGHT})? ${HOW}(?:${FINDS_NONE}|${HOLDS_NONE}|${WAS_SEARCHED})|(?<=${WHOLE}(?:${WHO_SOUGHT}) ${HOW}(?:${ASKING})${NO_LETTER}[^.;:!?]{0,200}(?:and|but) )${HOW}(?:${FINDS_NONE}))${NO_LETTER}`,
  "giu",
);
const IT_ALONE = new RegExp(`^ (?:it|them)${TAIL}$`, "iu");
/** `And no boat left` is flatly said, so what it adds may have no verb. */
const NO_OTHER = new RegExp(`^(?:,? (?:and|or|nor)|and|or|nor) no${NO_LETTER}`, "iu");
/** What a sentence says that a search didn't find. */
// canon:e67qcz — Absence is recorded
// canon:q6he54 — An absence is never generalized without an authority for the generalization
function unfoundIn(read: Read): Reports {
  const { words } = read;
  const whole: Stretch[] = [];
  const found: Stretch[] = [];
  /** Takes what wasn't found: what stands after the verb, what is said of it before, and each that `and no` adds. */
  const take = ({ 0: said, index }: RegExpExecArray, before = "", isAdded = false): void => {
    const verb = index + said.length;
    const after = words.slice(verb);
    const clause = THAT_IT_IS.exec(after);
    const end = clause === null ? read.endOf(verb, END_OF_THING) : read.endOf(verb + clause[0].length, END_OF_QUESTION);
    const thing = words.slice(verb, end);
    const isSaid =
      clause === null
        ? !IT_ALONE.test(thing) &&
          (isAdded
            ? SAYS_OF_IT.test(thing)
            : isTaken(/(?<!\p{L})(?:no|nothing|none)$/iu.test(said) ? ` no${thing}` : thing))
        : hasTwoVerbs(words.slice(verb + clause[0].length, end));
    if (isSaid || SAYS_OF_IT.test(before)) return;
    whole.push([index, end]);
    found.push([verb, end]);
    const at = index + said.indexOf(before);
    if (before !== "") found.push([at, at + before.length]);
    const too = NO_OTHER.exec(words.slice(end));
    if (too !== null) take(Object.assign(too, { index: end }), "", true);
  };
  for (const one of words.matchAll(WAS_NOT_FOUND)) take(one, one.groups?.["none"] ?? one.groups?.["sought"]);
  for (const one of words.matchAll(FOUND_NOTHING)) take(one, one.groups?.["about"]);
  return { whole, words: found, hasThing: found.length > 0 };
}

/** The same beside what a sentence says, too, that a search didn't find, as in `The archive was searched on May 3, 2026 for a
 *  lease`. What is flatly denied, as in `Acme never paid $90,000`, is stated: that nothing was found doesn't show
 *  it. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
export function besideSought(text: string): string | null {
  const read = new Read(text);
  const [asked, unfound] = [askedIn(read), unfoundIn(read)];
  const words = [...asked.words, ...unfound.words];
  return words.length > 0 && isAllReport(read, asked, unfound) ? read.without(words) : null;
}

// ---- a question ----

const HELPS = "(?:did|does|do|was|were|is|are|has|have|had|will|would|can|could|should)(?:n't)?";
const ASKS_BY = `(?:${HELPS}|who|whom|whose|what|which|(?:when|where|why|how)(?: \\p{L}+)? ${HELPS})${NO_LETTER}`;
// After a comma `who` and `which` may tell of somebody: `12 boats left, which Ana knew, so why was it paid?`.
const IS_ASKED = new RegExp(
  `^(?:(?:and|but|so|or|then) )?${ASKS_BY}|, (?:(?:and|but|so|or|then) )?(?:(?:why|how)(?: \\p{L}+)? )?${HELPS}${NO_LETTER}`,
  "iu",
);
/** Where a question may begin after something else, which asks only where it is put as a question. So a full stop ends
 *  nothing in `Did John A. Smith pay it?`. */
const ASKS_NEXT = new RegExp(
  `;|[:](?!\\p{Nd})|\\s-\\s|(?<!${SHORTENED})\\.(?=\\s)|,? (?:and|but|so|yet) (?=(?:${ASKS_BY}|when|where|why|how)${NO_LETTER} \\S)`,
  "giu",
);
const ASKED_OF_IT = new RegExp(
  `, (?:right|correct|true|yes|no|${HELPS}(?: not)? (?:it|he|she|they|we|you|there|this|that)(?: not| so)?) ?$`,
  "iu",
);

/** What a question states beside what it asks: `12 boats left` in `12 boats left, so why was $90,000 paid?`. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
export function besideQuestion(text: string): string {
  const read = new Read(text);
  const asked: Stretch[] = [];
  let from = 0;
  for (const { 0: stop, index } of read.words.matchAll(/[?!]/g)) {
    if (stop === "?") {
      let start = from;
      for (const one of read.words.slice(from, index).matchAll(ASKS_NEXT)) {
        const at = from + one.index;
        if (!IS_ASKED.test(read.words.slice(start, at).trim())) start = at + one[0].length;
      }
      const last = read.words.slice(start, index).trim();
      if (!ASKED_OF_IT.test(last) || IS_ASKED.test(last.replace(ASKED_OF_IT, ""))) asked.push([start, index]);
    }
    from = index + 1;
  }
  const beside = read.without(asked);
  return besideAsked(beside) ?? beside;
}
