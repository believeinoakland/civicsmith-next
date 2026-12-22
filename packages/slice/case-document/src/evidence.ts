// What each cite of a case holds, read from the document alone.

import type { JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CaseDocument,
  CaseLeg,
  ChainFinding,
  Cite,
  CitedEdition,
  Evidence,
  Material,
  SentenceEvidence,
} from "../contract.ts";
import { countsWords, strengthWords, whenWords } from "./content.ts";
import { type Lists, listsOf } from "./facts.ts";
import { type Say, sayIn } from "./words.ts";

const texts = (...all: readonly (string | null)[]): Evidence => ({
  texts: all.filter((one) => one !== null),
  claim: null,
  role: null,
});

/** Every text and number of a stored value, each as it is printed. */
function printed(value: JsonValue): readonly string[] {
  if (value === null) return [];
  if (typeof value !== "object") return [String(value)];
  return (Array.isArray(value) ? value : Object.values(value)).flatMap((one) => printed(one as JsonValue));
}

/** An edition's number with what it numbers, so that it bears out no amount. */
const editionNumber = (edition: number): string => `edition ${edition}`;

const editionTexts = (say: Say, edition: CitedEdition): readonly string[] => [
  edition.address,
  strengthWords(say, edition.strength),
];

export function caseEvidence(document: CaseDocument): SentenceEvidence {
  const say = sayIn(document.format);
  const lists: Lists = listsOf(document);
  const chain = new Map(document.chain.map((one) => [one.key, one]));
  const strengths = new Map(document.findings.map((one) => [one.key, one.strength]));
  const quoted = new Map<Sha256Hex, string[]>();
  for (const { legs } of document.chain)
    for (const leg of legs)
      if ("passages" in leg)
        for (const passage of leg.passages) {
          const held = quoted.get(passage.capture);
          if (held === undefined) quoted.set(passage.capture, [passage.quoted]);
          else held.push(passage.quoted);
        }

  // Any number of legs may rest on one finding or one calculation. Each is given the same list, which whoever checks
  // sentences then reads once.
  const ofFindings = new Map<ChainFinding, readonly string[]>();
  const findingTexts = (finding: ChainFinding): readonly string[] => {
    const known = ofFindings.get(finding);
    if (known !== undefined) return known;
    const strength = strengths.get(finding.key);
    const made = [finding.question, finding.claim, ...(strength === undefined ? [] : [strengthWords(say, strength)])];
    ofFindings.set(finding, made);
    return made;
  };
  const ofCalculations = new Map<string, readonly string[]>();
  const calculationTexts = (id: string): readonly string[] | null => {
    const known = ofCalculations.get(id);
    if (known !== undefined) return known;
    const calculation = lists.calculations.get(id);
    if (calculation === undefined) return null;
    const made = [calculation.question, ...printed(calculation.results)];
    ofCalculations.set(id, made);
    return made;
  };
  // Only a finding a project has concluded stands in a case, so its claim is one the record holds.
  // canon:enk06k — Only a concluded finding may be a member of a case
  const claimOf = (finding: ChainFinding): Evidence["claim"] => ({ text: finding.claim, adopted: true });
  /** What a leg states of the thing it rests on; for a finding or a calculation of the case, what stands there. */
  const legTexts = (leg: CaseLeg): readonly string[] => {
    if ("passages" in leg) return leg.passages.map((passage) => passage.quoted);
    if ("published" in leg)
      return [
        leg.target.case,
        editionNumber(leg.target.edition),
        leg.target.finding,
        ...editionTexts(say, leg.published),
      ];
    if ("accepted" in leg) {
      const { accepted } = leg;
      return [
        accepted.team,
        accepted.case,
        editionNumber(accepted.edition),
        leg.target.finding,
        say(`accepted.${accepted.recreated}`),
        ...accepted.missing,
        accepted.accepted.at,
        accepted.accepted.reason,
        ...accepted.openIssues,
        ...editionTexts(say, accepted),
      ];
    }
    if ("standard" in leg) {
      const { title, madeBy, citedAs, text } = leg.standard;
      return [title, madeBy, citedAs, ...(text === null ? [] : [text])];
    }
    if ("occurrence" in leg) {
      const { duty, owedBy, owedTo, due } = leg.occurrence;
      return [duty, owedBy, ...(owedTo === null ? [] : [owedTo]), whenWords(say, due)];
    }
    if ("connection" in leg) {
      const { from, to, relationship, asserted } = leg.connection;
      return [from, to, relationship, asserted.by, asserted.says];
    }
    if (leg.target.kind === "calculation") return calculationTexts(leg.target.calculation) ?? [];
    const answering = lists.answering.get(leg.target.inquiry);
    return answering === undefined ? [] : findingTexts(answering);
  };
  const materialTexts = (material: Material): Evidence => {
    const { author, source } = material;
    return texts(
      material.title,
      author !== null && "named" in author ? author.named : null,
      author !== null && "asOf" in author ? author.asOf : null,
      ...(source !== null && "named" in source
        ? [source.named, source.basis === "already_public" ? source.citation : null]
        : []),
      material.origin,
      material.archivedCopy,
      ...material.custody.map((hop) => hop.at),
      ...material.attestations.map((one) => ("at" in one ? one.at : null)),
      ...(quoted.get(material.sha256) ?? []),
    );
  };

  const of = (cite: Cite): Evidence | null => {
    switch (cite.to) {
      case "finding": {
        const finding = chain.get(cite.finding);
        if (finding === undefined) return null;
        return { texts: findingTexts(finding), claim: claimOf(finding), role: null };
      }
      case "leg": {
        const leg = chain.get(cite.finding)?.legs[cite.leg];
        if (leg === undefined) return null;
        // A leg on a finding holds what that finding claims, so a sentence may no more deny it here than there.
        // canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
        const beneath = leg.target.kind === "inquiry" ? lists.answering.get(leg.target.inquiry) : undefined;
        return { texts: legTexts(leg), claim: beneath === undefined ? null : claimOf(beneath), role: leg.role };
      }
      case "material": {
        const material = lists.materials.get(cite.material);
        return material === undefined ? null : materialTexts(material);
      }
      case "calculation": {
        const held = calculationTexts(cite.calculation);
        return held === null ? null : texts(...held);
      }
      case "timeline": {
        const item = document.timeline[cite.lane === "they_did" ? "theyDid" : "weDid"][cite.item];
        return item === undefined ? null : texts(item.what, whenWords(say, item.when));
      }
      case "level": {
        const searched = document.searched.levels[cite.level];
        return texts(
          say(`level.${cite.level}`),
          say(`searched.${searched.outcome}`),
          countsWords(say, searched),
          document.searched.at,
        );
      }
      case "look": {
        const look = document.searched.looks[cite.item];
        return look === undefined ? null : texts(say(`level.${look.level}`), look.asked, look.outcome, look.at);
      }
      case "exclusion": {
        const exclusion = document.exclusions[cite.item];
        return exclusion === undefined ? null : texts(exclusion.what, exclusion.why);
      }
      case "lens": {
        const statement = document.lens.statements.find((one) => one.id === cite.statement);
        if (statement === undefined) return null;
        const { kind, subject, text, justification, citations, withheld } = statement;
        return texts(
          say(`lens.${kind}`),
          subject,
          text,
          justification,
          ...citations,
          say("lens.citations_withheld", { count: withheld }),
        );
      }
      case "contradiction": {
        const contradiction = document.contradictions[cite.item];
        if (contradiction === undefined) return null;
        const [one, other] = contradiction.sides;
        return texts(one.says, "says" in other ? other.says : null, contradiction.publisherSays);
      }
      case "previous_edition": {
        const { previous } = document;
        if (previous === null) return null;
        return texts(
          editionNumber(previous.edition),
          previous.title,
          previous.preparedAt,
          ...previous.findings.flatMap(({ claim, role, strength }) => [
            claim,
            say(`role.${role}`),
            strengthWords(say, strength),
          ]),
        );
      }
    }
  };
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  return { of, names: [document.title, document.team.name, ...document.people.map((one) => one.name)] };
}
