// The case file: the path of each thing it carries, its parts' digests, its manifest, and whether a manifest lists what
// its case rests on and nothing else.

import { normalizeKey, type SshPublicKey } from "@civicsmith/found-signatures";
import {
  canonicalJson,
  type JsonValue,
  type Outcome,
  parseSha256,
  parseTeamSlug,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import {
  CASE_LIMITS,
  type CaseDocument,
  type CaseFormat,
  type CaseFormatUnknown,
  type CaseTooLarge,
  caseFormatOf,
  pastCaseLimits,
  writeFinding,
} from "@civicsmith/slice-case-document";
import { isFindingKey } from "@civicsmith/slice-case-facts";
import type {
  CaseFileEntry,
  Manifest,
  ManifestFault,
  ManifestFaultCode,
  ManifestFile,
  ManifestMalformed,
} from "../contract.ts";
import { parseJson } from "./json.ts";
import { outcomesOf } from "./of-rules.ts";
import { accept, refuse } from "./outcome.ts";
import { count, digest, id, isRow, list, matching, object, ordinal, orNull, type Shape, text } from "./shape.ts";
import { withheldDigests } from "./withheld.ts";

export const MANIFEST_PATH = "manifest.json";

// ---- paths ----

const CASE_DOCUMENT = "case.md";
const SIGNATURE = ".sig";
const SINGLE = {
  case_document: CASE_DOCUMENT,
  case_signature: `${CASE_DOCUMENT}${SIGNATURE}`,
  complete_edition: "complete-edition.html",
} as const;
const OF_FINDING = { finding: "finding.json", finding_signature: `finding.json${SIGNATURE}` } as const;
const OF_MATERIAL = {
  original: "original",
  extracted_text: "extracted-text.json",
  copy: "copy",
  material_signature: `material${SIGNATURE}`,
} as const;
const BESIDE_MATERIAL = { attestation: "attestations", container: "containers" } as const;
const OF_CALCULATIONS = { calculation_input: "inputs", workbook: "workbooks" } as const;
const OF_RULES = { rule_list: "lists", place_profile: "places" } as const;
const JSON_FILE = ".json";

const isDigest = (value: string | undefined): value is Sha256Hex => parseSha256(value).ok;
const keyOf = <T extends Readonly<Record<string, string>>>(table: T, value: string | undefined): keyof T | null =>
  (Object.keys(table) as (keyof T)[]).find((key) => table[key] === value) ?? null;

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export function caseFilePath(entry: CaseFileEntry): string {
  const segment = (value: string, sound: boolean): string => {
    // A path is where a stranger's program writes, so nothing but a key or a digest may ever be part of one.
    if (!sound) throw new TypeError("an entry of a case file is named by a finding's key or a digest");
    return value;
  };
  switch (entry.is) {
    case "case_document":
    case "case_signature":
    case "complete_edition":
      return SINGLE[entry.is];
    case "finding":
    case "finding_signature":
      return `findings/${segment(entry.finding, isFindingKey(entry.finding))}/${OF_FINDING[entry.is]}`;
    case "original":
    case "extracted_text":
    case "copy":
    case "material_signature":
      return `materials/${segment(entry.material, isDigest(entry.material))}/${OF_MATERIAL[entry.is]}`;
    case "attestation":
    case "container": {
      const beside = `materials/${segment(entry.material, isDigest(entry.material))}/${BESIDE_MATERIAL[entry.is]}`;
      return `${beside}/${segment(entry.sha256, isDigest(entry.sha256))}`;
    }
    case "calculation_input":
    case "workbook":
      return `calculations/${OF_CALCULATIONS[entry.is]}/${segment(entry.sha256, isDigest(entry.sha256))}`;
    case "rule_list":
    case "place_profile":
      return `${OF_RULES[entry.is]}/${segment(entry.sha256, isDigest(entry.sha256))}${JSON_FILE}`;
  }
}

export function readCaseFilePath(path: string): CaseFileEntry | null {
  const single = keyOf(SINGLE, path);
  if (single !== null) return { is: single };
  const [folder, name, leaf, last, ...more] = path.split("/");
  if (more.length > 0 || name === undefined) return null;
  if (folder === "findings" && last === undefined && isFindingKey(name)) {
    const is = keyOf(OF_FINDING, leaf);
    return is === null ? null : { is, finding: name };
  }
  if (folder === "materials" && isDigest(name)) {
    if (last === undefined) {
      const is = keyOf(OF_MATERIAL, leaf);
      return is === null ? null : { is, material: name };
    }
    const is = keyOf(BESIDE_MATERIAL, leaf);
    return is === null || !isDigest(last) ? null : { is, material: name, sha256: last };
  }
  const ofRule = keyOf(OF_RULES, folder);
  if (ofRule !== null) {
    const sha = name.endsWith(JSON_FILE) ? name.slice(0, -JSON_FILE.length) : undefined;
    return leaf === undefined && isDigest(sha) ? { is: ofRule, sha256: sha } : null;
  }
  const is = keyOf(OF_CALCULATIONS, name);
  return folder === "calculations" && is !== null && last === undefined && isDigest(leaf) ? { is, sha256: leaf } : null;
}

// ---- the manifest ----

const byPath = (a: { readonly path: string }, b: { readonly path: string }): number =>
  a.path < b.path ? -1 : a.path > b.path ? 1 : 0;

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export function partDigest(files: readonly ManifestFile[]): { readonly sha256: Sha256Hex; readonly bytes: number } {
  const lines = [...files].sort(byPath).map((file) => `${file.path} ${file.sha256} ${file.bytes}\n`);
  return { sha256: sha256(lines.join("")), bytes: files.reduce((sum, { bytes }) => sum + bytes, 0) };
}

export const writeManifest = (manifest: Manifest): string => canonicalJson(manifest as unknown as JsonValue);

const some =
  <T>(shape: Shape<readonly T[]>): Shape<readonly T[]> =>
  (value, at) =>
    shape(value, at) ?? ((value as readonly T[]).length === 0 ? at : null);

const manifestShape: Shape<Manifest> = object<Manifest>({
  format: matching<CaseFormat>((name) => caseFormatOf(name) !== null),
  team: matching<TeamSlug>((value) => parseTeamSlug(value).ok),
  displayName: orNull(text),
  case: id("CASE"),
  edition: ordinal,
  document: digest,
  keys: some(list(matching<SshPublicKey>((key) => normalizeKey(key) === key))),
  parts: some(list(object({ sha256: digest, bytes: count }))),
  files: list(object<ManifestFile>({ path: text, sha256: digest, bytes: count, part: ordinal })),
});

export function readManifest(
  written: string,
): Outcome<Manifest, CaseFormatUnknown | CaseTooLarge | ManifestMalformed, { readonly at: string | null }> {
  const bound = pastCaseLimits(written, written);
  if (bound !== null) return refuse("case_too_large", { at: bound });
  const facts = parseJson(written);
  const named = isRow(facts) && typeof facts["format"] === "string" ? facts["format"] : null;
  if (!isRow(facts) || caseFormatOf(named) === null) return refuse("case_format_unknown", { at: named });
  if (Array.isArray(facts["files"]) && facts["files"].length > CASE_LIMITS.manifestFiles)
    return refuse("case_too_large", { at: "manifestFiles" });
  const at = manifestShape(facts, "");
  if (at !== null) return refuse("manifest_malformed", { at });
  const manifest = facts as unknown as Manifest;
  // The same manifest in another spelling would have another digest.
  return writeManifest(manifest) === written ? accept(manifest) : refuse("manifest_malformed", { at: null });
}

// ---- a manifest against its case ----

/** Every file a case needs, by its path, with the digest the document states or gives for it, or `null` where it gives
 *  none. */
// canon:fp4kz9 — What the case file holds
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
function neededBy(document: CaseDocument, sha: Sha256Hex): ReadonlyMap<string, Sha256Hex | null> {
  const needed = new Map<string, Sha256Hex | null>();
  const need = (entry: CaseFileEntry, stated: Sha256Hex | null): void => {
    needed.set(caseFilePath(entry), stated);
  };
  need({ is: "case_document" }, sha);
  need({ is: "case_signature" }, null);
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  need({ is: "complete_edition" }, null);
  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  const stated = new Map(document.findings.map((one) => [one.key, one.sha256]));
  const chain = new Map(document.chain.map((one) => [one.key, one]));
  for (const key of new Set([...stated.keys(), ...chain.keys()])) {
    const finding = chain.get(key);
    // The case states the digest of its own findings' texts alone; what it gives of the others is their whole text.
    const given = finding === undefined ? null : sha256(writeFinding(finding, document.format));
    need({ is: "finding", finding: key }, stated.get(key) ?? given);
    need({ is: "finding_signature", finding: key }, null);
  }
  for (const { sha256: material, text: extracted, travels, attestations } of document.materials) {
    if (travels.as === "whole") {
      need({ is: "original", material }, material);
      if (extracted !== null) need({ is: "extracted_text", material }, extracted);
      if (travels.container !== null) need({ is: "container", material, sha256: travels.container }, travels.container);
    } else if ("copy" in travels) need({ is: "copy", material }, travels.copy);
    if (travels.as === "covered_copy" && extracted !== null) need({ is: "extracted_text", material }, extracted);
    need({ is: "material_signature", material }, null);
    for (const one of attestations)
      if (one.by === "timestamp") need({ is: "attestation", material, sha256: one.token }, one.token);
  }
  for (const calculation of document.calculations) {
    const { inputs } = calculation;
    for (const { sha256: input, carried } of inputs)
      if (carried === true) need({ is: "calculation_input", sha256: input }, input);
    if (calculation.recipe === null)
      need({ is: "workbook", sha256: calculation.workbook.copy }, calculation.workbook.copy);
    // Readings tell the identifiers of the tables they were made for, so they stay out with any of those, whatever is
    // stated of them.
    else if (inputs.every(({ carried }) => carried === true))
      for (const { sha256: readings } of calculation.settings.identifiers)
        if (readings !== null) need({ is: "calculation_input", sha256: readings }, readings);
  }
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  for (const { list, by } of outcomesOf(document)) {
    need({ is: "rule_list", sha256: list.sha256 }, list.sha256);
    need({ is: "place_profile", sha256: by.place.sha256 }, by.place.sha256);
  }
  return needed;
}

export function checkManifest(manifest: Manifest, document: CaseDocument, sha: Sha256Hex): readonly ManifestFault[] {
  const faults: ManifestFault[] = [];
  const fault = (code: ManifestFaultCode, path: string | null): void => {
    faults.push({ code, path });
  };
  if (
    manifest.format !== document.format ||
    manifest.team !== document.team.slug ||
    manifest.case !== document.case ||
    manifest.edition !== document.edition ||
    manifest.document !== sha
  )
    fault("manifest_other_case", null);

  const listed = new Map<string, ManifestFile>();
  const parts: ManifestFile[][] = manifest.parts.map(() => []);
  let last: string | null = null;
  for (const file of manifest.files) {
    const { path, part } = file;
    if (readCaseFilePath(path) === null || listed.has(path) || (last !== null && path < last))
      fault("path_refused", path);
    last = path;
    if (!listed.has(path)) listed.set(path, file);
    const held = parts[part - 1];
    if (held === undefined) fault("part_differs", path);
    else held.push(file);
  }
  for (const [place, files] of parts.entries()) {
    const read = partDigest(files);
    const stated = manifest.parts[place];
    if (files.length === 0 || read.sha256 !== stated?.sha256 || read.bytes !== stated.bytes)
      fault("part_differs", null);
  }

  const needed = neededBy(document, sha);
  const withheld = withheldDigests(document);
  const notWhole = new Set(
    document.materials.filter(({ travels }) => travels.as !== "whole").map(({ sha256: material }) => material),
  );
  // A covered copy that states a text has one of its own; the text of any other could only be the original's.
  const withOwnText = new Set(
    document.materials
      .filter(({ text: stated, travels }) => travels.as === "covered_copy" && stated !== null)
      .map(({ sha256: material }) => material),
  );
  for (const path of needed.keys()) if (!listed.has(path)) fault("file_missing", path);
  for (const { path, sha256: digestOf } of manifest.files) {
    const entry = readCaseFilePath(path);
    if (entry === null) {
      if (withheld.has(digestOf)) fault("original_listed", path);
      continue;
    }
    const ofOriginal =
      (entry.is === "original" || entry.is === "extracted_text" || entry.is === "container") &&
      notWhole.has(entry.material) &&
      !(entry.is === "extracted_text" && withOwnText.has(entry.material));
    if (withheld.has(digestOf) || ofOriginal) fault("original_listed", path);
    else if (!needed.has(path)) fault("file_unexplained", path);
    else {
      const stated = needed.get(path) ?? null;
      if (stated !== null && stated !== digestOf) fault("file_differs", path);
    }
  }
  return faults;
}
