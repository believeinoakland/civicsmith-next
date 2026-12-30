// A copy in which something of a person is covered: its form, what the case says of it, and that nothing the case holds
// lets what is covered be found by trying.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { CASE_FORMAT, type CaseDocument, writeCaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import {
  type CaseLeg,
  type Material,
  type OriginalSecret,
  sealedFingerprint,
  type Travels,
} from "@civicsmith/slice-case-facts";
import {
  type CaseFileEntry,
  caseFilePath,
  checkManifest,
  checkPassage,
  type DocumentCheck,
  partDigest,
  writeExtractedText,
} from "../contract.ts";
import {
  calculation,
  caseOf,
  contentLeg,
  digest,
  document,
  extent,
  extract,
  faultsOf,
  finding,
  input,
  KEY,
  MINUTES,
  passage,
  REGISTER,
  REGISTER_ID,
  ROW,
  register,
  rowPassage,
  workbook,
} from "./support.ts";

const SECRET = "5e".repeat(32) as OriginalSecret;
const letter = (house: number): string =>
  `Ann Lee lives at ${house} Quay Street, Oakland 94607.\n\nShe signed the lease.\n`;
const ORIGINAL = digest(letter(12));
const SEALED = sealedFingerprint(ORIGINAL, SECRET);
const COPY = letter(12).replace("12 Quay Street", "█████");
const [first = "", second = ""] = COPY.trim().split("\n\n");
const at = (para: number) => extent({ kind: "doc-para", ref: `¶${para + 1}`, para });
const TEXT = writeExtractedText([
  { extent: at(0), text: first },
  { extent: at(1), text: second },
]);
const covered = { as: "covered_copy", copy: digest(COPY), covered: ["home_address"], leftOut: [] } as const;
const ID = "INFO-2026-0009-letter";
const LETTER = document(SEALED, ID, { travels: covered, text: digest(TEXT), sealed: true });
const quoting = passage(SEALED, "She signed the lease.", { extent: at(1) });
/** A case that rests on the letter too, as it is given. */
const resting = (over: object = {}): CaseDocument => {
  const chain = [finding({ legs: [...finding().legs, contentLeg(SEALED, ID, "", { passages: [quoting] })] })];
  return caseOf({ chain, materials: [...caseOf().materials, { ...LETTER, ...over } as Material] });
};
const faults = (check: DocumentCheck, over: object) => faultsOf(resting(over), check).length;

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("the original can't be found by trying house numbers against anything the case holds", () => {
  const doc = resting();
  const text = writeCaseDocument(doc);
  const file = [text, TEXT, COPY, ...doc.chain.map((one) => writeFinding(one, doc.format))].join("\n");
  const stated = new Set(file.match(/[0-9a-f]{64}/g));
  assert.ok(stated.has(SEALED));
  for (let house = 1; house < 100; house++) {
    const tried = digest(letter(house));
    assert.equal(stated.has(tried), false);
    // Nor by an address made from it, as the case makes its own.
    for (const para of [0, 1]) assert.equal(stated.has(passage(tried, "", { extent: at(para) }).address), false);
  }
});

// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("a list of private persons that wasn't public is named whole beside other evidence, and nothing more is told of it", () => {
  const { address } = passage(SEALED, "", { extent: extent({ kind: "document", ref: "document" }) });
  const named = contentLeg(SEALED, ID, "", { passages: [] });
  const list = { ...LETTER, text: null, travels: { as: "private_list" } } as Material;
  const naming = (over: Partial<CaseDocument> = {}, legs = finding().legs, place = address): CaseDocument =>
    caseOf({
      chain: [finding({ legs: [...legs, { ...named, target: { ...named.target, address: place } } as CaseLeg] })],
      materials: [...caseOf().materials, list],
      ...over,
    });
  const told = (doc: CaseDocument) => faultsOf(doc, "private_list_told").length;
  assert.equal(told(naming()), 0);
  // A photographed one is no other.
  const pictured = { ...list, is: "photo" } as Material;
  assert.equal(told(naming({ materials: [...caseOf().materials, pictured] })), 0);
  for (const check of ["passage_misstated", "original_carried", "original_fingerprint_told"] as const)
    assert.deepEqual(faultsOf(naming(), check), [], check);
  // The address of a place in it could be found by trying words.
  assert.equal(told(naming({}, finding().legs, quoting.address)), 1);
  assert.equal(told({ ...resting(), materials: [...caseOf().materials, list] }), 1);
  assert.equal(told(naming({}, [])), 1);
  const table = calculation({ inputs: [{ ...input(), readFrom: [SEALED] } as never] });
  assert.equal(told(naming({ calculations: [table] })), 1);
  assert.equal(
    faultsOf(
      naming({ materials: [...caseOf().materials, { ...list, sealed: false } as Material] }),
      "original_fingerprint_told",
    ).length,
    1,
  );
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("a relied-on document may travel as a covered copy with the copy's own text, in which a quotation is found", () => {
  const doc = resting();
  for (const check of [
    "material_not_presentable",
    "original_carried",
    "original_fingerprint_told",
    "cover_unexplained",
    "passage_misstated",
  ] as const)
    assert.deepEqual(faultsOf(doc, check), [], check);
  assert.deepEqual(checkPassage(quoting, TEXT), { ok: true, value: true });
  const hidden = checkPassage(passage(SEALED, "12 Quay Street", { extent: at(0) }), TEXT);
  assert.equal(hidden.ok ? null : hidden.code, "passage_not_found");
  // It need state no text, and a member's document may be covered as well as cleaned.
  assert.equal(faults("material_not_presentable", { text: null }), 0);
  assert.equal(faults("original_carried", { is: "member_document" }), 0);
  // A photo has its own form, and nothing covered is no cover.
  assert.equal(faults("original_carried", { is: "photo" }), 1);
  assert.equal(faults("material_not_presentable", { is: "observation" }), 1);
  assert.equal(faults("original_fingerprint_told", { sealed: false }), 1);
});

test("a covered copy is neither the original nor a file the case carries whole as something else", () => {
  const copied = (copy: Sha256Hex) => faults("original_carried", { travels: { ...covered, copy } });
  assert.equal(copied(covered.copy), 0);
  assert.equal(copied(SEALED), 1);
  assert.equal(copied(MINUTES), 1);
  const photo = { as: "photo_copy", copy: SEALED, pixels: digest("q"), covered: true } as const;
  assert.equal(faults("original_carried", { is: "photo", travels: photo, text: null }), 1);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a table the case leaves out for a covered copy is told by no workbook, and one it carries is left to the record", () => {
  const rate = input({ name: "rate", is: "figure" });
  const over = (rents: Parameters<typeof input>[0]) =>
    faultsOf({ ...resting(), calculations: [workbook({ inputs: [input(rents), rate] })] }, "original_carried");
  const told = { material: SEALED, calculation: workbook().calculation };
  assert.deepEqual(over({ readFrom: [SEALED], carried: { notCarried: SEALED } }), [told]);
  assert.deepEqual(over({ readFrom: [SEALED] }), []);
  assert.deepEqual(over({ readFrom: [MINUTES, SEALED] }), []);
});

test("a fingerprint is sealed where a copy travels that is another file than the original, or a photo alone", () => {
  const sha = SEALED;
  const forms: readonly (readonly [string, Travels, boolean | null])[] = [
    ["document", { as: "whole", container: null }, false],
    ["document", covered, true],
    ["photo", { as: "photo_copy", copy: digest("p"), pixels: digest("q"), covered: false }, true],
    ["member_document", { as: "cleaned_copy", copy: digest("c"), nothingToClean: false }, true],
    ["member_document", { as: "cleaned_copy", copy: sha, nothingToClean: true }, false],
    ["document", { as: "fingerprint" }, null],
    ["photo", { as: "fingerprint" }, true],
    ["document", { as: "register_extract", rows: [] }, false],
  ];
  for (const [is, travels, wanted] of forms)
    for (const sealed of [true, false])
      assert.equal(
        faults("original_fingerprint_told", { is, travels, sealed, text: null }),
        wanted === null || wanted === sealed ? 0 : 1,
        `${travels.as} ${sealed}`,
      );
});

test("a cover says what it covers, each thing once", () => {
  const unsound = [
    { ...covered, covered: [] },
    { ...covered, covered: ["home_address", "home_address"] },
    { ...covered, leftOut: ["links", "links"] },
  ];
  for (const travels of unsound) assert.equal(faults("cover_unexplained", { travels }), 1, JSON.stringify(travels));
  const sound = { ...covered, covered: ["phone_number"], leftOut: ["links", "fonts"] };
  assert.equal(faults("cover_unexplained", { travels: sound }), 0);
});

// canon:fp4kz9 — What the case file holds
test("the case file carries the covered copy and its own text, and never the original under any path of its document", () => {
  const listed = (more: readonly (readonly [CaseFileEntry, Sha256Hex])[], doc = resting()) => {
    const files = more
      .map(([entry, sha]) => ({ path: caseFilePath(entry), sha256: sha, bytes: 1, part: 1 }))
      .sort((a, b) => (a.path < b.path ? -1 : 1));
    const manifest = {
      format: CASE_FORMAT,
      team: doc.team.slug,
      displayName: null,
      case: doc.case,
      edition: doc.edition,
      document: sha256(writeCaseDocument(doc)),
      keys: [KEY],
      parts: [partDigest(files)],
      files,
    };
    const ours = checkManifest(manifest, doc, manifest.document).filter(({ path }) => path?.includes(SEALED));
    return ours.map(({ code, path }) => [code, path?.split("/").at(-1)]);
  };
  const material = SEALED;
  const whole: readonly (readonly [CaseFileEntry, Sha256Hex])[] = [
    [{ is: "copy", material }, covered.copy],
    [{ is: "extracted_text", material }, digest(TEXT)],
    [{ is: "material_signature", material }, digest("a signature")],
  ];
  assert.deepEqual(listed(whole), []);
  assert.deepEqual(listed(whole.slice(1)), [["file_missing", "copy"]]);
  assert.deepEqual(listed([...whole, [{ is: "original", material }, ORIGINAL]]), [["original_listed", "original"]]);
  const other = whole.map(([entry, sha]) => [entry, entry.is === "extracted_text" ? digest("x") : sha] as const);
  assert.deepEqual(listed(other), [["file_differs", "extracted-text.json"]]);
  // A text where none is stated could only be the original's, and so could a container.
  assert.deepEqual(listed(whole, resting({ text: null })), [["original_listed", "extracted-text.json"]]);
  const boxed = listed([...whole, [{ is: "container", material, sha256: ORIGINAL }, ORIGINAL]]);
  assert.deepEqual(
    boxed.map(([code]) => code),
    ["original_listed"],
  );
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("neither digest nor size of an answer that lost something as it came is stated, shown or not, and any other file's are until its document is expunged", () => {
  const { file } = extract();
  const stands = (over: object, quoted = ROW) => {
    const rows = [{ ...extract(), ...over }];
    const cited = contentLeg(REGISTER, REGISTER_ID, ROW, { passages: [rowPassage(quoted)] });
    const doc = caseOf({
      chain: [finding({ legs: [...finding().legs, cited] })],
      materials: [...caseOf().materials, register(...rows)],
    });
    return faultsOf(doc, "extract_differs").length === 0;
  };
  const answer = { ...file, of: "answer" } as const;
  const leftOut = ["Street"];
  assert.equal(stands({ file: answer, leftOut }), false);
  assert.equal(stands({ file: { ...answer, sha256: null, bytes: null }, leftOut }), true);
  assert.equal(stands({ file: { ...answer, sha256: null }, leftOut }), false);
  assert.equal(stands({ file: { ...file, of: "file", bytes: null }, leftOut }), false);
  assert.equal(stands({ file: { ...file, of: "file", sha256: null }, leftOut }), false);
  assert.equal(stands({ file: { ...file, of: "file" }, leftOut }), true);
  // Neither is stated of a file whose document was expunged, nor its address.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  const gone = { ...file, of: "file", sha256: null, bytes: null };
  assert.equal(stands({ file: gone, leftOut }), false);
  assert.equal(stands({ file: { ...gone, origin: { ...file.origin, address: null } }, leftOut }), true);
  // What was left out may stand in another row of the answer, or in part of a cell, which a mark then tells.
  const unstated = { ...answer, sha256: null, bytes: null };
  const note = (written: string) => ({ cells: [{ heading: "note", written }], leftOut: [] });
  const [whole, marked] = ["Paid in March", "Call [telephone number left out] after six"];
  assert.equal(stands({ file: unstated, ...note(whole) }, whole), true);
  assert.equal(stands({ file: answer, ...note(whole) }, whole), true);
  assert.equal(stands({ file: unstated, ...note(marked) }, marked), true);
  assert.equal(stands({ file: answer, ...note(marked) }, marked), false);
});
