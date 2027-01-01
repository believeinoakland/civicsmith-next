// What of a covered passage tells somebody by itself: a street with its house number, a telephone number or a mail
// address, another long number, a person's name. Whoever covers the line "9 Lantern Steps, Port Ellery" means the
// address, also where a sentence has it without its town. So each of these is looked for beside the passage whole, and
// nothing else of it is: its other words, a town, an office's title, a year, a sum or a day stand beside much else. They
// are told by how they are written alone, in the Latin script, since no list says who is a person; a name of a place or
// a heading written so is taken for one too.

/** What a part is: where somebody lives, how they are reached, another number of six digits or more, a name. */
export type PartKind = "address" | "contact" | "number" | "name";
export interface ToldPart {
  readonly kind: PartKind;
  readonly says: string;
  /** The part as it is written in the passage: the same for each other way in which it is looked for. */
  readonly of: string;
}
/** One way to write a part, and the part as the passage has it. */
type Written = readonly [says: string, of: string];
export interface PartsTold {
  readonly parts: readonly ToldPart[];
  /** The last word of each name, by which somebody may be meant alone, and whether it is a word of the language too or
   *  too short to tell anybody. */
  readonly surnames: readonly { readonly says: string; readonly isCommon: boolean }[];
}

const listed = (words: string): ReadonlySet<string> => new Set(words.split(" "));

/** Words written with a capital that are of no person's name: titles, offices, bodies, days, a paper's own words, and
 *  those that a place's name begins with. */
const NO_NAME = listed(
  "a an the this that these those and or of in on at to by for from with re ref via if it its he she we you they our your " +
    "my his her their no not yes all any each please thank thanks dear sincerely regards yours respectfully mr mrs ms miss " +
    "mx dr prof professor rev reverend hon honorable honourable sir madam jr sr esq phd md monday tuesday wednesday " +
    "thursday friday saturday sunday mon tue tues wed thu thur thurs fri sat sun january february march april may june " +
    "july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec president vice chair " +
    "chairman chairwoman chairperson mayor deputy councilmember councilmembers councillor council member members " +
    "commissioner commission committee board director manager administrator officer clerk auditor attorney counsel judge " +
    "justice chief captain lieutenant sergeant detective inspector superintendent supervisor supervisors secretary " +
    "treasurer trustee trustees assistant associate senior junior interim acting planner engineer analyst coordinator " +
    "specialist master warden editor author owner applicant appellant respondent plaintiff defendant tenant landlord " +
    "witness resident residents citizen city town village county state federal national district ward borough parish " +
    "region regional department dept division office bureau agency authority court police fire sheriff public works " +
    "planning housing finance budget transportation parks recreation library school university college hospital church " +
    "company corporation corp inc llc ltd co association foundation society union group trust bank services service " +
    "harbour harbor port new north south east west fort mount mt lake saint st san santa los las el la upper lower great " +
    "united states america american street avenue road drive lane boulevard way place square plaza page item section " +
    "article chapter part exhibit appendix table figure report minutes agenda notice meeting hearing resolution ordinance " +
    "motion contract agreement lease permit license licence application request response letter memo memorandum subject " +
    "date time name names address phone telephone tel email mail fax mobile cell home number id account amount total " +
    "signed signature received filed approved case file project program programme plan policy review statement summary " +
    "introduction background conclusion recommendation recommendations draft final special regular annual monthly general " +
    "confidential attachment enclosure copy original document form schedule act code law rule rules zip box room floor " +
    "suite unit apt apartment what when where who why how",
);
/** Words among those that are first names too, and that are last names too, as in "April Hart" and "Nils Ward". Each is of a
 *  name where another word of one stands beside it, but not where all of it is in capitals. */
const FIRST_TOO = listed("april may june august jan");
const LAST_TOO = listed("west ward lake lane parks judge church law");
/** Last names that are words of the language too, which stand in many a text with a capital. */
const ALSO_WORDS = listed(
  "archer ash baker ball banks barber baron barnes bass bay beach bean bear beck bell berry best bird bishop " +
    "black blade blue bond bones book booth bow bowls branch brand bridge bridges bright brook brooks brown buck " +
    "bull bush butcher butler camp cannon car carpenter case cash castle chambers chance chase christian church " +
    "clay close coach coal cook coin cooper corn cotton cox crane cross crow dale dance darling dawn day dean " +
    "deer dove drew drum duke earl east english face fair fall farmer field fields finch fish fisher flood flower " +
    "flowers ford forest forester foster fountain fox frank freeman french friend frost fuller gamble garden " +
    "gardener gates gay german glass glover gold golden good goods grace grant gray green grey grove guy hall " +
    "hammer hand hands hardy hawk hay head heath hill hills holiday holland holly hood hope horn house hull hunt " +
    "hunter ice ireland iron ivory ivy jay jewel job jordan joy judge key kind king kings knight lake lamb land lane large " +
    "law lawn lay lemon light little lock long lord love low major march marsh mason may mayo meadows mercer " +
    "miles mill miller mills mine mint moon moss mount nail nations noble nix oak oaks olive pace page paint " +
    "painter palm palmer park parker parks parson parsons patch peace peacock pearl penny pepper pike pine piper " +
    "place plant plummer pole pollard pond pope porter post potter power powers price pride priest prince quick " +
    "race rain ranger ray read reading reed rice rich ring rivers robin rock rocks rose rush sage sailor sale " +
    "sales salmon sand sands savage sawyer schools seal shade sharp shepherd shields shore short silver singer " +
    "small smart smith snow sparks spears speed spice spring stack star stark steel stern stone storm strange " +
    "street strong summer summers swan sweet swift tailor temple thorn thrasher tiller town towns tower towers " +
    "trail tree trip trout turner vale valentine victor vine wade waiter walker wall walls war ward warner waters way " +
    "weaver weeks well wells west white wild winter winters wise wolf wood woods worth yard york young",
);
/** The fewest letters of a last name that tell somebody from chance. */
const TELLS_LEAST = 4;

/** Small words that stand within a name. */
const WITHIN_NAME = listed("de del della der den di da dos du la le van von ten ter al bin ibn y e");

/** What a street is called after its own name, each with the ways it is written in short. */
const STREETS: readonly (readonly string[])[] = [
  ["street", "st"],
  ["avenue", "ave", "av"],
  ["road", "rd"],
  ["drive", "dr"],
  ["lane", "ln"],
  ["boulevard", "blvd"],
  ["court", "ct"],
  ["place", "pl"],
  ["terrace", "ter", "terr"],
  ["circle", "cir"],
  ["highway", "hwy"],
  ["parkway", "pkwy"],
  ["square", "sq"],
  ["plaza", "plz"],
  ["trail", "trl"],
  ["crescent", "cres"],
  ["way"],
  ["alley"],
  ["close"],
];
/** Other words that a street's name ends with: by them its name and the town after it are told from a person's. */
const ALSO_STREETS = listed(
  "steps rise quay row walk loop gardens mews wharf path view heights grove gate landing pier bend",
);
const SIDES: readonly (readonly string[])[] = [
  ["n", "north"],
  ["s", "south"],
  ["e", "east"],
  ["w", "west"],
  ["ne", "northeast"],
  ["nw", "northwest"],
  ["se", "southeast"],
  ["sw", "southwest"],
];

const plainOf = (word: string): string => word.replace(/\.$/, "").toLowerCase();
const streetOf = (word: string): readonly string[] | undefined =>
  STREETS.find((those) => those.includes(plainOf(word)));

const HOUSE =
  /(?<![\p{L}\p{N}$€£#.,/-])(\d{1,5}(?:-\d{1,5})?\p{L}?(?:\s?(?:½|¼|¾|1\/[234]|3\/4))?)\s+(?:([NSEW]\.?|[NS]\.?[EW]\.?|(?:North|South)(?:east|west)?|East|West)\s+)?((?:\p{Lu}[\p{L}\p{M}'’-]*\.?|\d{1,3}(?:st|nd|rd|th|ST|ND|RD|TH))(?:\s+\p{Lu}[\p{L}\p{M}'’-]*\.?){0,3})/gu;
/** What a number that is no house's stands after. */
const COUNTED =
  /\b(?:page|item|no|nos|number|section|sec|chapter|article|room|lot|line|figure|table|part|day|act|rule|volume|vol|exhibit|phase|district|ward)\.?\s*$/i;
/** One written in small letters, as in haste, whose last word says that it is a street. */
const IN_SMALL = new RegExp(
  `(?<![\\p{L}\\p{N}$€£#.,/-])(\\d{1,5}\\p{L}?)\\s+((?:[\\p{L}\\p{M}'’-]+\\.?\\s+){1,3}?)(${STREETS.flat().join("|")})(?![\\p{L}\\p{N}])`,
  "gu",
);
/** Words that stand in no street's name: with one of them a number counts something ("5 days in court"). */
const NO_STREET = listed(
  "in of to the a an on at for and or by with from this that is was are were has had not per no",
);
const BOX = /\bP\.?\s*O\.?\s*Box\s+\d{1,7}/giu;

/** The states' letters, without Idaho's, which stand before the number of a badge or a card too. */
const STATE =
  "(?:AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)";
/** The town that stands after a street and a comma, where a state's letters or a postal code follow it, or before both. Without
 *  them it may be whoever lives there, and is taken for a name where it is written as one. Letters that stand after a
 *  name too, as a doctor's do, tell a town only before a postal code. */
const TOWN_AFTER = new RegExp(
  `^,[ \\t]*((?:\\p{Lu}[\\p{L}\\p{M}'’-]*(?![\\p{L}\\p{M}'’-])[ \\t]*){1,3}?)(?=,?[ \\t]*(?:(?!MD|PA)${STATE}(?![\\p{L}\\p{M}'’])|(?:${STATE},?[ \\t]+)?\\d{5}(?!\\d)))`,
  "u",
);
const TOWN = new RegExp(
  `((?:\\p{Lu}[\\p{L}\\p{M}'’.-]*[ \\t]+){0,3}\\p{Lu}[\\p{L}\\p{M}'’.-]*),?[ \\t]+${STATE},?[ \\t]+\\d{5}(?!\\d)`,
  "gu",
);
/** Of the words before a state's letters those that are no town's. Three or more may begin with whoever lives there, as in
 *  "Nils Hart Oakland, CA", but where the first is one that a town's name begins with. */
function beforeTown(words: readonly string[]): readonly string[] {
  if (words.length < 3 || NO_NAME.has(plainOf(words[0]!))) return [];
  return words.slice(0, words.length === 4 && !/^\p{Lu}\.?$/u.test(words[1]!) ? 2 : -1);
}

/** Where the word `at` of a street's name ends. */
function endOf(name: string, words: readonly string[], at: number): number {
  let end = 0;
  for (const word of words.slice(0, at + 1)) end = name.indexOf(word, end) + word.length;
  return end;
}

/** Whether nothing but a comma or a line's end stands on either side of a stretch. */
const isAlone = (text: string, from: number, to: number): boolean =>
  /(?:^|[\n,;:])[ \t]*$/.test(text.slice(Math.max(0, from - 20), from)) &&
  /^[ \t]*(?:$|[\n,;])/.test(text.slice(to, to + 20));

/** The addresses of a text, and the text without those that are surely a street's, and without their towns. */
function addressesIn(text: string): { readonly addresses: readonly Written[]; readonly rest: string } {
  const out = [...text.matchAll(BOX)].map(([box]): Written => [box, box]);
  let rest = "";
  let past = 0;
  const leave = (from: number, to: number): void => {
    if (from < past) return;
    rest += `${text.slice(past, from)}\n`;
    past = to;
  };
  for (const m of text.matchAll(HOUSE)) {
    const [, number, side, name] = m as unknown as [string, string, string | undefined, string];
    const words = name.split(/\s+/);
    const called = side?.replaceAll(".", "").toLowerCase() ?? "";
    const sides = SIDES.find((those) => those.includes(called))?.map((one) => `${one} `) ?? [""];
    const before = m.index + m[0].length - name.length;
    const leaveTo = (word: number): void => {
      const end = before + endOf(name, words, word);
      // Over a line's end the street's word may be the next line's, and what stands before it somebody's name.
      if (text.slice(m.index, end).includes("\n")) return;
      const town = TOWN_AFTER.exec(text.slice(end, end + 80));
      const isTown = town !== null && beforeTown(town[1]!.trim().split(/[ \t]+/)).length === 0;
      leave(m.index, end + (isTown ? town[0].length : 0));
    };
    // One may be called by a side alone: "100 West Street".
    const at = words.findIndex((word, i) => (i > 0 || side !== undefined) && streetOf(word) !== undefined);
    /** As far as the word `to` of its name, as it stands in the text. */
    const asWritten = (to: number): string => text.slice(m.index, before + endOf(name, words, to));
    if (at >= 0) {
      leaveTo(at);
      for (const one of sides)
        for (const kind of streetOf(words[at]!)!)
          out.push([[`${number} ${one}`.trim(), ...words.slice(0, at), kind].join(" "), asWritten(at)]);
      continue;
    }
    // Of a street whose name doesn't say that it is one the number and the first word tell, unless they count something.
    // A year is no house, but where nothing stands around it and its street.
    const isYear = /^(?:19|20)\d\d$/.test(number) && !isAlone(text, m.index, m.index + m[0].length);
    if (isYear || COUNTED.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;
    const isShort = words[0]!.replace(/[^\p{L}\p{N}]/gu, "").length < 4 || NO_NAME.has(plainOf(words[0]!));
    if (isShort && (words.length < 2 || NO_NAME.has(plainOf(words[1]!)))) continue;
    const also = words.findIndex((word, i) => i > 0 && ALSO_STREETS.has(plainOf(word)));
    const told = isShort ? 2 : 1;
    for (const one of sides)
      out.push([`${number} ${one}${words.slice(0, told).join(" ")}`, asWritten(Math.max(also, told - 1))]);
    if (also > 0) leaveTo(also);
  }
  for (const [, number, own, kind] of text.matchAll(IN_SMALL) as Iterable<[string, string, string, string]>) {
    const of = `${number} ${own}${kind}`;
    const words = own.trim().split(/\s+/);
    if (words.some((word) => NO_STREET.has(plainOf(word)))) continue;
    for (const one of streetOf(kind)!) out.push([[number, ...words, one].join(" "), of]);
  }
  const left = (rest + text.slice(past)).replace(
    TOWN,
    (_, words: string) => `${beforeTown(words.split(/[ \t]+/)).join(" ")}\n`,
  );
  return { addresses: out, rest: left };
}

const MAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
const PHONE = /(?<![\p{L}\p{N}])(?:\+?1[\s.-]?)?\(?(\d{3})\)?[\s./-]{0,2}(\d{3})[\s.-]?(\d{4})(?![\p{L}\p{N}])/gu;
const LOCAL_PHONE = /(?<![\p{L}\p{N}-])(\d{3})[-.](\d{4})(?![\p{L}\p{N}-])/gu;
const FAR_PHONE = /\+\d[\d\s().-]{7,18}\d/gu;

function contactsIn(text: string): Written[] {
  return [
    ...[...text.matchAll(MAIL)].map(([mail]): Written => [mail, mail]),
    // One is often written without its area's number too.
    ...[...text.matchAll(PHONE)].flatMap(([all, area, a, b]): Written[] => [
      [`${area}-${a}-${b}`, all],
      [`${a}-${b}`, all],
    ]),
    ...[...text.matchAll(LOCAL_PHONE)].map(([phone]): Written => [phone, phone]),
    ...[...text.matchAll(FAR_PHONE)].map(([phone]): Written => [phone, phone]),
  ];
}

const NUMBER = /(?<![\p{L}\p{N}$€£.,])\p{L}{0,4}-?\d+(?:[-/.]\d+)*(?![\p{L}\p{N}%]|[.,]\d)/gu;
const CARD = /(?<!\p{N})(?:\d{4}[ -]){3}\d{1,7}(?!\p{N})/gu;
/** A day, two years and a postal code, which stand beside much else. A social security number is written much as a day is,
 *  but begins with three digits. */
const COMMON =
  /^(?:(?:\d{1,2}|\d{4})[-/.]\d{1,2}[-/.](?:\d{4}|\d{1,2})|(?:19|20)\d\d(?:[-/](?:19|20)\d\d|[01]\d[0-3]\d)|\d{5}-\d{4})$/;
const DIGITS_LEAST = 6;

const numbersIn = (text: string): Written[] => [
  ...[...text.matchAll(CARD)].map(([one]): Written => [one, one]),
  ...[...text.matchAll(NUMBER)].flatMap(([one]): Written[] =>
    one.replace(/\D/g, "").length < DIGITS_LEAST || COMMON.test(one) ? [] : [[one, one]],
  ),
];

const TOKEN = /[\p{L}\p{M}'’-]+\.?|[^\s\p{L}\p{M}]/gu;
/** What stands before a last name alone. */
const BEFORE_LAST = listed("mr mrs ms miss mx dr");
/** A last name with the first after a comma, as a list has it. */
const LAST_FIRST =
  /(?<!\p{Lu}[\p{L}\p{M}'’.-]*[ \t])(?<!,[ \t]?)(?<![\p{L}\p{M}'’-])(\p{Lu}[\p{L}\p{M}'’-]+),[ \t]*(\p{Lu}[\p{L}\p{M}'’-]+)/gu;
/** What stands after a town and a comma, but for those of two words. */
const STATES = listed(
  "alabama alaska arizona arkansas california colorado connecticut delaware florida georgia hawaii idaho illinois indiana " +
    "iowa kansas kentucky louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska " +
    "nevada ohio oklahoma oregon pennsylvania tennessee texas utah vermont virginia washington wisconsin wyoming usa",
);

type Surname = PartsTold["surnames"][number];
const isCommon = (word: string): boolean => word.length < TELLS_LEAST || ALSO_WORDS.has(word.toLowerCase());

function namesIn(text: string): { readonly names: readonly Written[]; readonly surnames: readonly Surname[] } {
  const names: Written[] = [];
  const surnames: Surname[] = [];
  const surname = (says: string, isTown = false): void =>
    void surnames.push({ says, isCommon: isTown || isCommon(says) });
  let run: string[] = [];
  /** The same with its initials. */
  let full: string[] = [];
  let within = "";
  let isLed = false;
  let line = "";
  const isOfName = (word: string): boolean => {
    const plain = word.toLowerCase();
    if (!NO_NAME.has(plain)) return true;
    if (!/^\p{Lu}\p{Ll}/u.test(word)) return false;
    const [first, second] = run;
    return (
      FIRST_TOO.has(plain) ||
      (LAST_TOO.has(plain) &&
        (first === undefined ? isLed : second === undefined && !FIRST_TOO.has(first.toLowerCase())))
    );
  };
  const ends = (): void => {
    // A month before a name of three words is no part of it.
    if (run.length > 3 && FIRST_TOO.has(run[0]!.toLowerCase())) {
      run.shift();
      full.shift();
    }
    // In any order, as a list has them; of many words in a row, which may be a heading, each two that touch.
    const whole = run.join(" ");
    if (run.length === 2 || run.length === 3) {
      for (const [i, one] of run.entries())
        for (const [j, other] of run.entries()) if (i !== j) names.push([`${one} ${other}`, whole]);
      if (run.length === 3) names.push([whole, whole]);
    } else
      for (let i = 1; i < run.length; i++) {
        const two = `${run[i - 1]} ${run[i]}`;
        names.push([two, two]);
      }
    if (full.length > run.length && (run.length > 1 || (run.length === 1 && isLed))) {
      const initialed = full.join(" ");
      names.push([initialed, run.length === 2 || run.length === 3 ? whole : initialed]);
    }
    if (run.length === 2 || run.length === 3 || (run.length === 1 && isLed)) surname(run.at(-1)!.replace(/^.* /, ""));
    // Of two last names the first is often the one used; of a long name that is all its line says each of the two.
    const isLong = run.length > 3 && full.join(" ").length >= line.trim().length - 1;
    for (const at of run.length === 3 ? [-2] : isLong ? [-2, -1] : [])
      surnames.push({ says: run.at(at)!.replace(/^.* /, ""), isCommon: true });
    run = [];
    full = [];
    within = "";
    isLed = false;
  };
  for (line of text.split("\n")) {
    for (const m of line.matchAll(LAST_FIRST)) {
      const [all, last, first] = m as unknown as [string, string, string];
      if ([last, first].some((word) => NO_NAME.has(word.toLowerCase())) || STATES.has(first.toLowerCase())) continue;
      const of = `${first} ${last}`;
      names.push([of, of], [`${last} ${first}`, of]);
      // Before a whole name it may be a town, as in "of Oakland, Nils Hart".
      surname(last, /^[ \t]+\p{Lu}[\p{L}\p{M}]/u.test(line.slice(m.index + all.length, m.index + all.length + 9)));
    }
    for (const [token] of line.matchAll(TOKEN)) {
      const word = token.replace(/\.$/, "").replace(/['’]s$/u, "");
      // An initial is often left out; one with a point leads a last name as a title does.
      if (/^\p{Lu}$/u.test(word) && (run.length > 0 || token.endsWith("."))) {
        full.push(word);
        isLed ||= run.length === 0;
        continue;
      }
      // Letters after a name, such as a state's or a doctor's, are no part of it.
      if (run.length > 1 && /^\p{Lu}{2,3}$/u.test(word) && /\p{Ll}/u.test(run.at(-1)!)) {
        ends();
        continue;
      }
      if (/^\p{Lu}[\p{L}\p{M}'’-]+$/u.test(word) && isOfName(word)) {
        run.push(within + word);
        full.push(within + word);
        within = "";
        // A point after a whole word ends what is said.
        if (token.endsWith(".")) ends();
      } else if (run.length > 0 && WITHIN_NAME.has(word)) within += `${word} `;
      else {
        ends();
        isLed = BEFORE_LAST.has(word.toLowerCase());
      }
    }
    ends();
  }
  return { names, surnames };
}

/** A line as long as this runs on into the next. */
const RUNS_ON = 40;

/** A word longer than any address or number is, such as a file written in letters. */
const ENDLESS = /[\x21-\x7e]{200,}/g;

/** The parts of a passage that tell somebody by themselves, each once. */
export function partsTold(text: string): PartsTold {
  const lines = text
    .normalize("NFC")
    .replace(ENDLESS, " ")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\u00ad/g, "")
    .replace(/(\p{Ll})-[ \t]*\r?\n[ \t]*(?=\p{Ll})/gu, "$1")
    .split(/\r\n|\r|\n/);
  const joined = lines.map((line, i) =>
    i === lines.length - 1 ? line : `${line}${line.length < RUNS_ON ? "\n" : " "}`,
  );
  const said = joined.join("");
  const { addresses, rest } = addressesIn(said);
  const { names, surnames } = namesIn(rest);
  const all: Readonly<Record<PartKind, readonly Written[]>> = {
    address: addresses,
    contact: contactsIn(said),
    number: numbersIn(said),
    name: names,
  };
  const parts = (Object.keys(all) as PartKind[]).flatMap((kind) =>
    // Of one that is written so in two parts the first stands.
    [...new Map([...all[kind]].reverse())].reverse().map(([says, of]): ToldPart => ({ kind, says, of })),
  );
  return { parts, surnames };
}
