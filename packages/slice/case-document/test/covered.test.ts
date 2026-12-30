// A copy in which something of a person is covered: its form, and what a reader is told of it.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type LeftOutOfCopy,
  type Material,
  type OriginalSecret,
  sealedFingerprint,
} from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, type CaseDocument, readCaseDocument, writeCaseDocument } from "../contract.ts";
import {
  caseOf,
  contentLeg,
  digest,
  document,
  extent,
  extract,
  finding,
  passage,
  REGISTER,
  REGISTER_ID,
  ROW,
  register,
  rowPassage,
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
const at = (para: number) => extent({ kind: "doc-para", ref: `¶${para + 1}`, para });
const TEXT = "the copy, as text";
const covered = { as: "covered_copy", copy: digest(COPY), covered: ["home_address"], leftOut: [] } as const;
const ID = "INFO-2026-0009-letter";
const LETTER = document(SEALED, ID, { travels: covered, text: digest(TEXT), sealed: true });
const quoting = passage(SEALED, "She signed the lease.", { extent: at(1) });
/** A case that rests on the letter too, as it is given. */
const resting = (over: object = {}): CaseDocument => {
  const chain = [finding({ legs: [...finding().legs, contentLeg(SEALED, ID, "", { passages: [quoting] })] })];
  return caseOf({ chain, materials: [...caseOf().materials, { ...LETTER, ...over } as Material] });
};

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("a covered copy is read back with what it covers, and a reader is told of it", () => {
  const doc = resting();
  assert.deepEqual(readCaseDocument(writeCaseDocument(doc)), { ok: true, value: doc });
  const page = writeCaseDocument(
    resting({ travels: { ...covered, covered: ["phone_number"], leftOut: ["links", "fonts"] } }),
  );
  for (const key of [
    "travels.covered_copy",
    "copy.covered.phone_number",
    "copy.left_out",
    "copy.own_text",
    "label.fingerprint_sealed",
  ] as const)
    assert.ok(page.includes(opening(key)), key);
  assert.equal(page.includes(opening("copy.covered.home_address")), false);
  assert.ok(page.includes(`${words["copy.left_out.links"]}; ${words["copy.left_out.fonts"]}`));
  for (const [one, wrong] of [
    ["phone_number", "shoe_size"],
    ["links", "the dog"],
  ]) {
    const read = readCaseDocument(page.replaceAll(`"${one}"`, `"${wrong}"`));
    assert.equal(read.ok ? null : read.code, "case_malformed");
  }
});

// canon:fdjans — A published rendering that is an image is verified by its pixels
test("a photo's copy whose pixels aren't stated is read back, and a reader is told that its file verifies it", () => {
  const photo = { as: "photo_copy", copy: digest(COPY), pixels: null, covered: false } as const;
  const doc = resting({ is: "photo", travels: photo, text: null });
  assert.deepEqual(readCaseDocument(writeCaseDocument(doc)), { ok: true, value: doc });
  const page = writeCaseDocument(doc);
  assert.ok(page.includes(words["photo.by_its_file"].replace("{copy}", photo.copy)));
  // The other words begin as these do.
  assert.equal(page.includes(words["photo.file_bytes_only"].split(/\{\w+\}/)[1] as string), false);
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
    whole_cells: true,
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

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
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
  // A workbook's original is stated sealed as a document's is.
  const book = writeCaseDocument(caseOf({ calculations: [workbook()] }));
  assert.ok(book.includes(words["label.workbook_original"].replace("{original}", workbook().workbook.original)));
  assert.match(words["label.workbook_original"], /^Sealed fingerprint/);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
test("a reader is told why neither digest nor size of a register's answer, or of a file removed since, is stated", () => {
  const { file } = extract();
  const unstated = { ...file, sha256: null, bytes: null };
  const rows = [
    extract({ file: { ...unstated, of: "answer" }, leftOut: ["Street"] }),
    extract({ file: { ...unstated, of: "file" } }),
  ];
  const cited = contentLeg(REGISTER, REGISTER_ID, ROW, { passages: [rowPassage(ROW)] });
  const page = writeCaseDocument(
    caseOf({
      chain: [finding({ legs: [...finding().legs, cited] })],
      materials: [...caseOf().materials, register(...rows)],
    }),
  );
  assert.ok(page.includes(words["register.digest.not_stated"]));
  assert.ok(page.includes(words["register.digest.removed"]));
});
