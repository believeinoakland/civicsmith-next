// What a sentence says that the team asked, looked for or didn't find, told apart from what else it states.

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
const MARK = `(?!${WITHIN})(?:[;!?]|[,:](?!\\p{Nd})|(?<!\\p{Nd})[,:]|(?<!${SHORTENED})\\.(?=\\s|$))|[()\\[\\]]|\\s[-+=/|*•·→]\\s`;
const GOES_ON = "and|but|yet|so|nor|as|because|since|although|though|while|whereas";
const LEARNED = "(?:after|before|by|on|upon) (?:finding|learning|seeing|hearing|showing|proving|establishing)";
/** What ties to a thing a clause that takes the thing as so: `the 12 boats that left`. */
const RELATIVE = "that|which|who|whom|whose|what|where|how|why";
// After `for the lease` such a word states something too, and after `whether` it is a part of what was asked.
const TELLS_OF_IT = `${GOES_ON}|${RELATIVE}|when|after|before|until|once|unless|given|despite`;
const endAt = (words: string): RegExp => new RegExp(`${MARK}|${WHOLE}(?:${words})${NO_LETTER}|$`, "iu");
const END_OF_QUESTION = endAt(`${GOES_ON}|given|despite|knowing|having|${LEARNED}`);
const END_OF_THING = endAt(TELLS_OF_IT);

const HOW = "(?:(?:\\p{L}+ly|also|again|already|first|just|later|now|only|still|then) )*";
const MEMBERS = "(?:members?|owners?)";
const CLAUSE = `(?:^|[-.,;:!?)] |${WHOLE}(?:and|but|so|then|yet) )`;
// It begins its clause, since `the lease we asked for cost $90,000` states what the lease cost; and nothing stands between
// it and its verb that denies it or says that the team was asked.
const ASKED = new RegExp(
  `${CLAUSE}${HOW}(?:(?:an?|one|the|another) (?:team )?${MEMBERS} of )?(?<who>${TEAM})(?:(?:'s)? ${MEMBERS})? ${HOW}(?<helps>(?:do|does|did|will|have|has|had) ${HOW})?(?<verb>(?<asks>${ASKS})|(?<seeks>${SEEKS})|(?<looks>${LOOKS}))${NO_LETTER}`,
  "giu",
);
// Of any other, such as `the project`, `sought $90,000` may be said of somebody else's, and `the edition asked for` of what
// was asked for; so only what it asks with `whether` or in quotation marks is taken as asked.
const WE = /^we$/iu;
const ASKS_ITSELF = /^(?:we|(?:the|this|our) (?:team|search))$/iu;
/** `Its team` is whoever's the sentence spoke of before. */
const ANOTHERS = /^its /iu;
/** Words that after any but `we` may name a thing: `the team request for $90,000 was paid`. */
const MAY_NAME = /^(?:ask|look|search(?:es)?|requests?)$/iu;
// Whom or where the team asked, in a few words, none of which says something of them: `the office paying for 12 boats`.
const whom = (most: number): string =>
  `(?: (?!(?:${TELLS_OF_IT})${NO_LETTER}|\\p{L}*(?:ing|ed|aid|ble)${NO_LETTER})[\\p{L}\\p{Nd}'-]+){0,${most}}`;
const WHOM = whom(5);
const WHETHER = new RegExp(`^${whom(10)} (?:whether|if)${NO_LETTER}`, "iu");
const WHETHER_TOO = new RegExp(`^(?:,? (?:and|or)|and|or|,) whether${NO_LETTER}`, "iu");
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

const HAS_IT =
  "(?:\\p{L}+ ){0,3}(?<!(?:not|never|nor|nobody|one) )(?:found|got|received|won|obtained|recovered|saw|has|have|had) (?:it|them|him|her|both|all|one|some|these|those)";
/** What answers at once what was asked, and so states it: `, and they did`, `. It was.`, `and found them`. */
const ANSWERED = new RegExp(
  `^(?: ?[-.,;:!?()])* ?(?:(?:and|but|so|as|because|since|then|yet|though|although|which|while|indeed|in fact),? )*(?:(?:they|it|he|she|this|that|these|those|which|all|both|some|one|most) ${HOW}(?:do|does|did|is|are|was|were|has|have|had)(?:n't| not| so| indeed)?|so (?:it|they|he|she) (?:did|is|was|were|has|had)|yes|no|true|the answer (?:is|was) (?:yes|no)|${HAS_IT})(?= ?[-.,;:!?()]| (?:and|but|because|since|so|as)${NO_LETTER}|$)`,
  "iu",
);

// ---- a sentence read ----

type Stretch = readonly [start: number, end: number];

/** A sentence made ready to be read: each quotation is one sign in it, so that nothing in one ends a clause outside it,
 *  and a line ends one. */
class Read {
  readonly words: string;
  readonly #quotations: string[] = [];

  constructor(text: string) {
    const apart = text.replace(QUOTATION, (one) => ` \uE000${this.#quotations.push(one) - 1}\uE001 `);
    this.words = plain(dashesApart(apart.replace(/[\n\v\f\r\u0085\u2028\u2029]+/g, " ; ")));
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
    return [...kept, this.words.slice(from)]
      .join(" , ")
      .replace(/\uE000(\d+)\uE001/g, (_, place: string) => this.quotation(place));
  }

  /** Whether the words after a place answer at once what was asked before it. */
  isAnswered(end: number): boolean {
    return ANSWERED.test(this.words.slice(end));
  }
}

/** The stretches of a sentence that say what the team asked or looked for. */
function askedIn(read: Read): readonly Stretch[] {
  const { words } = read;
  const found: Stretch[] = [];
  for (const { 0: said, index, groups = {} } of words.matchAll(ASKED)) {
    const verb = index + said.length;
    const { who = "", helps, verb: how = "" } = groups;
    if (verb <= (found.at(-1)?.[1] ?? 0) || ANOTHERS.test(who)) continue;
    if (!WE.test(who) && helps === undefined && MAY_NAME.test(how)) continue;
    const after = words.slice(verb);
    const mine: Stretch[] = [];
    let end = verb;
    const quoted = QUOTED.exec(after);
    if (quoted !== null && /\?[^\p{L}\p{Nd}]*$/u.test(read.quotation(quoted[1]))) {
      end = verb + quoted[0].length;
      mine.push([end - `\uE000${quoted[1]}\uE001`.length, end]);
    } else {
      const way = (["asks", "seeks", "looks"] as const).find((one) => groups[one] !== undefined) ?? "asks";
      const thing = ASKS_ITSELF.test(who) ? FOR[way].exec(after) : null;
      const whether = WHETHER.exec(after);
      let start: number | null = null;
      if (whether !== null) start = verb + whether[0].length;
      else if (thing !== null) {
        const from = verb + thing[0].length;
        end = read.endOf(from, END_OF_THING);
        const within = words.slice(from, end).search(/(?<!\p{L})whether(?!\p{L})/iu);
        if (within >= 0) start = from + within;
        else if (
          end > from &&
          !isTaken(words.slice(from, end)) &&
          !IS_RELATIVE.test(words.slice(end).replace(/^, /, ""))
        )
          mine.push([from, end]);
      }
      while (start !== null) {
        end = read.endOf(start, END_OF_QUESTION);
        if (end > start) mine.push([start, end]);
        const too = WHETHER_TOO.exec(words.slice(end));
        start = too === null ? null : end + too[0].length;
      }
    }
    if (!read.isAnswered(end)) found.push(...mine);
  }
  return found;
}

/** What a sentence states beside what it says that the team asked or looked for, as in `We asked whether 12 boats left, and
 *  state that $90,000 was paid`; `null` where it says so of nothing. What was asked ends with its clause. It is told by a
 *  closed list of English words, and where it can't be told, all of the sentence is stated. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
export function besideAsked(text: string): string | null {
  const read = new Read(text);
  const asked = askedIn(read);
  return asked.length === 0 ? null : read.without(asked);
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
const FINDS_NONE = `(?:(?:(?:can|could) )?find|finds|found|located|returned|returns?) ${NOTHING}|(?:(?:do|does|did|could|can)(?:n't| not)|cannot) ${HOW}(?:find|locate)|(?:(?:has|have|had)(?:n't| not| never)|never) (?:yet )?(?:found|located)`;
const HOLDS_NONE = `(?:show(?:s|ed)?|holds?|held|names?|named|lists?|listed|contain(?:s|ed)?|mention(?:s|ed)?|gives?|gave|has|have|had) ${NOTHING}|(?:do|does|did)(?:n't| not) ${HOW}(?:show|hold|name|list|contain|mention|give|have)`;
// `We searched the archive and found no lease` names who found none only before.
const FOUND_NOTHING = new RegExp(
  `(?:${CLAUSE}${HOW}(?:${LOOKED_IN})(?<about> (?:of|for|in|on|through) ${SOUGHT})? ${HOW}(?:${FINDS_NONE}|${HOLDS_NONE})|(?<=${WHOLE}(?:${WHO_SOUGHT}) ${HOW}(?:${ASKING})${NO_LETTER}[^.;:!?]{0,200}(?:and|but) )${HOW}(?:${FINDS_NONE}))${NO_LETTER}`,
  "giu",
);
// `No record that the county paid`: the clause says what wasn't found, and takes nothing as so.
const THAT_IT_IS = new RegExp(
  `^(?: (?!(?:${NAMES_IT})(?!\\p{L}))\\p{L}+){0,3}? (?:that|whether|showing|saying|stating)${NO_LETTER}`,
  "iu",
);

/** The stretches of a sentence that say what a search didn't find. */
// canon:e67qcz — Absence is recorded
// canon:q6he54 — An absence is never generalized without an authority for the generalization
function unfoundIn(read: Read): readonly Stretch[] {
  const { words } = read;
  const found: Stretch[] = [];
  /** Takes what wasn't found: what stands after the verb, and what is said of it before. */
  const take = ({ 0: said, index }: RegExpExecArray, before = ""): void => {
    const verb = index + said.length;
    const after = words.slice(verb);
    const clause = THAT_IT_IS.exec(after);
    const end = clause === null ? read.endOf(verb, END_OF_THING) : read.endOf(verb + clause[0].length, END_OF_QUESTION);
    const thing = words.slice(verb, end);
    const isSaid =
      clause === null &&
      (isTaken(/(?<!\p{L})(?:no|nothing|none)$/iu.test(said) ? ` no${thing}` : thing) ||
        IS_RELATIVE.test(words.slice(end)));
    if (isSaid || SAYS_OF_IT.test(before) || read.isAnswered(end)) return;
    found.push([verb, end]);
    const at = index + said.indexOf(before);
    if (before !== "") found.push([at, at + before.length]);
  };
  for (const one of words.matchAll(WAS_NOT_FOUND)) take(one, one.groups?.["none"] ?? one.groups?.["sought"]);
  for (const one of words.matchAll(FOUND_NOTHING)) take(one, one.groups?.["about"]);
  return found;
}

/** The same beside what a sentence says, too, that a search didn't find, as in `The archive holds nothing on Acme, and Acme
 *  paid $90,000`. What is flatly denied, as in `Acme never paid $90,000`, is stated: that nothing was found doesn't show
 *  it. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
export function besideSought(text: string): string | null {
  const read = new Read(text);
  const all = [...askedIn(read), ...unfoundIn(read)];
  return all.length === 0 ? null : read.without(all);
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
