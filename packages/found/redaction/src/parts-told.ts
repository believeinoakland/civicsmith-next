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
}
export interface PartsTold {
  readonly parts: readonly ToldPart[];
  /** The last word of each name, in small letters, by which somebody may be meant alone. */
  readonly surnames: readonly string[];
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
const SIDES: Readonly<Record<string, readonly string[]>> = {
  n: ["n", "north"],
  s: ["s", "south"],
  e: ["e", "east"],
  w: ["w", "west"],
};

const plainOf = (word: string): string => word.replace(/\.$/, "").toLowerCase();

const HOUSE =
  /(?<![\p{L}\p{N}$€£#.,/-])(\d{1,5}(?:-\d{1,5})?\p{L}?)\s+(?:([NSEW]\.?|North|South|East|West)\s+)?((?:\p{Lu}[\p{L}\p{M}'’-]*\.?|\d{1,3}(?:st|nd|rd|th|ST|ND|RD|TH))(?:\s+\p{Lu}[\p{L}\p{M}'’-]*\.?){0,3})/gu;
/** What a number that is no house's stands after. */
const COUNTED =
  /\b(?:page|item|no|nos|number|section|sec|chapter|article|room|lot|line|figure|table|part|day|act|rule|volume|vol|exhibit|phase|district|ward)\.?\s*$/i;
const BOX = /\bP\.?\s*O\.?\s*Box\s+\d{1,7}/giu;

/** The town that stands after a street, or before a state's letters and a postal code. */
const TOWN_AFTER = /^,?[ \t]*(?:\p{Lu}[\p{L}\p{M}'’-]*[ \t]*){1,3}/u;
const TOWN = /(?:\p{Lu}[\p{L}\p{M}'’.-]*\s+){0,3}\p{Lu}[\p{L}\p{M}'’.-]*,?\s+[A-Z]{2}\s+\d{5}(?!\d)/gu;

/** The addresses of a text, and the text without those that are surely a street's, and without their towns. */
function addressesIn(text: string): { readonly addresses: readonly string[]; readonly rest: string } {
  const out = [...text.matchAll(BOX)].map(([box]) => box);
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
    const sides = side === undefined ? [""] : SIDES[side[0]!.toLowerCase()]!.map((one) => `${one} `);
    const at = words.findIndex((word, i) => i > 0 && STREETS.some((those) => those.includes(plainOf(word))));
    if (at > 0) {
      const own = words.slice(0, at).join(" ");
      const street = m.index + m[0].length;
      leave(m.index, street + (TOWN_AFTER.exec(text.slice(street, street + 80))?.[0].length ?? 0));
      const called = STREETS.find((those) => those.includes(plainOf(words[at]!)))!;
      for (const one of sides) for (const kind of called) out.push(`${number} ${one}${own} ${kind}`);
      continue;
    }
    // Of a street whose name doesn't say that it is one the number and the first word tell, unless they count something.
    if (/^(?:19|20)\d\d$/.test(number) || COUNTED.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;
    const isShort = words[0]!.replace(/[^\p{L}\p{N}]/gu, "").length < 4 || NO_NAME.has(plainOf(words[0]!));
    if (isShort && (words.length < 2 || NO_NAME.has(plainOf(words[1]!)))) continue;
    for (const one of sides) out.push(`${number} ${one}${words.slice(0, isShort ? 2 : 1).join(" ")}`);
    const end = m.index + m[0].length;
    if (words.some((word, i) => i > 0 && ALSO_STREETS.has(plainOf(word))))
      leave(m.index, end + (TOWN_AFTER.exec(text.slice(end, end + 80))?.[0].length ?? 0));
  }
  return { addresses: out, rest: (rest + text.slice(past)).replace(TOWN, "\n") };
}

const MAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
const PHONE = /(?<![\p{L}\p{N}])(?:\+?1[\s.-]?)?\(?(\d{3})\)?[\s./-]{0,2}(\d{3})[\s.-]?(\d{4})(?![\p{L}\p{N}])/gu;
const LOCAL_PHONE = /(?<![\p{L}\p{N}-])(\d{3})[-.](\d{4})(?![\p{L}\p{N}-])/gu;
const FAR_PHONE = /\+\d[\d\s().-]{7,18}\d/gu;

function contactsIn(text: string): string[] {
  return [
    ...[...text.matchAll(MAIL)].map(([mail]) => mail),
    // One is often written without its area's number too.
    ...[...text.matchAll(PHONE)].flatMap(([, area, a, b]) => [`${area}-${a}-${b}`, `${a}-${b}`]),
    ...[...text.matchAll(LOCAL_PHONE)].map(([phone]) => phone),
    ...[...text.matchAll(FAR_PHONE)].map(([phone]) => phone),
  ];
}

const NUMBER = /(?<![\p{L}\p{N}$€£.,])\p{L}{0,4}-?\d+(?:[-/.]\d+)*(?![\p{L}\p{N}%]|[.,]\d)/gu;
const CARD = /(?<!\p{N})(?:\d{4}[ -]){3}\d{1,7}(?!\p{N})/gu;
/** A day, two years and a postal code, which stand beside much else. */
const COMMON = /^(?:\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|(?:19|20)\d\d(?:[-/](?:19|20)\d\d|[01]\d[0-3]\d)|\d{5}-\d{4})$/;
const DIGITS_LEAST = 6;

const numbersIn = (text: string): string[] => [
  ...[...text.matchAll(CARD)].map(([one]) => one),
  ...[...text.matchAll(NUMBER)].flatMap(([one]) =>
    one.replace(/\D/g, "").length < DIGITS_LEAST || COMMON.test(one) ? [] : [one],
  ),
];

const TOKEN = /[\p{L}\p{M}'’-]+\.?|[^\s\p{L}\p{M}]/gu;

function namesIn(text: string): { readonly names: readonly string[]; readonly surnames: readonly string[] } {
  const names: string[] = [];
  const surnames: string[] = [];
  let run: string[] = [];
  let within = "";
  const ends = (): void => {
    // In any order, as a list has them; of many words in a row, which may be a heading, each two that touch.
    if (run.length === 2 || run.length === 3) {
      for (const [i, one] of run.entries())
        for (const [j, other] of run.entries()) if (i !== j) names.push(`${one} ${other}`);
      if (run.length === 3) names.push(run.join(" "));
      surnames.push(run.at(-1)!.replace(/^.* /, "").toLowerCase());
    } else for (let i = 1; i < run.length; i++) names.push(`${run[i - 1]} ${run[i]}`);
    run = [];
    within = "";
  };
  for (const line of text.split("\n")) {
    for (const [token] of line.matchAll(TOKEN)) {
      const word = token.replace(/\.$/, "").replace(/['’]s$/u, "");
      const isInitial = /^\p{Lu}$/u.test(word);
      if (isInitial && run.length > 0) continue;
      if (/^\p{Lu}[\p{L}\p{M}'’-]+$/u.test(word) && !NO_NAME.has(word.toLowerCase())) {
        run.push(within + word);
        within = "";
        // A point after a whole word ends what is said.
        if (token.endsWith(".")) ends();
      } else if (run.length > 0 && WITHIN_NAME.has(word)) within += `${word} `;
      else ends();
    }
    ends();
  }
  return { names, surnames };
}

/** A line as long as this runs on into the next. */
const RUNS_ON = 40;

/** The parts of a passage that tell somebody by themselves, each once. */
export function partsTold(text: string): PartsTold {
  const lines = text
    .normalize("NFC")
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
  const all: Readonly<Record<PartKind, readonly string[]>> = {
    address: addresses,
    contact: contactsIn(said),
    number: numbersIn(said),
    name: names,
  };
  const parts = (Object.keys(all) as PartKind[]).flatMap((kind) =>
    [...new Set(all[kind])].map((says): ToldPart => ({ kind, says })),
  );
  return { parts, surnames: [...new Set(surnames)].filter((one) => one.length > 2) };
}
