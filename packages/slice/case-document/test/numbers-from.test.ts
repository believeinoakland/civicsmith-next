// In which document each published number of an act was read: told on the page, read back as it was written, and refused
// where it leaves a number of the act out or has one that the act's details don't.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CaseAct, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { caseOf, determination, digest, namedOf } from "./support.ts";

const OFFICE = "City Clerk";
const [clerk, docket] = [
  { scheme: "port-ellery/office/number", value: "12-7" },
  { scheme: "port-ellery/docket/number", value: "24-118" },
];
const list = { is: "document", title: "List of offices", sha256: digest("the list of offices"), place: null } as const;
const [ofClerk, ofDocket] = [
  { ...clerk, paper: list },
  { ...docket, paper: null },
];
const held = (numbersFrom?: CaseAct["numbersFrom"]) => {
  const rows = [{ scheme: `court ${docket.value} (${docket.scheme})`, value: "3" }];
  const named = { ...namedOf(OFFICE), office: { name: OFFICE, numbers: [clerk] }, rows };
  const act = { ...determination().act, office: OFFICE, named, ...(numbersFrom === undefined ? {} : { numbersFrom }) };
  const document = caseOf({ determinations: [determination({ act })] });
  const page = writeCaseDocument(document);
  return { document, page, read: readCaseDocument(page) };
};

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
test("the page says in which document each number stands, or that it isn't named, and is read back", () => {
  const { document, page, read } = held([ofClerk, ofDocket]);
  assert.ok(page.includes("The number 12-7 stands in: List of offices\n"));
  assert.ok(page.includes("The number 24-118 stands in a document that isn't named here.\n"));
  assert.deepEqual(read.ok && read.value, document);
});

// canon:pmnrez — An older case document is read in the form it was signed in
test("a case that leaves one of the act's numbers out, or has another, isn't read, and one that says nothing of them is", () => {
  const at = (from?: CaseAct["numbersFrom"]) => {
    const { read } = held(from);
    return read.ok ? null : read.at;
  };
  const refused = "determinations[0].act.numbersFrom";
  assert.deepEqual(
    [at(), at([ofClerk]), at([ofDocket]), at([]), at([ofClerk, { ...ofClerk, value: "12-8" }])],
    [null, null, refused, refused, refused],
  );
});
