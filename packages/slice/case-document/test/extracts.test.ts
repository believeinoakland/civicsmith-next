// A public register's row in a case: an extract in the place of the file it stands in, held to what is quoted of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CitedPassage,
  caseEvidence,
  fixedWords,
  type RegisterExtract,
  writeCaseDocument,
} from "../contract.ts";
import {
  calculation,
  caseOf,
  contentLeg,
  digest,
  document,
  extract,
  faultsOf,
  finding,
  input,
  MINUTES,
  MINUTES_ID,
  REGISTER,
  REGISTER_ID,
  ROW,
  register,
  rowPassage,
} from "./support.ts";

const words = fixedWords(CASE_FORMAT);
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
  // A leg on one cell has an extract of that cell.
  const amount = rowPassage("$2,500.00", "B7:B7");
  const cell = extract({ address: amount.address, cells: [{ heading: "amount", written: "$2,500.00" }] });
  assert.deepEqual(faults(citing([amount], [cell])), []);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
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

// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
test("no list of a register's rows is carried as a calculation's input, and the limit on a row's use stands wherever it is shown", () => {
  const listing = { ...citing(), calculations: [calculation({ inputs: [input({ readFrom: [REGISTER] })] })] };
  assert.deepEqual(faultsOf(listing, "original_carried"), ofMaterial);
  const limit = words["register.use_limit"]
    .replace("{law}", "11 CFR 104.15")
    .replace("{words}", "No name copied from these filings may be used to solicit.");
  const page = writeCaseDocument(citing());
  assert.equal(page.split(limit).length - 1, 2, "beside the passage, and beside the extract");
  assert.ok(!writeCaseDocument(citing([rowPassage(ROW)], [extract({ useLimit: null })])).includes("Limit on the use"));
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a reader is told of the file a row stood in, how it came and by which digest to know it, and a sentence may rest on its cells", () => {
  const file = digest("the register's file");
  const page = writeCaseDocument(citing());
  assert.ok(page.includes(words["travels.register_extract"]) && page.includes(file));
  assert.ok(page.includes(words["register.cell_emptied"].replace("{heading}", "street")));
  assert.ok(page.includes(words["register.left_out"].replace("{headings}", "telephone")));
  assert.ok(page.includes(words["register.later_version"]));
  const { origin: _, ...rest } = extract().file;
  const given = extract({
    standing: { standing: "stands" },
    file: {
      ...rest,
      inside: null,
      of: "file",
      origin: { came: "given", at: extract().file.origin.at, published: null },
    },
  });
  const second = writeCaseDocument(citing([rowPassage(ROW)], [given]));
  assert.ok(second.includes(words["register.standing.stands"]));
  assert.ok(second.includes(words["register.came.given"].split("{")[0] ?? "-"));
  const { texts } = caseEvidence(citing()).of({ to: "material", material: REGISTER }) ?? assert.fail();
  assert.ok(texts.includes("PORT PIER LLC") && texts.includes("Contributions"));
  // Only what a register's file is takes this form.
  const plain = document(MINUTES, MINUTES_ID);
  assert.ok(!writeCaseDocument(caseOf({ materials: [plain] })).includes(words["travels.register_extract"]));
});
