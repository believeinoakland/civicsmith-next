// What a case document holds, read from the document alone: the files its case file carries, what it names, and what
// its findings rest on.
import { keyOfSignature, type SshPublicKey } from "@civicsmith/found-signatures";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import type { CaseLeg, ChainFinding } from "@civicsmith/slice-case-facts";
import { type CaseFileEntry, recordsNamed, writeExtractedText } from "@civicsmith/slice-case-judging";
import type { Naming, OwedFile } from "../contract.ts";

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
    // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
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
      .filter(
        ({ travels: { as } }) =>
          as === "fingerprint" || as === "private_list" || as === "passages_only" || as === "register_extract",
      )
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

/** The documents that an outcome stated on a finding was worked out from: those laid before its questions or looked
 *  through, those that give a day, and those that hold the rule's words; one left out as saying nothing is none. Each
 *  stands under the one name wherever a rule gives it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function outcomesRestOn({ determinations }: CaseDocument, finding: string): ReadonlySet<Sha256Hex> {
  const found = new Set<Sha256Hex>();
  const gather = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    for (const [name, one] of Object.entries(value))
      if (name === "document" && typeof one === "string") found.add(one as Sha256Hex);
      else gather(one);
  };
  for (const { rests, rules = [] } of determinations)
    if (rests.some((on) => on.from === "this_case" && on.finding === finding))
      for (const rule of rules) if (!("none" in rule)) gather([rule.heldIn, rule.answers, rule.by]);
  return found;
}

/** The documents and observations each finding of the case rests on, through every question beneath it, those that an
 *  outcome stated on one was worked out from among them. */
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
    for (const finding of reached) {
      for (const capture of outcomesRestOn(document, finding.key)) captures.add(capture);
      for (const leg of finding.legs) {
        for (const capture of capturesOf(document, leg)) captures.add(capture);
        const beneath = leg.target.kind === "inquiry" ? byInquiry.get(leg.target.inquiry) : undefined;
        if (beneath !== undefined) reached.add(beneath);
      }
    }
    return [...captures].flatMap((capture) => {
      const material = materials.get(capture);
      return material === undefined ? [] : [{ inquiry: member.inquiry, document: material.document, capture }];
    });
  });
}

// ---- what a document's deletion takes beside it ----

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
