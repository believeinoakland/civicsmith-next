// The check of a sentence against what it cites. It finds what is stated and not held, and what says other than the
// record holds. It never says that a sentence is true, or that what it cites shows it.

import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { Cite, Evidence, NormJudged, Sentence, SentenceEvidence } from "@civicsmith/slice-case-document";
import type { SentenceFault } from "../contract.ts";
import { ASKING, besideAsked, besideQuestion, besideSought, TEAM } from "./asking.ts";
import { allNotHeld, countsUnfound, type Held, heldIn, namesHeld, plain, type Stated, statedIn } from "./stated.ts";

// ---- what a sentence says of a claim ----

const words = (list: string): ReadonlySet<string> => new Set(list.split(/\s+/));

const NEGATIONS = words("not no never neither nor without cannot");
// Words a claim and its denial may differ in without differing in what they say, `do` among them, which a denial brings.
const PASSED_OVER = words("a an the any ever do does did");
/** Words whose tense and number the endings below don't tell, each with the word it is a form of. */
const IRREGULAR: ReadonlyMap<string, string> = new Map(
  `am be|is be|are be|was be|were be|been be|being be|has have|had have|having have|could can|
  paid pay|met meet|held hold|took take|taken take|gave give|given give|knew know|known know|sent send|spent spend|
  made make|told tell|found find|kept keep|left leave|sold sell|bought buy|wrote write|written write|spoke speak|
  spoken speak|broke break|broken break|chose choose|chosen choose|went go|gone go|saw see|seen see|seeing see|said say|
  got get|gotten get|began begin|begun begin|led lead|lost lose|withheld withhold|withdrew withdraw|
  withdrawn withdraw|rose rise|risen rise|fell fall|fallen fall|grew grow|grown grow|drew draw|drawn draw|
  threw throw|thrown throw|shown show|ran run|won win|stood stand|understood understand|sat sit|sought seek|
  brought bring|taught teach|thought think|caught catch|fought fight|built build|lent lend|dealt deal|meant mean|
  felt feel|heard hear|drove drive|driven drive|became become|came come|overcame overcome|forgot forget|
  forgotten forget|forbade forbid|forbidden forbid|hid hide|hidden hide|swore swear|sworn swear|wore wear|worn wear|
  stole steal|stolen steal|struck strike|bore bear|borne bear|laid lay|undertook undertake|undertaken undertake|
  oversaw oversee|overseen oversee|foresaw foresee|foreseen foresee|shrank shrink|shrunk shrink|sank sink|sunk sink|
  flew fly|flown fly|ate eat|eaten eat|bound bind|slept sleep|shot shoot|agreed agree|disagreed disagree|
  guaranteed guarantee|freed free|used use|uses use|using use|sued sue|sues sue|suing sue|owed owe|owes owe|owing owe|
  died die|dies die|dying die|lied lie|lies lie|lying lie|tied tie|ties tie|tying tie`
    .split("|")
    .map((pair) => pair.trim().split(" ") as [string, string]),
);
/** Words of one form in every tense. */
const UNCHANGED = words("cost cut put set let hit shut spread read quit bid split cast rid run come become overcome");
const FORMS_OF_BE = words("be am is are was were been being");
const FORMS_OF_HAVE = words("have has had having");
/** What may stand between such a word and the verb it helps, beside a word in `-ly`. */
const BETWEEN = words("not never ever yet already since still also just only then");

/** Whether a word only gives the tense of the verb after it: the `has` of `has not voted`, the `was` of `was voting`. */
function givesTense(word: string, after: readonly string[]): boolean {
  if (!FORMS_OF_HAVE.has(word) && !FORMS_OF_BE.has(word)) return false;
  const verb = after.find((one) => !BETWEEN.has(one) && !/..ly$/.test(one)) ?? "";
  if (FORMS_OF_BE.has(word)) return /ing$(?<=[aeiouy][a-z]*ing)/.test(verb);
  return /..ed$/.test(verb) || UNCHANGED.has(verb) || (IRREGULAR.has(verb) && !/ing$|s$/.test(verb));
}

/** A word with what its tense and number add taken off, so that `voted` and `vote` are one. */
function stem(word: string): string {
  const base = IRREGULAR.get(word) ?? word;
  if (base.length < 4) return base;
  const cut = base
    .replace(/ies$|ied$/, "y")
    .replace(/(?<=[^aeious])(?:es|s)$|(?<=[^s])s$|(?<=[a-z]{2})(?<!e)ed$|(?<=[a-z]{2})ing$(?<=[aeiouy][a-z]*ing)/, "");
  return cut
    .replace(/([^aeiouls])\1$/, "$1")
    .replace(/(?<=.{4}l)l$/, "")
    .replace(/e$/, "");
}

/** A text as the stems it says, where each begins and ends in `text`, and how many times it is denied just before. */
type Said = {
  readonly text: string;
  readonly stems: readonly string[];
  readonly places: readonly { readonly from: number; readonly to: number }[];
  readonly denied: readonly number[];
};

/** Reads a text, with the words that only give a verb's tense or without them. */
function saidIn(text: string, tenses: "kept" | "left_out"): Said {
  const stems: string[] = [];
  const places: { from: number; to: number }[] = [];
  const denied: number[] = [];
  let open = 0;
  const read = plain(text)
    .toLowerCase()
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bwon't\b/g, "will not")
    .replace(/n't\b/g, " not");
  const tokens = [...read.matchAll(/[\p{L}\p{Nd}]+(?:'[\p{L}]+)*|[.,;:!?]/gu)];
  for (const [i, { 0: token, index }] of tokens.entries()) {
    if (NEGATIONS.has(token)) {
      open++;
      // `without a vote` denies `with a vote`, and `cannot` denies `can`.
      if (token !== "without" && token !== "cannot") continue;
      stems.push(token === "without" ? "with" : "can");
    } else if (/^[.;:!?]$/.test(token)) {
      open = 0;
      continue;
    } else if (token === "," || PASSED_OVER.has(token)) continue;
    else if (
      tenses === "left_out" &&
      givesTense(
        token,
        tokens.slice(i + 1, i + 7).map(([word]) => word),
      )
    )
      continue;
    else stems.push(stem(token));
    places.push({ from: index, to: index + token.length });
    denied.push(open);
    open = 0;
  }
  return { text: read, stems, places, denied };
}

const oddBetween = (denied: readonly number[], from: number, to: number): boolean =>
  denied.slice(from, to).reduce((sum, one) => sum + one, 0) % 2 === 1;

/** A claim made ready to be looked for in many sentences: its stems, for each how far back a search that fails there
 *  resumes, and whether it is itself a denial. */
type Claim = { readonly stems: readonly string[]; readonly back: readonly number[]; readonly odd: boolean };

/** How many of the stems looked for now stand at the end of what was read, given how many did and the next one. */
function further(stems: readonly string[], back: readonly number[], matched: number, next: string | undefined): number {
  let at = matched;
  while (at > 0 && stems[at] !== next) at = back[at - 1] as number;
  return stems[at] === next ? at + 1 : at;
}

function claimIn({ stems, denied }: Said): Claim {
  const back = [0];
  for (let i = 1; i < stems.length; i++) back.push(further(stems, back, back[i - 1] as number, stems[i]));
  return { stems, back, odd: oddBetween(denied, 0, stems.length) };
}

/** One text read both ways. By the first, `had no quorum` denies `had a quorum`; by the second, `has not voted` denies
 *  `voted`. */
type InBoth<T> = readonly [T, T];
const inBoth = (text: string): InBoth<Said> => [saidIn(text, "kept"), saidIn(text, "left_out")];
function claimBoth(text: string): InBoth<Claim> {
  const [kept, leftOut] = inBoth(text);
  return [claimIn(kept), claimIn(leftOut)];
}

/** Where a claim's stems first stand together and in order among a sentence's, or -1. Neither text is read twice. */
function placeOf({ stems, back }: Claim, said: readonly string[]): number {
  if (stems.length > said.length) return -1;
  let matched = 0;
  for (let i = 0; i < said.length; i++) {
    matched = further(stems, back, matched, said[i]);
    if (matched === stems.length) return i + 1 - matched;
  }
  return -1;
}

// What a sentence may put before a claim, or after it, to say that it is not so.
const DENIED_BEFORE =
  /\b(?:not true|untrue|false|incorrect|wrong|mistaken|no evidence|disproved?|disproves|den(?:y|ies|ied)|not the case|never|not (?:show|shown|find|found|establish|established|prove|proved|proven|conclude|concluded))\b/;
const CLAUSE_END = /[.,;:!?]/;
const DENIED_AFTER = /^\s*(?:is|was|are|were) (?:not true|untrue|false|incorrect|wrong|mistaken|not so|not the case)\b/;

/** Whether a sentence denies a claim: it says the claim's own words with the opposite sense, or says of them that they
 *  are not so. A denial in other words is not told. */
function denies({ text, stems, places, denied }: Said, claim: Claim): boolean {
  const { length } = claim.stems;
  if (length < 2) return false;
  const at = placeOf(claim, stems);
  if (at === -1) return false;
  if (oddBetween(denied, at, at + length) !== claim.odd) return true;
  const { from } = places[at] as Said["places"][number];
  const { to } = places[at + length - 1] as Said["places"][number];
  let clause = from;
  while (clause > 0 && !CLAUSE_END.test(text[clause - 1] as string)) clause--;
  return DENIED_BEFORE.test(text.slice(clause, from)) || DENIED_AFTER.test(text.slice(to));
}

/** Whether a text says one of some claims, or denies it, in the claim's own words. A claim of one word is passed over. */
export function claimSaid(claims: readonly string[]): (text: string) => boolean {
  const all = claims.map(claimBoth);
  return (text) => {
    const said = inBoth(text);
    return all.some((both) =>
      both.some((claim, i) => claim.stems.length > 1 && placeOf(claim, (said[i] as Said).stems) !== -1),
    );
  };
}

// ---- what a sentence says a determination found ----

const FOUND = `(?:is|are|was|were|been|found|judged|held|ruled|determined)(?: to (?:be|have been))?(?: \\p{L}+ly)*`;
const FELL_SHORT = new RegExp(
  `(?<!\\p{L})(?:${FOUND} (?:non[- ]?compliant|not(?: \\p{L}+ly)* (?:compliant|in compliance)|out of compliance)|(?:did|does|has|had|have) not(?: \\p{L}+ly)* (?:comply|complied)|never complied|failed to comply)(?!\\p{L})`,
  "gu",
);
const COMPLIED = new RegExp(`(?<!\\p{L})(?:${FOUND} (?:compliant|in compliance)|complied)(?!\\p{L})`, "gu");
// Words by which a sentence says it of another time, as open, or as somebody else's word, and not as what was found.
const NOT_AS_FOUND_BEFORE =
  /\b(?:whether|if|unless|until|unclear|undetermined|not true|untrue|false|incorrect|wrong|mistaken|den(?:y|ies|ied)|never|(?:would|could|should|might|may|must) have|had|says?|said|claim(?:s|ed)?|argue[sd]?|state[sd]?|assert(?:s|ed)?|believe[sd]?|insist(?:s|ed)?|maintain(?:s|ed)?|require[sd]?|ask(?:s|ed)?|since|later|now|next|not (?:say|find|found|determined?|concluded?|hold|held|judged?|ruled?|show|shown|establish|established|mean))\b/;
const NOT_AS_FOUND_AFTER =
  /^\s*(?:(?:is|was) (?:not|untrue|false|unclear|wrong)|since|later|afterwards?|next|the next)\b/;

type Outcome = NormJudged["outcome"];

/** Whether a text says of an act that it complied, or that it did not, as what was found of it. Another way of saying
 *  it is not told. */
function outcomesIn(own: string): ReadonlySet<Outcome> {
  const text = plain(own).toLowerCase().replace(/n't\b/g, " not");
  const found = new Set<Outcome>();
  if (text.trimEnd().endsWith("?")) return found;
  const find = (said: string, form: RegExp, outcome: Outcome): void => {
    for (const { 0: words, index } of said.matchAll(form))
      if (!NOT_AS_FOUND_BEFORE.test(said.slice(0, index)) && !NOT_AS_FOUND_AFTER.test(said.slice(index + words.length)))
        found.add(outcome);
  };
  find(text, FELL_SHORT, "noncompliant");
  // `has not complied` says `complied` too.
  find(text.replace(FELL_SHORT, " , "), COMPLIED, "compliant");
  return found;
}

/** Of what a sentence cites, each determination that it says found what none of them found, by its place. Where
 *  anything else it cites says so, it may be of that. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
function misstated(own: string, cited: readonly Evidence[]): readonly number[] {
  const found = new Set(cited.flatMap(({ determined }) => determined ?? []));
  if (found.size === 0) return [];
  const beside = cited.filter(({ determined }) => determined === undefined).flatMap(({ texts }) => texts);
  const wrong = [...outcomesIn(own)].filter(
    (outcome) => !found.has(outcome) && !beside.some((text) => text === outcome || outcomesIn(text).has(outcome)),
  );
  return wrong.length === 0
    ? []
    : [...cited.entries()].flatMap(([place, { determined }]) => (determined === undefined ? [] : [place]));
}

// ---- whether a sentence is of what the team says ----

const TELLS = `${ASKING}|sa(?:y|ys|id)|stat(?:e|es|ed)|claim(?:s|ed)?|wrote|writes?|written|hold|holds|held|leav(?:e|es|ing) out|left(?: \\p{L}+){0,8} out|omit(?:s|ted)?|exclud(?:e|es|ed)|(?:could|can|did|do|does|has|have|had|is|are|was|were) not|no|nothing|never|lacks?|tried|wanted|chose|decided|corrected|changed|removed|withheld|kept|disclos(?:e|es|ed)|declar(?:e|es|ed)|explain(?:s|ed)?|not(?:e|es|ed)|counts?|counted|covers?|covered|measures?|measured|takes?|took|includes?|included`;
const OF_THE_TEAM = [
  new RegExp(`(?<!\\p{L})(?:${TEAM})(?!\\p{L}).*(?<!\\p{L})(?:${TELLS})(?!\\p{L})`, "isu"),
  /(?<!\p{L})(?:(?:is|are|was|were|been|being) (?:left out|omitted|excluded|not included)|not in (?:the|this|our) case)(?!\p{L})/iu,
];
// What Civicsmith itself says of a figure that wasn't found in the words cited for it (`label.figure_amount_entered` and
// `label.calculation_counts_unfound` of `slice/case-words`), and the same with the amount in it. These are the whole of a
// sentence, so that nothing it goes on to state passes as the team's own word.
const ENTERED =
  "(?:we|(?:the|this|our) team|(?:a|one|the|another) (?:team member|member of (?:the|this|our) team)) (?:(?:has|had) )?(?:entered|typed(?: in)?)";
const AMOUNT =
  "(?:[$€£¥] ?|(?:USD|EUR|GBP|CAD|AUD) )?\\d(?:[\\d.,]*\\d)?(?: ?%|(?: (?:thousand|million|billion|trillion))?(?: (?:dollars|euros|pounds|percent|per cent))?)";
const THE_FIGURE = "(?:the|this|its) (?:result|amount|figure|number|sum|year or day)";
const AS_ENTERED = [
  `${ENTERED} (?:(?:the|an) (?:amount|figure|number|sum) (?:of )?)?${AMOUNT}`,
  `as ${ENTERED} it[:,] ${AMOUNT}`,
  `(?:it|${AMOUNT}|${THE_FIGURE}(?: of ${AMOUNT})?) (?:is|was|rests on) what ${ENTERED}(?:,? and not the source's own words)?`,
  `(?:it|${AMOUNT}|${THE_FIGURE}(?: of ${AMOUNT})?|at least one figure this rests on) was not found (?:as entered )?in the words cited for it`,
].join("|");
const ONLY_AS_ENTERED = new RegExp(`^(?:${AS_ENTERED})(?:\\. (?:${AS_ENTERED}))*\\.?$`, "iu");
/** Whether a sentence says of itself that it is of what the team says, counted, sought or left out, by a closed list of
 *  English words, or that it gives an amount as a member entered it. */
const isOfTheTeam = (own: string): boolean => {
  const read = plain(own).replace(/n't\b/gi, " not");
  return OF_THE_TEAM.some((form) => form.test(read)) || ONLY_AS_ENTERED.test(read);
};

// ---- how a sentence reads what it cites ----

const anyOf = (list: string): RegExp => new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, "iu");
const NOT_JUST_BEFORE = "(?<!\\bnot |\\bnever |\\bno |n't )";
const ESTABLISHED = anyOf(
  `${NOT_JUST_BEFORE}(?:establish(?:ed|es)?|f(?:ound|inds) that|conclude[sd]|determine[sd]|prove[sdn]|show(?:s|ed|n) that|confirm(?:s|ed)|demonstrate[sd])`,
);
const SUPPORTING = anyOf(
  `${NOT_JUST_BEFORE}(?:supports?|supported|shows?|showed|confirms?|confirmed|proves?|proved|establish(?:es|ed)?|demonstrates?|demonstrated|bears? out|backs?)`,
);
const CONTRARY = anyOf(
  "against|contradict(?:s|ed)?|undermine[sd]?|dispute[sd]?|cuts?|however|despite|but|although|though|weakens?|conflicts?",
);

/** What a sentence says of anything it cites, read once however much that is. */
type Own = { readonly said: InBoth<Said>; readonly establishes: boolean; readonly supports: boolean };
const ownIn = (own: string): Own => ({
  said: inBoth(own),
  establishes: ESTABLISHED.test(own),
  supports: SUPPORTING.test(own) && !CONTRARY.test(own),
});

/** A cite made ready for every sentence that has it. */
type Reading = {
  readonly evidence: Evidence;
  readonly held: Held;
  /** What a member wrote there, which shows only a sentence of what the team says or asks; and apart from it what is only
   *  asked there, which shows no more than that it was asked. */
  readonly theirs: Held | null;
  readonly asked: Held | null;
  /** The figures of calculations over one that wasn't found. */
  readonly unfound: readonly Held[];
  readonly role: Evidence["role"];
  readonly claim: InBoth<Claim> | "not_adopted" | null;
};

/** Whether a sentence says other than what it cites holds. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
function contradicts({ said, establishes, supports }: Own, { claim, role }: Reading): boolean {
  if (claim === "not_adopted" ? establishes : claim !== null && said.some((one, i) => denies(one, claim[i] as Claim)))
    return true;
  return role === "cuts_against" && supports;
}

/** What a cite holds, made ready once for each cite, and each list of texts and each claim once for all that share it:
 *  a case may cite one long text from every sentence. */
function reader(evidence: SentenceEvidence): (cite: Cite) => Reading | null {
  const readings = new Map<string, Reading | null>();
  const helds = new Map<readonly string[], Held>();
  const claims = new Map<string, InBoth<Claim>>();
  const once = <K, V>(made: Map<K, V>, key: K, make: () => V): V => {
    const known = made.get(key);
    if (known !== undefined) return known;
    const value = make();
    made.set(key, value);
    return value;
  };
  return (cite) =>
    once(readings, canonicalJson(cite), () => {
      const found = evidence.of(cite);
      if (found === null) return null;
      const { texts, claim, role, membersWords = [], asked = [], unfound = [] } = found;
      const theirs = asked.length === 0 ? membersWords : membersWords.filter((one) => !asked.includes(one));
      return {
        evidence: found,
        held: once(helds, texts, () => heldIn(texts)),
        theirs: theirs.length === 0 ? null : once(helds, theirs, () => heldIn(theirs)),
        asked: asked.length === 0 ? null : once(helds, asked, () => heldIn(asked)),
        unfound: unfound.length === 0 ? [] : [once(helds, unfound, () => heldIn(unfound))],
        role,
        claim:
          claim === null ? null : claim.adopted ? once(claims, claim.text, () => claimBoth(claim.text)) : "not_adopted",
      };
    });
}

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export function checkSentences(sentences: readonly Sentence[], evidence: SentenceEvidence): readonly SentenceFault[] {
  const reading = reader(evidence);
  const names = namesHeld(evidence.names);
  const firstMissing = (stated: Stated, shown: readonly Held[], entered: readonly Held[]): string | undefined =>
    [...allNotHeld(stated, shown, names), ...countsUnfound(stated.own, shown, entered, names)][0]?.said;

  return sentences.flatMap((sentence, place) => {
    const fault = (code: SentenceFault["code"], cite: Cite | null, said: string | null): SentenceFault => ({
      sentence: place,
      code,
      cite,
      said,
    });
    if (sentence.cites.length === 0 && sentence.as === "fact") return [fault("sentence_unsupported", null, null)];
    const stated = statedIn(sentence.text);
    const own = ownIn(stated.own);
    const faults: SentenceFault[] = [];
    const held: Held[] = [];
    const theirs: Held[] = [];
    const asked: Held[] = [];
    const sought: Held[] = [];
    const entered: Held[] = [];
    const cited: Evidence[] = [];
    // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
    const isTheirs = isOfTheTeam(stated.own);
    // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
    const isAsking = sentence.as === "question" && stated.own.trimEnd().endsWith("?");
    // What it states beside what it says that the team asked, for which nothing that is only asked shows anything.
    const beside = isAsking ? besideQuestion(sentence.text) : besideAsked(sentence.text);
    // And beside what it says, too, that a search didn't find.
    const besideNone = !isAsking && sentence.cites.some(({ to }) => to === "look") ? besideSought(sentence.text) : null;
    /** Whether a thing holds nothing but what members wrote, of which this sentence doesn't speak. */
    const isSilent = ({ texts, membersWords, asked = [] }: Evidence): boolean =>
      texts.length === 0 &&
      membersWords !== undefined &&
      !(asked.length > 0 && beside !== null) &&
      !(isTheirs && (asked.length === 0 || membersWords.some((one) => !asked.includes(one))));
    for (const cite of sentence.cites) {
      const found = reading(cite);
      if (found === null) {
        faults.push(fault("sentence_unsupported", cite, null));
        continue;
      }
      held.push(found.held);
      entered.push(...found.unfound);
      if (found.theirs !== null && (isTheirs || isAsking)) theirs.push(found.theirs);
      if (found.asked !== null && cite.to === "look" && besideNone !== null) sought.push(found.asked);
      else if (found.asked !== null && beside !== null) asked.push(found.asked);
      cited.push(found.evidence);
      if (contradicts(own, found)) faults.push(fault("sentence_contradicted", cite, null));
    }
    // What a cite that names nothing would have held is not known, so nothing is said to be missing from it.
    if (held.length === sentence.cites.length) {
      for (const at of misstated(stated.own, cited))
        faults.push(fault("sentence_contradicted", sentence.cites[at] ?? null, null));
      // Members' words alone show nothing that happened.
      if (sentence.as === "fact" && cited.every(isSilent))
        faults.push(...sentence.cites.map((cite) => fault("sentence_unsupported", cite, null)));
      const shown = [...held, ...theirs];
      const missing =
        firstMissing(stated, [...shown, ...asked, ...sought], entered) ??
        (beside === null || asked.length === 0
          ? undefined
          : firstMissing(statedIn(beside), [...shown, ...sought], entered)) ??
        (besideNone === null || sought.length === 0 ? undefined : firstMissing(statedIn(besideNone), shown, entered));
      if (missing !== undefined) faults.push(fault("sentence_fact_not_cited", null, missing));
    }
    return faults;
  });
}
