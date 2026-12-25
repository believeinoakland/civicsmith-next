// The case file: its paths, its parts, its manifest, and a manifest against its case.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  CASE_FORMAT,
  CASE_LIMITS,
  type CaseDocument,
  writeCaseDocument,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  type CaseFileEntry,
  caseFilePath,
  checkManifest,
  MANIFEST_PATH,
  type Manifest,
  type ManifestFault,
  type ManifestFile,
  partDigest,
  readCaseFilePath,
  readManifest,
  writeManifest,
} from "../contract.ts";
import {
  calculation,
  caseOf,
  DREDGING,
  digest,
  document,
  everyForm,
  finding,
  input,
  KEY,
  LEASE,
  LEASE_TEXT,
  MINUTES,
  MINUTES_TEXT,
  RATE_FILE,
  RENTS_FILE,
  SHEET,
  SUPPLIED_SHEET,
  workbook,
} from "./support.ts";

const X = digest("x");
const ENTRIES: readonly CaseFileEntry[] = [
  { is: "case_document" },
  { is: "case_signature" },
  { is: "complete_edition" },
  { is: "finding", finding: "lease" },
  { is: "finding_signature", finding: "lease" },
  { is: "original", material: X },
  { is: "extracted_text", material: X },
  { is: "copy", material: X },
  { is: "material_signature", material: X },
  { is: "attestation", material: X, sha256: MINUTES },
  { is: "container", material: X, sha256: MINUTES },
  { is: "calculation_input", sha256: X },
  { is: "workbook", sha256: X },
];

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
test("each entry has one path, which reads back as that entry and no other", () => {
  const paths = ENTRIES.map(caseFilePath);
  assert.equal(new Set(paths).size, ENTRIES.length);
  assert.deepEqual(paths.map(readCaseFilePath), ENTRIES);
  // Written out: a path that moves is a new version of the format.
  assert.deepEqual(paths, [
    "case.md",
    "case.md.sig",
    "complete-edition.html",
    "findings/lease/finding.json",
    "findings/lease/finding.json.sig",
    `materials/${X}/original`,
    `materials/${X}/extracted-text.json`,
    `materials/${X}/copy`,
    `materials/${X}/material.sig`,
    `materials/${X}/attestations/${MINUTES}`,
    `materials/${X}/containers/${MINUTES}`,
    `calculations/inputs/${X}`,
    `calculations/workbooks/${X}`,
  ]);
  assert.equal(readCaseFilePath(MANIFEST_PATH), null);
});

test("a path the format does not have is no entry, and an entry that would leave its folder has no path", () => {
  for (const path of [
    "",
    "/case.md",
    "./case.md",
    "Case.md",
    "findings/lease",
    "findings/../finding.json",
    "findings/Lease/finding.json",
    "findings/lease/finding.json/",
    `materials/${X.toUpperCase()}/original`,
    `materials/${X}/original/more`,
    `materials/${X}/attestations`,
    `materials/${X}/attestations/../x`,
    `calculations/inputs/${X}/${X}`,
    `calculations/${X}`,
    `calculations/toString/${X}`,
    "toString",
  ])
    assert.equal(readCaseFilePath(path), null, path);
  assert.throws(() => caseFilePath({ is: "finding", finding: "../lease" }), TypeError);
  assert.throws(() => caseFilePath({ is: "original", material: "../x" as Sha256Hex }), TypeError);
});

const file = (path: string, sha: Sha256Hex, part = 1, bytes = 10): ManifestFile => ({ path, sha256: sha, bytes, part });

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
test("a part's digest is over its files in path order, whatever order they are given in, and changes with any of them", () => {
  const files = [file("a", X, 1, 3), file("b", MINUTES, 1, 4)];
  const read = partDigest(files);
  assert.equal(read.bytes, 7);
  assert.equal(read.sha256, sha256(`a ${X} 3\nb ${MINUTES} 4\n`));
  assert.deepEqual(partDigest([...files].reverse()), read);
  for (const other of [
    [files[0]],
    [files[0], file("b", X, 1, 4)],
    [files[0], file("c", MINUTES, 1, 4)],
    [files[0], file("b", MINUTES, 1, 5)],
  ])
    assert.notEqual(partDigest(other as ManifestFile[]).sha256, read.sha256);
});

/** The manifest of a case that lists these files, its parts as they come to. */
function manifestOf(doc: CaseDocument, files: readonly ManifestFile[], over: Partial<Manifest> = {}): Manifest {
  const parts = Math.max(1, ...files.map(({ part }) => part));
  return {
    format: CASE_FORMAT,
    team: doc.team.slug,
    displayName: "Harbor Watch",
    case: doc.case,
    edition: doc.edition,
    document: sha256(writeCaseDocument(doc)),
    keys: [KEY],
    parts: Array.from({ length: parts }, (_, place) => partDigest(files.filter(({ part }) => part === place + 1))),
    files,
    ...over,
  };
}
const inPathOrder = (files: readonly ManifestFile[]): readonly ManifestFile[] =>
  [...files].sort((a, b) => (a.path < b.path ? -1 : 1));
const at = (entry: CaseFileEntry, sha: Sha256Hex = digest("any bytes"), part = 1): ManifestFile =>
  file(caseFilePath(entry), sha, part);

/** The files of `caseOf()` and any more. */
function filesOf(doc: CaseDocument, ...more: ManifestFile[]): readonly ManifestFile[] {
  return inPathOrder([
    at({ is: "case_document" }, sha256(writeCaseDocument(doc))),
    at({ is: "case_signature" }),
    at({ is: "complete_edition" }),
    ...doc.chain.flatMap((one) => [
      at({ is: "finding", finding: one.key }, sha256(writeFinding(one, doc.format))),
      at({ is: "finding_signature", finding: one.key }),
    ]),
    ...doc.materials.map(({ sha256: material }) => at({ is: "material_signature", material })),
    at({ is: "original", material: MINUTES }, MINUTES),
    at({ is: "extracted_text", material: MINUTES }, MINUTES_TEXT),
    at({ is: "original", material: LEASE }, LEASE),
    at({ is: "extracted_text", material: LEASE }, LEASE_TEXT),
    ...more,
  ]);
}
const faults = (
  doc: CaseDocument,
  files: readonly ManifestFile[],
  over: Partial<Manifest> = {},
): readonly ManifestFault[] => checkManifest(manifestOf(doc, files, over), doc, sha256(writeCaseDocument(doc)));

test("a manifest is read back as it was written, with the name the team goes by or none", () => {
  const doc = caseOf();
  for (const displayName of ["Harbor Watch", null]) {
    const manifest = manifestOf(doc, filesOf(doc), { displayName });
    assert.deepEqual(readManifest(writeManifest(manifest)), { ok: true, value: manifest });
    // Nobody signed it, so it is held against nothing.
    assert.deepEqual(checkManifest(manifest, doc, sha256(writeCaseDocument(doc))), []);
  }
});

test("a text that is no manifest of this format is refused, by the format it names, the bound it is past or its first unsound field", () => {
  const doc = caseOf();
  const manifest = manifestOf(doc, filesOf(doc));
  const refusal = (text: string) => {
    const read = readManifest(text);
    if (read.ok) assert.fail("it was read");
    return [read.code, read.at];
  };
  const changed = (over: object) => refusal(writeManifest({ ...manifest, ...over } as Manifest));
  assert.deepEqual(changed({ format: "civicsmith-case/9" }), ["case_format_unknown", "civicsmith-case/9"]);
  for (const text of ["", "{", "[]", "{}", "null", '"civicsmith-case/1"'])
    assert.deepEqual(refusal(text), ["case_format_unknown", null]);

  assert.deepEqual(refusal(" ".repeat(CASE_LIMITS.documentBytes + 1)), ["case_too_large", "documentBytes"]);
  assert.deepEqual(refusal("[".repeat(CASE_LIMITS.nesting + 1)), ["case_too_large", "nesting"]);
  assert.deepEqual(changed({ files: Array(CASE_LIMITS.manifestFiles + 1).fill(0) }), [
    "case_too_large",
    "manifestFiles",
  ]);

  const [first] = manifest.files;
  for (const [over, path] of [
    [{ team: "Harbor Watch" }, "team"],
    [{ displayName: 7 }, "displayName"],
    [{ case: "INQ-2026-0001-x" }, "case"],
    [{ edition: 0 }, "edition"],
    [{ document: "x" }, "document"],
    [{ keys: [] }, "keys"],
    [{ keys: [`ssh-ed25519 ${KEY}`] }, "keys[0]"],
    [{ parts: [] }, "parts"],
    [{ parts: [{ sha256: X, bytes: -1 }] }, "parts[0].bytes"],
    [{ files: [{ ...first, part: 0 }] }, "files[0].part"],
    [{ files: [{ ...first, kind: "x" }] }, "files[0].kind"],
    [{ signer: "x" }, "signer"],
  ] as const)
    assert.deepEqual(changed(over), ["manifest_malformed", path]);
  // Another spelling of the same manifest is not the text its parts carry.
  assert.deepEqual(refusal(JSON.stringify(manifest, null, 1)), ["manifest_malformed", null]);
});

// canon:fp4kz9 — What the case file holds
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
test("a manifest that lists what its case rests on and nothing else has no fault, in one part or several", () => {
  const doc = caseOf();
  assert.deepEqual(faults(doc, filesOf(doc)), []);
  assert.deepEqual(
    faults(
      doc,
      filesOf(doc).map((one, place) => ({ ...one, part: (place % 3) + 1 })),
    ),
    [],
  );
  for (const one of filesOf(doc))
    assert.deepEqual(
      faults(
        doc,
        filesOf(doc).filter((other) => other.path !== one.path),
      ),
      [{ code: "file_missing", path: one.path }],
    );
});

test("what each document, attestation and calculation of a case needs is what the way it travels says", () => {
  const doc = everyForm();
  const [, , memo, photo, supplied] = doc.materials;
  assert.ok(memo && photo && supplied);
  const more = [
    // It held nothing to clean, so its own file stands as its copy.
    at({ is: "copy", material: memo.sha256 }, memo.sha256),
    at({ is: "attestation", material: memo.sha256, sha256: digest("token") }, digest("token")),
    at({ is: "copy", material: photo.sha256 }, digest("photo copy")),
    at({ is: "copy", material: supplied.sha256 }, digest("cleaned copy")),
    ...[digest(RENTS_FILE), digest(RATE_FILE), digest("readings")].map((one) =>
      at({ is: "calculation_input", sha256: one }, one),
    ),
    ...[SHEET, digest("another cleaned workbook")].map((one) => at({ is: "workbook", sha256: one }, one)),
  ];
  assert.deepEqual(faults(doc, filesOf(doc, ...more)), []);
  const boxed = caseOf();
  const [minutes, ...others] = boxed.materials;
  const held = {
    ...boxed,
    materials: [{ ...minutes, travels: { as: "whole", container: X } }, ...others],
  } as CaseDocument;
  assert.deepEqual(faults(held, filesOf(held, at({ is: "container", material: MINUTES, sha256: X }, X))), []);
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
test("every document, observation and question of the chain is carried with its signature, however it travels and whoever's finding it is", () => {
  const doc = everyForm();
  const paths = faults(doc, []).flatMap(({ code, path }) => (code === "file_missing" ? [path] : []));
  for (const { sha256: material } of doc.materials)
    assert.ok(paths.includes(caseFilePath({ is: "material_signature", material })), material);
  const beneath = caseOf({ chain: [finding(), { ...finding(), key: "beneath", inquiry: DREDGING }] });
  assert.deepEqual(
    beneath.findings.map(({ key }) => key),
    ["lease"],
  );
  assert.deepEqual(faults(beneath, filesOf(beneath)), []);
  for (const is of ["finding", "finding_signature"] as const) {
    const path = caseFilePath({ is, finding: "beneath" });
    const without = filesOf(beneath).filter((one) => one.path !== path);
    assert.deepEqual(faults(beneath, without), [{ code: "file_missing", path }]);
  }
  // The text of a question the case only rests on is the one its chain gives.
  const path = caseFilePath({ is: "finding", finding: "beneath" });
  const other = filesOf(beneath).map((one) => (one.path === path ? { ...one, sha256: X } : one));
  assert.deepEqual(faults(beneath, other), [{ code: "file_differs", path }]);
});

// canon:fp4kz9 — What the case file holds
test("the readings of a recipe's identifiers are carried where every input is, and stay out with any that is not", () => {
  const readings = digest("readings");
  const settings = { calendar: null, identifiers: [{ space: "parcel", version: "v1", sha256: readings }] };
  const file = at({ is: "calculation_input", sha256: readings }, readings);
  const rents = at({ is: "calculation_input", sha256: digest(RENTS_FILE) }, digest(RENTS_FILE));
  const whole = caseOf({ calculations: [calculation({ settings })] });
  assert.deepEqual(faults(whole, filesOf(whole, rents, file)), []);
  assert.deepEqual(faults(whole, filesOf(whole, rents)), [{ code: "file_missing", path: file.path }]);
  const inputs = [input({ carried: { notCarried: X } })];
  const unread = { ...settings, identifiers: settings.identifiers.map((one) => ({ ...one, sha256: null })) };
  // Whether or not the case still states their digest, which it is not to.
  for (const kept of [settings, unread].map((one) =>
    caseOf({ calculations: [calculation({ settings: one, inputs })] }),
  )) {
    assert.deepEqual(faults(kept, filesOf(kept)), []);
    assert.deepEqual(faults(kept, filesOf(kept, file)), [{ code: "file_unexplained", path: file.path }]);
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a workbook is carried as its cleaned copy, and as it was supplied under no path", () => {
  const doc = caseOf({ calculations: [workbook()] });
  const inputs = [digest(RENTS_FILE), digest(RATE_FILE)].map((one) =>
    at({ is: "calculation_input", sha256: one }, one),
  );
  const copy = at({ is: "workbook", sha256: SHEET }, SHEET);
  assert.deepEqual(faults(doc, filesOf(doc, ...inputs, copy)), []);
  assert.deepEqual(faults(doc, filesOf(doc, ...inputs)), [{ code: "file_missing", path: copy.path }]);
  for (const entry of [
    { is: "workbook", sha256: SUPPLIED_SHEET },
    { is: "calculation_input", sha256: SUPPLIED_SHEET },
  ] as const) {
    const supplied = at(entry, SUPPLIED_SHEET);
    assert.deepEqual(faults(doc, filesOf(doc, ...inputs, copy, supplied)), [
      { code: "original_listed", path: supplied.path },
    ]);
  }
  // Listed besides as a document that is carried whole, it is no less the workbook.
  const sheet = document(SUPPLIED_SHEET, "INFO-2026-0009-sheet");
  const listed = caseOf({ calculations: [workbook()], materials: [...caseOf().materials, sheet] });
  const original = at({ is: "original", material: SUPPLIED_SHEET }, SUPPLIED_SHEET);
  assert.deepEqual(faults(listed, filesOf(listed, ...inputs, copy, original)), [
    { code: "original_listed", path: original.path },
  ]);
});

// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
test("a standard whose text is not included has its signature in the case file and neither its original nor its text", () => {
  const text = digest("its text");
  const code = document(X, "INFO-2026-0009-code", {
    text,
    travels: { as: "passages_only", citedAs: "Code 1", access: "paywalled", howToRead: "Buy it" },
  });
  const doc = caseOf({ materials: [...caseOf().materials, code] });
  assert.deepEqual(faults(doc, filesOf(doc)), []);
  for (const hidden of [
    at({ is: "original", material: X }, X),
    at({ is: "extracted_text", material: X }, text),
    at({ is: "attestation", material: MINUTES, sha256: X }, X),
  ])
    assert.deepEqual(faults(doc, filesOf(doc, hidden)), [{ code: "original_listed", path: hidden.path }]);
});

test("a manifest of another case, edition, team or signed text is said to be another's", () => {
  const doc = caseOf();
  for (const over of [{ case: "CASE-2026-0002-x" }, { edition: 2 }, { team: "pier-watch" }, { document: X }])
    assert.deepEqual(faults(doc, filesOf(doc), over as Partial<Manifest>), [
      { code: "manifest_other_case", path: null },
    ]);
});

test("a path the format lacks, one listed twice and one out of order are refused", () => {
  const doc = caseOf();
  const files = filesOf(doc);
  const [first, second, ...rest] = files as [ManifestFile, ManifestFile, ...ManifestFile[]];
  assert.deepEqual(faults(doc, [first, second, second, ...rest]), [{ code: "path_refused", path: second.path }]);
  assert.deepEqual(faults(doc, [second, first, ...rest]), [{ code: "path_refused", path: first.path }]);
  for (const path of ["zebra", "../case.md", MANIFEST_PATH])
    assert.deepEqual(faults(doc, inPathOrder([...files, file(path, X)])), [{ code: "path_refused", path }]);
});

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
test("a part whose digest or size is not its files', and a file in a part not listed, differ", () => {
  const doc = caseOf();
  const files = filesOf(doc);
  const { parts } = manifestOf(doc, files);
  const [part] = parts;
  assert.ok(part);
  assert.deepEqual(faults(doc, files, { parts: [{ ...part, bytes: part.bytes + 1 }] }), [
    { code: "part_differs", path: null },
  ]);
  assert.deepEqual(faults(doc, files, { parts: [{ ...part, sha256: X }] }), [{ code: "part_differs", path: null }]);
  // A part that holds nothing is no part of the file, whether or not its digest is that of nothing.
  assert.deepEqual(faults(doc, files, { parts: [part, partDigest([])] }), [{ code: "part_differs", path: null }]);
  const last = files.at(-1) as ManifestFile;
  const moved = [...files.slice(0, -1), { ...last, part: 2 }];
  assert.deepEqual(faults(doc, moved, { parts: [partDigest(files.slice(0, -1))] }), [
    { code: "part_differs", path: last.path },
  ]);
});

test("a file with another digest than the case states, and one the case gives no reason for, are each named", () => {
  const doc = caseOf();
  for (const entry of [
    { is: "case_document" },
    { is: "finding", finding: "lease" },
    { is: "original", material: MINUTES },
    { is: "extracted_text", material: MINUTES },
  ] as const) {
    const path = caseFilePath(entry);
    assert.deepEqual(
      faults(
        doc,
        filesOf(doc).map((one) => (one.path === path ? { ...one, sha256: X } : one)),
      ),
      [{ code: "file_differs", path }],
    );
  }
  for (const entry of [
    { is: "finding", finding: "other" },
    { is: "original", material: X },
    { is: "copy", material: MINUTES },
    { is: "extracted_text", material: X },
    { is: "calculation_input", sha256: X },
  ] as const)
    assert.deepEqual(faults(doc, filesOf(doc, at(entry, X))), [
      { code: "file_unexplained", path: caseFilePath(entry) },
    ]);
});

// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
test("the original of what travels as its fingerprint, or its text, is found under whatever path it is listed", () => {
  const text = digest("its text");
  const kept = document(X, "INFO-2026-0009-letter", { text, travels: { as: "fingerprint" } });
  const materials = [...caseOf().materials, kept];
  // What is said not to be carried is not needed, and may not be listed.
  const named = caseOf({
    materials,
    calculations: [calculation({ inputs: [input({ name: "a", readFrom: [X], carried: { notCarried: X } })] })],
  });
  assert.deepEqual(faults(named, filesOf(named)), []);
  const carried = caseOf({
    materials,
    calculations: [
      calculation({
        inputs: [input({ name: "a", sha256: X }), input({ name: "b", sha256: text })],
      }),
    ],
  });
  const inputs = [X, text].map((one) => at({ is: "calculation_input", sha256: one }, one));
  const listed = inPathOrder(inputs).map(({ path }) => ({ code: "original_listed", path }));
  for (const doc of [named, carried]) assert.deepEqual(faults(doc, filesOf(doc, ...inputs)), listed);
  for (const entry of [
    { is: "original", material: X },
    { is: "extracted_text", material: X },
  ] as const)
    assert.deepEqual(faults(named, filesOf(named, at(entry))), [
      { code: "original_listed", path: caseFilePath(entry) },
    ]);
  // A text that something carried whole has too, or is, is that thing's own.
  for (const own of [MINUTES, MINUTES_TEXT]) {
    const shared = { ...named, calculations: [], materials: [...caseOf().materials, { ...kept, text: own }] };
    assert.deepEqual(faults(shared, filesOf(shared)), []);
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("the original of what travels as a copy, or its text, is found under whatever path it is listed", () => {
  const original = digest("an original");
  const text = digest("its text");
  const copy = digest("its copy");
  const doc = caseOf({
    materials: [
      ...caseOf().materials,
      document(original, "INFO-2026-0009-letter", {
        is: "member_document",
        text,
        travels: { as: "cleaned_copy", copy, nothingToClean: false },
      }),
    ],
    calculations: [calculation({ inputs: [input({ name: "a", sha256: original })] })],
  });
  const own = at({ is: "copy", material: original }, copy);
  const taken = at({ is: "calculation_input", sha256: original }, original);
  assert.deepEqual(faults(doc, filesOf(doc, own, taken)), [{ code: "original_listed", path: taken.path }]);

  const plain = { ...doc, calculations: [] };
  assert.deepEqual(faults(plain, filesOf(plain, own)), []);
  for (const hidden of [
    at({ is: "original", material: original }, original),
    at({ is: "original", material: original }, X),
    at({ is: "extracted_text", material: original }, text),
    at({ is: "container", material: original, sha256: X }, X),
    at({ is: "attestation", material: MINUTES, sha256: text }, text),
    at({ is: "container", material: MINUTES, sha256: original }, original),
  ])
    assert.deepEqual(
      faults(plain, filesOf(plain, own, hidden)),
      [{ code: "original_listed", path: hidden.path }],
      hidden.path,
    );
  // The original put in the copy's own place is no copy.
  const same = {
    ...plain,
    materials: plain.materials.map((one) =>
      one.sha256 === original
        ? { ...one, travels: { as: "cleaned_copy", copy: original, nothingToClean: false } }
        : one,
    ),
  } as CaseDocument;
  const inPlace = at({ is: "copy", material: original }, original);
  assert.deepEqual(faults(same, filesOf(same, inPlace)), [{ code: "original_listed", path: inPlace.path }]);
  // But one that held nothing to clean is its own copy, at the copy's path alone.
  const clean = {
    ...plain,
    materials: plain.materials.map((one) =>
      one.sha256 === original ? { ...one, travels: { as: "cleaned_copy", copy: original, nothingToClean: true } } : one,
    ),
  } as CaseDocument;
  assert.deepEqual(faults(clean, filesOf(clean, inPlace)), []);
  const asOriginal = at({ is: "original", material: original }, original);
  assert.deepEqual(faults(clean, filesOf(clean, inPlace, asOriginal)), [
    { code: "original_listed", path: asOriginal.path },
  ]);
  // Two documents may have one text, and the one carried whole carries it as its own.
  const shared = {
    ...plain,
    materials: plain.materials.map((one) => (one.sha256 === original ? { ...one, text: MINUTES_TEXT } : one)),
  } as CaseDocument;
  assert.deepEqual(faults(shared, filesOf(shared, own)), []);
});
