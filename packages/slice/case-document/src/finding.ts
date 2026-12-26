// The text a finding's own signature is over: canonical JSON of what the finding is, whichever case it stands in.

import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { AgainstOffice, CaseMoment, ChainFinding, OfficePart } from "@civicsmith/slice-case-facts";
import type { CaseFormat } from "../contract.ts";

const part = ({ says, legs }: OfficePart): OfficePart => ({ says, legs });
const officeText = ({ office, criteria, condition, cause, effect, recommendation }: AgainstOffice): AgainstOffice => ({
  office,
  criteria: criteria === "none_cited" ? criteria : part(criteria),
  condition: part(condition),
  cause: cause === "not_established" ? cause : part(cause),
  effect: effect === null ? null : part(effect),
  recommendation,
});

// By the day alone, so that the text is the same whether or not a case gives the instant.
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
const dayIn = (at: CaseMoment): string => at.slice(0, 10);

// Each field is named here and none copied whole: one added to a finding later says nothing under a signature until
// it is given a place, which is a new format.
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
// canon:pmnrez — An older case document is read in the form it was signed in
export function writeFinding(finding: ChainFinding, format: CaseFormat): string {
  const { falsifier, againstOffice: against } = finding;
  const text = {
    format,
    inquiry: finding.inquiry,
    question: finding.question,
    version: finding.version,
    claim: finding.claim,
    againstOffice: against === null ? null : officeText(against),
    falsifier:
      "stated" in falsifier ? { stated: falsifier.stated } : { none: true, acceptedOn: dayIn(falsifier.acceptedAt) },
    legs: finding.legs.map((leg) => ({
      target: leg.target,
      role: leg.role,
      ground: leg.ground,
      ...("version" in leg
        ? {
            version: leg.version,
            passages: leg.passages.map(({ capture, extent, chain, quoted, address }) => ({
              capture,
              extent,
              chain,
              quoted,
              address,
            })),
          }
        : {}),
    })),
    grounds: finding.grounds.map(({ label, at, statement }) => ({ label, on: dayIn(at), statement })),
  };
  return `${canonicalJson(text as unknown as JsonValue)}\n`;
}
