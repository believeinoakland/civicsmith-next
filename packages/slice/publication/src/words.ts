// Which fields of a case document and of a docket entry hold words somebody wrote. A court order over such words reaches
// them wherever they are the whole of a field, and nothing else does: an id, a digest, a date, a number, a label and a
// word of a closed set are the same in many places without being the same statement.
//
// Each table is typed by the format: a field of plain text added to it does not compile until it is judged here. An id,
// a digest and a closed word have types of their own and so are never asked about.
import type { Figure, Recipe, TableField } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import { type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { CaseDocument, Cite } from "@civicsmith/slice-case-document";
import type { DocketEntry } from "../contract.ts";
import { stringsOf } from "./paths.ts";

/** What machines read, all of whose text is labels, ids, dates and numbers. */
type Machine = Recipe | TableField | Figure | DateTime | Extent | LegTarget | Cite;

/** The paths, without their places, at which a type has plain text. */
type PlainText<T, At extends string = ""> = [JsonValue] extends [T]
  ? At
  : T extends string
    ? string extends T
      ? At
      : never
    : T extends Machine
      ? never
      : T extends readonly (infer E)[]
        ? PlainText<E, `${At}[]`>
        : T extends object
          ? { [K in keyof T & string]: PlainText<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
          : never;

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
const DOCUMENT: Readonly<Record<PlainText<CaseDocument>, boolean>> = {
  "account[].text": true,
  "acknowledgments.draft.tiedBy.name": true,
  "acknowledgments.read[].by.name": true,
  "acknowledgments.read[].by.recipient": true,
  "actions[].reason": true,
  "actions[].what": true,
  "addressed.for": true,
  "addressed.to": true,
  area: true,
  "bar.reason": true,
  "calculations[].disclosed": true,
  "calculations[].inputs[].name": false,
  "calculations[].methodNote": true,
  "calculations[].methodNote.limitations": true,
  "calculations[].methodNote.purpose": true,
  "calculations[].methodNote.sources": true,
  "calculations[].methodNote.steps": true,
  "calculations[].question": true,
  "calculations[].results.output.rows[][]": true,
  "calculations[].results.steps[].step": false,
  "calculations[].settings.calendar.office": true,
  "calculations[].settings.calendar.office.venue": true,
  "calculations[].settings.calendar.years[].closed[]": false,
  "calculations[].settings.identifiers[].space": false,
  "calculations[].settings.identifiers[].version": false,
  "calculations[].terms.counts": true,
  "calculations[].terms.definition": true,
  "calculations[].terms.population": true,
  "calculations[].workbook.bindings[].input": false,
  "calculations[].workbook.bindings[].inputRange": false,
  "calculations[].workbook.bindings[].range": false,
  "calculations[].workbook.bindings[].sheet": false,
  "calculations[].workbook.recompute.engine.agreement.cells": false,
  "calculations[].workbook.recompute.engine.agreement.measuredOn": false,
  "calculations[].workbook.recompute.engine.agreement.workbooks": false,
  "calculations[].workbook.recompute.engine.name": false,
  "calculations[].workbook.recompute.engine.version": false,
  "calculations[].workbook.results[].cell": false,
  "calculations[].workbook.results[].sheet": false,
  "calculations[].workbook.results[].value": true,
  "chain[].againstOffice.cause.says": true,
  "chain[].againstOffice.condition.says": true,
  "chain[].againstOffice.criteria.says": true,
  "chain[].againstOffice.effect.says": true,
  "chain[].againstOffice.office": true,
  "chain[].againstOffice.recommendation": true,
  "chain[].appliedToClaim[]": false,
  "chain[].claim": true,
  "chain[].falsifier.acceptedBy.name": true,
  "chain[].falsifier.stated": true,
  "chain[].grounds[].assertedBy.name": true,
  "chain[].grounds[].label": false,
  "chain[].grounds[].statement": true,
  "chain[].independence.shared[].first": false,
  "chain[].independence.shared[].second": false,
  "chain[].key": false,
  "chain[].legs[].accepted.accepted.by.name": true,
  "chain[].legs[].accepted.accepted.reason": true,
  "chain[].legs[].accepted.address": true,
  "chain[].legs[].accepted.case": false,
  "chain[].legs[].accepted.missing[]": true,
  "chain[].legs[].accepted.openIssues[]": true,
  "chain[].legs[].accepted.team": true,
  "chain[].legs[].accepted.unconfirmed[]": true,
  "chain[].legs[].connection.asserted.by": true,
  "chain[].legs[].connection.asserted.says": true,
  "chain[].legs[].connection.from": true,
  "chain[].legs[].connection.relationship": true,
  "chain[].legs[].connection.to": true,
  "chain[].legs[].facts.applied[].statement": false,
  "chain[].legs[].ground": false,
  "chain[].legs[].occurrence.duty": true,
  "chain[].legs[].occurrence.owedBy": true,
  "chain[].legs[].occurrence.owedTo": true,
  "chain[].legs[].passages[].chain": false,
  "chain[].legs[].passages[].quoted": true,
  "chain[].legs[].published.address": true,
  "chain[].legs[].standard.binding.because": true,
  "chain[].legs[].standard.binding.body": true,
  "chain[].legs[].standard.citedAs": true,
  "chain[].legs[].standard.madeBy": true,
  "chain[].legs[].standard.text": true,
  "chain[].legs[].standard.title": true,
  "chain[].question": true,
  "chain[].version": false,
  "comments[].by.name": true,
  "comments[].by.recipient": true,
  "comments[].text": true,
  "contradictions[].acknowledged.by.name": true,
  "contradictions[].findings[]": false,
  "contradictions[].publisherSays": true,
  "contradictions[].sides[].says": true,
  "determinations[].act.actedBy[]": true,
  "determinations[].act.office": true,
  "determinations[].act.what": true,
  "determinations[].by.name": true,
  "determinations[].cause.says": true,
  "determinations[].norms[].asked.says": true,
  "determinations[].norms[].binding.because": true,
  "determinations[].norms[].binding.body": true,
  "determinations[].norms[].citedAs": true,
  "determinations[].norms[].done.says": true,
  "determinations[].norms[].inForce.because": true,
  "determinations[].norms[].portion": true,
  "determinations[].norms[].questions[]": true,
  "determinations[].norms[].title": true,
  "determinations[].rests[].accepted.accepted.by.name": true,
  "determinations[].rests[].accepted.accepted.reason": true,
  "determinations[].rests[].accepted.address": true,
  "determinations[].rests[].accepted.case": false,
  "determinations[].rests[].accepted.missing[]": true,
  "determinations[].rests[].accepted.openIssues[]": true,
  "determinations[].rests[].accepted.team": true,
  "determinations[].rests[].accepted.unconfirmed[]": true,
  "determinations[].rests[].claim": true,
  "determinations[].rests[].finding": false,
  "determinations[].rests[].published.address": true,
  "determinations[].rests[].stake.says": true,
  "exclusions[].what": true,
  "exclusions[].why": true,
  "findings[].key": false,
  "lens.pinsNotAdopted[].set": false,
  "lens.sets[].set": false,
  "lens.statements[].citations[]": true,
  "lens.statements[].id": false,
  "lens.statements[].justification": true,
  "lens.statements[].subject": true,
  "lens.statements[].text": true,
  "machineDrafts[].part.finding": false,
  "materials[].archivedCopy": true,
  "materials[].attestations[].authority": true,
  "materials[].attestations[].credit.name": true,
  "materials[].attestations[].locator": true,
  "materials[].attestations[].signed.signature": false,
  "materials[].attestations[].signed.statement": true,
  "materials[].author.basis": true,
  "materials[].author.named": true,
  "materials[].author.reason": true,
  "materials[].custody[].did": true,
  "materials[].custody[].who.member.name": true,
  "materials[].custody[].who.named": true,
  "materials[].custody[].who.reason": true,
  "materials[].leftVisible[].reason": true,
  "materials[].origin": true,
  "materials[].releases[].engine": false,
  "materials[].releases[].found[].engine": false,
  "materials[].releases[].found[].name": false,
  "materials[].releases[].reasons[]": true,
  "materials[].selfAttested.by.name": true,
  "materials[].selfAttested.reason": true,
  "materials[].source.citation": true,
  "materials[].source.genuine.how": true,
  "materials[].source.genuine.who": true,
  "materials[].source.knows.words": true,
  "materials[].source.named": true,
  "materials[].source.reason": true,
  "materials[].title": true,
  "materials[].travels.citedAs": true,
  "materials[].travels.howToRead": true,
  "materials[].travels.rows[].cells[].heading": false,
  "materials[].travels.rows[].cells[].written": true,
  "materials[].travels.rows[].file.inside": false,
  "materials[].travels.rows[].file.origin.address": false,
  "materials[].travels.rows[].file.origin.changed": false,
  "materials[].travels.rows[].file.origin.published": false,
  "materials[].travels.rows[].leftOut[]": false,
  "materials[].travels.rows[].register.address": false,
  "materials[].travels.rows[].register.name": false,
  "materials[].travels.rows[].register.source": false,
  "materials[].travels.rows[].useLimit.law": false,
  "materials[].travels.rows[].useLimit.words": false,
  "outcomes[].carriedBy.name": true,
  "outcomes[].on": false,
  "outcomes[].says": true,
  "people[].name": true,
  "previous.deletedBy.on": false,
  "previous.findings[].claim": true,
  "previous.title": true,
  "publisher.name": true,
  "relatedWork[].address": true,
  "relatedWork[].team": true,
  "relatedWork[].title": true,
  "searched.looks[].asked": true,
  "searched.looks[].outcome": true,
  "stakes.matter.says": true,
  "stakes.team.says": true,
  "statementWriter.by.name": true,
  "statements.acknowledgment[].text": true,
  "statements.left_out[].text": true,
  "statements.says[].text": true,
  "statements.scope[].text": true,
  "statements.what_changed[].text": true,
  "statements.why_this_subject[].text": true,
  "team.address": true,
  "thinking[].by.name": true,
  "thinking[].text": true,
  "thinking[].why": true,
  "ties[].by.name": true,
  "ties[].ties[]": true,
  "timeline.theyDid[].what": true,
  "timeline.weDid[].what": true,
  title: true,
};

const ENTRY: Readonly<Record<PlainText<DocketEntry>, boolean>> = {
  "body.captured.archived": true,
  "body.captured.origin": true,
  "body.from.name": true,
  "body.holder": true,
  "body.on": false,
  "body.order.parts[].at": false,
  "body.order.parts[].path": false,
  "body.reason": true,
  "body.received": false,
  "body.says": true,
  "body.summary": true,
  "body.whatChanged[]": true,
  date: false,
};

/** Words that are the whole of a field: where, and what they are. */
export type Said = { readonly at: string; readonly text: string };

// A number written as text, or a single letter, is not words.
const isWords = (text: string): boolean => /\p{L}/u.test(text) && text.trim().length > 1;

const saidIn = (facts: unknown, table: Readonly<Record<string, boolean>>): readonly Said[] =>
  [...stringsOf(facts)].filter(({ pattern, text }) => table[pattern] === true && isWords(text));

export const wordsOfDocument = (document: CaseDocument): readonly Said[] => saidIn(document, DOCUMENT);
export const wordsOfEntry = (entry: DocketEntry): readonly Said[] => saidIn(entry, ENTRY);

/** The digest words are told by: the same words however they are spaced or composed. */
export const wordsDigest = (text: string): Sha256Hex => sha256(text.normalize("NFC").replace(/\s+/gu, " ").trim());
