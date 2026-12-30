// The answer of a check, made from what its steps found and from the case document: each thing found is put with the
// findings and calculations it is of, or with the case as a whole, and each result follows from where they stand.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { againstBar } from "@civicsmith/slice-basis";
import { type CaseDocument, chainFacts, writeCompleteEdition } from "@civicsmith/slice-case-document";
import { type ChainFinding, type CitedEdition } from "@civicsmith/slice-case-facts";
import {
  type CaseFileEntry,
  CHECKS,
  caseFilePath,
  checkAnswerWords,
  checkCaseDocument,
  checkManifest,
  checkPassage,
  checkStated,
  readCaseFilePath,
  type StatedFault,
  type StatedParts,
} from "@civicsmith/slice-case-judging";
import type {
  CalculationCheck,
  CaseCheck,
  CheckOptions,
  FindingCheck,
  FindingResult,
  KeysTaken,
  OpenCaseFile,
  RestsOnEdition,
  RuleCheck,
  SignatureCheck,
} from "../contract.ts";
import { actsMiscalled } from "./acts.ts";
import type { Done, FileFound, Judged } from "./progress.ts";
import { byOurs, checkRules, documentsOfRules, foundByOurs } from "./rules.ts";
import { judgeSignature, signaturesOf } from "./signatures.ts";
import { strengthsOf } from "./strengths.ts";
import { CHECKER_VERSIONS } from "./versions.ts";
import { type One, put, reachedFrom, type Said, said, Whose } from "./whose.ts";

/** Puts something found with the findings and the calculations it is of; what is of no finding is the case's. */
type Tell = (one: One, findings: readonly string[], calculations?: readonly string[]) => void;
/** What each listed file was found to be, by its path. */
type Files = ReadonlyMap<string, FileFound>;

// ---- the files ----

function tellFiles({ manifest, document }: OpenCaseFile, files: Files, whose: Whose, tell: Tell): void {
  const materials = new Map(document.materials.map((one) => [one.sha256, one]));
  for (const { path, sha256: wanted, part } of manifest.files) {
    const found = files.get(path);
    const entry = readCaseFilePath(path);
    if (found === undefined) continue;
    if (entry === null) {
      // What is at a path the format does not have is no file of the case, which the manifest's own fault says.
      if (found.state === "altered") tell({ differs: { code: "file_altered", path, wanted } }, []);
      continue;
    }
    const { findings, calculations } = whose.file(entry);
    const to = (one: One): void => tell(one, findings, calculations);
    const material = "material" in entry ? materials.get(entry.material) : undefined;
    const photo =
      entry.is === "copy" && material?.travels.as === "photo_copy" && material.travels.pixels !== null
        ? material.sha256
        : null;

    if (found.state === "missing") to({ missing: { code: "file_missing", path, entry, wanted, part } });
    else if (found.state === "unreadable")
      to({ missing: { code: "file_unreadable", path, entry, wanted, part, given: found.given, why: found.why } });
    else if (found.state === "altered")
      // canon:fdjans — A published rendering that is an image is verified by its pixels
      to(
        photo === null
          ? { differs: { code: "file_altered", path, wanted } }
          : { unconfirmed: { code: "photo_bytes_differ", material: photo, wanted, given: found.sha256 } },
      );

    if (found.tooLarge) to({ missing: { code: "not_checked_here", path, why: "file_too_large" } });
    const { judged } = found;
    if (judged === null || judged.is === "signature") continue;
    if (judged.is === "text") {
      for (const { at, why } of judged.faults) {
        const [finding, leg, passage] = at;
        tell({ differs: { code: "passage_differs", finding, leg, passage, why } }, whose.finding(finding));
      }
      if (judged.tooMany) to({ missing: { code: "not_checked_here", path, why: "passages_too_many" } });
      if (judged.answers !== null && material !== undefined) {
        tellStated(judged.answers.faults, whose, tell);
        // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
        if (judged.answers.searched === "too_long")
          to({ missing: { code: "not_checked_here", path, why: "passages_too_many" } });
        if (judged.answers.searched === "in_part")
          to({ unconfirmed: { code: "answer_text_not_searched", material: material.sha256, why: "in_part" } });
      }
      if (material !== undefined) to({ unconfirmed: { code: "text_not_compared", material: material.sha256 } });
    } else if (material !== undefined && judged.is === "picture") {
      if (judged.found === "not_decoded")
        to({ missing: { code: "not_checked_here", path, why: "picture_not_decoded" } });
      else if (judged.found !== "same")
        to({ differs: { code: "picture_differs", material: material.sha256, why: judged.found } });
    } else if (material !== undefined && judged.is === "token")
      for (const { at: attestation, why } of judged.attestations)
        to(
          why === null
            ? { unconfirmed: { code: "timestamp_authority_not_checked", material: material.sha256, attestation } }
            : { differs: { code: "timestamp_differs", material: material.sha256, attestation, why } },
        );
  }
}

// ---- the rules ----

/** Whose each fault of what is stated is: a member's words that accuse are of the finding whose text they are. */
function tellStated(faults: readonly StatedFault[], whose: Whose, tell: Tell): void {
  for (const fault of faults) {
    const { determination, check, at } = fault;
    const chain = check === "words_accuse" ? /^chain\[(\d+)\]/.exec(at ?? "") : null;
    const findings =
      chain !== null
        ? whose.finding(whose.keyAt(Number(chain[1])))
        : check === "words_accuse" || determination === null
          ? []
          : whose.determination(determination);
    if (check !== "list_not_ours") tell({ differs: { code: "stated_fails", fault } }, findings);
  }
}

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
function tellRules(
  file: OpenCaseFile,
  files: Files,
  parts: StatedParts,
  whose: Whose,
  tell: Tell,
): readonly RuleCheck[] {
  const { document } = file;
  const faults = checkStated(document, parts);
  tellStated(faults, whose, tell);
  const ours = byOurs(document, parts);
  const { rules, missing } = checkRules(document, parts, [
    ...(ours === null ? [] : foundByOurs(faults, checkStated(document, ours))),
    ...[...files.values()].flatMap(({ judged }) => (judged?.is === "text" ? (judged.answers?.byOurs ?? []) : [])),
  ]);
  for (const one of missing) tell({ missing: one }, whose.determination(one.at.determination));
  // A register's row is held to its extract, and a document whose text the case doesn't carry can't be searched.
  const materials = new Map(document.materials.map((one) => [one.sha256 as string, one]));
  for (const sha of documentsOfRules(document)) {
    const material = materials.get(sha);
    const isCarried = material?.travels.as === "whole" || material?.travels.as === "covered_copy";
    if (material === undefined || (isCarried && material.text !== null)) continue;
    const { faults, searched } = checkAnswerWords(document, parts, material.sha256, null);
    tellStated(faults, whose, tell);
    if (searched === "not_carried")
      tell(
        { unconfirmed: { code: "answer_text_not_searched", material: material.sha256, why: searched } },
        whose.material(material.sha256),
      );
  }
  return rules;
}

// ---- the case document ----

function tellDocument(file: OpenCaseFile, files: Files, whose: Whose, tell: Tell): void {
  const { manifest, document, documentSha256, supplied } = file;
  const at = caseFilePath({ is: "case_document" });
  const listed = manifest.files.find(({ path }) => path === at);
  // An altered text is named as that, once, and the manifest is still held to the rest of what it says.
  const judgedAs = documentSha256 === listed?.sha256 ? documentSha256 : (listed?.sha256 ?? documentSha256);
  for (const fault of checkManifest(manifest, document, judgedAs))
    tell({ differs: { code: "manifest_departs", fault } }, []);

  // canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
  for (const fault of checkCaseDocument(document)) {
    const { finding, material, calculation, determination } = fault;
    const findings =
      finding !== null
        ? whose.finding(finding)
        : material !== null
          ? whose.material(material)
          : calculation !== null
            ? whose.calculation(calculation)
            : determination !== null && document.determinations[determination]?.rules !== undefined
              ? whose.determination(determination)
              : [];
    tell({ differs: { code: "check_fails", fault } }, findings, calculation === null ? [] : [calculation]);
  }

  for (const determination of actsMiscalled(document))
    tell({ differs: { code: "act_words_differ", determination } }, whose.determination(determination));

  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  const edition = files.get(caseFilePath({ is: "complete_edition" }));
  if (edition?.state === "held") {
    const carried = manifest.files.find(({ path }) => path === caseFilePath({ is: "complete_edition" }))?.sha256;
    const made = sha256(writeCompleteEdition(document, documentSha256, manifest.keys, manifest.displayName));
    if (made !== carried) tell({ differs: { code: "complete_edition_differs" } }, []);
  }

  const given = new Set(supplied);
  for (const one of document.materials) {
    const { sha256: material, travels, origin, archivedCopy, attestations } = one;
    const findings = whose.material(material);
    // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
    if (
      (travels.as === "fingerprint" || travels.as === "private_list" || travels.as === "passages_only") &&
      !given.has(material)
    )
      tell({ missing: { code: "not_included", wanted: material, origin, archivedCopy } }, findings);
    // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
    if (travels.as === "register_extract")
      for (const { file: its, line } of travels.rows)
        tell({ unconfirmed: { code: "register_file_not_compared", material, file: its.sha256, line } }, findings);
    if (travels.as === "whole" && travels.container !== null)
      tell({ unconfirmed: { code: "container_not_opened", material, container: travels.container } }, findings);
    // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
    if ("earlierTimestamp" in one && one.earlierTimestamp === "left_out")
      tell({ unconfirmed: { code: "earlier_timestamp_left_out", material } }, findings);
    for (const [attestation, { by }] of attestations.entries())
      if (by === "archive") tell({ unconfirmed: { code: "archive_not_visited", material, attestation } }, findings);
  }
  for (const { key, legs } of document.chain) tellLegs(document, key, legs, tell);
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  for (const { determination, on } of determinedOnEditions(document))
    tell({ unconfirmed: { code: "determined_edition_not_checked", determination, on } }, []);
}

function tellLegs(document: CaseDocument, finding: string, legs: ChainFinding["legs"], tell: Tell): void {
  // What is quoted of these is held to their text, or to a register's extracts by a check of the case.
  const judged = new Set(
    document.materials.flatMap(({ sha256: material, travels, text }) =>
      ((travels.as === "whole" || travels.as === "covered_copy") && text !== null) || travels.as === "register_extract"
        ? [material]
        : [],
    ),
  );
  for (const [leg, one] of legs.entries()) {
    if ("passages" in one)
      for (const [passage, cited] of one.passages.entries()) {
        // Its words are looked for in its text by the step that reads that; here, what the document alone can tell.
        const read = checkPassage(cited, null);
        if (read.ok) continue;
        if (read.code === "passage_address_differs")
          tell({ differs: { code: "passage_differs", finding, leg, passage, why: read.code } }, [finding]);
        // A picture cited as itself quotes no words, so none are left unconfirmed.
        else if (cited.quoted.trim() !== "" && !judged.has(cited.capture))
          tell({ unconfirmed: { code: "passage_text_not_carried", finding, leg, passage } }, [finding]);
      }
    if ("standard" in one || "occurrence" in one || "connection" in one)
      tell({ unconfirmed: { code: "stated_not_compared", finding, leg } }, [finding]);
    // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
    if ("published" in one || "accepted" in one)
      tell({ unconfirmed: { code: "edition_not_checked", finding, leg } }, [finding]);
  }
}

const editionOf = ({ manifest, address, strength }: CitedEdition): CitedEdition => ({ manifest, address, strength });

/** Each published edition a determination of the case rests on. */
const determinedOnEditions = ({ determinations }: CaseDocument) =>
  determinations.flatMap(({ rests }, determination) =>
    rests.flatMap((one, on) =>
      one.from === "this_case"
        ? []
        : [{ determination, on, edition: editionOf(one.from === "published" ? one.published : one.accepted) }],
    ),
  );

const restsOn = (document: CaseDocument): readonly RestsOnEdition[] => [
  ...document.chain.flatMap(({ key: finding, legs }) =>
    legs.flatMap((one, leg): RestsOnEdition[] => {
      if ("published" in one) return [{ finding, leg, target: one.target, edition: one.published }];
      return "accepted" in one ? [{ finding, leg, target: one.target, edition: editionOf(one.accepted) }] : [];
    }),
  ),
  ...determinedOnEditions(document),
];

// ---- the signatures ----

/** How a key stands to the team's published ones. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
function standing(key: SshPublicKey | null, taken: KeysTaken | null): SignatureCheck["published"] {
  if (taken === null || key === null) return "not_asked";
  const listed = taken.keys.find((one) => one.key === key);
  if (listed === undefined) return "not_published";
  return listed.revoked ? "revoked" : "published";
}

async function judgeSignatures(
  { manifest, document, documentSha256 }: OpenCaseFile,
  files: Files,
  taken: KeysTaken | null,
): Promise<readonly SignatureCheck[]> {
  type Read = Extract<Judged, { is: "signature" }>;
  const read: { readonly over: SignatureCheck["over"]; readonly found: Read | null }[] = [];
  for (const { over, file, statement, held } of signaturesOf(document, documentSha256)) {
    let found: Read | null = null;
    if (file === null) {
      if (held !== null && statement !== null) found = await judgeSignature(held, statement, manifest.keys);
    } else {
      const at = files.get(caseFilePath(file));
      const text: CaseFileEntry | null = over.signs === "finding" ? { is: "finding", finding: over.finding } : null;
      const textHeld = text === null || files.get(caseFilePath(text))?.state === "held";
      if (at?.state === "held" && textHeld && at.judged?.is === "signature") found = at.judged;
    }
    read.push({ over, found });
  }
  const owner = read.find(({ over }) => over.signs === "case_document")?.found?.key ?? null;
  return read.map(({ over, found }): SignatureCheck => {
    const key = found?.key ?? null;
    const about = { over, key, published: standing(key, taken) };
    if (found === null) return { ...about, state: "not_checked", why: "file_not_held" };
    if (found.fault === "unavailable") return { ...about, state: "not_checked", why: "signatures_not_available" };
    if (found.fault !== null) return { ...about, state: "fails", fault: found.fault };
    // canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
    if (over.signs !== "attestation" && owner !== null && key !== owner)
      return { ...about, state: "fails", fault: "other_key" };
    return { ...about, state: "holds" };
  });
}

function tellSignatures(
  { manifest }: OpenCaseFile,
  signatures: readonly SignatureCheck[],
  taken: KeysTaken | null,
  whose: Whose,
  tell: Tell,
): void {
  for (const one of signatures) {
    const { over, key, published } = one;
    const findings = whose.signed(over);
    if (one.state === "fails") tell({ differs: { code: "signature_fails", over, fault: one.fault } }, findings);
    if (one.state === "not_checked" && one.why === "signatures_not_available")
      tell({ missing: { code: "signature_not_checked", over } }, findings);
    if (one.state !== "holds" || key === null) continue;
    if (published === "not_asked" || (published === "not_published" && over.signs === "attestation"))
      tell({ unconfirmed: { code: "key_not_compared", over } }, findings);
    else if (published === "revoked") tell({ unconfirmed: { code: "key_revoked", over } }, findings);
    else if (published === "not_published") {
      const stranger = { code: "key_not_published", over, key } as const;
      tell(taken?.afterPublication === true ? { differs: stranger } : { missing: stranger }, findings);
    }
  }
  // A key could still be that of a signature whose own could not be read.
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  if (signatures.some(({ key }) => key === null)) return;
  const signing = new Set(signatures.map(({ key }) => key));
  for (const key of manifest.keys) if (!signing.has(key)) tell({ differs: { code: "key_signs_nothing", key } }, []);
}

// ---- the results ----

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
function findingsOf(
  document: CaseDocument,
  ofCase: Said,
  ofFinding: ReadonlyMap<string, Said>,
): readonly FindingCheck[] {
  const { chain, bar } = document;
  const answering = new Map(chain.map(({ inquiry, key }) => [inquiry as string, key]));
  const beneath = new Map(
    chain.map(({ key, legs }) => [
      key,
      [
        ...new Set(
          legs.flatMap(({ target }) => {
            const on = target.kind === "inquiry" ? answering.get(target.inquiry) : undefined;
            return on === undefined ? [] : [on];
          }),
        ),
      ],
    ]),
  );
  const above = new Map<string, string[]>(chain.map(({ key }) => [key, []]));
  for (const [key, on] of beneath) for (const one of on) above.get(one)?.push(key);

  const having = (kind: keyof Said): readonly string[] =>
    chain.map(({ key }) => key).filter((key) => (ofFinding.get(key)?.[kind].length ?? 0) > 0);
  const differing = reachedFrom(having("differs"), above);
  const lacking = reachedFrom(having("missing"), above);
  const unshown = reachedFrom(having("unconfirmed"), above);
  const resultOf = (key: string): FindingResult =>
    ofCase.differs.length > 0 || differing.has(key)
      ? "did_not_recreate"
      : ofCase.missing.length > 0 || lacking.has(key)
        ? "recreated_in_part"
        : "recreated";
  const isUnshown = (key: string): boolean => ofCase.unconfirmed.length > 0 || unshown.has(key);

  const roles = new Map(document.findings.map(({ key, role }) => [key, role]));
  const strengths = strengthsOf(document.method.grading, chainFacts(document));
  return chain.map(({ key, inquiry }) => {
    const { differs, missing, unconfirmed } = ofFinding.get(key) ?? said();
    const role = roles.get(key) ?? "beneath";
    const strength = strengths(key);
    return {
      finding: key,
      inquiry,
      role,
      result: resultOf(key),
      strength,
      bar: role === "relied_on" ? againstBar(bar, strength) : null,
      differs,
      missing,
      unconfirmed: [...ofCase.unconfirmed, ...unconfirmed],
      beneath: (beneath.get(key) ?? [])
        .map((finding) => ({ finding, result: resultOf(finding), unconfirmed: isUnshown(finding) }))
        .filter((one) => one.result !== "recreated" || one.unconfirmed),
    };
  });
}

// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
function calculationOf(calculation: Id<"CALC">, own: Said, ofCase: Said): CalculationCheck {
  const { differs, missing, unconfirmed } = own;
  const says = (code: string): boolean => unconfirmed.some((one) => one.code === code);
  const result: FindingResult =
    differs.length + ofCase.differs.length > 0 || says("calculation_differs_as_stated")
      ? "did_not_recreate"
      : missing.length + ofCase.missing.length > 0 || says("calculation_not_recomputed") || says("binding_not_compared")
        ? "recreated_in_part"
        : "recreated";
  return { calculation, result, differs, missing, unconfirmed };
}

export async function answerOf(
  file: OpenCaseFile,
  { publishedKeys }: CheckOptions,
  done: Done,
  parts: StatedParts,
): Promise<CaseCheck> {
  const { manifest, document } = file;
  const files: Files = new Map(
    manifest.files.flatMap(({ path }, place) => {
      const found = done.files[place];
      return found === undefined ? [] : [[path, found]];
    }),
  );
  const whose = new Whose(document);
  const ofCase = said();
  const ofFinding = new Map(document.chain.map(({ key }) => [key, said()]));
  const ofCalculation = new Map(document.calculations.map(({ calculation }) => [calculation as string, said()]));
  const tell: Tell = (one, findings, calculations = []) => {
    if (findings.length === 0) put(ofCase, one);
    for (const [all, keys] of [
      [ofFinding, findings],
      [ofCalculation, calculations],
    ] as const)
      for (const key of keys) {
        const to = all.get(key);
        if (to !== undefined) put(to, one);
      }
  };

  tellFiles(file, files, whose, tell);
  tellDocument(file, files, whose, tell);
  const rules = tellRules(file, files, parts, whose, tell);
  const signatures = await judgeSignatures(file, files, publishedKeys);
  tellSignatures(file, signatures, publishedKeys, whose, tell);
  for (const [place, { calculation, inputs }] of document.calculations.entries()) {
    const to = (one: One): void => tell(one, whose.calculation(calculation), [calculation]);
    for (const { name: input, readFrom } of inputs)
      if (readFrom.length > 0) to({ unconfirmed: { code: "input_not_compared", calculation, input } });
    const made = done.calculations[place];
    if (made === undefined) continue;
    for (const why of made.parts) to({ differs: { code: "calculation_differs", calculation, why } });
    for (const why of made.asStated) to({ unconfirmed: { code: "calculation_differs_as_stated", calculation, why } });
    if (made.notMade !== null)
      to({ unconfirmed: { code: "calculation_not_recomputed", calculation, why: made.notMade } });
    for (const { sheet, range } of made.uncompared)
      to({ unconfirmed: { code: "binding_not_compared", calculation, sheet, range } });
  }

  return {
    checker: CHECKER_VERSIONS,
    team: document.team.slug,
    case: document.case,
    edition: document.edition,
    document: file.documentSha256,
    manifest: file.manifestSha256,
    signatures,
    differs: ofCase.differs,
    missing: ofCase.missing,
    findings: findingsOf(document, ofCase, ofFinding),
    calculations: document.calculations.map(({ calculation }) =>
      calculationOf(calculation, ofCalculation.get(calculation) ?? said(), ofCase),
    ),
    rules,
    otherCopies: [...files].flatMap(([path, { otherCopies }]) => otherCopies.map((given) => ({ path, given }))),
    restsOn: restsOn(document),
    notJudged: CHECKS.record,
  };
}
