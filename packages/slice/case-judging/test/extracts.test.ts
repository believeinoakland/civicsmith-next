// A public register's row in a case: an extract in the place of the file it stands in, held to what is quoted of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CaseDocument, caseEvidence } from "@civicsmith/slice-case-document";
import type { CitedPassage, RegisterExtract } from "@civicsmith/slice-case-facts";
import { checkSentences } from "../contract.ts";
import {
  calculation,
  caseOf,
  contentLeg,
  extract,
  faultsOf,
  finding,
  input,
  REGISTER,
  REGISTER_ID,
  ROW,
  register,
  rowPassage,
  said,
} from "./support.ts";

/** A case whose third leg cites these places of a register's kept file, which travels as these extracts. */
const citing = (
  passages: readonly CitedPassage[] = [rowPassage(ROW)],
  rows: readonly RegisterExtract[] = [extract()],
): CaseDocument =>
  caseOf({
    chain: [finding({ legs: [...finding().legs, contentLeg(REGISTER, REGISTER_ID, ROW, { passages })] })],
    materials: [...caseOf().materials, register(...rows)],
  });
const faults = (doc: CaseDocument) => faultsOf(doc, "extract_differs");
const ofMaterial = [{ material: REGISTER }];
const ofLeg = [{ finding: "lease", leg: 2, material: REGISTER }];

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a register's row relied on travels as its extract alone, and passes every check of what may stand under a finding", () => {
  const doc = citing();
  for (const check of [
    "extract_differs",
    "original_carried",
    "material_not_presentable",
    "passage_misstated",
    "standard_text_carried",
  ] as const)
    assert.deepEqual(faultsOf(doc, check), [], check);
  assert.equal(doc.findings[0]?.strength.capture.letter, "B", "its grade is its own, however it travels");
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("what is quoted of a row is its cells in their order, with only marks and headings between", () => {
  const on = (quoted: string) => faults(citing([rowPassage(quoted)]));
  for (const quoted of [
    ROW,
    "PORT PIER LLC,$2,500.00,,2026-03-04",
    "contributor: PORT PIER LLC; amount: $2,500.00; street: ; received: 2026-03-04",
    "PORT PIER  LLC\t$2,500.00\t\t2026-03-04",
  ])
    assert.deepEqual(on(quoted), [], quoted);
  for (const quoted of [
    "PORT PIER LLC | $25,000.00 | 2026-03-04",
    "$2,500.00 | PORT PIER LLC | 2026-03-04",
    "PORT PIER LLC | $2,500.00",
    `${ROW} | returned`,
    "PORT PIER LLC gave $2,500.00 on 2026-03-04",
    "",
  ])
    assert.deepEqual(on(quoted), ofLeg, quoted);
  // Nothing between two cells may make another figure of them.
  const cells = (quoted: string, ...written: readonly string[]) =>
    faults(
      citing([rowPassage(quoted)], [extract({ cells: written.map((one) => ({ heading: "amount", written: one })) })]),
    );
  for (const [quoted, ...written] of [
    ["-$2,500.00", "$2,500.00"],
    ["PORT | -$2,500.00", "PORT", "$2,500.00"],
    ["PORT - $2,500.00", "PORT", "$2,500.00"],
    ["PORT | $2,500.00- | 1", "PORT", "$2,500.00", "1"],
    ["PORT | \u2212$2,500.00", "PORT", "$2,500.00"],
    ["$2,5000", "$2,500", "0"],
    ["15", "1", "5"],
    ["1,500", "1", "500"],
    ["amount15", "15"],
  ] as const)
    assert.deepEqual(cells(quoted, ...written), ofLeg, quoted);
  for (const [quoted, ...written] of [
    ["PORT | -$2,500.00", "PORT", "-$2,500.00"],
    ["PORT - PIER", "PORT", "PIER"],
    ["1 | 5", "1", "5"],
    ["amount: 1, amount: 5", "1", "5"],
  ] as const)
    assert.deepEqual(cells(quoted, ...written), [], quoted);
  // A leg on one cell has an extract of that cell.
  const amount = rowPassage("$2,500.00", "B7:B7");
  const cell = extract({ address: amount.address, cells: [{ heading: "amount", written: "$2,500.00" }] });
  assert.deepEqual(faults(citing([amount], [cell])), []);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
test("an extract of a row nothing cites, two of one, one of no place cited, and one with its notice blank are found", () => {
  const other = rowPassage("BO CHEN | $10.00 | 2026-03-05", "A8:D8");
  const unread = extract({ address: other.address });
  assert.deepEqual(faults(citing([rowPassage(ROW)], [extract(), unread])), ofMaterial, "nobody relies on it");
  assert.deepEqual(faults(citing([rowPassage(ROW)], [extract(), extract()])), ofMaterial);
  assert.deepEqual(faults(citing([rowPassage(ROW), other])), ofLeg);
  assert.deepEqual(faults(citing([rowPassage(ROW)], [])), ofLeg);
  for (const over of [
    { useLimit: { law: "11 CFR 104.15", words: " " } },
    { useLimit: { law: "", words: "No name may be used to solicit." } },
    { register: { ...extract().register, name: "\u200b" } },
  ])
    assert.deepEqual(faults(citing([rowPassage(ROW)], [extract(over)])), ofMaterial);
  const supplied = citing();
  const materials = supplied.materials.map((one) =>
    one.sha256 === REGISTER ? { ...one, is: "member_document" as const } : one,
  );
  assert.deepEqual(faults({ ...supplied, materials } as CaseDocument), ofMaterial);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a register's kept file is not carried as a calculation's input", () => {
  const listing = { ...citing(), calculations: [calculation({ inputs: [input({ readFrom: [REGISTER] })] })] };
  assert.deepEqual(faultsOf(listing, "original_carried"), ofMaterial);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a sentence may rest on a row's cells, the address its file was read from and when it was gone", () => {
  const on = (text: string) =>
    checkSentences([said(text, { cites: [{ to: "material", material: REGISTER }] })], caseEvidence(citing()));
  for (const text of [
    "The row was gone from the register by August 20, 2026.",
    'The file was read from "https://fec.example.gov/bulk.zip" on August 3, 2026.',
  ])
    assert.deepEqual(on(text), [], text);
  assert.equal(on("The row was gone from the register by August 21, 2026.").length, 1);
});
