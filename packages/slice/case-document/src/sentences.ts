// The check of a sentence against what it cites. It finds what is stated and not held, and what says other than the
// record holds. It never says that a sentence is true, or that what it cites shows it.

import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { Cite, Evidence, Sentence, SentenceEvidence, SentenceFault } from "../contract.ts";
import { type Held, heldIn, namesHeld, notHeld, plain, statedIn } from "./stated.ts";

// ---- what a sentence says of a claim ----

const words = (list: string): ReadonlySet<string> => new Set(list.split(/\s+/));

const NEGATIONS = words("not no never neither nor without cannot");
// Words a claim and its denial may differ in without differing in what they say, `do` among them, which a denial brings.
const PASSED_OVER = words("a an the any ever do does did");
const IRREGULAR: ReadonlyMap<string, string> = new Map(
  `paid pay|met meet|held hold|took take|taken take|gave give|given give|knew know|known know|sent send|spent spend|
  made make|told tell|found find|kept keep|left leave|sold sell|bought buy|wrote write|written write|spoke speak|
  spoken speak|broke break|broken break|chose choose|chosen choose|went go|gone go|saw see|seen see|said say|
  got get|began begin|begun begin|led lead|lost lose|withheld withhold|withdrew withdraw|withdrawn withdraw`
    .split("|")
    .map((pair) => pair.trim().split(" ") as [string, string]),
);

/** A word with what its tense and number add taken off, so that `voted` and `vote` are one. */
function stem(word: string): string {
  const base = IRREGULAR.get(word) ?? word;
  if (base.length < 4) return base;
  const cut = base
    .replace(/ies$|ied$/, "y")
    .replace(/(?<=[^aeious])(?:es|s)$|(?<=[^s])s$|(?<=[a-z]{2})(?:ed|ing)$/, "");
  return cut.replace(/([^aeiouls])\1$/, "$1").replace(/e$/, "");
}

/** A text as the stems it says, where each begins and ends in `text`, and how many times it is denied just before. */
type Said = {
  readonly text: string;
  readonly stems: readonly string[];
  readonly places: readonly { readonly from: number; readonly to: number }[];
  readonly denied: readonly number[];
};

function saidIn(text: string): Said {
  const stems: string[] = [];
  const places: { from: number; to: number }[] = [];
  const denied: number[] = [];
  let open = 0;
  const read = plain(text)
    .toLowerCase()
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bwon't\b/g, "will not")
    .replace(/n't\b/g, " not");
  for (const { 0: token, index } of read.matchAll(/[\p{L}\p{Nd}]+(?:'[\p{L}]+)*|[.,;:!?]/gu)) {
    if (NEGATIONS.has(token)) {
      open++;
      // `without a vote` denies `with a vote`, and `cannot` denies `can`.
      if (token !== "without" && token !== "cannot") continue;
      stems.push(token === "without" ? "with" : "can");
    } else if (/^[.;:!?]$/.test(token)) {
      open = 0;
      continue;
    } else if (token === "," || PASSED_OVER.has(token)) continue;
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

function claimIn(text: string): Claim {
  const { stems, denied } = saidIn(text);
  const back = [0];
  for (let i = 1; i < stems.length; i++) back.push(further(stems, back, back[i - 1] as number, stems[i]));
  return { stems, back, odd: oddBetween(denied, 0, stems.length) };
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
type Own = { readonly said: Said; readonly establishes: boolean; readonly supports: boolean };
const ownIn = (own: string): Own => ({
  said: saidIn(own),
  establishes: ESTABLISHED.test(own),
  supports: SUPPORTING.test(own) && !CONTRARY.test(own),
});

/** A cite made ready for every sentence that has it. */
type Reading = { readonly held: Held; readonly role: Evidence["role"]; readonly claim: Claim | "not_adopted" | null };

/** Whether a sentence says other than what it cites holds. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
function contradicts({ said, establishes, supports }: Own, { claim, role }: Reading): boolean {
  if (claim === "not_adopted" ? establishes : claim !== null && denies(said, claim)) return true;
  return role === "cuts_against" && supports;
}

/** What a cite holds, made ready once for each cite, and each list of texts and each claim once for all that share it:
 *  a case may cite one long text from every sentence. */
function reader(evidence: SentenceEvidence): (cite: Cite) => Reading | null {
  const readings = new Map<string, Reading | null>();
  const helds = new Map<readonly string[], Held>();
  const claims = new Map<string, Claim>();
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
      const { texts, claim, role } = found;
      return {
        held: once(helds, texts, () => heldIn(texts)),
        role,
        claim:
          claim === null ? null : claim.adopted ? once(claims, claim.text, () => claimIn(claim.text)) : "not_adopted",
      };
    });
}

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export function checkSentences(sentences: readonly Sentence[], evidence: SentenceEvidence): readonly SentenceFault[] {
  const reading = reader(evidence);
  const names = namesHeld(evidence.names);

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
    for (const cite of sentence.cites) {
      const found = reading(cite);
      if (found === null) {
        faults.push(fault("sentence_unsupported", cite, null));
        continue;
      }
      held.push(found.held);
      if (contradicts(own, found)) faults.push(fault("sentence_contradicted", cite, null));
    }
    // What a cite that names nothing would have held is not known, so nothing is said to be missing from it.
    if (held.length === sentence.cites.length) {
      const missing = notHeld(stated, held, names);
      if (missing !== null) faults.push(fault("sentence_fact_not_cited", null, missing));
    }
    return faults;
  });
}
