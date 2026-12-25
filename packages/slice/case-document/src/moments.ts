// When a case says something was: by the instant, or by the day alone.

import type { CaseDay, CaseMoment } from "@civicsmith/slice-case-facts";
import type { CaseDocument, MomentPath } from "../contract.ts";

/** Whether what is stated of when is the day alone. */
export const isDayAlone = (at: CaseMoment): at is CaseDay => at.length === 10;

/** Every place that may hold a day alone. A field added to the format does not compile until it is listed here. */
const MOMENTS: Readonly<Record<MomentPath, true>> = {
  "acknowledgments.draft.at": true,
  "acknowledgments.read[].at": true,
  "bar.declaredAt": true,
  "calculations[].workbook.checks[].at": true,
  "calculations[].workbook.recompute.at": true,
  "chain[].falsifier.acceptedAt": true,
  "chain[].grounds[].at": true,
  "chain[].legs[].accepted.accepted.at": true,
  "comments[].at": true,
  "contradictions[].acknowledged.at": true,
  "determinations[].at": true,
  "determinations[].rests[].accepted.accepted.at": true,
  "determinations[].rests[].publishedOn": true,
  "materials[].attestations[].at": true,
  "materials[].attestations[].day": true,
  "materials[].author.asOf": true,
  "materials[].author.day": true,
  "materials[].custody[].at": true,
  "materials[].custody[].day": true,
  "materials[].releases[].day": true,
  "materials[].selfAttested.at": true,
  "materials[].selfAttested.day": true,
  "materials[].source.receipts[].day": true,
  "materials[].travels.rows[].file.origin.at": true,
  "materials[].travels.rows[].standing.since": true,
  "outcomes[].carriedAt": true,
  preparedAt: true,
  "previous.preparedAt": true,
  "searched.at": true,
  "searched.levels.content.lastLooked": true,
  "searched.levels.documents.lastLooked": true,
  "searched.levels.internet.lastLooked": true,
  "searched.levels.meaning.lastLooked": true,
  "searched.looks[].at": true,
  "stakes.matter.since": true,
  "stakes.team.since": true,
  "thinking[].at": true,
  "ties[].at": true,
};

/** Whether a case states anywhere that something was some time on a day, and no more. */
export const statesDay = (document: CaseDocument): boolean => holdsDay(document, "");

/** Whether facts at a path, given without its places, hold a day alone where a moment stands. */
function holdsDay(facts: unknown, path: string): boolean {
  if (typeof facts === "string") return Object.hasOwn(MOMENTS, path) && isDayAlone(facts as CaseMoment);
  if (Array.isArray(facts)) return facts.some((one) => holdsDay(one, `${path}[]`));
  if (typeof facts !== "object" || facts === null) return false;
  return Object.entries(facts).some(([name, one]) => holdsDay(one, path === "" ? name : `${path}.${name}`));
}
