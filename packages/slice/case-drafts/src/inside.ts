// The names that a draft keeps inside the team, and where one of them stands in a text. One rule: two words of a name
// beside each other are the name; one word of it by itself may be, and is told of as such. No word is taken for the
// surname, since no program can tell which it is.
import type { DraftPerson } from "../contract.ts";

type Stretch = { readonly from: number; readonly to: number };
type Stands = Stretch & { readonly whole: boolean };
type Person = Pick<DraftPerson, "name" | "told">;

// ---- a text by its letters alone ----

/** Letters that are another's with a sign on it, or two, and that Unicode doesn't take apart. */
const PLAIN: Readonly<Record<string, string>> = {
  ...{ ø: "o", đ: "d", ð: "d", ł: "l", ħ: "h", ı: "i", ß: "ss", æ: "ae", œ: "oe", þ: "th", ς: "σ" },
  ...{ "’": "'", "‘": "'", ʼ: "'", ʻ: "'", "`": "'", "´": "'", "′": "'" },
};
/** What is one sign to a reader: a letter with its marks, a Korean syllable in its parts, or what an address escapes. */
const CLUSTER = /(?:%[0-9a-fA-F]{2})+|[\u1100-\u11ff]+|\P{M}\p{M}*|\p{M}+/gu;
const UNSEEN = /^\p{Default_Ignorable_Code_Point}$/u;
const ACCENTS = /\p{Script=Inherited}|(?=\p{Script=Hebrew})\p{M}/gu;
function plain(sign: string): string {
  // An accent by itself, written for an apostrophe, would be taken apart into a space and a mark.
  const parts = [...(PLAIN[sign] ?? sign).normalize("NFKD").toLowerCase()].map((one) => PLAIN[one] ?? one).join("");
  return parts
    .replace(ACCENTS, "")
    .replace(/\p{Pd}/gu, "-")
    .normalize("NFC");
}
const unescaped = (signs: string): string => {
  try {
    return decodeURIComponent(signs);
  } catch {
    return signs;
  }
};
/** Whether a letter is of a script without capitals, or, as Georgian, with some for headings alone. */
const isFree = (letters: string): boolean =>
  /\p{L}/u.test(letters) && (letters.toLowerCase() === letters.toUpperCase() || /\p{Script=Georgian}/u.test(letters));

/** One place of a text by its letters: where it stands in the text itself, whether it is of a word or a number, begins as
 *  a name does, and stands in an address. */
type Place = Stretch & { readonly of: "letter" | "digit" | null; readonly isCapital: boolean; readonly isIn: boolean };
type Read = { readonly text: string; readonly places: readonly Place[]; readonly parted: ReadonlySet<number> };
/** A text without capitals, accents and signs that nobody sees, each place with where it came from. */
function readOf(text: string): Read {
  const places: Place[] = [];
  const parted = new Set<number>();
  let letters = "";
  const add = (sign: string, stands: Stretch, isIn: boolean): void => {
    if (UNSEEN.test(sign)) {
      parted.add(letters.length);
      return;
    }
    // An apostrophe that Unicode calls a letter is a sign as any other.
    const isLetter = /^[\p{L}\p{M}]/u.test(sign) && plain(sign) !== "'";
    const of = isLetter ? "letter" : /^\p{N}/u.test(sign) ? "digit" : null;
    const place = { ...stands, of, isCapital: /^[\p{Lu}\p{Lt}]/u.test(sign), isIn } as const;
    const its = plain(sign);
    letters += its;
    for (let at = 0; at < its.length; at++) places.push(place);
  };
  for (const { 0: run, index } of text.matchAll(/\s+|\S+/gu)) {
    // An address has its words in small letters, and may run them together.
    const isIn = /[@/%]|[\p{L}\p{N}]\.[\p{L}\p{N}]/u.test(run);
    for (const { 0: sign, index: within } of run.matchAll(CLUSTER)) {
      const stands = { from: index + within, to: index + within + sign.length };
      if (/^%../u.test(sign))
        for (const one of unescaped(sign).match(/\P{M}\p{M}*|\p{M}+/gu) ?? []) add(one, stands, isIn);
      else add(sign, stands, isIn);
    }
  }
  return { text: letters, places, parted };
}

// ---- the words of a name ----

const listed = (words: string): ReadonlySet<string> => new Set(words.split(" "));
/** What stands with a name and is no word of it: which of a family somebody is, a degree, how they are addressed. */
const ASIDE = listed("jr sr ii iii iv esq md phd jd mr mrs ms dr");
/** The small words within a surname. At the end of a name one of them is a word of it, as in "Thanh Le", and some are at
 *  its beginning, as in "Al Davis". */
const SMALL = listed("de da di du del dela della den der dos das do la le van von y e bin ibn al el");
const MAY_BEGIN = listed("al di do du la le van");
const isBesideAName = (word: string): boolean => ASIDE.has(word) || SMALL.has(word);
const WORD = /[\p{L}\p{M}]+|\p{N}+/gu;
const wordsIn = (letters: string): readonly string[] => letters.replace(/(?<=\p{L})'(?=\p{L})/gu, "").match(WORD) ?? [];
type Words = {
  /** All its words as written, and in the order in which it is said, since a register has the surname before a comma. */
  readonly written: readonly string[];
  readonly said: readonly string[];
  /** Those that are its own, as said, each once; all of them where it has no other. */
  readonly own: readonly string[];
};
function wordsOf(name: string): Words {
  const { text } = readOf(name);
  const written = wordsIn(text);
  const comma = text.indexOf(",");
  const [before, after] = comma < 0 ? [written, []] : [wordsIn(text.slice(0, comma)), wordsIn(text.slice(comma + 1))];
  const said = after.some((word) => !ASIDE.has(word)) ? [...after, ...before] : written;
  const its = said.filter((word) => !ASIDE.has(word));
  const isOwn = (word: string, at: number): boolean =>
    !SMALL.has(word) || at === its.length - 1 || (at === 0 && MAY_BEGIN.has(word));
  const own = [...new Set(its.filter(isOwn))];
  return { written, said, own: own.length === 0 ? [...new Set(said)] : own };
}
const signsIn = (word: string): number => [...word].length;

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const nameWords = (name: string): readonly string[] => wordsOf(name).own;
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function isNameOf(written: string, name: string): boolean {
  const [one, its] = [wordsOf(written), wordsOf(name)];
  const [first] = its.own;
  if (first === undefined || !one.own.includes(first) || !one.written.every((word) => its.written.includes(word)))
    return false;
  return one.own.length > 1 || one.own.length === its.own.length;
}

const keyOf = (name: string): string => wordsOf(name).written.join(" ");
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namesInside = (people: readonly Person[]): readonly string[] => {
  const given = new Set(givenBy(people).map(keyOf));
  return [...new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [name] : [])))].filter(
    (name) => !given.has(keyOf(name)),
  );
};
const givenBy = (people: readonly Person[]): readonly string[] =>
  people.flatMap(({ name, told }) => (told.is === "by_title" ? [] : [name]));
/** Whether a write of the persons lets out a name that was kept inside: gives it, or a word of it alone, in whatever
 *  spelling and beside the entry that keeps it too; writes it otherwise; or takes its person off the list, when nothing
 *  keeps it any more. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function letsOut(asked: readonly Person[], before: readonly Person[]): boolean {
  const kept = namesInside(before);
  const still = new Set(namesInside(asked).map(keyOf));
  if (kept.some((name) => !still.has(keyOf(name)))) return true;
  const [finder, held] = [nameFinder(kept), new Set(givenBy(before))];
  // In capitals, so that a name typed in small letters is one too.
  const gives = (name: string): boolean => {
    const text = name.toUpperCase();
    const stands = finder(text);
    const left = stands.reduceRight((rest, { from, to }) => `${rest.slice(0, from)} ${rest.slice(to)}`, text);
    return stands.some(({ whole }) => whole) || (stands.length > 0 && wordsIn(readOf(left).text).every(isBesideAName));
  };
  return givenBy(asked).some((name) => !held.has(name) && gives(name));
}

// ---- where a name stands ----

/** A word of a name where a text has it: which, how many letters, and whether it is written as a name is. */
type Hit = Stretch & { readonly words: ReadonlySet<string>; readonly isInitial: boolean; readonly isNamely: boolean };

/** What a surname may begin with that is also written as a word of its own: "McDonald", "O'Brien", "Delacruz". */
const PARTED = listed("o d mc mac de del dela delos delas della da di du la le van vande vanden vander von");
const UNSPACED = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]{3,}$/u;
/** How a word may be written: whole, with an apostrophe or a hyphen within it, broken over a line, or parted after what a
 *  surname may begin with; and with an e after a, o or u or without, as "Mueller" and "Müller". */
function spelled(word: string): string {
  const letters = [...word];
  if (isFree(word)) return UNSPACED.test(word) ? letters.join("\\s?") : word;
  const many = letters.length;
  const written = letters.map((letter, at) => {
    const isParted = many - at > (at === 1 ? 3 : 2) && PARTED.has(letters.slice(0, at).join(""));
    const before = at === 0 ? "" : isParted ? "(?:['-]\\s*|\\s{1,3})?" : "(?:'|-\\s*)?";
    const isLast = at === many - 1;
    if (letter === "e" && !isLast && many > 4 && /[aou]/.test(letters[at - 1] ?? "")) return `${before}e?`;
    const mayAdd = /[aou]/.test(letter) && !isLast && many > 3 && letters[at + 1] !== "e";
    return `${before}${letter}${mayAdd ? "e?" : ""}`;
  });
  return written.join("");
}
/** A name's words in a row, whatever signs part them; words of a script that sets no space need none. */
const inARow = (words: readonly string[]): string =>
  words.map(spelled).join(`[^\\p{L}\\p{M}\\p{N}]{${words.every(isFree) ? 0 : 1},20}`);

/** What finds a run of words in a text by its letters. It begins and ends where a word does, but in a script without
 *  capitals, which joins other words to a name, and, with `within`, in an address, for a word of four letters or more. */
function finderOf(pattern: string, isAnywhere: boolean, within: boolean) {
  const finder = new RegExp(pattern, "gu");
  return ({ text, places, parted }: Read): readonly Stretch[] => {
    const isEnd = (at: number): boolean => {
      const [one, other] = [places[at - 1]?.of ?? null, places[at]?.of ?? null];
      return one === null || one !== other || parted.has(at);
    };
    return [...text.matchAll(finder)].flatMap(({ 0: found, index }) => {
      const stands = { from: index, to: index + found.length };
      const isLoose = isAnywhere || (within && found.length > 3 && places[index]?.isIn === true);
      return isLoose || (isEnd(stands.from) && isEnd(stands.to)) ? [stands] : [];
    });
  };
}
/** Every way in which a name stands in a row: as written, and as said. */
function rowsOf(name: string): (read: Read) => readonly Stretch[] {
  const { written, said } = wordsOf(name);
  if (written.length === 0) return () => [];
  const finders = [written, said].map((words) => finderOf(inARow(words), words.every(isFree), false));
  return (read) => finders.flatMap((find) => find(read));
}

/** Whether two words of a name, each written as a name is, stand beside each other: with nothing but signs between, or with
 *  two words at most, each with a capital or of those that stand with a name. In small letters they may be any words, and
 *  only the name as it is given counts (`rowsOf`). */
function areBeside({ text, places }: Read, one: Hit, other: Hit): boolean {
  const between = text.slice(one.to, other.from);
  if (between.length > 60 || !one.isNamely || !other.isNamely) return false;
  const words = [...between.matchAll(WORD)];
  return (
    words.length < 3 &&
    words.every(({ 0: word, index }) => places[one.to + index]?.isCapital === true || isBesideAName(word))
  );
}

/** Whether what stands there is written as a name is: with a capital, in an address, as a number, or in a script that has
 *  no capitals. */
const isNamely = ({ text, places }: Read, { from, to }: Stretch): boolean =>
  places.slice(from, to).some(({ isCapital }) => isCapital) ||
  places[from]?.isIn === true ||
  places[from]?.of === "digit" ||
  isFree(text.slice(from, to));

/** Two words of a name as a mail address runs them together: "tdavis@", "tjdavis@", "davist@", "davistom@". */
const inMail = (one: string, other: string): string => {
  const [initial, last] = [[...one][0] ?? "", spelled(other)];
  const run = `(?:${initial}[a-z]?${last}|${last}(?:${initial}|${spelled(one)}))`;
  return `(?<=@)${run}|${run}(?=@)`;
};

/** What finds one name in a text by its letters. */
function finderOfName(name: string): (read: Read, isTheirs: (one: Stretch) => boolean) => readonly Stands[] {
  const { written, said, own } = wordsOf(name);
  const row = rowsOf(name);
  const isLong = own.some((word) => signsIn(word) > 1);
  // Words run together, as an address has them.
  const joined = own.flatMap((_, from) => own.slice(from + 1).map((__, more) => own.slice(from, from + more + 2)));
  const inOne = [...own.filter((word) => signsIn(word) > 1 || isFree(word)).map((word) => [word]), ...joined].map(
    (words) => ({ words: new Set(words), find: finderOf(spelled(words.join("")), words.every(isFree), true) }),
  );
  // A surname run together with the small words before it.
  const withSmall = written.flatMap((word, at) => {
    const first = written.slice(0, at).findLastIndex((one) => !SMALL.has(one)) + 1;
    if (!own.includes(word) || first === at) return [];
    return [{ words: new Set([word]), find: finderOf(spelled(written.slice(first, at + 1).join("")), false, true) }];
  });
  const cased = own.filter((word) => !isFree(word));
  const mailed = cased.flatMap((one) =>
    cased.flatMap((other) =>
      one === other || signsIn(other) < 2
        ? []
        : [{ words: new Set([one, other]), find: finderOf(inMail(one, other), false, false) }],
    ),
  );
  const finders = [...inOne, ...withSmall, ...mailed];
  const initials = finderOf(
    `[${[...new Set(own.flatMap((word) => [...word].slice(0, 1)))].join("")}](?=\\.)`,
    false,
    false,
  );
  return (read, isTheirs) => {
    const rows = row(read).filter((one) => !isTheirs(one));
    const hits = finders.flatMap(({ words, find }) =>
      find(read).flatMap((stands): readonly Hit[] =>
        isTheirs(stands) ? [] : [{ ...stands, words, isInitial: false, isNamely: isNamely(read, stands) }],
      ),
    );
    for (const stands of initials(read)) {
      const letter = read.text.slice(stands.from, stands.to);
      if (!isNamely(read, stands) || isTheirs(stands)) continue;
      const words = new Set(own.filter((word) => word.startsWith(letter)));
      hits.push({ ...stands, words, isInitial: true, isNamely: true });
    }
    hits.sort((a, b) => a.from - b.from || a.to - b.to);
    // In small letters a name of one word, or of single letters alone, may be anything.
    const whole: Stretch[] = rows.filter((one) => (said.length > 1 && isLong) || isNamely(read, one));
    for (const [at, one] of hits.entries()) {
      if (one.words.size > 1 && !one.isInitial && one.isNamely) whole.push(one);
      for (let next = at + 1; next < hits.length; next++) {
        const other = hits[next];
        if (other === undefined || other.from - one.to > 60) break;
        const areTwo = new Set([...one.words, ...other.words]).size > 1 && !(one.isInitial && other.isInitial);
        if (areTwo && other.from >= one.to && areBeside(read, one, other)) whole.push({ from: one.from, to: other.to });
      }
    }
    const alone = hits.filter(
      (one) => !one.isInitial && one.isNamely && signsIn(read.text.slice(one.from, one.to)) > 1,
    );
    return [
      ...whole.map(({ from, to }) => ({ from, to, whole: true })),
      ...alone.map(({ from, to }) => ({ from, to, whole: false })),
    ];
  };
}

const isWithin = (one: Stretch, other: Stretch): boolean => other.from <= one.from && one.to <= other.to;
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function nameFinder(
  names: readonly string[],
  given: readonly string[] = [],
): (text: string) => readonly Stands[] {
  const kept = [...new Set(names)].map((name) => ({ row: rowsOf(name), find: finderOfName(name) }));
  if (kept.length === 0) return () => [];
  const others = [...new Set(given)].map(rowsOf);
  return (text) => {
    const read = readOf(text);
    // What stands within a name that is given is that one's, unless that is itself a part of a longer one kept inside.
    const rows = others.length === 0 ? [] : kept.flatMap(({ row }) => row(read));
    const theirs = others
      .flatMap((row) => row(read))
      .filter((one) => !rows.some((row) => isWithin(one, row) && row.to - row.from > one.to - one.from));
    const isTheirs = (one: Stretch): boolean => theirs.some((other) => isWithin(one, other));
    const found = kept.flatMap(({ find }) => find(read, isTheirs));
    const merged: Stands[] = [];
    for (const one of found.sort((a, b) => a.from - b.from || b.to - a.to)) {
      const last = merged.at(-1);
      if (last === undefined || one.from >= last.to) merged.push(one);
      else
        merged[merged.length - 1] = { from: last.from, to: Math.max(last.to, one.to), whole: last.whole || one.whole };
    }
    return merged.map(({ from, to, whole }) => ({
      from: read.places[from]?.from ?? 0,
      to: read.places[to - 1]?.to ?? text.length,
      whole,
    }));
  };
}
