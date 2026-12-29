// What may be left out of an English sentence with the rest of it as whole as before: "the council approved the lease,
// and the mayor visited the park" says that the council approved the lease. Any words may take a statement back, make a
// tale of it or empty it ("..., and the check bounced"), and no list has them all. So this is the list of what is known
// not to, and of everything else the whole sentence is asked for.

import { numbersIn } from "../figures.ts";
import { wordsOf } from "../form.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");
/** One of these words, with a capital or without, as "the Council" is written. */
const noun = (text: string): string =>
  `(?:${words(text)
    .map((word) => `[${word[0]?.toUpperCase()}${word[0]}]${word.slice(1)}`)
    .join("|")})(?![\\p{L}\\p{N}'-])`;

/** What happened, by which it is said when another thing did. */
export const EVENTS = `
  audit vote votes election hearing hearings meeting meetings session review inspection flood fire storm earthquake strike
  sale trial lawsuit holiday holidays ceremony`;
export const PAPERS = "lease leases contract contracts agreement agreements deal deals settlement";
/** What a paper is about, before the word for it: a paving contract is a contract, as a draft one is not. */
export const ABOUT = `
  paving repair repairs construction maintenance street road roof bridge park sewer water building land cleaning
  consulting software staffing security roofing painting plumbing engineering`;
/** What somebody may be said to be. */
export const ROLES = `
  mayor clerk treasurer auditor manager attorney lawyer director chair chairman chairwoman secretary vendor contractor owner
  landlord tenant engineer inspector architect consultant accountant administrator commissioner councilmember supervisor
  superintendent officer chief captain judge sheriff aide deputy assistant spokesman spokeswoman spokesperson member
  president founder developer plaintiff defendant brother sister son daughter father mother husband wife partner neighbor`;
export const BODIES = `
  council board committee commission city county state agency department office court jury district authority legislature
  company union staff police body`;
const PLACES = `
  park parks land building buildings bridge bridges road roads street streets library school schools hall pool pools site
  property roof house station courthouse`;
const OTHER_PAPERS = `
  minutes agenda budget report reports bid bids ordinance resolution permit permits invoice invoices letter letters notice
  notices deed memo plan plans`;
const MEASURES = "rent fee price term cost turnout budget length width height area population salary";
/** How a thing was done, where it was done all the same. */
export const MANNER = `
  unanimously quickly slowly promptly swiftly publicly openly quietly personally immediately also
  finally recently subsequently duly`;
/** What somebody did that leaves whatever was done beside it done, and as good as it was. */
const DID = `
  met left spoke attended adjourned replied voted arrived signed approved adopted bought sold built repaired hired visited
  toured inspected audited published posted mailed read discussed paid opened praised thanked interviewed hid sued
  sent elected appointed resigned retired reviewed`;
const WAS_DONE = `
  signed approved adopted bought sold built repaired hired visited toured inspected audited published posted mailed read
  discussed paid opened praised thanked interviewed sued sent elected appointed reviewed awarded`;

const lower = (text: string): string => `(?:${words(text).join("|")})(?![\\p{L}\\p{N}'-])`;
const { begins, be, places, joints, standing, denies, counts, whole, clauses, telling, isPast, isFinite, stem } =
  ENGLISH_GRAMMAR;
/** A figure or a date once it is known for one. */
const FIGURE = "\uE002";
const DATE = "\uE003";

/** Words that name nobody, though one has its capital where a sentence begins with it. */
const NO_NAME = [...begins, ...standing, ...denies, ...counts, ...whole, ...clauses, ...telling, ...joints, ...places]
  .filter((word) => /^\p{L}+$/u.test(word))
  .map((word) => `${word[0]?.toUpperCase()}${word.slice(1)}`);
const CAPITAL = "\\p{Lu}[\\p{L}-]*\\p{Ll}(?![\\p{L}\\p{N}-])";
export const NAME = `(?!(?:${NO_NAME.join("|")})(?![\\p{L}\\p{N}-]))${CAPITAL}(?: ${CAPITAL}){0,3}`;
const THE = "(?:[Tt]he|[Aa]n?|[Ii]ts|[Tt]heir)";
const OFFICE = `${THE} (?:${noun("city county state town school district legislative governing")} ){0,2}(?:${noun(ROLES)}|${noun(BODIES)})(?: of ${NAME})?`;
const KNOWN = `(?:${THE} ${noun(ROLES).replace("'-", "-")}'s ${noun(ROLES)}|${OFFICE}|[Ss]taff)(?!'s)`;
/** Who does a thing: an office, a body or a name, and "the mayor's aide". */
const DOER = `(?:${KNOWN}|${NAME}(?:'s ${noun(ROLES)})?(?!'s))`;
const THING = `(?:(?:${THE}|${FIGURE}) )(?:(?:${noun(ABOUT)}|${noun("city county state")}) )?(?:${noun(PAPERS)}|${noun(OTHER_PAPERS)}|${noun(PLACES)})`;
const EVENT = `${THE} ${noun(EVENTS)}`;
const WHEN = `(?:(?:(?:on|in|by|before|after|during) )?${DATE}|(?:after|before|during|following|at) ${EVENT})`;
const TO_WHAT = `(?:${THING}|${DOER}(?: ${FIGURE})?|${FIGURE})`;
const BESIDE = `(?: ${WHEN}| (?:with|to|by|from) ${DOER}| for ${FIGURE}| (?:in|at|on) ${THE} (?:${noun(PLACES)}|${noun("office court")})| on time)`;
const HOW = `(?:${lower(MANNER)} )?`;
const ACT = `(?:${HOW}${lower(DID)}(?: ${TO_WHAT}(?:(?:, ${TO_WHAT})*,? and ${TO_WHAT})?)?|held ${EVENT})(?: ${lower(MANNER)})?${BESIDE}{0,3}`;
const ACT_DONE = `${HOW}${lower(WAS_DONE)}(?: ${FIGURE})?(?: ${lower(MANNER)})?${BESIDE}{0,3}`;
const RESIDENTS = `(?:${FIGURE} (?:of )?)?(?:the )?(?:residents|neighbors)`;
const JOINED = "(?:,|,? and) ";

const like = (pattern: string): RegExp => new RegExp(`^${pattern}$`, "u");
const OPENING = `(?:(?:(?:[Ii]n|[Oo]n) ${DATE}|(?:[Aa]fter|[Bb]efore|[Dd]uring|[Ff]ollowing|[Aa]t) ${EVENT}),? )?`;
const ACTS = like(`(?:was |were )?(?:${ACT}|${ACT_DONE})`);
const DID_THIS = like(`${OPENING}(?:${DOER}|${RESIDENTS}) (${ACT}(?:${JOINED}${ACT})*)`);
const WAS_THIS = like(`${OPENING}((?:${THING}|${DOER}) (?:was|were) ${ACT_DONE}(?:${JOINED}${ACT_DONE})*)`);
const MEASURED = like(
  `(?:(?:[Ii]n|[Oo]n) ${DATE},? )?((?:[Tt]he |[Ii]ts )?(?:${noun("contract lease")} )?${noun(MEASURES)} (is|was) ${FIGURE}(?: (?:a|per) (?:day|week|month|year))?(?: (?:in|on) ${DATE})?)`,
);
const ONLY_FIGURES = like(`(?:in|on) ${DATE},? ${FIGURE}`);
const MORE = like(`[Tt]he \\p{L}+ (?:(?:runs for|covers|costs|cost|is|was) ${FIGURE}|took effect (?:in|on) ${DATE})`);
const A_DOER = like(DOER);
const AN_OFFICE = like(KNOWN);
const A_THING = like(`(?:(?:by|on|in|at|from|to|with|for) )?(?:${DOER}|${THING}|${EVENT}|${FIGURE}|${DATE})`);

/** Whether a figure is nought, which says of what was given or done that it was not. */
export const isNothing = (keys: readonly string[]): boolean => keys.some((key) => /^[-+]?0(?:\.0+)?\|/u.test(key));
/** A stretch with one space between its words and each figure and date known for one, or `null` where one is nought. */
function plain(stretch: string): string | null {
  let text = stretch;
  for (const { is, keys, from, to } of [...numbersIn(stretch)].reverse()) {
    if (is === "figure" && isNothing(keys)) return null;
    if (is === "figure" || is === "date")
      text = `${text.slice(0, from)} ${is === "figure" ? FIGURE : DATE} ${text.slice(to)}`;
  }
  return text
    .replace(/\s+/gu, " ")
    .replace(/ (?=[,.])/gu, "")
    .replace(/^[\s,]+|[\s.,!]+$/gu, "");
}

/** Whether a word is a verb. "Read" is written alike for what is and what was. */
export const isVerb = (word: string): boolean => isFinite(word) || word === "read";
/** Whether all that a stretch tells is of what was. A word with its capital is a name's or a month's: "May". */
export function isOver(text: string): boolean {
  const all = wordsOf(text);
  const verbs = all.filter(({ word, from }, n) => n > 0 && isVerb(word) && !/^\p{Lu}/u.test(text.slice(from)));
  return (
    verbs.length > 0 &&
    verbs.every((verb) => {
      if (isPast(verb.word) || /^(?:read|was|were|had|did)$/u.test(verb.word)) return true;
      return /^ha(?:s|ve)$/u.test(verb.word) && isPast(all[all.indexOf(verb) + 1]?.word ?? "");
    })
  );
}

const VERBS = new Set(words(`${DID} ${WAS_DONE} ${MANNER} held`));
/** Whether a stretch names no thing that another names: of "sold the park" and "bought the park" the one may undo the
 *  other. */
function isApart(stretch: string, told: string): boolean {
  const named = new Set(wordsOf(told).map(({ word }) => stem(word)));
  return wordsOf(stretch).every(
    ({ word }) =>
      begins.has(word) ||
      be.has(word) ||
      places.has(word) ||
      joints.has(word) ||
      VERBS.has(word) ||
      /^(?:of|by|\d.*)$/u.test(word) ||
      !named.has(stem(word)),
  );
}

export const DENIES =
  /(?<![\p{L}\p{N}])(?:not|no|never|nor|none|neither|without|cannot|nobody|nothing|nowhere)(?![\p{L}\p{N}])|n't(?!\p{L})/iu;

/** Whether a sentence tells an act, or a measure's figure, that says nothing of what stands beside it. */
export function tellsAnother(stretch: string): boolean {
  const text = plain(stretch);
  return text !== null && [DID_THIS, WAS_THIS, MEASURED].some((like) => like.test(text));
}

/** Whether a sentence only adds a figure, or since when it holds, to a thing already told of. */
export const tellsMore = (stretch: string): boolean => MORE.test(plain(stretch) ?? "");

/** Takes a statement and what else its sentence states, each by itself, and returns whether the statement is as whole
 *  without them. What was done stays done whatever else was; what is so may have ended by it, so that beside it only a
 *  figure of another thing may be left out. Of a denial nothing is left out. */
export function standsWithout(told: string, others: readonly string[]): boolean {
  if (others.length === 0) return true;
  if (DENIES.test(told)) return false;
  const isPastAll = isOver(told);
  return others.every((other) => {
    const text = plain(other);
    if (text === null) return false;
    const did = DID_THIS.exec(text)?.[1] ?? WAS_THIS.exec(text)?.[1];
    if (did !== undefined) return isPastAll && isApart(did, told);
    const [, measured = "", tense = ""] = MEASURED.exec(text) ?? [];
    if (measured !== "") return (isPastAll || tense === "is") && isApart(measured, told);
    return ONLY_FIGURES.test(text);
  });
}

/** The same of what one who did several things did, each with no word of who: "met on June 3", "approved the lease". */
export function actStandsWithout(told: string, others: readonly string[]): boolean {
  if (others.length === 0) return true;
  if (DENIES.test(told) || !isOver(told)) return false;
  return others.every((other) => {
    const text = plain(other);
    return text !== null && ACTS.test(text) && isApart(text, told);
  });
}

/** Whether a stretch names an office, a body or a person, by whom a thing is done as by any other. */
export const isDoer = (stretch: string): boolean => A_DOER.test(plain(stretch) ?? "");
/** Whether it names an office or a body. A capital makes no name of a word: "signed by Forgery". */
export const isOffice = (stretch: string): boolean => AN_OFFICE.test(plain(stretch) ?? "");
/** Whether it names one of those, a person, or a paper, a place, an event, a figure or a date, with the word that leads to it. */
export const isNamed = (stretch: string): boolean => A_THING.test(plain(stretch) ?? "");
