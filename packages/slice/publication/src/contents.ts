// What a case document holds, read from the document alone: the files its case file carries, what it names, what its
// findings rest on, and where in it something is said of a document.
import { keyOfSignature, type SshPublicKey } from "@civicsmith/found-signatures";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  type CaseDocument,
  type Cite,
  caseEvidence,
  type Sentence,
  type ShownBy,
  writeFinding,
} from "@civicsmith/slice-case-document";
import { type CaseLeg, type ChainFinding } from "@civicsmith/slice-case-facts";
import { type CaseFileEntry, recordsNamed, writeExtractedText } from "@civicsmith/slice-case-judging";
import type { Naming, OwedFile } from "../contract.ts";
import { covers } from "./paths.ts";

// ---- the files ----

/** Every file the case file carries that is not a text this package holds itself, in the document's order. */
// canon:fp4kz9 — What the case file holds
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function evidenceFiles({ materials, calculations }: CaseDocument): readonly OwedFile[] {
  const files: OwedFile[] = [];
  const carry = (as: CaseFileEntry, digest: Sha256Hex): void => {
    // One table may be an input of several calculations, and is one file.
    if (!files.some((one) => one.sha256 === digest && (one.as as CaseFileEntry).is === as.is && !("material" in as)))
      files.push({ sha256: digest, as });
  };
  for (const { sha256: material, text, travels, attestations } of materials) {
    if (travels.as === "whole") {
      carry({ is: "original", material }, material);
      if (text !== null) carry({ is: "extracted_text", material }, text);
      if (travels.container !== null)
        carry({ is: "container", material, sha256: travels.container }, travels.container);
    } else if ("copy" in travels) carry({ is: "copy", material }, travels.copy);
    // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
    if (travels.as === "covered_copy" && text !== null) carry({ is: "extracted_text", material }, text);
    const tokens = new Set(attestations.flatMap((one) => (one.by === "timestamp" ? [one.token] : [])));
    for (const token of tokens) carry({ is: "attestation", material, sha256: token }, token);
  }
  for (const { inputs, recipe, ...one } of calculations) {
    for (const { sha256: input, carried } of inputs)
      if (carried === true) carry({ is: "calculation_input", sha256: input }, input);
    if (recipe === null && one.workbook !== null)
      carry({ is: "workbook", sha256: one.workbook.copy }, one.workbook.copy);
    // The readings tell the identifiers of every table they were made for, so they stay out with any one of those.
    if ("settings" in one && inputs.every(({ carried }) => carried === true))
      for (const { sha256: readings } of one.settings.identifiers)
        if (readings !== null) carry({ is: "calculation_input", sha256: readings }, readings);
  }
  return files;
}

/** The text a finding's own signature is over, and its digest. */
export const findingText = (document: CaseDocument, finding: ChainFinding) => {
  const text = writeFinding(finding, document.format);
  return { text, sha256: sha256(text) };
};

/** The keys a case file's signatures are by: the one that signed the case, then those of members who signed an account,
 *  in the order of the keys themselves. */
export function keysOf(document: CaseDocument, signedBy: SshPublicKey): readonly SshPublicKey[] {
  const accounts = document.materials.flatMap(({ attestations }) =>
    attestations.flatMap((one) => {
      if (one.by !== "member" || one.signed === null) return [];
      const read = keyOfSignature(one.signed.signature);
      if (!read.ok) throw new Error("publication: an account's signature was not verified");
      return read.key === signedBy ? [] : [read.key];
    }),
  );
  return [signedBy, ...[...new Set(accounts)].sort()];
}

// ---- what it names ----

export type Named = { readonly name: string; readonly as: Naming["as"]; readonly fingerprint: boolean };

/** Every record the document names, and the digest of every capture, once each; and whether a document of it does not
 *  travel at all. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export function namesOf(document: CaseDocument): readonly Named[] {
  const only = new Set(
    document.materials
      .filter(({ travels: { as } }) => as === "fingerprint" || as === "passages_only" || as === "register_extract")
      .flatMap((one): readonly string[] => [one.document, one.sha256]),
  );
  return [
    ...recordsNamed(document).map(({ id, as }) => ({ name: id, as, fingerprint: only.has(id) })),
    ...document.materials.map(({ sha256: capture }) => ({
      name: capture,
      as: "document" as const,
      fingerprint: only.has(capture),
    })),
  ];
}

// ---- what a finding rests on ----

/** The captures a leg itself rests on. */
function capturesOf(document: CaseDocument, leg: CaseLeg): readonly Sha256Hex[] {
  if ("version" in leg)
    return leg.version === "undetermined" ? leg.passages.map(({ capture }) => capture) : [leg.version.capture];
  if ("standard" in leg) return leg.standard.heldIn;
  if ("occurrence" in leg) return leg.occurrence.heldIn;
  if ("connection" in leg) return leg.connection.heldIn;
  const { target } = leg;
  return target.kind === "calculation"
    ? document.calculations
        .filter(({ calculation }) => calculation === target.calculation)
        .flatMap(({ inputs }) => inputs.flatMap(({ readFrom }) => readFrom))
    : [];
}

/** The documents and observations each finding of the case rests on, through every question beneath it. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export function restsOf(
  document: CaseDocument,
): readonly { readonly inquiry: Id<"INQ">; readonly document: Id<string>; readonly capture: Sha256Hex }[] {
  const byKey = new Map(document.chain.map((one) => [one.key, one]));
  const byInquiry = new Map(document.chain.map((one) => [one.inquiry as string, one]));
  const materials = new Map(document.materials.map((one) => [one.sha256, one]));
  return document.findings.flatMap(({ key }) => {
    const member = byKey.get(key);
    if (member === undefined) return [];
    const reached = new Set([member]);
    const captures = new Set<Sha256Hex>();
    // A set is walked in the order it is added to, so what is found on the way is walked too, and once.
    for (const finding of reached)
      for (const leg of finding.legs) {
        for (const capture of capturesOf(document, leg)) captures.add(capture);
        const beneath = leg.target.kind === "inquiry" ? byInquiry.get(leg.target.inquiry) : undefined;
        if (beneath !== undefined) reached.add(beneath);
      }
    return [...captures].flatMap((capture) => {
      const material = materials.get(capture);
      return material === undefined ? [] : [{ inquiry: member.inquiry, document: material.document, capture }];
    });
  });
}

// ---- where something is said ----

/** Whether what stands at a path is in the text a finding of the chain is signed over, and which finding. */
export function inFindingText(document: CaseDocument, at: string): readonly ChainFinding[] {
  if (at === "chain") return document.chain;
  const found = /^chain\[(\d+)\](?:\.(.*))?$/.exec(at);
  const finding = document.chain[Number(found?.[1])];
  if (found === null || finding === undefined) return [];
  const beneath = found[2] ?? "";
  // What a case says of a finding, and what may move after, is not in the finding's own text.
  const ofTheCase =
    /^(?:key|independence|appliedToClaim|dividedFrom)(?:$|[.[])|^grounds\[\d+\]\.assertedBy|^falsifier\.acceptedBy|^legs\[\d+\]\.(?:facts|published|accepted|standard|occurrence|connection)/;
  return ofTheCase.test(beneath) ? [] : [finding];
}

/** The digests of the files other than signed texts that say what stands at a path: a figure given to a calculation is
 *  a file of its own. */
export const figureFilesAt = (document: CaseDocument, at: string): readonly Sha256Hex[] =>
  document.calculations.flatMap(({ inputs }, i) =>
    inputs.flatMap(({ is, sha256: input }, j) => {
      const figure = `calculations[${i}].inputs[${j}].figure`;
      return is === "figure" && input !== null && (covers(at, figure) || covers(figure, at)) ? [input] : [];
    }),
  );

/** The digests of the files that hold a document's words again, since a calculation was given them: each input read from
 *  it, and a workbook or the readings of identifiers that are made of one. */
export const givenFrom = (document: CaseDocument, material: Sha256Hex): readonly Sha256Hex[] =>
  document.calculations.flatMap((one) => {
    const read = one.inputs.filter(({ readFrom }) => readFrom.includes(material));
    if (read.length === 0) return [];
    const readings = "settings" in one ? one.settings.identifiers.map(({ sha256: its }) => its) : [];
    return [...read.map(({ sha256: input }) => input), one.workbook?.copy ?? null, ...readings].filter(
      (its) => its !== null,
    );
  });

/** The text of every document that has no words, such as a picture's: it holds nothing of any of them. */
export const NO_WORDS: Sha256Hex = sha256(writeExtractedText([]));

/** Whether a reader who cannot see what stands at a path can no longer tell which question some finding of the case
 *  is of. */
export function namesAFinding(document: CaseDocument, at: string): boolean {
  const members = new Set(document.findings.map(({ key }) => key));
  return (
    document.findings.some((_, i) => covers(at, `findings[${i}].key`)) ||
    document.chain.some(
      ({ key }, i) => members.has(key) && (covers(at, `chain[${i}].key`) || covers(at, `chain[${i}].inquiry`)),
    )
  );
}

const QUOTED = /"([^"]+)"|“([^”]+)”|«([^»]+)»/gu;
const plain = (text: string): string => text.normalize("NFC").replace(/\s+/gu, " ").trim().toLowerCase();

/** Whether a sentence quotes words of one source: it repeats a passage of it whole, or puts words in quotation marks
 *  that the source has, or that nothing else the sentence cites has. */
function quotes(sentence: string, passages: readonly string[], source: readonly string[], others: readonly string[]) {
  const said = plain(sentence);
  if (passages.some((passage) => plain(passage) !== "" && said.includes(plain(passage)))) return true;
  return [...sentence.matchAll(QUOTED)]
    .map((found) => plain(found[1] ?? found[2] ?? found[3] ?? ""))
    .some((span) => source.some((text) => text.includes(span)) || !others.some((text) => text.includes(span)));
}

/** Everything the case's determinations and outcomes state with what shows it, by its path. */
function* shownIn({ determinations, outcomes }: CaseDocument): Generator<{
  readonly at: string;
  readonly says: string;
  readonly shownBy: readonly ShownBy[];
}> {
  for (const [i, { norms, cause }] of determinations.entries()) {
    const of = `determinations[${i}]`;
    for (const [j, { asked, done }] of norms.entries()) {
      yield { at: `${of}.norms[${j}].asked`, ...asked };
      if (done !== null) yield { at: `${of}.norms[${j}].done`, ...done };
    }
    if (cause !== "not_established") yield { at: `${of}.cause`, ...cause };
  }
  for (const [i, one] of outcomes.entries()) {
    const of = `outcomes[${i}]`;
    yield { at: `${of}.says`, says: one.says, shownBy: one.shownBy };
  }
}

/** Every path at which the document says something of one document or observation, but its id and its digest: all the
 *  case lists of it; each passage quoted from it, and what a standard or a connection held in it says; each figure a
 *  calculation was given from it; the items of the timeline and the sides of contradictions taken from it; each
 *  sentence that cites it, or a leg on it, and quotes it; and what a determination or an outcome states by it alone. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function saidOfMaterial(document: CaseDocument, material: Sha256Hex): readonly string[] {
  const paths: string[] = [];
  for (const [i, one] of document.materials.entries())
    if (one.sha256 === material)
      for (const field of Object.keys(one))
        if (field !== "sha256" && field !== "document") paths.push(`materials[${i}].${field}`);

  const passages: string[] = [];
  const legs = new Set<string>();
  for (const [i, { key, legs: all }] of document.chain.entries())
    for (const [j, leg] of all.entries()) {
      const at = `chain[${i}].legs[${j}]`;
      if (capturesOf(document, leg).includes(material)) legs.add(`${key} ${j}`);
      if ("version" in leg)
        for (const [k, passage] of leg.passages.entries())
          if (passage.capture === material) {
            legs.add(`${key} ${j}`);
            passages.push(passage.quoted);
            paths.push(`${at}.passages[${k}]`);
          }
      if ("standard" in leg && leg.standard.heldIn.includes(material) && leg.standard.text !== null) {
        passages.push(leg.standard.text);
        paths.push(`${at}.standard.text`);
      }
      if ("connection" in leg && leg.connection.heldIn.includes(material)) {
        passages.push(leg.connection.asserted.says);
        paths.push(`${at}.connection.asserted.says`);
      }
    }
  for (const [i, { inputs }] of document.calculations.entries())
    for (const [j, { is, figure, readFrom }] of inputs.entries())
      if (is === "figure" && figure !== null && readFrom.includes(material))
        paths.push(`calculations[${i}].inputs[${j}].figure`);

  const cites = (cite: Cite): boolean =>
    (cite.to === "material" && cite.material === material) ||
    (cite.to === "leg" && legs.has(`${cite.finding} ${cite.leg}`));

  // What a determination or an outcome states is this document's to show where nothing else the case carries shows it too.
  const evidence = caseEvidence(document);
  const textsOf = (all: readonly Cite[]): readonly string[] =>
    all.flatMap((cite) => evidence.of(cite)?.texts ?? []).map(plain);
  for (const { at, says, shownBy } of shownIn(document)) {
    const carried = shownBy.flatMap((one) => ("notCarried" in one ? [] : [one]));
    const ofIt = carried.filter(cites);
    if (ofIt.length === 0) continue;
    const others = carried.filter((cite) => !cites(cite));
    if (others.length === 0 || quotes(says, passages, textsOf(ofIt), textsOf(others))) paths.push(at);
  }

  for (const lane of ["theyDid", "weDid"] as const)
    for (const [i, { source }] of document.timeline[lane].entries())
      if (source !== "team_record" && source.material === material) paths.push(`timeline.${lane}[${i}]`);
  for (const [i, { sides }] of document.contradictions.entries())
    for (const [j, side] of sides.entries())
      if ("at" in side && cites(side.at)) paths.push(`contradictions[${i}].sides[${j}]`);

  const sentences: readonly (readonly [string, readonly Sentence[]])[] = [
    ["account", document.account],
    ...Object.entries(document.statements).map(([kind, all]) => [`statements.${kind}`, all] as const),
  ];
  for (const [at, all] of sentences)
    for (const [i, { text, cites: cited }] of all.entries()) {
      const ofIt = cited.filter(cites);
      if (ofIt.length === 0) continue;
      const others = textsOf(cited.filter((cite) => !cites(cite)));
      if (quotes(text, passages, textsOf(ofIt), others)) paths.push(`${at}[${i}]`);
    }
  return paths;
}
