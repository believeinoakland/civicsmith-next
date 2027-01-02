// Whether a member's own words anywhere in a case say whether somebody followed a rule. What is judged is one table by
// path, over the document's type, so that a text added to a case doesn't compile until it is told here whose words it
// holds.

import type { Figure, Recipe, TableField } from "@civicsmith/found-calc";
import type { DateTime, Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type JsonValue, validate } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import { accusingUnlessGiven, type RuleStands, type Worked } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type CaseDocument, type Cite, listsOf } from "@civicsmith/slice-case-document";
import type { Credit, RegisterExtract } from "@civicsmith/slice-case-facts";
import type { StatedFault } from "../contract.ts";
import { textsOf } from "./hour.ts";
import { outcomesOf, rulesOf, statedFault, undoneIn, wordsOf, wordsUndoing } from "./of-rules.ts";

/** What holds no member's words of its own: a place, a time, a figure, a name a member is credited by, what a register
 *  states, and what Civicsmith works out. */
type Apart =
  DateTime | Extent | Recipe | TableField | LegTarget | Cite | Figure | Credit | RegisterExtract | RuleStands | Worked;
/** The places at which a type holds a text of any words, as `MomentPath` writes them. */
type Texts<T, At extends string = ""> = [JsonValue] extends [T]
  ? never
  : string extends T
    ? At
    : T extends string | Apart
      ? never
      : T extends readonly (infer E)[]
        ? Texts<E, `${At}[]`>
        : T extends object
          ? { [K in keyof T & string]: Texts<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
          : never;
type TextPath = Texts<CaseDocument>;

/** The kinds of a member's own words, all of which are judged: what they state as fact; a reason they give; what they
 *  recommend; a sentence, which says itself how it is stated; what was suggested and set aside, an AI's words too; a bias
 *  declared; and why something was thought, where the project's thinking is opened. Most of what a program writes for the
 *  team stands with the first. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
const OF_A_MEMBER = ["fact", "reason", "opinion", "stated", "suggestion", "bias", "opened"] as const;
/** Whose words a text holds: a member's; those of a document, which are judged where it is a member's own
 *  account; those of a comment, whoever wrote it; those of something opened of the project's
 *  thinking, which are where it is what was concluded, but for the very words of a question in the place of a claim left out, and else a
 *  question's; or another's, a record's or Civicsmith's. */
export type Whose = (typeof OF_A_MEMBER)[number] | "quoted" | "comment" | "thought" | "other";
const WHOSE: Readonly<Record<TextPath, Whose>> = {
  "account[].text": "stated",
  "acknowledgments.read[].by.recipient": "other",
  "actions[].reason": "reason",
  "actions[].what": "fact",
  "addressed.for": "fact",
  "addressed.to": "fact",
  area: "fact",
  "bar.reason": "reason",
  "calculations[].disclosed": "fact",
  "calculations[].figures[].chosen.named[]": "other",
  "calculations[].figures[].chosen.resolution.over.body": "other",
  "calculations[].figures[].chosen.resolution.over.end": "other",
  "calculations[].figures[].chosen.resolution.over.start": "other",
  "calculations[].figures[].input": "other",
  "calculations[].figures[].leftOut.listed[].period.end": "other",
  "calculations[].figures[].leftOut.listed[].period.start": "other",
  "calculations[].figures[].leftOut.listed[].period.written": "other",
  "calculations[].figures[].listed[].period.end": "other",
  "calculations[].figures[].listed[].period.start": "other",
  "calculations[].figures[].listed[].period.written": "other",
  "calculations[].figures[].span.from": "other",
  "calculations[].figures[].span.to": "other",
  "calculations[].inputs[].name": "other",
  "calculations[].methodNote": "fact",
  "calculations[].methodNote.limitations": "fact",
  "calculations[].methodNote.purpose": "fact",
  "calculations[].methodNote.sources": "fact",
  "calculations[].methodNote.steps": "fact",
  // A question says nothing.
  "calculations[].question": "other",
  "calculations[].results.steps[].step": "other",
  "calculations[].settings.calendar.office": "other",
  "calculations[].settings.calendar.years[].closed[]": "other",
  "calculations[].settings.fiscalYears[].body": "other",
  "calculations[].settings.fiscalYears[].start": "other",
  "calculations[].settings.identifiers[].space": "other",
  "calculations[].settings.identifiers[].version": "other",
  "calculations[].terms.counts": "fact",
  "calculations[].terms.definition": "fact",
  "calculations[].terms.figures.named[]": "other",
  "calculations[].terms.figures.resolution.over.body": "other",
  "calculations[].terms.figures.resolution.over.end": "other",
  "calculations[].terms.figures.resolution.over.start": "other",
  "calculations[].terms.population": "fact",
  "calculations[].workbook.bindings[].input": "other",
  "calculations[].workbook.bindings[].inputRange": "other",
  "calculations[].workbook.bindings[].range": "other",
  "calculations[].workbook.bindings[].sheet": "other",
  "calculations[].workbook.recompute.engine.agreement.cells": "other",
  "calculations[].workbook.recompute.engine.agreement.measuredOn": "other",
  "calculations[].workbook.recompute.engine.agreement.workbooks": "other",
  "calculations[].workbook.recompute.engine.name": "other",
  "calculations[].workbook.recompute.engine.version": "other",
  "calculations[].workbook.results[].cell": "other",
  "calculations[].workbook.results[].sheet": "other",
  "calculations[].workbook.results[].value": "other",
  "chain[].againstOffice.cause.says": "fact",
  "chain[].againstOffice.condition.says": "fact",
  "chain[].againstOffice.criteria.says": "fact",
  "chain[].againstOffice.effect.says": "fact",
  "chain[].againstOffice.office": "other",
  "chain[].againstOffice.recommendation": "opinion",
  "chain[].appliedToClaim[]": "other",
  "chain[].claim": "fact",
  "chain[].falsifier.stated": "fact",
  "chain[].grounds[].label": "fact",
  "chain[].grounds[].statement": "fact",
  "chain[].independence.shared[].first": "other",
  "chain[].independence.shared[].second": "other",
  "chain[].key": "other",
  "chain[].legs[].accepted.accepted.reason": "reason",
  "chain[].legs[].accepted.address": "other",
  "chain[].legs[].accepted.case": "other",
  "chain[].legs[].accepted.missing[]": "other",
  "chain[].legs[].accepted.openIssues[]": "fact",
  "chain[].legs[].accepted.team": "other",
  "chain[].legs[].accepted.unconfirmed[]": "other",
  "chain[].legs[].connection.asserted.by": "other",
  "chain[].legs[].connection.asserted.says": "other",
  "chain[].legs[].connection.from": "other",
  "chain[].legs[].connection.relationship": "other",
  "chain[].legs[].connection.to": "other",
  "chain[].legs[].facts.applied[].statement": "other",
  "chain[].legs[].ground": "other",
  "chain[].legs[].occurrence.duty": "other",
  "chain[].legs[].occurrence.ended.lastDay": "other",
  "chain[].legs[].occurrence.excused.exception": "other",
  "chain[].legs[].occurrence.forbidden.setOff": "other",
  "chain[].legs[].occurrence.owedBy": "other",
  "chain[].legs[].occurrence.owedTo": "other",
  "chain[].legs[].passages[].chain": "other",
  "chain[].legs[].passages[].quoted": "quoted",
  "chain[].legs[].published.address": "other",
  "chain[].legs[].standard.binding.because": "fact",
  "chain[].legs[].standard.binding.body": "other",
  "chain[].legs[].standard.citedAs": "other",
  "chain[].legs[].standard.madeBy": "other",
  "chain[].legs[].standard.text": "other",
  "chain[].legs[].standard.title": "other",
  "chain[].question": "other",
  "chain[].version": "other",
  "comments[].by.recipient": "other",
  "comments[].text": "comment",
  "contradictions[].findings[]": "other",
  "contradictions[].publisherSays": "fact",
  "contradictions[].sides[].says": "other",
  "determinations[].act.actedBy[]": "fact",
  "determinations[].act.named.concerned[].name": "fact",
  "determinations[].act.named.concerned[].numbers[].scheme": "other",
  "determinations[].act.named.concerned[].numbers[].value": "other",
  "determinations[].act.named.days.first": "other",
  "determinations[].act.named.days.last": "other",
  "determinations[].act.named.kind": "other",
  "determinations[].act.named.office.name": "fact",
  "determinations[].act.named.office.numbers[].scheme": "other",
  "determinations[].act.named.office.numbers[].value": "other",
  "determinations[].act.named.parties[].name": "fact",
  "determinations[].act.named.parties[].numbers[].scheme": "other",
  "determinations[].act.named.parties[].numbers[].value": "other",
  "determinations[].act.named.rows[].scheme": "other",
  "determinations[].act.named.rows[].value": "other",
  "determinations[].act.named.within.days.first": "other",
  "determinations[].act.named.within.days.last": "other",
  "determinations[].act.named.within.kind": "other",
  "determinations[].act.named.within.rows[].scheme": "other",
  "determinations[].act.named.within.rows[].value": "other",
  "determinations[].act.numbersFrom[].paper.citedAs": "other",
  "determinations[].act.numbersFrom[].paper.portion": "other",
  "determinations[].act.numbersFrom[].paper.title": "other",
  "determinations[].act.numbersFrom[].scheme": "other",
  "determinations[].act.numbersFrom[].value": "other",
  "determinations[].act.office": "fact",
  "determinations[].act.what": "fact",
  "determinations[].cause.says": "fact",
  "determinations[].effect.says": "fact",
  "determinations[].norms[].asked.says": "fact",
  "determinations[].norms[].binding.because": "fact",
  "determinations[].norms[].binding.body": "other",
  "determinations[].norms[].citedAs": "other",
  "determinations[].norms[].done.says": "fact",
  "determinations[].norms[].inForce.because": "fact",
  "determinations[].norms[].portion": "other",
  "determinations[].norms[].questions[]": "other",
  "determinations[].norms[].title": "other",
  "determinations[].rests[].accepted.accepted.reason": "reason",
  "determinations[].rests[].accepted.address": "other",
  "determinations[].rests[].accepted.case": "other",
  "determinations[].rests[].accepted.missing[]": "other",
  "determinations[].rests[].accepted.openIssues[]": "fact",
  "determinations[].rests[].accepted.team": "other",
  "determinations[].rests[].accepted.unconfirmed[]": "other",
  "determinations[].rests[].claim": "other",
  "determinations[].rests[].finding": "other",
  "determinations[].rests[].published.address": "other",
  "determinations[].rests[].stake.says": "other",
  "determinations[].rules[].answers[].keeper[].day.words": "quoted",
  "determinations[].rules[].answers[].keeper[].elsewhere[].words": "quoted",
  "determinations[].rules[].answers[].keeper[].laid": "other",
  "determinations[].rules[].answers[].keeper[].of.as": "other",
  "determinations[].rules[].answers[].keeper[].of.dated": "other",
  "determinations[].rules[].answers[].keeper[].of.had.handed.from": "fact",
  "determinations[].rules[].answers[].keeper[].of.had.handed.on": "other",
  "determinations[].rules[].answers[].keeper[].of.marks[].words": "quoted",
  "determinations[].rules[].answers[].keeper[].shows.words": "quoted",
  "determinations[].rules[].answers[].keeper[].sums.each[].read.words": "quoted",
  "determinations[].rules[].answers[].keeper[].sums.each[].said": "fact",
  "determinations[].rules[].answers[].keeper[].votes.against.words": "quoted",
  "determinations[].rules[].answers[].keeper[].votes.inFavor.words": "quoted",
  "determinations[].rules[].answers[].keeper[].votes.present.words": "quoted",
  "determinations[].rules[].answers[].laid[].day.words": "quoted",
  "determinations[].rules[].answers[].laid[].elsewhere[].words": "quoted",
  "determinations[].rules[].answers[].laid[].laid": "other",
  "determinations[].rules[].answers[].laid[].of.as": "other",
  "determinations[].rules[].answers[].laid[].of.dated": "other",
  "determinations[].rules[].answers[].laid[].of.had.handed.from": "fact",
  "determinations[].rules[].answers[].laid[].of.had.handed.on": "other",
  "determinations[].rules[].answers[].laid[].of.marks[].words": "quoted",
  "determinations[].rules[].answers[].laid[].shows.words": "quoted",
  "determinations[].rules[].answers[].laid[].sums.each[].read.words": "quoted",
  "determinations[].rules[].answers[].laid[].sums.each[].said": "fact",
  "determinations[].rules[].answers[].laid[].votes.against.words": "quoted",
  "determinations[].rules[].answers[].laid[].votes.inFavor.words": "quoted",
  "determinations[].rules[].answers[].laid[].votes.present.words": "quoted",
  "determinations[].rules[].answers[].looks[].held[].day": "other",
  "determinations[].rules[].answers[].looks[].held[].named[].words": "quoted",
  "determinations[].rules[].answers[].looks[].held[].of.as": "other",
  "determinations[].rules[].answers[].looks[].held[].of.dated": "other",
  "determinations[].rules[].answers[].looks[].held[].of.had.handed.from": "fact",
  "determinations[].rules[].answers[].looks[].held[].of.had.handed.on": "other",
  "determinations[].rules[].answers[].looks[].held[].of.marks[].words": "quoted",
  "determinations[].rules[].answers[].looks[].listed[].begins": "other",
  "determinations[].rules[].answers[].looks[].listed[].days[].day": "other",
  "determinations[].rules[].answers[].looks[].listed[].days[].read.words": "quoted",
  "determinations[].rules[].answers[].looks[].listed[].of.as": "other",
  "determinations[].rules[].answers[].looks[].listed[].of.dated": "other",
  "determinations[].rules[].answers[].looks[].listed[].of.had.handed.from": "fact",
  "determinations[].rules[].answers[].looks[].listed[].of.had.handed.on": "other",
  "determinations[].rules[].answers[].looks[].listed[].of.marks[].words": "quoted",
  "determinations[].rules[].answers[].looks[].listed[].reaches": "other",
  "determinations[].rules[].answers[].looks[].listed[].year.words": "quoted",
  "determinations[].rules[].answers[].looks[].looked": "other",
  "determinations[].rules[].answers[].looks[].terms[].read.words": "quoted",
  "determinations[].rules[].answers[].looks[].terms[].term": "other",
  "determinations[].rules[].answers[].question": "other",
  "determinations[].rules[].binding.because": "fact",
  "determinations[].rules[].binding.body": "other",
  "determinations[].rules[].by.act.first": "other",
  "determinations[].rules[].by.act.last": "other",
  "determinations[].rules[].by.actShownBy[].words": "quoted",
  "determinations[].rules[].by.corrected[]": "other",
  "determinations[].rules[].by.dated[].read.words": "quoted",
  "determinations[].rules[].by.place.profile": "other",
  "determinations[].rules[].citedAs": "other",
  "determinations[].rules[].inForce.because": "fact",
  "determinations[].rules[].leftOut[].question": "other",
  "determinations[].rules[].leftOut[].says": "reason",
  "determinations[].rules[].list.list": "other",
  // What an open word of the rule comes to is told as fact, with what shows it, and the pieces are the rule's own.
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  "determinations[].rules[].open.says[].says": "fact",
  "determinations[].rules[].open.unsettledOn": "other",
  "determinations[].rules[].open.words[]": "other",
  "determinations[].rules[].overriddenBy[]": "other",
  "determinations[].rules[].part.key": "other",
  "determinations[].rules[].part.notLookedAt[]": "other",
  "determinations[].rules[].part.speaksOf": "other",
  "determinations[].rules[].portion": "other",
  "determinations[].rules[].questions[].asks": "other",
  "determinations[].rules[].questions[].kinds[].calls": "other",
  "determinations[].rules[].questions[].kinds[].document": "other",
  "determinations[].rules[].questions[].question": "other",
  "determinations[].rules[].questions[].quotes[]": "other",
  "determinations[].rules[].questions[].record": "other",
  "determinations[].rules[].questions[].ways[]": "other",
  "determinations[].rules[].reaches[].record": "other",
  "determinations[].rules[].reaches[].to": "other",
  "determinations[].rules[].rows[].did.says": "fact",
  "determinations[].rules[].rows[].requires": "other",
  "determinations[].rules[].says": "other",
  "determinations[].rules[].title": "other",
  "determinations[].rules[].words": "other",
  "exclusions[].what": "fact",
  "exclusions[].why": "fact",
  "findings[].key": "other",
  "lens.pinsNotAdopted[].set": "other",
  "lens.sets[].set": "other",
  "lens.statements[].citations[]": "other",
  "lens.statements[].id": "other",
  "lens.statements[].justification": "bias",
  "lens.statements[].subject": "bias",
  "lens.statements[].text": "bias",
  "machineDrafts[].part.finding": "other",
  "leftOut.ends[].finding": "other",
  "leftOut.ends[].thing.address": "other",
  "leftOut.ends[].thing.citedAs": "other",
  "leftOut.ends[].thing.portion": "other",
  "leftOut.ends[].thing.title": "other",
  "leftOut.events[].what": "fact",
  "leftOut.evidence[].finding": "other",
  "leftOut.evidence[].thing.address": "other",
  "leftOut.evidence[].thing.citedAs": "other",
  "leftOut.evidence[].thing.portion": "other",
  "leftOut.evidence[].thing.title": "other",
  "leftOut.rules[].citedAs": "other",
  "leftOut.rules[].part.key": "other",
  "leftOut.rules[].part.notLookedAt[]": "other",
  "leftOut.rules[].part.speaksOf": "other",
  "leftOut.rules[].portion": "other",
  "leftOut.rules[].title": "other",
  "leftOut.suggestions[].claim": "suggestion",
  "leftOut.suggestions[].finding": "other",
  "leftOut.suggestions[].reason": "reason",
  "leftOut.suggestions[].things[].says": "suggestion",
  "leftOut.suggestions[].things[].thing.address": "other",
  "leftOut.suggestions[].things[].thing.citedAs": "other",
  "leftOut.suggestions[].things[].thing.portion": "other",
  "leftOut.suggestions[].things[].thing.title": "other",
  "materials[].archivedCopy": "other",
  "materials[].attestations[].authority": "other",
  "materials[].attestations[].locator": "other",
  "materials[].attestations[].signed.signature": "other",
  "materials[].attestations[].signed.statement": "fact",
  "materials[].author.basis": "fact",
  "materials[].author.named": "other",
  "materials[].author.reason": "reason",
  "materials[].custody[].did": "fact",
  "materials[].custody[].who.named": "other",
  "materials[].custody[].who.reason": "reason",
  "materials[].origin": "other",
  "materials[].releases[].engine": "other",
  "materials[].releases[].found[].engine": "other",
  "materials[].releases[].found[].name": "other",
  "materials[].releases[].reasons[]": "reason",
  "materials[].selfAttested.reason": "reason",
  "materials[].source.citation": "other",
  "materials[].source.genuine.how": "fact",
  "materials[].source.genuine.who": "fact",
  "materials[].source.knows.words": "fact",
  "materials[].source.named": "other",
  "materials[].source.reason": "reason",
  "materials[].title": "quoted",
  "materials[].travels.citedAs": "other",
  "materials[].travels.howToRead": "fact",
  "outcomes[].dated.words": "quoted",
  "outcomes[].on": "other",
  "outcomes[].says": "fact",
  "outcomes[].shows.words": "quoted",
  "people[].beside": "reason",
  "people[].name": "other",
  "people[].title": "fact",
  "personFacts[].fact": "fact",
  "personFacts[].why": "reason",
  "previous.findings[].claim": "other",
  "previous.title": "other",
  "relatedWork[].address": "other",
  "relatedWork[].team": "other",
  "relatedWork[].title": "other",
  "searched.looks[].asked": "other",
  "searched.looks[].outcome": "other",
  "stakes.matter.says": "fact",
  "stakes.team.says": "fact",
  "statements.acknowledgment[].text": "stated",
  "statements.left_out[].text": "stated",
  "statements.says[].text": "stated",
  "statements.scope[].text": "stated",
  "statements.what_changed[].text": "stated",
  "statements.why_this_subject[].text": "stated",
  "team.address": "other",
  "thinking[].text": "thought",
  "thinking[].why": "opened",
  "ties[].ties[]": "fact",
  "timeline.theyDid[].what": "fact",
  "timeline.weDid[].what": "fact",
  title: "fact",
};
const isOfAMember = (whose: Whose): boolean => (OF_A_MEMBER as readonly Whose[]).includes(whose);
const MEMBERS: ReadonlySet<string> = new Set(
  Object.entries(WHOSE).flatMap(([path, whose]) => (isOfAMember(whose) ? [path.replaceAll("[]", "")] : [])),
);
/** Whose words stand at a path without its places, as `textsOf` gives it. */
export const whoseAt = (pattern: string): Whose =>
  Object.hasOwn(WHOSE, pattern) ? WHOSE[pattern as TextPath] : "other";
export const isMembersText = (path: readonly string[]): boolean => MEMBERS.has(path.join("."));

// ---- the words of a text that accuse ----

/** A place whose words are English and which has no fact of its own. */
const IN_ENGLISH: Jurisdiction | null = (() => {
  const profile = {
    id: "document-language",
    name: "the document's language",
    covers: ["US"],
    test: true,
    language: { value: "en", basis: "TEST" },
  };
  const sound = validate(profile);
  const made = sound.ok ? combine([sound.profile]) : null;
  return made?.ok ? made : null;
})();

/** The most of what a case quotes looked through for quotations, in characters, each time it is read counted again. An
 *  honest case comes nowhere near; past it nothing more is spared. */
const LOOKED_THROUGH = 2 ** 30;
/** The texts that the case gives as another's: what it quotes of a document, which a member's own account is not, and of a
 *  rule. */
function givenBy(document: CaseDocument): () => readonly string[] {
  const { materials } = listsOf(document);
  const isAnothers = (of: Sha256Hex): boolean => materials.get(of)?.is !== "observation";
  const held = [
    ...document.chain.flatMap(({ legs }) =>
      legs.flatMap((leg) =>
        "passages" in leg
          ? leg.passages.filter(({ capture }) => isAnothers(capture)).map(({ quoted }) => quoted)
          : "standard" in leg
            ? [leg.standard.text ?? ""]
            : [],
      ),
    ),
    ...rulesOf(document).map(({ of }) => of.words ?? ""),
    ...outcomesOf(document).flatMap(({ answers, by, questions }) => [
      ...[...answers.flatMap(wordsOf), ...by.actShownBy, ...by.dated.map(({ read }) => read)]
        .filter(({ passage }) => isAnothers(passage.document))
        .map(({ words }) => words),
      ...questions.flatMap(({ quotes }) => quotes),
    ]),
    ...undoneIn(document)
      .flatMap(wordsUndoing)
      .map(({ words }) => words),
  ];
  const length = held.reduce((sum, one) => sum + one.length, 0);
  let left = LOOKED_THROUGH;
  return () => {
    left -= length;
    return left < 0 ? [] : held;
  };
}

type Row = Readonly<Record<string, unknown>>;
/** What a text stands in, and the place of the determination and the rule it is of. */
export function around(document: CaseDocument, path: readonly (string | number)[]) {
  let within: unknown = document;
  for (const step of path.slice(0, -1)) within = (within as Row)[step];
  const [list, determination, field, rule] = path;
  const isOf = list === "determinations";
  return {
    within: within as Row,
    determination: isOf ? (determination as number) : null,
    rule: isOf && field === "rules" ? (rule as number) : null,
  };
}
export const written = (path: readonly (string | number)[]): string =>
  path.map((step, place) => (typeof step === "number" ? `[${step}]` : place === 0 ? step : `.${step}`)).join("");

export function accusingFaults(document: CaseDocument): readonly StatedFault[] {
  const { materials } = listsOf(document);
  if (IN_ENGLISH === null) throw new Error("no words are held for the language of a case");
  const given = givenBy(document);
  // Whether what was said is left out: a claim that has a question's very words by itself says them still.
  const isLeftOut = (why: unknown): boolean => typeof why === "object" && why !== null;
  const asked = new Set(document.thinking.flatMap((one) => (one.is === "question" ? [one.text] : [])));
  const isMembers = (whose: Whose, within: Row): boolean => {
    // A reader from outside says it no more than a member: what the publisher includes is of the case.
    // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
    if (whose === "comment") return true;
    if (whose === "thought")
      return within["is"] === "concluded" && !(isLeftOut(within["why"]) && asked.has(within["text"] as string));
    if (whose !== "quoted") return isOfAMember(whose);
    const of = (within["capture"] ?? (within["passage"] as Row | undefined)?.["document"]) as Sha256Hex | undefined;
    return (of === undefined ? within["is"] : materials.get(of)?.is) === "observation";
  };
  const faults: StatedFault[] = [];
  for (const { path, pattern, text } of textsOf(document)) {
    const whose = whoseAt(pattern);
    if (whose === "other") continue;
    const { within, determination, rule } = around(document, path);
    if (!isMembers(whose, within)) continue;
    for (const { words } of accusingUnlessGiven(text, IN_ENGLISH, given) ?? [])
      faults.push(statedFault("words_accuse", { determination, rule, at: written(path), words }));
  }
  return faults;
}
