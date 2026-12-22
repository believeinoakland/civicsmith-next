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

/** A text as the stems it says and, before each, how many times it is denied. */
type Said = { readonly stems: readonly string[]; readonly denied: readonly number[] };

function saidIn(text: string): Said {
  const stems: string[] = [];
  const denied: number[] = [];
  let open = 0;
  const tokens = plain(text)
    .toLowerCase()
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bwon't\b/g, "will not")
    .replace(/n't\b/g, " not")
    .match(/[\p{L}\p{Nd}]+(?:'[\p{L}]+)*|[.,;:!?]/gu);
  for (const token of tokens ?? []) {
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
    denied.push(open);
    open = 0;
  }
  return { stems, denied };
}

const oddBetween = (denied: readonly number[], from: number, to: number): boolean =>
  denied.slice(from, to).reduce((sum, one) => sum + one, 0) % 2 === 1;

// What a sentence may put before a claim, or after it, to say that it is not so.
const DENIED_BEFORE =
  /\b(?:not true|untrue|false|incorrect|wrong|mistaken|no evidence|disproved?|disproves|den(?:y|ies|ied)|not the case|never|not (?:show|shown|find|found|establish|established|prove|proved|proven|conclude|concluded))\b[^.,;:!?]*$/;
const DENIED_AFTER = /^\s*(?:is|was|are|were) (?:not true|untrue|false|incorrect|wrong|mistaken|not so|not the case)\b/;

/** Whether a sentence denies a claim: it says the claim's own words with the opposite sense, or says of them that they
 *  are not so. A denial in other words is not told. */
function denies(own: string, claim: string): boolean {
  const said = saidIn(own);
  const held = saidIn(claim);
  if (held.stems.length < 2) return false;
  // Joined by a mark no stem holds, so the claim is found as whole words and in its order.
  const joined = `|${said.stems.join("|")}|`;
  const at = joined.indexOf(`|${held.stems.join("|")}|`);
  if (at === -1) return false;
  const from = joined.slice(0, at).split("|").length - 1;
  const opposite =
    oddBetween(said.denied, from, from + held.stems.length) !== oddBetween(held.denied, 0, held.stems.length);
  const text = plain(own).toLowerCase().replace(/n't\b/g, " not");
  const verbatim = plain(claim)
    .toLowerCase()
    .replace(/n't\b/g, " not")
    .replace(/[.!?]+$/, "");
  const place = text.indexOf(verbatim);
  if (place === -1) return opposite;
  const disowned = DENIED_BEFORE.test(text.slice(0, place)) || DENIED_AFTER.test(text.slice(place + verbatim.length));
  return disowned || opposite;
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

/** Whether a sentence says other than what it cites holds. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
function contradicts(own: string, { claim, role }: Evidence): boolean {
  if (claim !== null && (claim.adopted ? denies(own, claim.text) : ESTABLISHED.test(own))) return true;
  return role === "cuts_against" && SUPPORTING.test(own) && !CONTRARY.test(own);
}

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export function checkSentences(sentences: readonly Sentence[], evidence: SentenceEvidence): readonly SentenceFault[] {
  // One document may be cited by every sentence, and is read once.
  const read = new Map<string, { readonly evidence: Evidence; readonly held: Held } | null>();
  const reading = (cite: Cite) => {
    const key = canonicalJson(cite);
    const known = read.get(key);
    if (known !== undefined) return known;
    const found = evidence.of(cite);
    const made = found === null ? null : { evidence: found, held: heldIn(found.texts) };
    read.set(key, made);
    return made;
  };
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
    const faults: SentenceFault[] = [];
    const held: Held[] = [];
    for (const cite of sentence.cites) {
      const found = reading(cite);
      if (found === null) {
        faults.push(fault("sentence_unsupported", cite, null));
        continue;
      }
      held.push(found.held);
      if (contradicts(stated.own, found.evidence)) faults.push(fault("sentence_contradicted", cite, null));
    }
    // What a cite that names nothing would have held is not known, so nothing is said to be missing from it.
    if (held.length === sentence.cites.length) {
      const missing = notHeld(stated, held, names);
      if (missing !== null) faults.push(fault("sentence_fact_not_cited", null, missing));
    }
    return faults;
  });
}
