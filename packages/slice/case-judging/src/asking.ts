// What a sentence says that the team asked or looked for, told apart from what else it states.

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
// What ends what was asked, whatever follows: a mark, or a word by which the sentence goes on to state something.
// The comma of `May 3, 2026` and the full stop of `No. 12` end nothing.
const WITHIN = "(?<=\\p{L}\\.? \\d{1,2}),\\s\\d{4}(?!\\p{Nd})";
const SHORTENED = "(?<!\\p{L})(?:jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec|nos?|mr|mrs|ms|dr|st)";
const MARK = `(?!${WITHIN})(?:[,;:!?]|(?<!${SHORTENED})\\.)(?=\\s|$)|[()\\[\\]]|\\s-\\s`;
const GOES_ON = "and|but|yet|so|nor|as|because|since|although|though|while|whereas";
// After `for the lease` such a word states something too, and after `whether` it is a part of what was asked.
const TELLS_OF_IT = `${GOES_ON}|that|which|who|whom|whose|when|where|after|before|until|once|unless|given|despite`;
const endAt = (words: string): RegExp => new RegExp(`${MARK}|(?<!\\p{L})(?:${words})${NO_LETTER}|$`, "iu");
const [END_OF_QUESTION, END_OF_THING] = [endAt(GOES_ON), endAt(TELLS_OF_IT)];

const HOW = "(?:(?:\\p{L}+ly|also|again|already|first|just|later|now|only|still|then) )*";
const MEMBERS = "(?:members?|owners?)";
// It begins its clause, since `the lease we asked for cost $90,000` states what the lease cost; and nothing stands between
// it and its verb that denies it or says that the team was asked.
const ASKED = new RegExp(
  `(?:^|[-.,;:!?)] |(?<!\\p{L})(?:and|but|so|then|yet) )${HOW}(?:(?:an?|one|the|another) (?:team )?${MEMBERS} of )?(?<who>${TEAM})(?:(?:'s)? ${MEMBERS})? ${HOW}(?<helps>(?:do|does|did|will|have|has|had) ${HOW})?(?<verb>(?<asks>${ASKS})|(?<seeks>${SEEKS})|(?<looks>${LOOKS}))${NO_LETTER}`,
  "giu",
);
// Of any other, such as `the project`, `sought $90,000` may be said of somebody else's, and `the edition asked for` of what
// was asked for; so only what it asks with `whether` or in quotation marks is taken as asked.
const WE = /^we$/iu;
const ASKS_ITSELF = /^(?:we|(?:the|this|our) (?:team|search))$/iu;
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
const FOR: Readonly<Record<"asks" | "seeks" | "looks", RegExp>> = {
  asks: new RegExp(`^${WHOM} (?:for|about)${NO_LETTER}${NOT_OF_IT}`, "iu"),
  seeks: /^(?! (?:by|for|of|out|to)(?!\p{L}))/iu,
  looks: new RegExp(`^(?: again)? for${NO_LETTER}${NOT_OF_IT}`, "iu"),
};

/** What a sentence states beside what it says that the team asked or looked for, as in `We asked whether 12 boats left, and
 *  state that $90,000 was paid`; `null` where it says so of nothing. What was asked ends with its clause. It is told by a
 *  closed list of English words, and where it can't be told, all of the sentence is stated. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
export function besideAsked(text: string): string | null {
  const quotations: string[] = [];
  const apart = text.replace(QUOTATION, (one) => ` \uE000${quotations.push(one) - 1}\uE001 `);
  const read = plain(dashesApart(apart));
  const stated: string[] = [];
  let from = 0;
  /** Takes out a stretch of what was asked. */
  const out = (start: number, end: number): void => {
    stated.push(read.slice(from, start));
    from = end;
  };
  const endOf = (start: number, end: RegExp): number => start + read.slice(start).search(end);
  for (const { 0: words, index, groups = {} } of read.matchAll(ASKED)) {
    const verb = index + words.length;
    const { who = "", helps, verb: said = "" } = groups;
    if (verb <= from || (!WE.test(who) && helps === undefined && MAY_NAME.test(said))) continue;
    const after = read.slice(verb);
    const quoted = QUOTED.exec(after);
    if (quoted !== null && /\?[^\p{L}\p{Nd}]*$/u.test(quotations[Number(quoted[1])] ?? "")) {
      const end = verb + quoted[0].length;
      out(end - `\uE000${quoted[1]}\uE001`.length, end);
      continue;
    }
    const way = (["asks", "seeks", "looks"] as const).find((one) => groups[one] !== undefined) ?? "asks";
    const thing = ASKS_ITSELF.test(who) ? FOR[way].exec(after) : null;
    let start = thing === null ? null : verb + thing[0].length;
    let end = start === null ? verb : endOf(start, END_OF_THING);
    const whether = WHETHER.exec(after);
    const within = start === null ? -1 : read.slice(start, end).search(/(?<!\p{L})whether(?!\p{L})/iu);
    if (whether !== null || within >= 0) {
      const asked = whether !== null ? verb + whether[0].length : (start as number) + within;
      start = Math.min(start ?? asked, asked);
      end = endOf(asked, END_OF_QUESTION);
    }
    for (; start !== null && end > start; ) {
      out(start, end);
      const too = WHETHER_TOO.exec(read.slice(end));
      start = too === null ? null : end + too[0].length;
      if (start !== null) end = endOf(start, END_OF_QUESTION);
    }
  }
  if (stated.length === 0) return null;
  return [...stated, read.slice(from)].join(" , ").replace(/\uE000(\d+)\uE001/g, (_, n) => quotations[Number(n)] ?? "");
}
