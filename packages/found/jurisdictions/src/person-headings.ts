// What the heading of a column says of the people listed under it: a fact of the kind of race, sex or age; who they are;
// or both, where one column holds the two. It goes by the words of the view's language and by nothing under the heading.
import type { LanguageWordKind, PersonHeading, View } from "../contract.ts";
import { languageWords } from "./languages/words.ts";

/** The most characters of a heading: a form's question, with what it says to whoever answers it. */
const CHARS_MOST = 1000;
/** The most words that a pattern is asked of together, but for one that takes all to the end. */
const TOGETHER = 6;
/** The fewest letters of a person's word that is told at the beginning of a longer one, "victimrace", and the most
 *  letters of such a longer one. */
const FEWEST = 3;
const LONGEST = 40;

/** What stands between two headings in one cell, and what opens and closes what is said of one. */
const APART = /[/\\,;|&+()[\]{}:]/;
/** Letters with strokes between, which are one word, "R/S/A"; a word; or a sign that stands between two headings. */
const TOKEN = /(?<![^ (,;:|&+[{])\p{L}(?:\/\p{L})+(?![^ ),;:|&+\]}])|[^ /\\,;|&+()[\]{}:]+|[/\\,;|&+()[\]{}:]/gu;

/** One of the headings that stand in a cell, and whether brackets hold it. */
type Part = { readonly words: readonly string[]; readonly isWithin: boolean };
/** What the words of a list are to a heading, by the value they carry there. */
type Tag = "word" | "whole" | "name" | "own" | "person" | "official" | "beside" | "other";
type Tags = readonly (readonly [Tag, readonly RegExp[]])[];

/** A heading in small letters, its words parted by one blank and by the signs of `APART` alone. */
function plain(heading: string): string {
  return (
    heading
      .normalize("NFKC")
      // A word that a line's end broke, and words run together.
      .replace(/(\p{L})[-\u00ad]\s*[\r\n]\s*(?=\p{Ll})/gu, "$1")
      .replace(/\p{Cf}/gu, "")
      .replace(/(\p{Ll}\p{M}*)(?=\p{Lu})/gu, "$1 ")
      .replace(/(\p{Lu})(?=\p{Lu}\p{Ll}{2})/gu, "$1 ")
      .toLowerCase()
      .replace(/['\u2018\u2019`\u00ad]/g, "")
      // "victim.race" is two words, and "D.O.B." is one.
      .replace(/(?<=\p{L}{2})\.(?=\p{L}{2})/gu, " ")
      .replace(/\./g, "")
      .replace(/[^\p{L}\p{M}#%/\\,;|&+()[\]{}:]+/gu, " ")
      .replace(/([#%])/g, " $1 ")
      .replace(/ ?([\\/]) ?/g, "$1")
      // One word whose letters stand apart, "R A C E".
      .replace(/(?<![^ ])\p{L}(?: \p{L}){2,}(?![^ ])/gu, (word) => word.replaceAll(" ", ""))
      .replace(/ +/g, " ")
      .trim()
  );
}

/** What each word of `words` is by the lists, `null` where it is none of theirs. Of the runs of words that begin at one
 *  the longest that fits is taken, so that "accused officer" is no accused. */
function tagged(words: readonly string[], tags: Tags): readonly (Tag | null)[] {
  const found: (Tag | null)[] = [];
  while (found.length < words.length) {
    const at = found.length;
    let is: Tag | null = null;
    let count = words.length - at;
    for (; count > 0 && is === null; count--) {
      if (count > TOGETHER && at + count < words.length) continue;
      const run = words.slice(at, at + count).join(" ");
      is = tags.find(([, all]) => all.some((one) => one.test(run)))?.[0] ?? null;
      if (is !== null) for (let n = 0; n < count; n++) found.push(is);
    }
    if (is === null) found.push(null);
  }
  return found;
}

export function personHeading(view: View): ((heading: string) => PersonHeading | null) | null {
  const read = languageWords(view);
  if (!read.ok) return null;
  const { words: held } = read.words;
  if (held.person_fact_heading_words.length === 0 || held.person_heading_words.length === 0) return null;
  const patterns = (kind: LanguageWordKind, value?: string, isOfOne = false): RegExp => {
    const all = held[kind]
      .filter((one) => value === undefined || one.value === value)
      .map(({ pattern }) => `(?:${pattern.re.normalize("NFC")})`);
    return new RegExp(all.length === 0 ? "(?!)" : `^${isOfOne ? "(?!.* )" : ""}(?:${all.join("|")})$`, "iu");
  };
  const facts: Tags = (["other", "word", "whole"] as const).map((is) => [
    is,
    [patterns("person_fact_heading_words", is)],
  ]);
  // A telephone and an address are told by the words that a register's headings are read by.
  // A pattern of these takes any letters before its own, and so is asked of one word alone.
  const contacts: Partial<Record<Tag, readonly RegExp[]>> = {
    name: [patterns("phone_heading_words", "word", true), patterns("address_heading_words", "address", true)],
    whole: [
      patterns("phone_heading_words", "whole"),
      patterns("address_heading_words", "whole"),
      patterns("address_heading_words", "street"),
    ],
  };
  const whos: Tags = (["other", "own", "official", "name", "person", "whole", "beside"] as const).map((is) => [
    is,
    [patterns("person_heading_words", is), ...(contacts[is] ?? [])],
  ]);
  const conjunction = patterns("conjunctions");
  const [before, after] = [patterns("counting_heading_words", "before"), patterns("counting_heading_words", "after")];
  const wholeFact = patterns("person_fact_heading_words", "whole");
  const person = patterns("person_heading_words", "person");
  const isListed = (word: string): boolean =>
    [...facts, ...whos].some(([is, all]) => is !== "person" && is !== "official" && all.some((one) => one.test(word)));

  /** A person's word parted from what it is run together with, where the lists have that too. */
  function parted(word: string): readonly string[] {
    if (word.length > LONGEST || isListed(word)) return [word];
    for (let at = word.length - 1; at >= FEWEST; at--)
      if (person.test(word.slice(0, at)) && isListed(word.slice(at))) return [word.slice(0, at), word.slice(at)];
    return [word];
  }
  function partsOf(text: string): readonly Part[] {
    const parts: Part[] = [];
    let words: string[] = [];
    let isWithin = false;
    const end = (): void => {
      if (words.length > 0) parts.push({ words, isWithin });
      words = [];
    };
    for (const [token] of text.matchAll(TOKEN))
      if (APART.test(token) && token.length === 1) {
        end();
        if (/[()[\]{}]/.test(token)) isWithin = /[([{]/.test(token);
      } else if (conjunction.test(token)) end();
      else words.push(...parted(token));
    end();
    return parts;
  }

  const beginsCount = (words: readonly string[]): boolean =>
    words.some((_, at) => before.test(words.slice(0, at + 1).join(" ")));
  const endsCount = (words: readonly string[]): boolean => words.some((_, at) => after.test(words.slice(at).join(" ")));

  const tellsFact = (parts: readonly Part[]): boolean =>
    parts.some(({ words }) => {
      const tags = tagged(words, facts);
      return tags.includes("word") || tags.every((is) => is === "whole");
    });

  function tellsWho(parts: readonly Part[], isAsked: boolean): boolean {
    const all = parts.map(({ words, isWithin }) => {
      const tags = tagged(words, whos);
      const isClean = tags.every((is) => is === "whole" || is === "person" || is === "beside");
      const isOne = (is: Tag | null | undefined): boolean => is === "person" || is === "official";
      return {
        tags,
        isWithin,
        first: isOne(tags[0]),
        last: isOne(tags.at(-1)),
        isAlone: tags.every((is) => isOne(is) || is === "whole" || is === "beside"),
        isWhole: isClean && tags.includes("whole"),
        isPerson: isClean && tags.includes("person"),
      };
    });
    if (all.some(({ tags }) => tags.includes("own"))) return true;
    // "Officer name", "Officer (ID)": whoever acts for an office stands there for what they did. "Name/Supervisor" has
    // another's name before them.
    const official = all.some(({ tags }) => tags.includes("person"))
      ? -1
      : all.findIndex(({ tags }) => tags.includes("official"));
    const others = official < 0 ? all : all.slice(0, all[official]!.isWithin ? 0 : official);
    if (others.some(({ tags, isWhole }) => isWhole || tags.includes("name"))) return true;
    // A person alone heads their names, but not where it says whose the fact beside it is: "Victim/Suspect race",
    // "Race of applicant or owner", "Race (applicant)"; nor where it is asked whether they are one, "Tenant?".
    return (
      !isAsked &&
      all.some(({ isPerson, isWithin }, n) => {
        const [previous, next] = [all[n - 1], all[n + 1]];
        const isOfNext = next !== undefined && !next.isWithin && next.first && !next.isAlone;
        const isOfPrevious = previous !== undefined && (isWithin || (previous.last && !previous.isAlone));
        return isPerson && !isOfNext && !isOfPrevious;
      })
    );
  }

  return (heading) => {
    if (heading.length > CHARS_MOST) return null;
    const all = partsOf(plain(heading));
    // "Number of applicants and owners" counts both.
    const [first] = all;
    if (first === undefined || beginsCount(first.words)) return null;
    const parts = all.filter(({ words }) => !endsCount(words));
    if (parts.length === 0) return null;
    // "Adult/Juvenile" is one heading.
    const [joined, isAsked] = [parts.flatMap(({ words }) => words).join(" "), /\?\s*$/.test(heading)];
    if (wholeFact.test(joined) || (isAsked && wholeFact.test(`${joined} ?`))) return "fact";
    const [isFact, isWho] = [tellsFact(parts), tellsWho(parts, isAsked)];
    return isFact ? (isWho ? "both" : "fact") : isWho ? "who" : null;
  };
}
