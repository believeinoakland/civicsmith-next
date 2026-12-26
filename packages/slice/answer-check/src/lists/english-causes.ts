// How an English sentence sets one cause apart from another: "the delay was caused by heavy rain, not by the vendor". It
// says two things of the same effect, that one caused it and that the other did not. A sentence is read so only in the
// forms that are listed here, and only where nothing in it bounds or turns what it says of either.

import { numbersIn } from "../figures.ts";
import { wordsOf } from "../form.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";

/** One effect, with the causes that are said and those that are denied, each as the sentence names it. */
type SetApart = {
  readonly effect: string;
  readonly be: string;
  readonly link: Link;
  readonly is: string | null;
  readonly isNot: readonly string[];
};
/** The words by which a cause is told, in the two parts that "not" may stand between: "caused not by". */
type Link = readonly [string, string];
const LINKS: readonly Link[] = [
  ["caused", "by"],
  ["due", "to"],
  ["because", "of"],
];

/** Words by which several are told of as one, or by what they did: "not by the vendor or the city acting together" says of
 *  neither that it had no part. */
const AS_ONE = new Set(["together", "jointly", "combined", "both", "acting", "working"]);
/** What may follow a cause and bound what is denied of it: "not by the vendor or the city alone". */
const BOUNDS_IT = /[\p{L}\p{N}] (?:alone|themselves|itself|himself|herself|first|either|\p{L}+(?:ly|ing|ed))\s*$/iu;

const { turns, denies, joints, places, begins, counts, whole, isFinite } = ENGLISH_GRAMMAR;
/** Words that join and yet say how far a thing goes. */
const WIDENS = new Set(["such", "like", "including", "via", "per", "else", "thus", "namely", "so", "only"]);

/** Whether a stretch only names something: nothing in it denies, bounds, supposes or tells anything by itself. */
function isPlain(stretch: string, as: "effect" | "is" | "isNot"): boolean {
  const all = wordsOf(stretch);
  return (
    all.length > 0 &&
    !places.has(all[0]?.word ?? "") &&
    all.every(({ word }, n) => {
      if (turns.has(word) || denies.has(word) || /n't$/u.test(word) || WIDENS.has(word)) return false;
      if (joints.has(word)) return as === "is" && word === "and";
      // Of "few delays" it would be said that few were not. What is told of an effect is told again with it.
      if (as === "effect") {
        if (counts.has(word) || whole.has(word)) return false;
      } else if (places.has(word) || (as === "isNot" && AS_ONE.has(word))) return false;
      // "By heavy rain, reportedly": how sure it is is no part of its name.
      if (as === "is" && /ly$/u.test(word)) return false;
      // "The delayed shipment" is a thing, and "Smith joked the delay" is told of one.
      return !isFinite(word) || begins.has(all[n - 1]?.word ?? "");
    })
  );
}

/** A cause without the date that is told beside it, which says nothing of what is denied: "by heavy rain in March, not by
 *  the vendor". */
function undated(stretch: string): string {
  const last = numbersIn(stretch).at(-1);
  if (last?.is !== "date" || last.to !== stretch.trimEnd().length) return stretch;
  return stretch.slice(0, last.from).replace(/ (?:in|on) $/u, "") || stretch;
}

const THING = "([\\p{L}\\p{N}][\\p{L}\\p{N}' -]*?)";
/** The same, with the year of a date after it: "heavy rain on March 3, 2019". */
const DATED = "([\\p{L}\\p{N}][\\p{L}\\p{N}' -]*?(?:, \\d{4})?)";
const END = "\\s*[.!]?\\s*$";
const like = (pattern: string): RegExp => new RegExp(`^\\s*${pattern}${END}`, "iu");

const FORMS = LINKS.map((link) => {
  const [told, by] = link;
  const again = told === "because" ? `${told} ${by}` : `(?:${told} )?${by}`;
  return {
    link,
    // "..., not the vendor" may set the effect apart as well, so that the word before the cause has to come again.
    isAndNot: like(`${THING} (was|were|is|are) ${told} ${by} ${DATED}(?:, and|,| and) not ${again} ${THING}`),
    isNotOr: like(`${THING} (was|were|is|are)(?: not|n't) ${told} ${by} ${THING} or (?:${again} )?${THING}`),
    isNotBut: like(`${THING} (was|were|is|are)(?: not|n't) ${told} ${by} ${THING},? but ${again} ${THING}`),
    notByBut: like(`${THING} (was|were|is|are) ${told} not ${by} ${THING},? but ${again} ${THING}`),
    neither: like(`${THING} (was|were|is|are) ${told} ${by} neither ${THING} nor ${THING}`),
  };
});
const [CAUSED] = LINKS as readonly [Link];
const CLEFT_BUT = like(`it was not ${THING},? but ${THING},? (?:that|which|who) caused ${THING}`);
const THE_CAUSE = like(`the cause of ${THING} (was|is) ${THING},(?: and)? not ${THING}`);
const THE_CAUSE_BUT = like(`the cause of ${THING} (was|is) not ${THING},? but ${THING}`);
const NOT_IT = like(`${THING},(?: and)? not ${THING}, caused ${THING}`);
const CLEFT = like(`it was ${THING},(?: and)? not ${THING},? (?:that|which|who) caused ${THING}`);
const NEITHER = like(`neither ${THING} nor ${THING} caused ${THING}`);

/** Whether a text may set one cause apart from another at all, told at little cost. A longer one is not taken apart: each
 *  form is tried at every place of it, and what it costs grows much faster than the text. */
const LONGEST = 600;
const MAY = /(?:\bnot\b|n't\b|\bneither\b)/iu;
const CAUSES = /\b(?:caused?|due|because)\b/iu;

function setApart(text: string): SetApart | null {
  if (text.length > LONGEST || !MAY.test(text) || !CAUSES.test(text)) return null;
  const found = ((): SetApart | null => {
    for (const { link, isAndNot, isNotOr, isNotBut, notByBut, neither } of FORMS) {
      const [, effect = "", be = "", is = "", isNot = ""] = isAndNot.exec(text) ?? [];
      if (effect !== "") return { effect, be, link, is, isNot: [isNot] };
      const [, of = "", were = "", not = "", but = ""] = isNotBut.exec(text) ?? notByBut.exec(text) ?? [];
      if (of !== "") return { effect: of, be: were, link, is: but, isNot: [not] };
      const [, what = "", as = "", one = "", other = ""] = neither.exec(text) ?? isNotOr.exec(text) ?? [];
      if (what !== "" && !BOUNDS_IT.test(one) && !BOUNDS_IT.test(other))
        return { effect: what, be: as, link, is: null, isNot: [one, other] };
    }
    const [, is = "", isNot = "", effect = ""] = CLEFT.exec(text) ?? NOT_IT.exec(text) ?? [];
    if (effect !== "") return { effect, be: "was", link: CAUSED, is, isNot: [isNot] };
    const [, no = "", yes = "", it = ""] = CLEFT_BUT.exec(text) ?? [];
    if (it !== "") return { effect: it, be: "was", link: CAUSED, is: yes, isNot: [no] };
    const [, its = "", tense = "", cause = "", none = ""] = THE_CAUSE.exec(text) ?? [];
    if (none !== "") return { effect: its, be: tense, link: CAUSED, is: cause, isNot: [none] };
    const [, whose = "", time = "", not = "", but = ""] = THE_CAUSE_BUT.exec(text) ?? [];
    if (but !== "") return { effect: whose, be: time, link: CAUSED, is: but, isNot: [not] };
    const [, one = "", other = "", what = ""] = NEITHER.exec(text) ?? [];
    return what === "" ? null : { effect: what, be: "was", link: CAUSED, is: null, isNot: [one, other] };
  })();
  if (found === null || !isPlain(found.effect, "effect") || !found.isNot.every((one) => isPlain(one, "isNot")))
    return null;
  return found.is === null || isPlain(undated(found.is), "is") ? found : null;
}

/** Takes a sentence, and returns what it says of each cause it sets apart, as a sentence for each; none where it isn't
 *  one of these. */
export function causesApart(text: string): readonly string[] {
  const found = setApart(text);
  if (found === null) return [];
  const { effect, be, link, is, isNot } = found;
  const by = link.join(" ");
  return [
    ...isNot.map((one) => `${effect} ${be} not ${by} ${one}.`),
    ...(is === null ? [] : [`${effect} ${be} ${by} ${is}.`]),
  ];
}

/** Takes a sentence that says of one cause that it was and of another that it was not, and returns the same in the other
 *  forms; none where it isn't one. */
export function apartAlike(text: string): readonly string[] {
  const found = setApart(text);
  if (found === null || found.is === null) return [];
  const { effect, be, link, is, isNot } = found;
  const [told, by] = link;
  const [not = ""] = isNot;
  const again = told === "because" ? link.join(" ") : by;
  return [
    `${effect} ${be} ${told} ${by} ${is}, not ${again} ${not}.`,
    `${effect} ${be} not ${told} ${by} ${not} but ${again} ${is}.`,
    ...(link === CAUSED && /^(?:was|were)$/iu.test(be) ? [`${is}, not ${not}, caused ${effect}.`] : []),
  ];
}
