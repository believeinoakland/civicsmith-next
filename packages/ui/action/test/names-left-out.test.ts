// What the file of a letter calls a document whose name its approver took out, and that the page says which. It needs no
// browser.
//
// The answers are made up as the contract of `slice/filings` has them: `calledOutside` gives each name whole, whatever
// stands in it, and `unnamed` of an approval names those that its file doesn't call so.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { fileText } from "../src/outgoing.ts";
import { documentWords } from "../src/text-parts.ts";
import type { Approval, Exhibit } from "../src/text-seen.ts";
import { yes } from "./drawn.ts";
import { APPROVAL, as, LETTER, shown, viewOf } from "./letter.ts";

const NAME = "Complaint 412 Elm Street.pdf";
const exhibit = (document: string): Exhibit => ({
  piece: { document: as(document), address: as("p1") } as Exhibit["piece"],
  ...{ grade: null, borneOut: false, atVenue: "contestable" },
});
const exhibits = [exhibit("INFO-1"), exhibit("INFO-2")];
const approved = (unnamed: Approval["unnamed"]): Approval => ({
  ...APPROVAL,
  file: {
    ...(APPROVAL.file as NonNullable<Approval["file"]>),
    exhibits,
    lines: [{ line: "contestable", exhibits: exhibits.map(({ piece }) => piece) }],
  },
  unnamed,
});
const outside = (document: string, name: string) => ({ document, name, address: null, linkKept: false, here: name });
const NAMED = {
  "document:INFO-1": yes({ name: NAME, address: null, uncaptured: null }),
  "document:INFO-2": yes({ name: "map.txt", address: null, uncaptured: null }),
  "outside:0": yes([outside("INFO-1", NAME), outside("INFO-2", "map.txt")]),
};
const SAYS = "screen.letter.names-left-out";

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a name that an approver took out is nowhere in the file, where the document is called a document, and the page says which", () => {
  const view = viewOf(LETTER, undefined, NAMED);
  const without = fileText(approved([as("INFO-1")]), documentWords(view)) ?? "";
  assert.ok(!without.includes(NAME) && without.includes("map.txt"));
  // As an exhibit, and among those that the other side may contest.
  assert.equal(without.split(say({ key: "screen.document.a-document" })).length, 3);
  const whole = fileText(approved([]), documentWords(view)) ?? "";
  assert.equal(whole.split(NAME).length, 3);

  const page = (unnamed: Approval["unnamed"]) =>
    shown({ ...LETTER, exhibits, approvedBy: [as("ana")], approvals: [approved(unnamed)] }, undefined, NAMED);
  assert.ok(page([as("INFO-1")]).says(SAYS));
  assert.ok(!page([]).says(SAYS));
});
