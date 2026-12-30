// A public register's row in a case: what a reader is told of the extract, and of the file it stood in.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { CitedPassage, RegisterExtract } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, type CaseDocument, caseEvidence, readCaseDocument, writeCaseDocument } from "../contract.ts";
import {
  caseOf,
  contentLeg,
  digest,
  document,
  extract,
  finding,
  MINUTES,
  MINUTES_ID,
  REGISTER,
  REGISTER_ID,
  ROW,
  register,
  rowPassage,
} from "./support.ts";

const words = fixedWords(CASE_FORMAT);
/** What a fixed word begins with, before anything of the case's own. */
const opening = (key: keyof typeof words): string => words[key].slice(0, words[key].indexOf("{"));
/** A case whose third leg cites these places of a register's kept file, which travels as these extracts. */
const citing = (
  passages: readonly CitedPassage[] = [rowPassage(ROW)],
  rows: readonly RegisterExtract[] = [extract()],
): CaseDocument =>
  caseOf({
    chain: [finding({ legs: [...finding().legs, contentLeg(REGISTER, REGISTER_ID, ROW, { passages })] })],
    materials: [...caseOf().materials, register(...rows)],
  });

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("the limit on a row's use stands wherever it is shown", () => {
  const limit = words["register.use_limit"]
    .replace("{law}", "11 CFR 104.15")
    .replace("{words}", "No name copied from these filings may be used to solicit.");
  const page = writeCaseDocument(citing());
  assert.equal(page.split(limit).length - 1, 2, "beside the passage, and beside the extract");
  assert.ok(
    !writeCaseDocument(citing([rowPassage(ROW)], [extract({ useLimit: null })])).includes(
      opening("register.use_limit"),
    ),
  );
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a reader is told of the file a row stood in, how it came and by which digest to know it, and a cite of it holds its cells", () => {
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
  // The address it was served from may since have been removed from the record, and is then said to be.
  const { origin } = extract().file;
  assert.ok(origin.came === "served");
  const removed = citing([rowPassage(ROW)], [extract({ file: { ...rest, origin: { ...origin, address: null } } })]);
  const third = writeCaseDocument(removed);
  assert.ok(third.includes(words["register.address_removed"]) && !third.includes("bulk.zip"));
  assert.deepEqual(readCaseDocument(third), { ok: true, value: removed });
  const { texts } = caseEvidence(citing()).of({ to: "material", material: REGISTER }) ?? assert.fail();
  assert.ok(texts.includes("PORT PIER LLC") && texts.includes("Contributions"));
  // Only what a register's file is takes this form.
  const plain = document(MINUTES, MINUTES_ID);
  assert.ok(!writeCaseDocument(caseOf({ materials: [plain] })).includes(words["travels.register_extract"]));
});
