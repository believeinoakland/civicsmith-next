// A copy in which something of a person is covered: its form, what the case says of it, and that nothing the case holds
// lets what is covered be found by trying.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseFileEntry,
  caseFilePath,
  checkManifest,
  checkPassage,
  type DocumentCheck,
  fixedWords,
  type LeftOutOfCopy,
  type Material,
  type OriginalSecret,
  partDigest,
  readCaseDocument,
  sealedFingerprint,
  sealedOriginal,
  type Travels,
  writeCaseDocument,
  writeExtractedText,
  writeFinding,
} from "../contract.ts";
import {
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
  said,
  workbook,
} from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const opening = (key: keyof typeof words): string => words[key].split("{")[0] as string;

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
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("the original can't be found by trying house numbers against anything the case holds, and the team can show it", () => {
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
  // Whoever is given the original and the secret makes the fingerprint again with ordinary tools.
  const [name, secret, original] = sealedOriginal(ORIGINAL, SECRET).split("\n");
  assert.deepEqual([name, secret, original], ["civicsmith-original/1", SECRET, ORIGINAL]);
  const again = createHash("sha256").update(`civicsmith-original/1\n${SECRET}\n${ORIGINAL}\n`).digest("hex");
  assert.equal(again, SEALED);
  assert.notEqual(sealedFingerprint(ORIGINAL, "6e".repeat(32) as OriginalSecret), SEALED);
  assert.throws(() => sealedFingerprint(ORIGINAL, "a secret" as OriginalSecret), TypeError);
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
test("a relied-on document may travel as a covered copy with the copy's own text, in which a quotation is found", () => {
  const doc = resting();
  const read = readCaseDocument(writeCaseDocument(doc));
  assert.ok(read.ok);
  assert.deepEqual(read.value, doc);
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

test("a cover says what it covers, each thing once, and what is left visible says why, in what the case carries", () => {
  const reason = "Whether she lives in the district is the question";
  const visible = [{ what: "home_address", reason }];
  const unsound = [
    { travels: { ...covered, covered: [] } },
    { travels: { ...covered, covered: ["home_address", "home_address"] } },
    { travels: { ...covered, leftOut: ["links", "links"] } },
    { leftVisible: [{ what: "home_address", reason: " " }] },
    { travels: { as: "fingerprint" }, text: null, leftVisible: visible },
    {
      is: "photo",
      travels: { as: "photo_copy", copy: digest("p"), pixels: digest("q"), covered: true },
      text: null,
      leftVisible: visible,
    },
  ];
  for (const over of unsound) assert.equal(faults("cover_unexplained", over), 1, JSON.stringify(over));
  const both = {
    travels: { ...covered, covered: ["phone_number"], leftOut: ["links", "fonts"] },
    leftVisible: visible,
  };
  assert.equal(faults("cover_unexplained", both), 0);
  const page = writeCaseDocument(resting(both));
  for (const key of [
    "travels.covered_copy",
    "copy.covered.phone_number",
    "copy.left_out",
    "copy.own_text",
    "copy.left_visible.home_address",
    "label.fingerprint_sealed",
  ] as const)
    assert.ok(page.includes(opening(key)), key);
  assert.ok(page.includes(reason));
  assert.equal(page.includes(opening("copy.covered.home_address")), false);
  assert.ok(page.includes(`${words["copy.left_out.links"]}; ${words["copy.left_out.fonts"]}`));
  // A sentence may say what the reason says, by the document it cites.
  const cites = [{ to: "material", material: SEALED }] as const;
  const account = [said("The case turns on “Whether she lives in the district is the question”.", { cites })];
  assert.deepEqual(faultsOf(caseOf({ ...resting(both), account }), "sentence_fact_not_cited"), []);
  const written = writeCaseDocument(resting(both));
  // No number is left visible, whatever the reason.
  const number = readCaseDocument(written.replace('"what":"home_address"', '"what":"phone_number"'));
  assert.ok(!number.ok && number.code === "case_malformed");
  assert.match(String(number.at), /leftVisible/);
  for (const [one, wrong] of [
    ["phone_number", "shoe_size"],
    ["links", "the dog"],
  ]) {
    const read = readCaseDocument(written.replaceAll(`"${one}"`, `"${wrong}"`));
    assert.equal(read.ok ? null : read.code, "case_malformed");
  }
});

test("each thing a copy may leave out besides is read back, and told in words of its own", () => {
  const parts: Readonly<Record<LeftOutOfCopy, true>> = {
    earlier_versions: true,
    file_details: true,
    program_data: true,
    attached_files: true,
    active_content: true,
    signatures: true,
    thumbnails: true,
    text_descriptions: true,
    drawings: true,
    notes: true,
    links: true,
    tracked_changes: true,
    chart_values: true,
    fonts: true,
    hidden_words: true,
  };
  const leftOut = Object.keys(parts) as LeftOutOfCopy[];
  const page = writeCaseDocument(resting({ travels: { ...covered, leftOut } }));
  assert.ok(readCaseDocument(page).ok);
  const told = leftOut.map((one) => words[`copy.left_out.${one}`]);
  assert.ok(page.includes(told.join("; ")));
  assert.equal(new Set(told).size, leftOut.length);
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
test("the page is told what its fingerprints are of, and whether the copy's text is there", () => {
  const page = writeCaseDocument(resting());
  const says = (over: object, key: keyof typeof words): boolean =>
    writeCaseDocument(resting(over)).includes(opening(key));
  assert.ok(page.includes(words["copy.own_text"]) && !page.includes(words["copy.no_text"]));
  assert.ok(says({ text: null }, "copy.no_text") && !says({ text: null }, "copy.own_text"));
  // Where no copy is in the case, none is spoken of, and a file fetched is said not to match.
  const alone = writeCaseDocument(resting({ travels: { as: "fingerprint" }, text: null }));
  const after = (key: "label.fingerprint_sealed" | "label.fingerprint_sealed_alone") =>
    words[key].split("{sha256}")[1] as string;
  assert.ok(alone.includes(after("label.fingerprint_sealed_alone")));
  assert.equal(alone.includes(after("label.fingerprint_sealed")), false);
  assert.ok(page.includes(after("label.fingerprint_sealed")));
  // One address may be covered and another left visible, so why one is covered must not deny the other.
  assert.match(words["copy.covered.home_address"], /unless it says that it does and why/);
  // A workbook's original is stated sealed as a document's is.
  const book = writeCaseDocument(caseOf({ calculations: [workbook()] }));
  assert.ok(book.includes(words["label.workbook_original"].replace("{original}", workbook().workbook.original)));
  assert.match(words["label.workbook_original"], /^Sealed fingerprint/);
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
test("neither digest nor size of an answer that lost something as it came is stated, shown or not, and any other file's are", () => {
  const { file } = extract();
  const stands = (over: object, quoted = ROW) => {
    const rows = [{ ...extract(), ...over }];
    const cited = contentLeg(REGISTER, REGISTER_ID, ROW, { passages: [rowPassage(quoted)] });
    const doc = caseOf({
      chain: [finding({ legs: [...finding().legs, cited] })],
      materials: [...caseOf().materials, register(...rows)],
    });
    return [faultsOf(doc, "extract_differs").length === 0, writeCaseDocument(doc)] as const;
  };
  const answer = { ...file, of: "answer" } as const;
  const leftOut = ["Street"];
  assert.equal(stands({ file: answer, leftOut })[0], false);
  const [isSound, page] = stands({ file: { ...answer, sha256: null, bytes: null }, leftOut });
  assert.equal(isSound, true);
  assert.ok(page.includes(words["register.digest.not_stated"]));
  assert.equal(stands({ file: { ...answer, sha256: null }, leftOut })[0], false);
  assert.equal(stands({ file: { ...file, of: "file", bytes: null }, leftOut })[0], false);
  assert.equal(stands({ file: { ...file, of: "file", sha256: null }, leftOut })[0], false);
  assert.equal(stands({ file: { ...file, of: "file" }, leftOut })[0], true);
  // What was left out may stand in another row of the answer, or in part of a cell, which a mark then tells.
  const unstated = { ...answer, sha256: null, bytes: null };
  const note = (written: string) => ({ cells: [{ heading: "note", written }], leftOut: [] });
  const [whole, marked] = ["Paid in March", "Call [telephone number left out] after six"];
  assert.equal(stands({ file: unstated, ...note(whole) }, whole)[0], true);
  assert.equal(stands({ file: answer, ...note(whole) }, whole)[0], true);
  assert.equal(stands({ file: unstated, ...note(marked) }, marked)[0], true);
  assert.equal(stands({ file: answer, ...note(marked) }, marked)[0], false);
});
